import React, { useState } from 'react';
import { Lock, Sparkles, AlertCircle, CheckCircle2 } from 'lucide-react';
import { WalletAccount, sendMicroPayment, PaymentTransactionResult } from '../lib/stellar';
import { createMicroPaymentReceipt, PaymentReceipt } from '../lib/micropayments';

interface Props {
  account: WalletAccount;
  onPaymentSuccess: (res: PaymentTransactionResult) => void;
}

const PREMIUM_ARTICLES = [
  {
    id: 'art-01',
    title: 'High-Throughput State Channels on Stellar & Soroban',
    costXlm: '0.0005',
    category: 'Architecture Deep-Dive',
    preview: 'Learn how off-chain metering combines with atomic on-chain settlement to achieve sub-cent streaming...',
    fullContent: 'By aggregating thousands of micro-transactions off-chain into signed state delta commitments, clients only submit settlement transactions periodically or when channels close. This eliminates fee overhead while maintaining cryptographic solvency guarantees backed by Stellar consensus.',
  },
  {
    id: 'art-02',
    title: 'Zero-Knowledge Privacy Proofs on Distributed Ledgers',
    costXlm: '0.001',
    category: 'Cryptography',
    preview: 'Exploring nullifier sets, zk-SNARK witness generation, and private state contracts...',
    fullContent: 'Private smart contracts decouple transaction validity verification from sensitive data revelation. Observers confirm that mathematical relations hold without learning plain-text asset balances or voter choices.',
  },
];

export const PayPerRequestDemo: React.FC<Props> = ({ account, onPaymentSuccess }) => {
  const [unlockedArticles, setUnlockedArticles] = useState<Record<string, boolean>>({});
  const [loadingArticleId, setLoadingArticleId] = useState<string | null>(null);
  const [latestReceipt, setLatestReceipt] = useState<PaymentReceipt | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleUnlock = async (articleId: string, costXlm: string) => {
    if (!account.secretKey) {
      setError('Secret key needed to sign pay-per-request transaction.');
      return;
    }

    setLoadingArticleId(articleId);
    setError(null);

    try {
      // Recipient oracle address
      const oracleRecipient = 'GB6NVEN5HSUBKMYCE5ZOWSK5RGEInsightsM7M3TXM23DUSL4PZ3F';

      const result = await sendMicroPayment({
        sourceSecretKey: account.secretKey,
        destinationPublicKey: oracleRecipient,
        amountXlm: costXlm,
        memoText: `PayPerReq ${articleId}`,
      });

      const receipt = createMicroPaymentReceipt(account.publicKey, oracleRecipient, costXlm, 1);
      setLatestReceipt(receipt);
      setUnlockedArticles((prev) => ({ ...prev, [articleId]: true }));
      onPaymentSuccess(result);
    } catch (err: any) {
      setError(err?.message || 'Payment execution failed.');
    } finally {
      setLoadingArticleId(null);
    }
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center space-x-3">
          <div className="p-2.5 bg-purple-500/10 text-purple-400 rounded-xl">
            <Sparkles className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-base font-semibold text-white">Pay-Per-Request Content Gate</h3>
            <p className="text-xs text-slate-400">Instant micro-monetization without recurring subscriptions</p>
          </div>
        </div>
      </div>

      {error && (
        <div className="mb-4 p-3 bg-red-950/50 border border-red-800/50 rounded-lg text-xs text-red-300 flex items-center space-x-2">
          <AlertCircle className="w-4 h-4 flex-shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <div className="grid md:grid-cols-2 gap-4 mb-6">
        {PREMIUM_ARTICLES.map((article) => {
          const isUnlocked = !!unlockedArticles[article.id];
          const isLoading = loadingArticleId === article.id;

          return (
            <div
              key={article.id}
              className={`p-5 rounded-xl border transition-all ${
                isUnlocked
                  ? 'bg-slate-950/80 border-emerald-500/30'
                  : 'bg-slate-950 border-slate-800 hover:border-slate-700'
              }`}
            >
              <div className="flex items-center justify-between mb-2">
                <span className="text-[10px] font-semibold tracking-wider uppercase px-2 py-0.5 rounded-full bg-purple-500/10 text-purple-400 border border-purple-500/20">
                  {article.category}
                </span>
                <span className="text-xs font-mono font-bold text-amber-400">
                  {article.costXlm} XLM
                </span>
              </div>

              <h4 className="text-sm font-semibold text-white mb-2">{article.title}</h4>

              <p className="text-xs text-slate-400 leading-relaxed mb-4">
                {isUnlocked ? article.fullContent : article.preview}
              </p>

              {isUnlocked ? (
                <div className="flex items-center space-x-1.5 text-xs text-emerald-400 font-medium">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Access Unlocked via Micro-Payment</span>
                </div>
              ) : (
                <button
                  onClick={() => handleUnlock(article.id, article.costXlm)}
                  disabled={isLoading}
                  className="w-full flex items-center justify-center space-x-2 py-2 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white rounded-lg text-xs font-semibold transition disabled:opacity-50"
                >
                  {isLoading ? (
                    <span>Processing Micro-Tx...</span>
                  ) : (
                    <>
                      <Lock className="w-3.5 h-3.5" />
                      <span>Unlock Instant Access ({article.costXlm} XLM)</span>
                    </>
                  )}
                </button>
              )}
            </div>
          );
        })}
      </div>

      {latestReceipt && (
        <div className="p-4 bg-slate-950 border border-slate-800 rounded-xl">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold text-slate-300">Latest Cryptographic Receipt</span>
            <span className="text-[10px] font-mono text-emerald-400">VERIFIED</span>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs font-mono text-slate-400">
            <div>
              <span className="text-[10px] text-slate-600 block">RECEIPT ID</span>
              <span className="text-slate-300">{latestReceipt.receiptId}</span>
            </div>
            <div>
              <span className="text-[10px] text-slate-600 block">AMOUNT</span>
              <span className="text-amber-400">{latestReceipt.amountXlm} XLM</span>
            </div>
            <div>
              <span className="text-[10px] text-slate-600 block">HASH</span>
              <span className="text-slate-300 truncate block">{latestReceipt.hash}</span>
            </div>
            <div>
              <span className="text-[10px] text-slate-600 block">SIGNATURE</span>
              <span className="text-slate-300 truncate block">{latestReceipt.signatureStub}</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
