import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import { google } from "googleapis";

const app = express();
const PORT = 3000;

app.use(express.json({ limit: "10mb" }));

// Initialize Gemini API client (server-side only)
const getGeminiClient = () => {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY environment variable is not configured.");
  }
  return new GoogleGenAI({ apiKey });
};

// Health check endpoint
app.get("/api/health", (req, res) => {
  res.json({ status: "ok" });
});

// Helper to create OAuth2 client with user's access token
const getGmailClient = (accessToken: string) => {
  const auth = new google.auth.OAuth2();
  auth.setCredentials({ access_token: accessToken });
  return google.gmail({ version: 'v1', auth });
};

// 1. Fetch Gmail Messages
app.post("/api/gmail/messages", async (req, res) => {
  try {
    const { accessToken, q = "in:inbox", maxResults = 25 } = req.body;
    if (!accessToken) {
      return res.status(401).json({ error: "Access token is required" });
    }

    const gmail = getGmailClient(accessToken);
    const listRes = await gmail.users.messages.list({
      userId: 'me',
      q,
      maxResults: Number(maxResults),
    });

    const messagesMeta = listRes.data.messages || [];
    const detailedMessages = [];

    // Fetch details for each message (batch or parallel limited)
    for (const msg of messagesMeta.slice(0, 20)) {
      try {
        const detail = await gmail.users.messages.get({
          userId: 'me',
          id: msg.id!,
          format: 'metadata',
          metadataHeaders: ['Subject', 'From', 'Date'],
        });

        const headers = detail.data.payload?.headers || [];
        const subjectHeader = headers.find(h => h.name?.toLowerCase() === 'subject');
        const fromHeader = headers.find(h => h.name?.toLowerCase() === 'from');
        const dateHeader = headers.find(h => h.name?.toLowerCase() === 'date');

        const rawFrom = fromHeader?.value || 'Unknown Sender';
        // Parse "Name <email@domain.com>"
        let senderName = rawFrom;
        let senderEmail = rawFrom;
        const match = rawFrom.match(/^(?:"?([^"]*)"?\s)?(?:<)?([^>]+)(?:>)?$/);
        if (match) {
          senderName = match[1] ? match[1].trim() : (match[2] || rawFrom);
          senderEmail = match[2] || rawFrom;
        }

        const labels = detail.data.labelIds || [];
        const unread = labels.includes('UNREAD');

        detailedMessages.push({
          id: detail.data.id,
          threadId: detail.data.threadId,
          subject: subjectHeader?.value || '(No Subject)',
          sender: senderName,
          senderEmail,
          date: dateHeader?.value ? new Date(dateHeader.value).toISOString() : new Date().toISOString(),
          snippet: detail.data.snippet || '',
          unread,
          labels,
        });
      } catch (err) {
        console.error(`Error fetching message ${msg.id}:`, err);
      }
    }

    res.json({ messages: detailedMessages });
  } catch (error: any) {
    console.error("Gmail list error:", error);
    res.status(500).json({ error: error.message || "Failed to fetch Gmail messages" });
  }
});

// 2. Bulk Mark as Read
app.post("/api/gmail/mark-read", async (req, res) => {
  try {
    const { accessToken, messageIds } = req.body;
    if (!accessToken || !messageIds || !Array.isArray(messageIds)) {
      return res.status(400).json({ error: "Access token and messageIds array required" });
    }

    const gmail = getGmailClient(accessToken);
    await gmail.users.messages.batchModify({
      userId: 'me',
      requestBody: {
        ids: messageIds,
        removeLabelIds: ['UNREAD'],
      },
    });

    res.json({ success: true, count: messageIds.length });
  } catch (error: any) {
    console.error("Mark read error:", error);
    res.status(500).json({ error: error.message || "Failed to mark messages as read" });
  }
});

