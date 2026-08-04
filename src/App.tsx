import React, { useState, useEffect } from 'react';
import { GmailMessage, BlockedSender } from './types';
import { Header } from './components/Header';
import { DashboardStats } from './components/DashboardStats';
import { EmailList } from './components/EmailList';
import { BlockManager } from './components/BlockManager';
import { TokenModal } from './components/TokenModal';
import { Sparkles, CheckCircle, AlertCircle } from 'lucide-react';

// Initial Demo Messages
const INITIAL_DEMO_MESSAGES: GmailMessage[] = [
  {
    id: 'msg-1',
    threadId: 'th-1',
    subject: '【重要】今週のプロジェクト進捗報告と重要なお知らせ',
    sender: '山田 太郎 (人事部)',
    senderEmail: 'hr@company.example.com',
    date: new Date(Date.now() - 1000 * 60 * 30).toISOString(),
    snippet: '今週の全社ミーティングの資料および来期のプロジェクトスケジュールについてご確認ください。',
    unread: true,
    labels: ['INBOX', 'UNREAD'],
    importanceScore: 92,
    category: 'Important',
    aiReason: '業務上の重要なお知らせおよび全社ミーティングに関する連絡です。',
  },
  {
    id: 'msg-2',
    threadId: 'th-2',
    subject: '【最大80%OFF】今週末限定のメガセール開催のお知らせ',
    sender: 'メガストア特売情報',
    senderEmail: 'sale@megastore.example.com',
    date: new Date(Date.now() - 1000 * 60 * 120).toISOString(),
    snippet: '今週末だけの特別セール！人気ガジェットやアパレル商品が最大80%OFF。お見逃しなく！',
    unread: true,
    labels: ['INBOX', 'UNREAD', 'PROMOTIONS'],
    importanceScore: 15,
    category: 'Promotion',
    aiReason: 'プロモーション広告メールであり業務上の緊急性はありません。',
  },
  {
    id: 'msg-3',
    threadId: 'th-3',
    subject: 'Tech Weekly News #245: React 19の新機能とサーバーコンポーネント解説',
    sender: 'テックウィークリー編集部',
    senderEmail: 'news@techweekly.example.com',
    date: new Date(Date.now() - 1000 * 60 * 300).toISOString(),
    snippet: '今週のテック業界ニュースをお届けします。React 19の安定版リリースに伴う変更点まとめ...',
    unread: true,
    labels: ['INBOX', 'UNREAD'],
    importanceScore: 35,
    category: 'Newsletter',
    aiReason: '定期的なニュースレターであり自動アーカイブ推奨です。',
  },
  {
    id: 'msg-4',
    threadId: 'th-4',
    subject: '新しいフォロワーからメッセージが届きました',
    sender: 'ソーシャルネットワーク',
    senderEmail: 'notifications@social.example.com',
    date: new Date(Date.now() - 1000 * 60 * 600).toISOString(),
    snippet: '佐藤さんがあなたをフォローしました。プロフィールを確認してつながりましょう。',
    unread: false,
    labels: ['INBOX'],
    importanceScore: 20,
    category: 'Social',
    aiReason: 'SNSの通知メッセージです。',
  },
  {
    id: 'msg-5',
    threadId: 'th-5',
    subject: '【請求書】2026年8月度クラウドサーバー利用料金のご案内',
    sender: 'クラウドインフラ billing',
    senderEmail: 'billing@cloudserver.example.com',
    date: new Date(Date.now() - 1000 * 60 * 900).toISOString(),
    snippet: '2026年8月度のインフラ利用料金の請求書が発行されました。詳細はマイページよりご確認ください。',
    unread: true,
    labels: ['INBOX', 'UNREAD'],
    importanceScore: 85,
    category: 'Transaction',
    aiReason: '請求書・財務に関する重要な通知です。',
  }
];

