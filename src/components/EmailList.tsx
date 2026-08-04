import React, { useState } from 'react';
import { GmailMessage } from '../types';
import { 
  Check, 
  Archive, 
  ShieldBan, 
  Sparkles, 
  Search, 
  CheckSquare, 
  Square, 
  AlertCircle, 
  Mail, 
  MailOpen, 
  Filter,
  Trash2,
  ChevronRight,
  HelpCircle
} from 'lucide-react';

interface EmailListProps {
  messages: GmailMessage[];
  selectedIds: string[];
  onToggleSelect: (id: string) => void;
  onSelectAll: () => void;
  onDeselectAll: () => void;
  onMarkRead: (ids: string[]) => void;
  onArchive: (ids: string[]) => void;
  onBlockSender: (senderEmail: string) => void;
  onAiAnalyze: () => void;
  onAiAutoClean: () => void;
  analyzing: boolean;
  cleaning: boolean;
}

export const EmailList: React.FC<EmailListProps> = ({
  messages,
  selectedIds,
  onToggleSelect,
  onSelectAll,
  onDeselectAll,
  onMarkRead,
  onArchive,
  onBlockSender,
  onAiAnalyze,
  onAiAutoClean,
  analyzing,
  cleaning,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [activeTab, setActiveTab] = useState<'all' | 'unread' | 'newsletters' | 'important'>('all');

  // Filter messages based on tab and search
  const filteredMessages = messages.filter((msg) => {
    const matchesSearch = 
      msg.subject.toLowerCase().includes(searchTerm.toLowerCase()) ||
      msg.sender.toLowerCase().includes(searchTerm.toLowerCase()) ||
      msg.senderEmail.toLowerCase().includes(searchTerm.toLowerCase()) ||
      msg.snippet.toLowerCase().includes(searchTerm.toLowerCase());

    if (!matchesSearch) return false;

    if (activeTab === 'unread') return msg.unread;
    if (activeTab === 'newsletters') return msg.category === 'Newsletter' || msg.category === 'Promotion';
    if (activeTab === 'important') return msg.category === 'Important' || (msg.importanceScore !== undefined && msg.importanceScore >= 70);

    return true;
  });

  const allSelected = messages.length > 0 && selectedIds.length === messages.length;

  return (
    <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs overflow-hidden">
      {/* Action Toolbar */}
      <div className="p-4 border-b border-slate-200 dark:border-slate-800 flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4 bg-slate-50/50 dark:bg-slate-800/30">
        {/* Selection & Bulk Actions */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={allSelected ? onDeselectAll : onSelectAll}
            className="flex items-center gap-1.5 px-3 py-2 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors shadow-2xs"
          >
            {allSelected ? <CheckSquare className="w-4 h-4 text-red-600" /> : <Square className="w-4 h-4 text-slate-400" />}
            <span>{allSelected ? '全解除' : '全選択'}</span>
          </button>

          <button
            onClick={() => onMarkRead(selectedIds.length > 0 ? selectedIds : messages.map(m => m.id))}
            disabled={messages.length === 0}
            className="flex items-center gap-1.5 px-3.5 py-2 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 disabled:opacity-50 transition-colors shadow-2xs"
          >
            <Check className="w-4 h-4 text-emerald-600" />
            <span>一斉に既読にする ({selectedIds.length > 0 ? selectedIds.length : '全て'})</span>
          </button>

          <button
            onClick={() => onArchive(selectedIds.length > 0 ? selectedIds : messages.filter(m => m.unread).map(m => m.id))}
            disabled={messages.length === 0}
            className="flex items-center gap-1.5 px-3.5 py-2 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 disabled:opacity-50 transition-colors shadow-2xs"
          >
            <Archive className="w-4 h-4 text-purple-600" />
            <span>アーカイブ</span>
          </button>

          <button
            onClick={onAiAnalyze}
            disabled={analyzing || messages.length === 0}
            className="flex items-center gap-1.5 px-3.5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-medium disabled:opacity-50 transition-colors shadow-sm"
          >
            <Sparkles className={`w-4 h-4 ${analyzing ? 'animate-spin' : ''}`} />
            <span>{analyzing ? 'AI分析中...' : 'AI重要度判定'}</span>
          </button>

          <button
            onClick={onAiAutoClean}
            disabled={cleaning || messages.length === 0}
            className="flex items-center gap-1.5 px-3.5 py-2 bg-gradient-to-r from-red-600 to-amber-600 hover:from-red-700 hover:to-amber-700 text-white rounded-xl text-xs font-medium disabled:opacity-50 transition-colors shadow-sm"
          >
            <Sparkles className={`w-4 h-4 ${cleaning ? 'animate-pulse' : ''}`} />
            <span>{cleaning ? '整理中...' : 'AI自動クリーン (不要メールをアーカイブ)'}</span>
          </button>
        </div>

        {/* Search */}
        <div className="relative min-w-[240px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="送信者、件名で検索..."
            className="w-full pl-9 pr-4 py-2 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white focus:ring-2 focus:ring-red-500 focus:outline-hidden"
          />
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-slate-200 dark:border-slate-800 px-4 gap-6 bg-white dark:bg-slate-900 text-xs font-medium">
        <button
          onClick={() => setActiveTab('all')}
          className={`py-3 border-b-2 transition-colors ${
            activeTab === 'all'
              ? 'border-red-600 text-red-600 dark:text-red-400 font-semibold'
              : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'
          }`}
        >
          すべて ({messages.length})
        </button>
        <button
          onClick={() => setActiveTab('unread')}
          className={`py-3 border-b-2 transition-colors ${
            activeTab === 'unread'
              ? 'border-red-600 text-red-600 dark:text-red-400 font-semibold'
              : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'
          }`}
        >
          未読 ({messages.filter(m => m.unread).length})
        </button>
        <button
          onClick={() => setActiveTab('newsletters')}
          className={`py-3 border-b-2 transition-colors ${
            activeTab === 'newsletters'
              ? 'border-red-600 text-red-600 dark:text-red-400 font-semibold'
              : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'
          }`}
        >
          ニュースレター・プロモーション ({messages.filter(m => m.category === 'Newsletter' || m.category === 'Promotion').length})
        </button>
        <button
          onClick={() => setActiveTab('important')}
          className={`py-3 border-b-2 transition-colors ${
            activeTab === 'important'
              ? 'border-red-600 text-red-600 dark:text-red-400 font-semibold'
              : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'
          }`}
        >
          重要 ({messages.filter(m => m.category === 'Important' || (m.importanceScore !== undefined && m.importanceScore >= 70)).length})
        </button>
      </div>

      {/* Messages List */}
      <div className="divide-y divide-slate-100 dark:divide-slate-800">
        {filteredMessages.length === 0 ? (
          <div className="py-16 text-center">
            <Mail className="w-12 h-12 text-slate-300 dark:text-slate-700 mx-auto mb-3" />
            <p className="text-slate-600 dark:text-slate-400 font-medium">メールが見つかりませんでした</p>
            <p className="text-xs text-slate-400 dark:text-slate-500 mt-1">検索条件を変更するか、受信トレイを更新してください。</p>
          </div>
        ) : (
          filteredMessages.map((msg) => {
            const isSelected = selectedIds.includes(msg.id);
            return (
              <div
                key={msg.id}
                className={`p-4 flex items-start gap-4 transition-colors hover:bg-slate-50/80 dark:hover:bg-slate-800/40 ${
                  msg.unread ? 'bg-slate-50/40 dark:bg-slate-900/40 font-semibold' : 'bg-white dark:bg-slate-900'
                }`}
              >
                {/* Checkbox */}
                <button
                  onClick={() => onToggleSelect(msg.id)}
                  className="mt-1 text-slate-400 hover:text-red-600 transition-colors"
                >
                  {isSelected ? (
                    <CheckSquare className="w-4 h-4 text-red-600" />
                  ) : (
                    <Square className="w-4 h-4" />
                  )}
                </button>

                {/* Unread Indicator */}
                <div className="mt-1.5">
                  {msg.unread ? (
                    <span className="w-2.5 h-2.5 rounded-full bg-red-600 block shadow-xs" title="未読" />
                  ) : (
                    <span className="w-2.5 h-2.5 rounded-full bg-transparent block" />
                  )}
                </div>

                {/* Content */}
                <div className="flex-1 min-w-0">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 mb-1">
                    <div className="flex items-center gap-2 truncate">
                      <span className="text-sm font-semibold text-slate-900 dark:text-white truncate">
                        {msg.sender}
                      </span>
                      <span className="text-xs text-slate-400 dark:text-slate-500 truncate">
                        &lt;{msg.senderEmail}&gt;
                      </span>
                    </div>
                    <span className="text-xs text-slate-400 dark:text-slate-500 whitespace-nowrap">
                      {new Date(msg.date).toLocaleString('ja-JP', {
                        month: 'short',
                        day: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </span>
                  </div>

                  <h4 className="text-sm font-medium text-slate-800 dark:text-slate-200 mb-1 truncate">
                    {msg.subject}
                  </h4>

                  <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-1 mb-2">
                    {msg.snippet}
                  </p>

                  {/* AI & Category Badges */}
                  <div className="flex flex-wrap items-center gap-2">
                    {msg.category && (
                      <span
                        className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${
                          msg.category === 'Important'
                            ? 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-900/50'
                            : msg.category === 'Newsletter' || msg.category === 'Promotion'
                            ? 'bg-amber-100 dark:bg-amber-950/60 text-amber-700 dark:text-amber-400 border border-amber-200 dark:border-amber-900/50'
                            : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400'
                        }`}
                      >
                        {msg.category}
                      </span>
                    )}

                    {msg.importanceScore !== undefined && (
                      <span
                        className={`text-[10px] px-2 py-0.5 rounded-full font-semibold ${
                          msg.importanceScore >= 70
                            ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-400'
                            : msg.importanceScore >= 40
                            ? 'bg-blue-50 text-blue-700 dark:bg-blue-950/40 dark:text-blue-400'
                            : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400'
                        }`}
                      >
                        重要度: {msg.importanceScore}%
                      </span>
                    )}

                    {msg.aiReason && (
                      <span className="text-[11px] text-slate-400 dark:text-slate-500 italic truncate max-w-xs">
                        💡 {msg.aiReason}
                      </span>
                    )}
                  </div>
                </div>

                {/* Row Quick Actions */}
                <div className="flex items-center gap-1 ml-2">
                  <button
                    onClick={() => onMarkRead([msg.id])}
                    className="p-1.5 text-slate-400 hover:text-emerald-600 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors"
                    title="既読にする"
                  >
                    <Check className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => onArchive([msg.id])}
                    className="p-1.5 text-slate-400 hover:text-purple-600 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors"
                    title="アーカイブ"
                  >
                    <Archive className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => onBlockSender(msg.senderEmail)}
                    className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors"
                    title="送信者を拒否・ブロック"
                  >
                    <ShieldBan className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};
