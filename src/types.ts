export interface GmailMessage {
  id: string;
  threadId: string;
  subject: string;
  sender: string;
  senderEmail: string;
  date: string;
  snippet: string;
  unread: boolean;
  labels: string[];
  importanceScore?: number; // 0 - 100
  category?: 'Important' | 'Newsletter' | 'Promotion' | 'Social' | 'Transaction' | 'Personal' | 'Spam';
  aiReason?: string;
  selected?: boolean;
}

export interface BlockedSender {
  id: string;
  emailOrDomain: string;
  reason: string;
  date: string;
  filterId?: string;
}

export interface AICleanConfig {
  autoArchiveNewsletters: boolean;
  autoArchivePromotions: boolean;
  minImportanceThreshold: number; // e.g. 40
  customKeywords: string[];
}
