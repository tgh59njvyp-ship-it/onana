import React, { useState } from 'react';
import { BlockedSender } from '../types';
import { ShieldBan, Trash2, Plus, AlertCircle } from 'lucide-react';

interface BlockManagerProps {
  blockedSenders: BlockedSender[];
  onAddBlock: (emailOrDomain: string, reason: string) => void;
  onRemoveBlock: (id: string) => void;
}

export const BlockManager: React.FC<BlockManagerProps> = ({
  blockedSenders,
  onAddBlock,
  onRemoveBlock,
}) => {
  const [inputEmail, setInputEmail] = useState('');
  const [inputReason, setInputReason] = useState('');

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputEmail.trim()) return;
    onAddBlock(inputEmail.trim(), inputReason.trim() || '手動ブロック');
    setInputEmail('');
    setInputReason('');
  };

  return (
    <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs p-6 mb-8">
      <div className="flex items-center gap-3 mb-4">
        <div className="p-2.5 bg-rose-50 dark:bg-rose-950/50 text-rose-600 dark:text-rose-400 rounded-xl">
          <ShieldBan className="w-5 h-5" />
        </div>
        <div>
          <h3 className="font-bold text-slate-900 dark:text-white text-base">メール拒否・フィルター管理</h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">拒否設定した送信者からのメールは自動的に迷惑メールフォルダやゴミ箱に振り分けられます。</p>
        </div>
      </div>

      {/* Add Block Form */}
      <form onSubmit={handleAdd} className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-6 bg-slate-50 dark:bg-slate-800/50 p-4 rounded-xl border border-slate-200/60 dark:border-slate-700/60">
        <div>
          <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">送信者メールアドレス / ドメイン</label>
          <input
            type="text"
            value={inputEmail}
            onChange={(e) => setInputEmail(e.target.value)}
            placeholder="spam@example.com または @spam.com"
            className="w-full px-3 py-2 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg text-xs text-slate-900 dark:text-white focus:ring-2 focus:ring-rose-500 focus:outline-hidden"
            required
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">理由・メモ</label>
          <input
            type="text"
            value={inputReason}
            onChange={(e) => setInputReason(e.target.value)}
            placeholder="例: 不要な広告メルマガ"
            className="w-full px-3 py-2 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg text-xs text-slate-900 dark:text-white focus:ring-2 focus:ring-rose-500 focus:outline-hidden"
          />
        </div>
        <div className="flex items-end">
          <button
            type="submit"
            className="w-full flex items-center justify-center gap-2 py-2 px-4 bg-rose-600 hover:bg-rose-700 text-white rounded-lg text-xs font-medium transition-colors shadow-xs"
          >
            <Plus className="w-4 h-4" />
            <span>拒否リストに追加</span>
          </button>
        </div>
      </form>

      {/* Blocked List */}
      {blockedSenders.length === 0 ? (
        <div className="text-center py-8 text-slate-400 dark:text-slate-500 text-xs">
          拒否設定された送信者はまだありません
        </div>
      ) : (
        <div className="divide-y divide-slate-100 dark:divide-slate-800 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
          {blockedSenders.map((blocked) => (
            <div key={blocked.id} className="p-3.5 flex items-center justify-between bg-white dark:bg-slate-900 text-xs">
              <div>
                <div className="font-semibold text-slate-900 dark:text-white flex items-center gap-2">
                  <span>{blocked.emailOrDomain}</span>
                  <span className="text-[10px] bg-rose-100 dark:bg-rose-950/60 text-rose-700 dark:text-rose-400 px-2 py-0.5 rounded-full font-medium">
                    {blocked.reason}
                  </span>
                </div>
                <div className="text-slate-400 dark:text-slate-500 text-[11px] mt-0.5">
                  登録日: {new Date(blocked.date).toLocaleDateString('ja-JP')}
                </div>
              </div>
              <button
                onClick={() => onRemoveBlock(blocked.id)}
                className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 rounded-lg transition-colors"
                title="ブロック解除"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
