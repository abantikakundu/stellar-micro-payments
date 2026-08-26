/**
 * Micro-payment Channel & Pay-Per-Request State Engine
 */

export interface PaymentReceipt {
  receiptId: string;
  sender: string;
  recipient: string;
  amountXlm: string;
  sequence: number;
  timestamp: number;
  hash: string;
  signatureStub: string;
}

export interface StreamChannelState {
  id: string;
  sender: string;
  recipient: string;
  ratePerSecondXlm: number;
  totalAllocatedXlm: number;
  totalStreamedXlm: number;
  status: 'idle' | 'streaming' | 'paused' | 'settled';
  startTime?: number;
  lastTickTime?: number;
}

/**
 * Generates a mock/hash receipt for off-chain micro-metering before on-chain settlement
 */
export function createMicroPaymentReceipt(
  sender: string,
  recipient: string,
  amountXlm: string,
  sequence: number
): PaymentReceipt {
  const timestamp = Date.now();
  const rawPayload = `${sender}:${recipient}:${amountXlm}:${sequence}:${timestamp}`;
  
  // Simple hash representation for demonstration
  let hashNum = 0;
  for (let i = 0; i < rawPayload.length; i++) {
    hashNum = (hashNum << 5) - hashNum + rawPayload.charCodeAt(i);
    hashNum |= 0;
  }
  const hash = Math.abs(hashNum).toString(16).padStart(8, '0');

  return {
    receiptId: `rcpt_${Math.random().toString(36).substring(2, 9)}`,
    sender,
    recipient,
    amountXlm,
    sequence,
    timestamp,
    hash: `0x${hash}`,
    signatureStub: `sig_ed25519_${hash}_valid`,
  };
}

/**
 * Calculates current accumulated streaming total
 */
export function calculateStreamProgress(
  currentState: StreamChannelState,
  currentTimeMs: number
): { newStreamedAmount: number; isDepleted: boolean } {
  if (currentState.status !== 'streaming' || !currentState.lastTickTime) {
    return {
      newStreamedAmount: currentState.totalStreamedXlm,
      isDepleted: currentState.totalStreamedXlm >= currentState.totalAllocatedXlm,
    };
  }

  const elapsedSeconds = (currentTimeMs - currentState.lastTickTime) / 1000;
  const incrementalAmount = elapsedSeconds * currentState.ratePerSecondXlm;
  const prospectiveTotal = currentState.totalStreamedXlm + incrementalAmount;

  if (prospectiveTotal >= currentState.totalAllocatedXlm) {
    return {
      newStreamedAmount: currentState.totalAllocatedXlm,
      isDepleted: true,
    };
  }

  return {
    newStreamedAmount: prospectiveTotal,
    isDepleted: false,
  };
}

/**
 * Verifies a payment receipt integrity
 */
export function verifyReceipt(receipt: PaymentReceipt): boolean {
  if (!receipt.sender || !receipt.recipient || !receipt.amountXlm) {
    return false;
  }
  const amount = parseFloat(receipt.amountXlm);
  return !isNaN(amount) && amount > 0 && receipt.hash.startsWith('0x');
}
