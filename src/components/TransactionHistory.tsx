import React from 'react';
import { History, ExternalLink, CheckCircle2 } from 'lucide-react';
import { PaymentTransactionResult } from '../lib/stellar';

interface Props {
  transactions: PaymentTransactionResult[];
}

export const TransactionHistory: React.FC<Props> = ({ transactions }) => {
  if (transactions.length === 0) {
    return (
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-8 text-center">
        <History className="w-8 h-8 text-slate-600 mx-auto mb-2" />
        <h4 className="text-sm font-medium text-slate-300">No Transactions Yet</h4>
        <p className="text-xs text-slate-500 mt-1">
          Initiate a micro-payment or stream above to see live transactions recorded here.
        </p>
      </div>
    );
  }

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl">
      <div className="flex items-center space-x-3 mb-6">
        <div className="p-2.5 bg-blue-500/10 text-blue-400 rounded-xl">
          <History className="w-6 h-6" />
        </div>
        <div>
          <h3 className="text-base font-semibold text-white">Live Transaction Ledger</h3>
          <p className="text-xs text-slate-400">Real-time status of on-chain micro-settlements</p>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs font-mono">
          <thead>
            <tr className="border-b border-slate-800 text-slate-500 text-[11px] uppercase">
              <th className="pb-3 font-semibold">Status</th>
              <th className="pb-3 font-semibold">Amount</th>
              <th className="pb-3 font-semibold">Destination</th>
              <th className="pb-3 font-semibold">Memo / Type</th>
              <th className="pb-3 font-semibold">Fee (Stroops)</th>
              <th className="pb-3 font-semibold text-right">Explorer</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-850">
            {transactions.map((tx) => (
              <tr key={tx.hash} className="hover:bg-slate-800/30 transition">
                <td className="py-3.5">
                  <div className="flex items-center space-x-1.5 text-emerald-400">
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Success</span>
                  </div>
                </td>
                <td className="py-3.5 font-bold text-amber-400">{tx.amount} XLM</td>
                <td className="py-3.5 text-slate-300">
                  <span title={tx.destinationAccount}>
                    {tx.destinationAccount.slice(0, 6)}...{tx.destinationAccount.slice(-6)}
                  </span>
                </td>
                <td className="py-3.5 text-slate-400">{tx.memo || 'Direct Micro-Payment'}</td>
                <td className="py-3.5 text-slate-500">{tx.feePaidStroops || 100}</td>
                <td className="py-3.5 text-right">
                  <a
                    href={`https://stellar.expert/explorer/testnet/tx/${tx.hash}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center space-x-1 text-blue-400 hover:text-blue-300 transition"
                  >
                    <span>View</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
