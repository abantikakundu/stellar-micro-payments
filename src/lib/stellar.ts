import * as StellarSdk from '@stellar/stellar-sdk';

export const STELLAR_TESTNET_HORIZON = 'https://horizon-testnet.stellar.org';
export const STELLAR_TESTNET_PASSPHRASE = StellarSdk.Networks.TESTNET;
export const FRIENDBOT_URL = 'https://friendbot.stellar.org';

export const server = new StellarSdk.Horizon.Server(STELLAR_TESTNET_HORIZON);

export interface WalletAccount {
  publicKey: string;
  secretKey?: string;
  source: 'freighter' | 'generated' | 'imported';
}

export interface PaymentTransactionResult {
  successful: boolean;
  hash: string;
  ledger?: number;
  timestamp: string;
  sourceAccount: string;
  destinationAccount: string;
  amount: string;
  memo?: string;
  feePaidStroops?: string;
}

/**
 * Converts stroops (1/10,000,000 XLM) to XLM string
 */
export function stroopsToXlm(stroops: number | bigint | string): string {
  const num = typeof stroops === 'string' ? parseFloat(stroops) : Number(stroops);
  return (num / 10_000_000).toFixed(7);
}

/**
 * Converts XLM amount to stroops integer
 */
export function xlmToStroops(xlm: number | string): number {
  const num = typeof xlm === 'string' ? parseFloat(xlm) : xlm;
  return Math.round(num * 10_000_000);
}

/**
 * Generates a fresh random Stellar keypair for testnet experimentation
 */
export function generateEphemeralKeypair(): StellarSdk.Keypair {
  return StellarSdk.Keypair.random();
}

/**
 * Funds an account on the Stellar Testnet using Friendbot
 */
export async function fundWithFriendbot(publicKey: string): Promise<boolean> {
  try {
    const response = await fetch(`${FRIENDBOT_URL}?addr=${encodeURIComponent(publicKey)}`);
    return response.ok;
  } catch (err) {
    console.error('Failed to fund account via friendbot:', err);
    return false;
  }
}

/**
 * Fetches XLM balance for a given public key
 */
export async function getXlmBalance(publicKey: string): Promise<string> {
  try {
    const account = await server.loadAccount(publicKey);
    const nativeBalance = account.balances.find((b) => b.asset_type === 'native');
    return nativeBalance ? nativeBalance.balance : '0.0000000';
  } catch (err) {
    return '0.0000000';
  }
}

/**
 * Submits a micro-payment transaction using a secret key
 */
export async function sendMicroPayment({
  sourceSecretKey,
  destinationPublicKey,
  amountXlm,
  memoText,
}: {
  sourceSecretKey: string;
  destinationPublicKey: string;
  amountXlm: string;
  memoText?: string;
}): Promise<PaymentTransactionResult> {
  const sourceKeypair = StellarSdk.Keypair.fromSecret(sourceSecretKey);
  const account = await server.loadAccount(sourceKeypair.publicKey());

  let txBuilder = new StellarSdk.TransactionBuilder(account, {
    fee: StellarSdk.BASE_FEE,
    networkPassphrase: STELLAR_TESTNET_PASSPHRASE,
  }).addOperation(
    StellarSdk.Operation.payment({
      destination: destinationPublicKey,
      asset: StellarSdk.Asset.native(),
      amount: amountXlm,
    })
  );

  if (memoText) {
    txBuilder = txBuilder.addMemo(StellarSdk.Memo.text(memoText.slice(0, 28)));
  }

  const tx = txBuilder.setTimeout(30).build();
  tx.sign(sourceKeypair);

  const response = await server.submitTransaction(tx);

  return {
    successful: response.successful,
    hash: response.hash,
    ledger: response.ledger,
    timestamp: new Date().toISOString(),
    sourceAccount: sourceKeypair.publicKey(),
    destinationAccount: destinationPublicKey,
    amount: amountXlm,
    memo: memoText,
    feePaidStroops: (response as any).fee_charged?.toString() || '100',
  };
}

/**
 * Validates a Stellar Public Key format (G...)
 */
export function isValidStellarPublicKey(key: string): boolean {
  return StellarSdk.StrKey.isValidEd25519PublicKey(key);
}
