import React from 'react';
import { Mail, CheckCircle2, Archive, ShieldBan, Sparkles } from 'lucide-react';

interface DashboardStatsProps {
  totalCount: number;
  unreadCount: number;
  archivedCount: number;
  blockedCount: number;
  aiAnalyzedCount: number;
}

export const DashboardStats: React.FC<DashboardStatsProps> = ({
  totalCount,
  unreadCount,
  archivedCount,
  blockedCount,
  aiAnalyzedCount,
}) => {
  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
      <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs flex items-center gap-4">
        <div className="p-3 bg-blue-50 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400 rounded-xl">
          <Mail className="w-5 h-5" />
        </div>
        <div>
          <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">受信トレイ合計</p>
          <h3 className="text-2xl font-bold text-slate-900 dark:text-white">{totalCount}</h3>
        </div>
      </div>

      <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs flex items-center gap-4">
        <div className="p-3 bg-amber-50 dark:bg-amber-950/50 text-amber-600 dark:text-amber-400 rounded-xl">
          <CheckCircle2 className="w-5 h-5" />
        </div>
        <div>
          <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">未読メール</p>
          <h3 className="text-2xl font-bold text-slate-900 dark:text-white">{unreadCount}</h3>
        </div>
      </div>

      <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs flex items-center gap-4">
        <div className="p-3 bg-purple-50 dark:bg-purple-950/50 text-purple-600 dark:text-purple-400 rounded-xl">
          <Archive className="w-5 h-5" />
        </div>
        <div>
          <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">AI自動アーカイブ</p>
          <h3 className="text-2xl font-bold text-slate-900 dark:text-white">{archivedCount}</h3>
        </div>
      </div>

      <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs flex items-center gap-4">
        <div className="p-3 bg-rose-50 dark:bg-rose-950/50 text-rose-600 dark:text-rose-400 rounded-xl">
          <ShieldBan className="w-5 h-5" />
        </div>
        <div>
          <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">拒否・ブロック済</p>
          <h3 className="text-2xl font-bold text-slate-900 dark:text-white">{blockedCount}</h3>
        </div>
      </div>
    </div>
  );
};