// 3. Bulk Archive (Remove INBOX label)
app.post("/api/gmail/archive", async (req, res) => {
  try {
    const { accessToken, messageIds } = req.body;
    if (!accessToken || !messageIds || !Array.isArray(messageIds)) {
      return res.status(400).json({ error: "Access token and messageIds array required" });
    }

    const gmail = getGmailClient(accessToken);
    await gmail.users.messages.batchModify({
      userId: 'me',
      requestBody: {
        ids: messageIds,
        removeLabelIds: ['INBOX'],
      },
    });

    res.json({ success: true, count: messageIds.length });
  } catch (error: any) {
    console.error("Archive error:", error);
    res.status(500).json({ error: error.message || "Failed to archive messages" });
  }
});

// 4. Block Sender / Reject (Create Filter & Trash existing)
app.post("/api/gmail/block", async (req, res) => {
  try {
    const { accessToken, senderEmail } = req.body;
    if (!accessToken || !senderEmail) {
      return res.status(400).json({ error: "Access token and senderEmail required" });
    }

    const gmail = getGmailClient(accessToken);

    // Create a Gmail filter: from sender -> trash / delete
    const filterRes = await gmail.users.settings.filters.create({
      userId: 'me',
      requestBody: {
        criteria: {
          from: senderEmail,
        },
        action: {
          addLabelIds: ['TRASH'],
          removeLabelIds: ['INBOX'],
        },
      },
    });

    // Also find and trash existing messages from this sender
    const listRes = await gmail.users.messages.list({
      userId: 'me',
      q: `from:${senderEmail}`,
    });

    const messages = listRes.data.messages || [];
    if (messages.length > 0) {
      const ids = messages.map(m => m.id!).filter(Boolean);
      if (ids.length > 0) {
        await gmail.users.messages.batchModify({
          userId: 'me',
          requestBody: {
            ids,
            addLabelIds: ['TRASH'],
            removeLabelIds: ['INBOX'],
          },
        });
      }
    }

    res.json({ success: true, filterId: filterRes.data.id, trashedCount: messages.length });
  } catch (error: any) {
    console.error("Block sender error:", error);
    res.status(500).json({ error: error.message || "Failed to block sender" });
  }
});

// 5. AI Analyze & Importance Scoring via Gemini
app.post("/api/gmail/ai-analyze", async (req, res) => {
  try {
    const { messages } = req.body;
    if (!messages || !Array.isArray(messages)) {
      return res.status(400).json({ error: "Messages array required" });
    }

    const ai = getGeminiClient();
    
    // Prepare prompt summary of messages
    const messagePayload = messages.map((m: any, idx: number) => 
      `[${idx}] ID: ${m.id} | From: ${m.sender} (${m.senderEmail}) | Subject: ${m.subject} | Snippet: ${m.snippet}`
    ).join("\n");

    const prompt = `You are an expert AI Gmail assistant. Analyze the following list of emails and evaluate each one for importance and categorization.
For each email, provide:
1. importanceScore: an integer from 0 to 100 (where 100 is extremely important like direct personal message, urgent work/bank notice, and 0 is spam, marketing promotion, or low-value newsletter).
2. category: one of ["Important", "Newsletter", "Promotion", "Social", "Transaction", "Personal", "Spam"].
3. aiReason: a brief 1-sentence Japanese explanation of why this score/category was given.
4. shouldArchive: boolean (true if unimportant newsletter/promotion/spam that should be auto-archived).

Return ONLY valid JSON array in this exact format:
[
  {
    "id": "message_id_here",
    "importanceScore": 25,
    "category": "Newsletter",
    "aiReason": "定期的なマーケティングメールで業務上の緊急性はありません。",
    "shouldArchive": true
  }
]

Emails to analyze:
${messagePayload}`;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
      }
    });

    const text = response.text;
    if (!text) {
      throw new Error("Empty response from Gemini");
    }

    const analysisResults = JSON.parse(text);
    res.json({ results: analysisResults });
  } catch (error: any) {
    console.error("AI analyze error:", error);
    res.status(500).json({ error: error.message || "Failed to analyze emails with Gemini AI" });
  }
});

// Vite middleware setup
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*all', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
