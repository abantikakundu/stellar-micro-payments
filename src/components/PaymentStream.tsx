import React, { useState, useEffect, useRef } from 'react';
import { Play, Pause, Zap, ArrowRight } from 'lucide-react';
import { StreamChannelState, calculateStreamProgress } from '../lib/micropayments';
import { WalletAccount, sendMicroPayment, PaymentTransactionResult } from '../lib/stellar';

interface Props {
  account: WalletAccount;
  onPaymentSuccess: (res: PaymentTransactionResult) => void;
}

export const PaymentStream: React.FC<Props> = ({ account, onPaymentSuccess }) => {
  const [recipient, setRecipient] = useState('GB6NVEN5HSUBKMYCE5ZOWSK5RGEInsightsM7M3TXM23DUSL4PZ3F');
  const [ratePerSecond, setRatePerSecond] = useState(0.001);
  const [totalAllocation, setTotalAllocation] = useState(0.05);
  const [status, setStatus] = useState<'idle' | 'streaming' | 'paused' | 'settled'>('idle');
  const [streamedAmount, setStreamedAmount] = useState(0);
  const [settling, setSettling] = useState(false);
  const [settleError, setSettleError] = useState<string | null>(null);

  const channelRef = useRef<StreamChannelState>({
    id: 'chan_01',
    sender: account.publicKey,
    recipient: recipient,
    ratePerSecondXlm: ratePerSecond,
    totalAllocatedXlm: totalAllocation,
    totalStreamedXlm: 0,
    status: 'idle',
  });

  // Streaming ticker loop
  useEffect(() => {
    let timer: any;
    if (status === 'streaming') {
      timer = setInterval(() => {
        const now = Date.now();
        const { newStreamedAmount, isDepleted } = calculateStreamProgress(channelRef.current, now);
        channelRef.current.totalStreamedXlm = newStreamedAmount;
        channelRef.current.lastTickTime = now;
        setStreamedAmount(newStreamedAmount);

        if (isDepleted) {
          setStatus('paused');
          channelRef.current.status = 'paused';
        }
      }, 100);
    }
    return () => clearInterval(timer);
  }, [status]);

  const handleStart = () => {
    if (!account.secretKey) {
      setSettleError('Secret key required for channel settlement.');
      return;
    }
    const now = Date.now();
    channelRef.current = {
      id: `chan_${Math.random().toString(36).substring(2, 7)}`,
      sender: account.publicKey,
      recipient: recipient,
      ratePerSecondXlm: ratePerSecond,
      totalAllocatedXlm: totalAllocation,
      totalStreamedXlm: status === 'paused' ? streamedAmount : 0,
      status: 'streaming',
      startTime: channelRef.current.startTime || now,
      lastTickTime: now,
    };
    setStatus('streaming');
    setSettleError(null);
  };

  const handlePause = () => {
    channelRef.current.status = 'paused';
    setStatus('paused');
  };

  const handleSettle = async () => {
    if (!account.secretKey) return;
    if (streamedAmount <= 0) return;

    setSettling(true);
    setSettleError(null);
    try {
      const result = await sendMicroPayment({
        sourceSecretKey: account.secretKey,
        destinationPublicKey: recipient,
        amountXlm: streamedAmount.toFixed(7),
        memoText: `Stream settlement ${channelRef.current.id.slice(0, 10)}`,
      });

      setStatus('settled');
      channelRef.current.status = 'settled';
      onPaymentSuccess(result);
    } catch (err: any) {
      setSettleError(err?.message || 'Transaction settlement failed.');
    } finally {
      setSettling(false);
    }
  };

  const handleReset = () => {
    setStatus('idle');
    setStreamedAmount(0);
    channelRef.current.totalStreamedXlm = 0;
    channelRef.current.status = 'idle';
  };

  const progressPercentage = Math.min(100, (streamedAmount / totalAllocation) * 100);

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center space-x-3">
          <div className="p-2.5 bg-amber-500/10 text-amber-400 rounded-xl">
            <Zap className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-base font-semibold text-white">Continuous Payment Stream</h3>
            <p className="text-xs text-slate-400">Off-chain high-rate micro-accrual with atomic on-chain settlement</p>
          </div>
        </div>
        <div className="flex items-center space-x-2">
          <span
            className={`text-xs px-2.5 py-1 rounded-full font-medium ${
              status === 'streaming'
                ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 animate-pulse'
                : status === 'paused'
                ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30'
                : status === 'settled'
                ? 'bg-blue-500/20 text-blue-400 border border-blue-500/30'
                : 'bg-slate-800 text-slate-400'
            }`}
          >
            {status.toUpperCase()}
          </span>
        </div>
      </div>

      {settleError && (
        <div className="mb-4 p-3 bg-red-950/50 border border-red-800/50 rounded-lg text-xs text-red-300">
          {settleError}
        </div>
      )}

      <div className="grid md:grid-cols-2 gap-4 mb-6">
        <div>
          <label className="text-xs font-semibold text-slate-400 block mb-1">Recipient Public Key</label>
          <input
            type="text"
            value={recipient}
            disabled={status === 'streaming'}
            onChange={(e) => setRecipient(e.target.value)}
            className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs font-mono text-slate-200 focus:outline-none focus:border-blue-500 disabled:opacity-60"
          />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="text-xs font-semibold text-slate-400 block mb-1">Rate (XLM/sec)</label>
            <input
              type="number"
              step="0.0005"
              value={ratePerSecond}
              disabled={status === 'streaming'}
              onChange={(e) => setRatePerSecond(parseFloat(e.target.value) || 0.001)}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-blue-500 disabled:opacity-60"
            />
          </div>
          <div>
            <label className="text-xs font-semibold text-slate-400 block mb-1">Channel Cap (XLM)</label>
            <input
              type="number"
              step="0.01"
              value={totalAllocation}
              disabled={status === 'streaming'}
              onChange={(e) => setTotalAllocation(parseFloat(e.target.value) || 0.05)}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-blue-500 disabled:opacity-60"
            />
          </div>
        </div>
      </div>

      {/* Visual Stream Monitor */}
      <div className="p-4 bg-slate-950 border border-slate-850 rounded-xl mb-6">
        <div className="flex justify-between items-end mb-2">
          <div>
            <span className="text-xs text-slate-500">Accrued Stream Value</span>
            <div className="text-2xl font-mono font-bold text-amber-400">
              {streamedAmount.toFixed(7)} <span className="text-sm font-normal text-slate-400">XLM</span>
            </div>
          </div>
          <div className="text-right">
            <span className="text-xs text-slate-500">Cap Utilization</span>
            <div className="text-sm font-semibold text-slate-300">{progressPercentage.toFixed(1)}%</div>
          </div>
        </div>

        <div className="w-full bg-slate-900 h-2.5 rounded-full overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-amber-500 to-orange-500 transition-all duration-100"
            style={{ width: `${progressPercentage}%` }}
          />
        </div>
      </div>

      {/* Controls */}
      <div className="flex flex-wrap items-center gap-3">
        {status !== 'streaming' ? (
          <button
            onClick={handleStart}
            disabled={settling || progressPercentage >= 100}
            className="flex items-center space-x-2 px-5 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-semibold transition disabled:opacity-50"
          >
            <Play className="w-4 h-4" />
            <span>{status === 'paused' ? 'Resume Stream' : 'Start Micro-Stream'}</span>
          </button>
        ) : (
          <button
            onClick={handlePause}
            className="flex items-center space-x-2 px-5 py-2.5 bg-amber-600 hover:bg-amber-500 text-white rounded-xl text-xs font-semibold transition"
          >
            <Pause className="w-4 h-4" />
            <span>Pause Stream</span>
          </button>
        )}

        <button
          onClick={handleSettle}
          disabled={settling || streamedAmount <= 0}
          className="flex items-center space-x-2 px-5 py-2.5 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-xs font-semibold transition disabled:opacity-50"
        >
          {settling ? (
            <span>Broadcasting Transaction...</span>
          ) : (
            <>
              <span>Settle Channel On-Chain</span>
              <ArrowRight className="w-4 h-4" />
            </>
          )}
        </button>

        {(status === 'settled' || (status === 'paused' && progressPercentage >= 100)) && (
          <button
            onClick={handleReset}
            className="px-4 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl text-xs font-semibold transition"
          >
            Reset Channel
          </button>
        )}
      </div>
    </div>
  );
};