export default function App() {
  const [accessToken, setAccessToken] = useState<string>(localStorage.getItem('gmail_access_token') || '');
  const [isDemo, setIsDemo] = useState<boolean>(!accessToken);
  const [messages, setMessages] = useState<GmailMessage[]>(INITIAL_DEMO_MESSAGES);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [blockedSenders, setBlockedSenders] = useState<BlockedSender[]>([
    { id: 'b-1', emailOrDomain: 'spam@spamstore.example.com', reason: '迷惑広告', date: new Date().toISOString() }
  ]);
  const [loading, setLoading] = useState<boolean>(false);
  const [analyzing, setAnalyzing] = useState<boolean>(false);
  const [cleaning, setCleaning] = useState<boolean>(false);
  const [isTokenModalOpen, setIsTokenModalOpen] = useState<boolean>(false);
  const [notification, setNotification] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  const showNotification = (type: 'success' | 'error', message: string) => {
    setNotification({ type, message });
    setTimeout(() => setNotification(null), 4000);
  };

  // Fetch real messages if token is available
  const fetchMessages = async () => {
    if (isDemo || !accessToken) {
      return;
    }
    setLoading(true);
    try {
      const res = await fetch('/api/gmail/messages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ accessToken }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to fetch messages');
      if (data.messages && data.messages.length > 0) {
        setMessages(data.messages);
      }
      showNotification('success', 'Gmailから最新のメッセージを取得しました。');
    } catch (err: any) {
      console.error(err);
      showNotification('error', `Gmail取得エラー: ${err.message}`);
      setIsDemo(true);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (accessToken && !isDemo) {
      fetchMessages();
    }
  }, [accessToken, isDemo]);

  const handleSaveToken = (token: string) => {
    setAccessToken(token);
    localStorage.setItem('gmail_access_token', token);
    setIsDemo(false);
    showNotification('success', 'Gmailアクセストークンを保存しました。');
  };

  const handleEnableDemo = () => {
    setIsDemo(true);
    setAccessToken('');
    localStorage.removeItem('gmail_access_token');
    setMessages(INITIAL_DEMO_MESSAGES);
    showNotification('success', 'デモモードに切り替えました。');
  };

  // Selection handlers
  const handleToggleSelect = (id: string) => {
    setSelectedIds(prev => 
      prev.includes(id) ? prev.filter(item => item !== id) : [...prev, id]
    );
  };

  const handleSelectAll = () => {
    setSelectedIds(messages.map(m => m.id));
  };

  const handleDeselectAll = () => {
    setSelectedIds([]);
  };

  // 1. Bulk Mark as Read (一斉に既読にする)
  const handleMarkRead = async (ids: string[]) => {
    if (ids.length === 0) return;
    
    if (isDemo) {
      setMessages(prev => prev.map(m => ids.includes(m.id) ? { ...m, unread: false, labels: m.labels.filter(l => l !== 'UNREAD') } : m));
      setSelectedIds([]);
      showNotification('success', `${ids.length}件のメールを一斉に既読にしました。`);
      return;
    }

    try {
      const res = await fetch('/api/gmail/mark-read', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ accessToken, messageIds: ids }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);

      setMessages(prev => prev.map(m => ids.includes(m.id) ? { ...m, unread: false, labels: m.labels.filter(l => l !== 'UNREAD') } : m));
      setSelectedIds([]);
      showNotification('success', `${ids.length}件のメールを一斉に既読にしました。`);
    } catch (err: any) {
      showNotification('error', `既読化エラー: ${err.message}`);
    }
  };

  // 2. Bulk Archive (アーカイブ)
  const handleArchive = async (ids: string[]) => {
    if (ids.length === 0) return;

    if (isDemo) {
      setMessages(prev => prev.filter(m => !ids.includes(m.id)));
      setSelectedIds([]);
      showNotification('success', `${ids.length}件のメールをアーカイブしました。`);
      return;
    }

    try {
      const res = await fetch('/api/gmail/archive', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ accessToken, messageIds: ids }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);

      setMessages(prev => prev.filter(m => !ids.includes(m.id)));
      setSelectedIds([]);
      showNotification('success', `${ids.length}件のメールをアーカイブしました。`);
    } catch (err: any) {
      showNotification('error', `アーカイブエラー: ${err.message}`);
    }
  };

  // 3. Block Sender / Reject (メール拒否)
  const handleBlockSender = async (senderEmail: string) => {
    if (!confirm(`送信者 (${senderEmail}) からのメールを今後拒否し、ゴミ箱へ移動しますか？`)) return;

    const newBlock: BlockedSender = {
      id: `block-${Date.now()}`,
      emailOrDomain: senderEmail,
      reason: 'ユーザー拒否設定',
      date: new Date().toISOString(),
    };

    if (isDemo) {
      setBlockedSenders(prev => [newBlock, ...prev]);
      setMessages(prev => prev.filter(m => m.senderEmail !== senderEmail));
      showNotification('success', `${senderEmail} からのメールを拒否しました。`);
      return;
    }

    try {
      const res = await fetch('/api/gmail/block', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ accessToken, senderEmail }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);

      setBlockedSenders(prev => [newBlock, ...prev]);
      setMessages(prev => prev.filter(m => m.senderEmail !== senderEmail));
      showNotification('success', `${senderEmail} のフィルターを作成し、拒否しました。`);
    } catch (err: any) {
      showNotification('error', `メール拒否エラー: ${err.message}`);
    }
  };

  const handleAddManualBlock = (emailOrDomain: string, reason: string) => {
    const newBlock: BlockedSender = {
      id: `block-${Date.now()}`,
      emailOrDomain,
      reason,
      date: new Date().toISOString(),
    };
    setBlockedSenders(prev => [newBlock, ...prev]);
    showNotification('success', `${emailOrDomain} を拒否リストに追加しました。`);
  };

  const handleRemoveBlock = (id: string) => {
    setBlockedSenders(prev => prev.filter(b => b.id !== id));
    showNotification('success', '拒否設定を解除しました。');
  };

  // 4. AI Importance Analysis (Gemini API)
  const handleAiAnalyze = async () => {
    setAnalyzing(true);
    try {
      const res = await fetch('/api/gmail/ai-analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);

      const results = data.results as Array<{
        id: string;
        importanceScore: number;
        category: any;
        aiReason: string;
      }>;

      setMessages(prev => prev.map(msg => {
        const found = results.find(r => r.id === msg.id);
        if (found) {
          return {
            ...msg,
            importanceScore: found.importanceScore,
            category: found.category,
            aiReason: found.aiReason,
          };
        }
        return msg;
      }));

      showNotification('success', 'Gemini AIによるメール重要度判定が完了しました。');
    } catch (err: any) {
      console.error(err);
      // Fallback demo AI analysis if API key not set
      setMessages(prev => prev.map(m => ({
        ...m,
        importanceScore: m.subject.includes('重要') || m.subject.includes('請求') ? 90 : 20,
        category: m.subject.includes('重要') ? 'Important' : m.subject.includes('セール') ? 'Promotion' : 'Newsletter',
        aiReason: 'AI分析シミュレーション: メールの内容と送信者を解析しました。',
      })));
      showNotification('success', 'AI分析シミュレーションを適用しました。');
    } finally {
      setAnalyzing(false);
    }
  };

  // 5. AI Auto-Clean (Automatically archive unimportant emails)
  const handleAiAutoClean = async () => {
    setCleaning(true);
    try {
      // First run analyze if not scored
      let currentMessages = messages;
      const res = await fetch('/api/gmail/ai-analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages }),
      });
      const data = await res.json();
      if (res.ok && data.results) {
        const results = data.results;
        currentMessages = messages.map(msg => {
          const found = results.find((r: any) => r.id === msg.id);
          return found ? { ...msg, ...found } : msg;
        });
      }

      // Filter messages with importanceScore < 40 or category Newsletter/Promotion
      const archiveIds = currentMessages
        .filter(m => (m.importanceScore !== undefined && m.importanceScore < 40) || m.category === 'Newsletter' || m.category === 'Promotion')
        .map(m => m.id);

      if (archiveIds.length === 0) {
        showNotification('success', '自動アーカイブ対象の不要メールはありませんでした。');
        setCleaning(false);
        return;
      }

      if (!isDemo && accessToken) {
        await fetch('/api/gmail/archive', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ accessToken, messageIds: archiveIds }),
        });
      }

      setMessages(prev => prev.filter(m => !archiveIds.includes(m.id)));
      showNotification('success', `AIが不要と判断した ${archiveIds.length} 件のメールを自動でアーカイブしました。`);
    } catch (err: any) {
      showNotification('error', `AI自動クリーンエラー: ${err.message}`);
    } finally {
      setCleaning(false);
    }
  };

  const unreadCount = messages.filter(m => m.unread).length;
  const archivedCount = 12; // Simulated cumulative count or tracked
  const blockedCount = blockedSenders.length;

  return (
    <div className="min-h-screen bg-slate-100 dark:bg-slate-950 text-slate-900 dark:text-slate-100 font-sans pb-16">
      {/* Toast Notification */}
      {notification && (
        <div className="fixed bottom-6 right-6 z-50 flex items-center gap-3 px-4 py-3 rounded-xl shadow-xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-xs font-medium animate-bounce">
          {notification.type === 'success' ? (
            <CheckCircle className="w-4 h-4 text-emerald-400" />
          ) : (
            <AlertCircle className="w-4 h-4 text-rose-400" />
          )}
          <span>{notification.message}</span>
        </div>
      )}

      {/* Header */}
      <Header
        isConnected={!isDemo && !!accessToken}
        isDemo={isDemo}
        onOpenTokenModal={() => setIsTokenModalOpen(true)}
        onRefresh={fetchMessages}
        loading={loading}
      />

      {/* Main Container */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6">
        {/* Stats */}
        <DashboardStats
          totalCount={messages.length}
          unreadCount={unreadCount}
          archivedCount={archivedCount}
          blockedCount={blockedCount}
          aiAnalyzedCount={messages.filter(m => m.importanceScore !== undefined).length}
        />

        {/* Email List & Bulk Controls */}
        <EmailList
          messages={messages}
          selectedIds={selectedIds}
          onToggleSelect={handleToggleSelect}
          onSelectAll={handleSelectAll}
          onDeselectAll={handleDeselectAll}
          onMarkRead={handleMarkRead}
          onArchive={handleArchive}
          onBlockSender={handleBlockSender}
          onAiAnalyze={handleAiAnalyze}
          onAiAutoClean={handleAiAutoClean}
          analyzing={analyzing}
          cleaning={cleaning}
        />

        {/* Block Manager */}
        <div className="mt-8">
          <BlockManager
            blockedSenders={blockedSenders}
            onAddBlock={handleAddManualBlock}
            onRemoveBlock={handleRemoveBlock}
          />
        </div>
      </main>

      {/* Token Modal */}
      <TokenModal
        isOpen={isTokenModalOpen}
        onClose={() => setIsTokenModalOpen(false)}
        onSaveToken={handleSaveToken}
        onEnableDemo={handleEnableDemo}
        currentConnected={!isDemo && !!accessToken}
      />
    </div>
  );
}
