import React, { useState } from 'react';
import { Wallet, KeyRound, RefreshCw, ShieldCheck } from 'lucide-react';
import * as StellarSdk from '@stellar/stellar-sdk';
import { generateEphemeralKeypair, fundWithFriendbot, WalletAccount } from '../lib/stellar';

interface Props {
  account: WalletAccount | null;
  onConnect: (account: WalletAccount) => void;
  onDisconnect: () => void;
}

export const WalletConnect: React.FC<Props> = ({ account, onConnect, onDisconnect }) => {
  const [importKey, setImportKey] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleCreateTestnetAccount = async () => {
    setIsGenerating(true);
    setError(null);
    try {
      const keypair = generateEphemeralKeypair();
      const pub = keypair.publicKey();
      const sec = keypair.secret();

      await fundWithFriendbot(pub);

      onConnect({
        publicKey: pub,
        secretKey: sec,
        source: 'generated',
      });
    } catch (err: any) {
      setError(err?.message || 'Failed to generate and fund testnet account.');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleImportSecret = () => {
    if (!importKey.startsWith('S') || importKey.length !== 56) {
      setError('Invalid Stellar secret key format. Secret keys start with "S" and are 56 characters long.');
      return;
    }
    try {
      const kp = StellarSdk.Keypair.fromSecret(importKey);
      onConnect({
        publicKey: kp.publicKey(),
        secretKey: importKey,
        source: 'imported',
      });
      setImportKey('');
      setError(null);
    } catch (e: any) {
      setError('Could not derive public key from secret. Please check the key.');
    }
  };

  if (account) {
    return (
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="flex items-center space-x-3">
          <div className="p-2 bg-emerald-500/10 text-emerald-400 rounded-lg">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-blue-500/20 text-blue-400 border border-blue-500/30">
                Stellar Testnet
              </span>
              <span className="text-xs text-slate-400 font-mono">
                {account.source === 'generated' ? 'Auto-Funded Ephemeral' : 'Imported Key'}
              </span>
            </div>
            <p className="font-mono text-sm text-slate-200 mt-1 truncate max-w-xs md:max-w-md">
              {account.publicKey}
            </p>
          </div>
        </div>

        <button
          onClick={onDisconnect}
          className="px-3 py-1.5 text-xs font-medium text-red-400 hover:text-red-300 hover:bg-red-500/10 border border-red-500/20 rounded-lg transition"
        >
          Disconnect
        </button>
      </div>
    );
  }

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 shadow-xl">
      <div className="flex items-center space-x-3 mb-4">
        <div className="p-2.5 bg-blue-500/10 text-blue-400 rounded-xl">
          <Wallet className="w-6 h-6" />
        </div>
        <div>
          <h2 className="text-lg font-semibold text-white">Connect Stellar Account</h2>
          <p className="text-xs text-slate-400">
            Generate an instant funded Testnet account or import your existing secret key.
          </p>
        </div>
      </div>

      {error && (
        <div className="mb-4 p-3 bg-red-950/50 border border-red-800/50 rounded-lg text-xs text-red-300">
          {error}
        </div>
      )}

      <div className="grid md:grid-cols-2 gap-4">
        <button
          onClick={handleCreateTestnetAccount}
          disabled={isGenerating}
          className="flex flex-col items-center justify-center p-5 bg-gradient-to-b from-blue-600 to-blue-700 hover:from-blue-500 hover:to-blue-600 rounded-xl text-white font-medium transition shadow-lg shadow-blue-500/10 disabled:opacity-50"
        >
          {isGenerating ? (
            <>
              <RefreshCw className="w-6 h-6 animate-spin mb-2" />
              <span className="text-sm">Creating & Funding via Friendbot...</span>
            </>
          ) : (
            <>
              <KeyRound className="w-6 h-6 mb-2" />
              <span className="text-sm font-semibold">Generate Instant Testnet Account</span>
              <span className="text-xs text-blue-200 mt-1">Pre-loaded with 10,000 test XLM</span>
            </>
          )}
        </button>

        <div className="flex flex-col justify-between p-4 bg-slate-950 border border-slate-800 rounded-xl">
          <div>
            <label className="text-xs font-semibold text-slate-300 block mb-1.5">
              Import Existing Secret Key
            </label>
            <input
              type="password"
              placeholder="S..."
              value={importKey}
              onChange={(e) => setImportKey(e.target.value)}
              className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-xs font-mono text-slate-200 placeholder-slate-500 focus:outline-none focus:border-blue-500"
            />
          </div>
          <button
            onClick={handleImportSecret}
            className="mt-3 w-full py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 font-medium text-xs rounded-lg transition"
          >
            Import Account
          </button>
        </div>
      </div>
    </div>
  );
};
