import { describe, it, expect } from 'vitest';
import {
  createMicroPaymentReceipt,
  calculateStreamProgress,
  verifyReceipt,
  StreamChannelState,
} from '../src/lib/micropayments';

describe('Micro-Payment Channel & Receipt Engine', () => {
  it('creates valid cryptographically hashed receipts', () => {
    const sender = 'GB6NVEN5HSUBKMYCE5ZOWSK5RGEInsightsM7M3TXM23DUSL4PZ3F';
    const recipient = 'GA7QYNF7SOWQ3GLR2BGMZEHXAVIRZA4KVWLTJJFC7MGXUA74P7UJVTHZ';
    const receipt = createMicroPaymentReceipt(sender, recipient, '0.005', 1);

    expect(receipt.sender).toBe(sender);
    expect(receipt.recipient).toBe(recipient);
    expect(receipt.amountXlm).toBe('0.005');
    expect(receipt.receiptId.startsWith('rcpt_')).toBe(true);
    expect(receipt.hash.startsWith('0x')).toBe(true);
    expect(receipt.signatureStub.includes('sig_ed25519')).toBe(true);
  });

  it('verifies receipt integrity correctly', () => {
    const validReceipt = createMicroPaymentReceipt('G1...', 'G2...', '0.001', 1);
    expect(verifyReceipt(validReceipt)).toBe(true);

    const invalidReceipt = { ...validReceipt, amountXlm: '-5' };
    expect(verifyReceipt(invalidReceipt)).toBe(false);
  });

  it('calculates streaming progress incrementally', () => {
    const start = 1000000;
    const channel: StreamChannelState = {
      id: 'chan_test',
      sender: 'G1',
      recipient: 'G2',
      ratePerSecondXlm: 0.01,
      totalAllocatedXlm: 0.10,
      totalStreamedXlm: 0,
      status: 'streaming',
      startTime: start,
      lastTickTime: start,
    };

    // 2 seconds later
    const progress = calculateStreamProgress(channel, start + 2000);
    expect(progress.newStreamedAmount).toBeCloseTo(0.02, 4);
    expect(progress.isDepleted).toBe(false);

    // 15 seconds later (past cap 0.10)
    const depletedProgress = calculateStreamProgress(channel, start + 15000);
    expect(depletedProgress.newStreamedAmount).toBe(0.10);
    expect(depletedProgress.isDepleted).toBe(true);
  });
});
