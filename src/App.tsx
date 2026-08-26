import { useState } from 'react';
import { WalletConnect } from './components/WalletConnect';
import { BalanceCard } from './components/BalanceCard';
import { PaymentStream } from './components/PaymentStream';
import { PayPerRequestDemo } from './components/PayPerRequestDemo';
import { TransactionHistory } from './components/TransactionHistory';
import { WalletAccount, PaymentTransactionResult } from './lib/stellar';
import { Zap, Sparkles, Github } from 'lucide-react';

export function App() {
  const [account, setAccount] = useState<WalletAccount | null>(null);
  const [activeTab, setActiveTab] = useState<'stream' | 'payperreq'>('stream');
  const [transactions, setTransactions] = useState<PaymentTransactionResult[]>([]);
  const [, setRefreshTrigger] = useState(0);

  const handlePaymentSuccess = (tx: PaymentTransactionResult) => {
    setTransactions((prev) => [tx, ...prev]);
    setRefreshTrigger((prev) => prev + 1);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col selection:bg-blue-500/30">
      {/* Top Navbar */}
      <header className="border-b border-slate-800/80 bg-slate-900/50 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-blue-600 to-indigo-500 flex items-center justify-center text-white shadow-lg shadow-blue-500/20">
              <Zap className="w-4 h-4" />
            </div>
            <div>
              <span className="font-bold text-sm sm:text-base text-white tracking-tight">Stellar Micro-Payments</span>
              <span className="ml-2 text-[10px] uppercase font-semibold px-2 py-0.5 rounded-full bg-blue-500/10 text-blue-400 border border-blue-500/20">
                Testnet
              </span>
            </div>
          </div>

          <div className="flex items-center space-x-4">
            <a
              href="https://github.com/abantikakundu/stellar-micro-payments"
              target="_blank"
              rel="noopener noreferrer"
              className="text-slate-400 hover:text-white transition flex items-center space-x-1.5 text-xs"
            >
              <Github className="w-4 h-4" />
              <span className="hidden sm:inline">GitHub</span>
            </a>
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-8 flex-1 w-full space-y-6">
        {/* Wallet Section */}
        <WalletConnect
          account={account}
          onConnect={setAccount}
          onDisconnect={() => setAccount(null)}
        />

        {account && (
          <>
            <BalanceCard
              account={account}
              onRefreshTrigger={() => setRefreshTrigger((prev) => prev + 1)}
            />

            {/* Navigation Tabs */}
            <div className="flex border-b border-slate-800 space-x-2">
              <button
                onClick={() => setActiveTab('stream')}
                className={`flex items-center space-x-2 px-4 py-2.5 text-xs font-semibold border-b-2 transition -mb-[1px] ${
                  activeTab === 'stream'
                    ? 'border-blue-500 text-blue-400'
                    : 'border-transparent text-slate-400 hover:text-slate-200'
                }`}
              >
                <Zap className="w-4 h-4" />
                <span>Payment Streaming Channel</span>
              </button>
              <button
                onClick={() => setActiveTab('payperreq')}
                className={`flex items-center space-x-2 px-4 py-2.5 text-xs font-semibold border-b-2 transition -mb-[1px] ${
                  activeTab === 'payperreq'
                    ? 'border-blue-500 text-blue-400'
                    : 'border-transparent text-slate-400 hover:text-slate-200'
                }`}
              >
                <Sparkles className="w-4 h-4" />
                <span>Pay-Per-Request Content Gate</span>
              </button>
            </div>

            {/* Tab Panes */}
            {activeTab === 'stream' ? (
              <PaymentStream
                account={account}
                onPaymentSuccess={handlePaymentSuccess}
              />
            ) : (
              <PayPerRequestDemo
                account={account}
                onPaymentSuccess={handlePaymentSuccess}
              />
            )}

            {/* Transaction Ledger */}
            <TransactionHistory transactions={transactions} />
          </>
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-800/80 py-6 text-center text-xs text-slate-500">
        <p>Built for Stellar Testnet Portfolio Showcase • Open-source under MIT License</p>
      </footer>
    </div>
  );
}

export default App;
