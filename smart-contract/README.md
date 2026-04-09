# Leaf Global Fintech - Smart Contracts

Stellar blockchain smart contracts for the refugee wallet application.

## Overview
This module contains the core Stellar smart contracts for:
- Wallet creation and management
- Stablecoin issuance (LEAF token)
- Escrow services for secure fund holding
- Cross-border transfers

## Architecture

### Core Contracts
- **WalletContract.js** - Main wallet functionality
- **EscrowContract.js** - Escrow and multi-signature services

### Key Features
- **Multi-currency Support**: Handle XLM and custom stablecoins
- **Escrow Services**: Time-locked and multi-signature escrow
- **Security**: Multi-signature requirements for large transfers
- **Compliance**: Built-in KYC/AML hooks

## Setup

### Prerequisites
- Node.js 16+
- npm or yarn
- Stellar testnet account (for development)

### Installation
```bash
npm install
```

### Environment Configuration
```bash
cp .env.example .env
# Edit .env with your configuration
```

## Usage

### Deploy to Testnet
```bash
npm run deploy
```

### Run Tests
```bash
npm test
```

## Contract Functions

### WalletContract
- `createWallet()` - Create new user wallet
- `issueStablecoin()` - Issue LEAF tokens
- `createTrustline()` - Setup asset trustline
- `transferStablecoin()` - Transfer between users
- `getAccountBalance()` - Check wallet balance
- `getTransactionHistory()` - View transaction history

### EscrowContract
- `createEscrowAccount()` - Create simple escrow
- `createMultiSigEscrow()` - Multi-signature escrow
- `createTimeLockedEscrow()` - Time-locked funds
- `releaseEscrowFunds()` - Release escrowed funds
- `getEscrowStatus()` - Check escrow status

## Security Considerations
- All transactions require proper signing
- Multi-signature for large amounts (>1000 LEAF)
- Time-locked escrow for disputed funds
- Regular security audits recommended

## Testing
The test suite covers:
- Wallet creation and funding
- Token issuance and transfers
- Escrow creation and release
- Error handling and edge cases

## Deployment
- **Testnet**: Automatic deployment via friendbot
- **Mainnet**: Manual account funding required
- **Production**: Multi-signature setup for issuer accounts

## API Integration
These contracts integrate with the backend API through:
- RESTful endpoints for wallet operations
- Webhook notifications for transactions
- Real-time balance updates
