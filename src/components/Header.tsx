import React from 'react';
import { Mail, ShieldCheck, Sparkles, Key, RefreshCw, AlertTriangle, UserCheck } from 'lucide-react';

interface HeaderProps {
  isConnected: boolean;
  isDemo: boolean;
  onOpenTokenModal: () => void;
  onRefresh: () => void;
  loading: boolean;
  userEmail?: string;
}

export const Header: React.FC<HeaderProps> = ({
  isConnected,
  isDemo,
  onOpenTokenModal,
  onRefresh,
  loading,
  userEmail,
}) => {
  return (
    <header className="bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 sticky top-0 z-30">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-red-600 flex items-center justify-center text-white shadow-md shadow-red-600/20">
            <Mail className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="font-bold text-slate-900 dark:text-white text-lg tracking-tight">
                Gmail Smart Cleaner
              </h1>
              <span className="text-xs bg-red-100 dark:bg-red-950/60 text-red-600 dark:text-red-400 font-semibold px-2 py-0.5 rounded-full border border-red-200 dark:border-red-900/50">
                AI Powered
              </span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 hidden sm:block">
              一括既読・AI自動アーカイブ・スマートメール拒否
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {/* Status Badge */}
          {isDemo ? (
            <div className="hidden md:flex items-center gap-1.5 px-3 py-1 bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-400 rounded-full text-xs font-medium border border-amber-200 dark:border-amber-900/50">
              <Sparkles className="w-3.5 h-3.5" />
              <span>デモモード (サンプルデータ)</span>
            </div>
          ) : isConnected ? (
            <div className="hidden md:flex items-center gap-1.5 px-3 py-1 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400 rounded-full text-xs font-medium border border-emerald-200 dark:border-emerald-900/50">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Gmail 接続中 {userEmail ? `(${userEmail})` : ''}</span>
            </div>
          ) : (
            <div className="hidden md:flex items-center gap-1.5 px-3 py-1 bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-400 rounded-full text-xs font-medium border border-rose-200 dark:border-rose-900/50">
              <AlertTriangle className="w-3.5 h-3.5" />
              <span>未接続</span>
            </div>
          )}

          <button
            onClick={onRefresh}
            disabled={loading}
            className="p-2 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition-colors relative"
            title="メールを再読込"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>

          <button
            onClick={onOpenTokenModal}
            className="flex items-center gap-2 px-3.5 py-2 bg-slate-900 hover:bg-slate-800 dark:bg-slate-800 dark:hover:bg-slate-700 text-white rounded-xl text-xs font-medium transition-colors shadow-sm"
          >
            <Key className="w-3.5 h-3.5 text-red-400" />
            <span>{isConnected ? 'アカウント設定' : 'Gmailに接続'}</span>
          </button>
        </div>
      </div>
    </header>
  );
};
