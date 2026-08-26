import { describe, it, expect } from 'vitest';
import {
  stroopsToXlm,
  xlmToStroops,
  isValidStellarPublicKey,
  generateEphemeralKeypair,
} from '../src/lib/stellar';

describe('Stellar Unit & Conversion Utilities', () => {
  it('correctly converts stroops to XLM', () => {
    expect(stroopsToXlm(10_000_000)).toBe('1.0000000');
    expect(stroopsToXlm(100)).toBe('0.0000100');
    expect(stroopsToXlm('5000000')).toBe('0.5000000');
    expect(stroopsToXlm(0)).toBe('0.0000000');
  });

  it('correctly converts XLM to stroops', () => {
    expect(xlmToStroops(1)).toBe(10_000_000);
    expect(xlmToStroops(0.5)).toBe(5_000_000);
    expect(xlmToStroops('0.00001')).toBe(100);
  });

  it('validates Stellar Ed25519 public keys', () => {
    const keypair = generateEphemeralKeypair();
    const pub = keypair.publicKey();
    expect(isValidStellarPublicKey(pub)).toBe(true);
    expect(isValidStellarPublicKey('invalid_address')).toBe(false);
    expect(isValidStellarPublicKey('0x1234567890abcdef')).toBe(false);
  });

  it('generates valid ephemeral keypair secrets and public keys', () => {
    const keypair = generateEphemeralKeypair();
    expect(keypair.publicKey().startsWith('G')).toBe(true);
    expect(keypair.secret().startsWith('S')).toBe(true);
  });
});
