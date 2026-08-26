import React, { useState, useEffect } from 'react';
import { Coins, RefreshCw, PlusCircle, ArrowUpRight } from 'lucide-react';
import { getXlmBalance, fundWithFriendbot, WalletAccount } from '../lib/stellar';

interface Props {
  account: WalletAccount;
  onRefreshTrigger?: () => void;
}

export const BalanceCard: React.FC<Props> = ({ account, onRefreshTrigger }) => {
  const [balance, setBalance] = useState<string>('0.0000000');
  const [loading, setLoading] = useState<boolean>(false);
  const [funding, setFunding] = useState<boolean>(false);

  const fetchBalance = async () => {
    setLoading(true);
    const bal = await getXlmBalance(account.publicKey);
    setBalance(bal);
    setLoading(false);
  };

  useEffect(() => {
    fetchBalance();
    const interval = setInterval(fetchBalance, 10000);
    return () => clearInterval(interval);
  }, [account.publicKey]);

  const handleFaucet = async () => {
    setFunding(true);
    await fundWithFriendbot(account.publicKey);
    await fetchBalance();
    setFunding(false);
    if (onRefreshTrigger) onRefreshTrigger();
  };

  return (
    <div className="bg-gradient-to-br from-slate-900 via-slate-900 to-slate-950 border border-slate-800 rounded-2xl p-6 shadow-xl relative overflow-hidden">
      <div className="absolute top-0 right-0 -mt-8 -mr-8 w-40 h-40 bg-blue-500/10 rounded-full blur-3xl pointer-events-none" />
      
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center space-x-2.5">
          <div className="p-2 bg-blue-500/20 text-blue-400 rounded-xl">
            <Coins className="w-5 h-5" />
          </div>
          <span className="text-sm font-medium text-slate-400">Available Balance</span>
        </div>
        <button
          onClick={fetchBalance}
          disabled={loading}
          className="text-slate-400 hover:text-slate-200 transition p-1.5 rounded-lg hover:bg-slate-800"
          title="Refresh Balance"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
        </button>
      </div>

      <div className="flex items-baseline space-x-2 mb-6">
        <span className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
          {parseFloat(balance).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 7 })}
        </span>
        <span className="text-lg font-bold text-blue-400">XLM</span>
      </div>

      <div className="flex items-center gap-3">
        <button
          onClick={handleFaucet}
          disabled={funding}
          className="flex items-center space-x-2 px-3.5 py-2 bg-blue-600/20 hover:bg-blue-600/30 text-blue-400 border border-blue-500/30 rounded-xl text-xs font-semibold transition disabled:opacity-50"
        >
          <PlusCircle className="w-4 h-4" />
          <span>{funding ? 'Requesting Testnet Faucet...' : 'Get 10,000 Testnet XLM'}</span>
        </button>

        <a
          href={`https://stellar.expert/explorer/testnet/account/${account.publicKey}`}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center space-x-1.5 px-3.5 py-2 bg-slate-800/80 hover:bg-slate-800 text-slate-300 rounded-xl text-xs font-medium transition"
        >
          <span>Stellar Expert</span>
          <ArrowUpRight className="w-3.5 h-3.5" />
        </a>
      </div>
    </div>
  );
};
