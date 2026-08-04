import React, { useState } from 'react';
import { Key, Shield, Sparkles, ExternalLink, CheckCircle } from 'lucide-react';

interface TokenModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSaveToken: (token: string) => void;
  onEnableDemo: () => void;
  currentConnected: boolean;
}

export const TokenModal: React.FC<TokenModalProps> = ({
  isOpen,
  onClose,
  onSaveToken,
  onEnableDemo,
  currentConnected,
}) => {
  const [tokenInput, setTokenInput] = useState('');

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-xs flex items-center justify-center z-50 p-4">
      <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-2xl max-w-lg w-full p-6 border border-slate-200 dark:border-slate-800">
        <div className="flex items-center gap-3 mb-4">
          <div className="p-3 bg-red-100 dark:bg-red-950/50 text-red-600 dark:text-red-400 rounded-xl">
            <Shield className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-slate-900 dark:text-white">Gmail アカウント接続設定</h2>
            <p className="text-sm text-slate-500 dark:text-slate-400">Google OAuth アクセストークンを入力するか、デモモードをお試しください。</p>
          </div>
        </div>

        <div className="space-y-4 mb-6">
          <div className="bg-slate-50 dark:bg-slate-800/50 p-4 rounded-xl text-sm text-slate-700 dark:text-slate-300 space-y-2 border border-slate-200/60 dark:border-slate-700/60">
            <p className="font-medium text-slate-900 dark:text-white flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-amber-500" />
              簡単にお試しいただく場合
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              「デモモード」を選択すると、サンプルメールを使って一括既読、AI自動アーカイブ、メール拒否（ブロック）の機能をそのままお試しいただけます。
            </p>
            <button
              onClick={() => {
                onEnableDemo();
                onClose();
              }}
              className="w-full mt-2 py-2 px-4 bg-slate-200 hover:bg-slate-300 dark:bg-slate-700 dark:hover:bg-slate-600 font-medium rounded-lg text-slate-800 dark:text-slate-200 transition-colors text-sm"
            >
              デモモードで体験する（データ安全・即時起動）
            </button>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
              Google OAuth アクセストークン (Gmail API)
            </label>
            <input
              type="password"
              value={tokenInput}
              onChange={(e) => setTokenInput(e.target.value)}
              placeholder="ya29.a0..."
              className="w-full px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-sm focus:ring-2 focus:ring-red-500 focus:outline-hidden"
            />
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              OAuth Playground や Google Identity Services で取得した有効なアクセストークンを入力してください。
            </p>
          </div>

          <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
            <ExternalLink className="w-3.5 h-3.5" />
            <a
              href="https://developers.google.com/oauthplayground/"
              target="_blank"
              rel="noreferrer"
              className="text-red-600 dark:text-red-400 hover:underline"
            >
              Google OAuth 2.0 Playgroundを開く (Gmail scopes: gmail.readonly, gmail.modify, gmail.labels)
            </a>
          </div>
        </div>

        <div className="flex justify-end gap-3">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-xl text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 text-sm font-medium"
          >
            キャンセル
          </button>
          <button
            onClick={() => {
              if (tokenInput.trim()) {
                onSaveToken(tokenInput.trim());
                onClose();
              }
            }}
            disabled={!tokenInput.trim()}
            className="px-5 py-2 bg-red-600 hover:bg-red-700 text-white rounded-xl text-sm font-medium disabled:opacity-50 disabled:cursor-not-allowed transition-colors shadow-sm"
          >
            接続を保存
          </button>
        </div>
      </div>
    </div>
  );
};
