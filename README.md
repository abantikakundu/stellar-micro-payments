# stellar-micro-payments

High-throughput, sub-cent payment channel streaming and pay-per-request micro-monetization demonstration on the Stellar Testnet.

## Overview

Traditional payment gateways and high-fee blockchains make micro-transactions (fractions of a cent) economically impossible due to minimum transaction costs. **stellar-micro-payments** demonstrates how Stellar's low base fees (100 stroops = 0.00001 XLM) and sub-second finality can be combined with state-channel streaming and atomic API content paywalls.

This application provides an interactive interface for:
1. Continuous per-second payment streaming between sender and receiver.
2. Pay-per-request content gates (metered API access without upfront subscriptions).
3. Live transaction ledger inspection with Stellar Horizon and Stellar Expert verification.

## Features

- **Continuous Payment Streaming**: Real-time micro-accrual with state channels and atomic on-chain settlement.
- **Pay-Per-Request Content Gate**: Zero-friction micro-payments (0.0005–0.001 XLM) unlocking premium resources.
- **Instant Testnet Account Provisioning**: Automated ephemeral keypair generation pre-funded with 10,000 test XLM via Friendbot.
- **Secret Key Import**: Direct connection support for existing Stellar Testnet accounts.
- **Live Transaction Ledger**: Real-time transaction hash tracking, fee calculation, and direct Stellar Expert explorer links.
- **Cryptographic Receipts**: Off-chain verifiable payment receipts for metering auditing before on-chain settlement.

## Architecture

```
┌──────────────────────────────────────────────────────────┐
│                   React + TypeScript UI                  │
├─────────────────────────────┬────────────────────────────┤
│  Payment Stream Channel     │  Pay-Per-Request Monetizer │
├─────────────────────────────┴────────────────────────────┤
│                   Stellar SDK Client                     │
│    (TransactionBuilder, Keypairs, Horizon Server)       │
└──────────────┬────────────────────────────┬──────────────┘
               │                            │
               ▼                            ▼
┌──────────────────────────────┐  ┌────────────────────────┐
│   Stellar Testnet Horizon    │  │  Friendbot Faucet API  │
│   (https://horizon-testnet)  │  │  (Instant Test XLM)    │
└──────────────────────────────┘  └────────────────────────┘
```

- **Frontend**: React 18, TypeScript, Tailwind CSS, Lucide Icons, Vite.
- **Blockchain / Network**: Stellar Testnet (`https://horizon-testnet.stellar.org`).
- **Core Libraries**: `@stellar/stellar-sdk` for transaction building, Ed25519 signing, and Horizon RPC communication.

## Privacy & Security Model

- **Public Information**: All settled payments, transaction hashes, source/destination public keys, and ledger timestamps are recorded immutably on the public Stellar Testnet ledger.
- **Client-Side Key Safety**: Ephemeral private keys and imported secret keys are kept strictly in browser memory and are never transmitted to any central backend server.
- **Cryptographic Verification**: Payment receipts contain hashed payloads (`sender:recipient:amount:sequence:timestamp`) signed client-side to ensure non-repudiation during state channel settlements.

## Tech Stack

- **Framework**: React 18 (TypeScript) + Vite 6
- **Styling**: Tailwind CSS
- **Blockchain SDK**: `@stellar/stellar-sdk` v13
- **Testing**: Vitest
- **Icons**: Lucide React

## Getting Started

### Prerequisites

- Node.js >= 18.0.0
- npm or yarn

### Installation

```bash
# Clone repository
git clone https://github.com/abantikakundu/stellar-micro-payments.git
cd stellar-micro-payments

# Install dependencies
npm install
```

### Running Locally

```bash
npm run dev
```
Open [http://localhost:5173](http://localhost:5173) in your browser.

## Testing

Run the automated Vitest test suite covering unit conversions, keypair validation, stream calculation engine, and receipt verification:

```bash
npm test
```

## Deployment

Build the production bundle:

```bash
npm run build
```

The output in `dist/` can be deployed directly to Vercel, Netlify, or GitHub Pages.

## License

This project is licensed under the [MIT License](LICENSE).
