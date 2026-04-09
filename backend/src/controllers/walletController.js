const StellarSdk = require('stellar-sdk');
const { validationResult } = require('express-validator');
const winston = require('winston');
const LeafWalletContract = require('../services/walletService');
const User = require('../models/User');
const Transaction = require('../models/Transaction');

const logger = winston.createLogger({
  level: 'info',
  format: winston.format.json(),
  transports: [new winston.transports.Console()]
});

class WalletController {
  constructor() {
    this.walletService = new LeafWalletContract();
    this.server = new StellarSdk.Server(process.env.STELLAR_HORIZON_URL);
  }

  async createWallet(req, res) {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const { currency, initialAmount } = req.body;
      const userId = req.user.id;

      // Generate new Stellar keypair
      const keypair = StellarSdk.Keypair.random();
      const publicKey = keypair.publicKey();
      const secretKey = keypair.secret();

      // Create wallet in database
      const wallet = await User.createWallet(userId, {
        publicKey,
        secretKey: this.encryptSecret(secretKey),
        currency,
        initialAmount
      });

      // Fund account on testnet (in production, use proper funding)
      if (process.env.STELLAR_NETWORK === 'testnet') {
        try {
          await StellarSdk.Friendbot.friendbot(publicKey);
          logger.info(`Testnet account funded: ${publicKey}`);
        } catch (error) {
          logger.warn(`Testnet funding failed for ${publicKey}: ${error.message}`);
        }
      }

      res.status(201).json({
        success: true,
        wallet: {
          publicKey,
          currency,
          balance: '0.0000000',
          status: 'created'
        }
      });

    } catch (error) {
      logger.error('Create wallet error:', error);
      res.status(500).json({ error: 'Failed to create wallet' });
    }
  }

  async getBalance(req, res) {
    try {
      const userId = req.user.id;
      const wallet = await User.getWallet(userId);

      if (!wallet) {
        return res.status(404).json({ error: 'Wallet not found' });
      }

      const balance = await this.walletService.getAccountBalance(wallet.public_key);
      
      res.json({
        success: true,
        balance: balance.balances,
        accountId: wallet.public_key
      });

    } catch (error) {
      logger.error('Get balance error:', error);
      res.status(500).json({ error: 'Failed to get balance' });
    }
  }

  async getTransactions(req, res) {
    try {
      const userId = req.user.id;
      const { limit = 10, offset = 0 } = req.query;
      
      const wallet = await User.getWallet(userId);
      if (!wallet) {
        return res.status(404).json({ error: 'Wallet not found' });
      }

      const transactions = await this.walletService.getTransactionHistory(
        wallet.public_key, 
        parseInt(limit)
      );

      res.json({
        success: true,
        transactions,
        pagination: {
          limit: parseInt(limit),
          offset: parseInt(offset)
        }
      });

    } catch (error) {
      logger.error('Get transactions error:', error);
      res.status(500).json({ error: 'Failed to get transactions' });
    }
  }

  async sendFunds(req, res) {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const { recipientAddress, amount, currency, memo } = req.body;
      const userId = req.user.id;

      const wallet = await User.getWallet(userId);
      if (!wallet) {
        return res.status(404).json({ error: 'Wallet not found' });
      }

      const keypair = StellarSdk.Keypair.fromSecret(this.decryptSecret(wallet.secret_key));
      
      let transaction;
      if (currency === 'XLM') {
        // Handle XLM transfer
        transaction = await this.walletService.transferXLM(
          keypair,
          recipientAddress,
          amount,
          memo
        );
      } else {
        // Handle stablecoin transfer
        transaction = await this.walletService.transferStablecoin(
          keypair,
          recipientAddress,
          amount,
          process.env.ISSUER_PUBLIC_KEY,
          currency
        );
      }

      const result = await this.walletService.submitTransaction(transaction);

      // Record transaction in database
      await Transaction.create({
        userId,
        type: 'send',
        amount,
        currency,
        recipientAddress,
        transactionHash: result.hash,
        memo,
        status: 'completed'
      });

      res.json({
        success: true,
        transaction: {
          hash: result.hash,
          amount,
          currency,
          recipientAddress,
          status: 'completed'
        }
      });

    } catch (error) {
      logger.error('Send funds error:', error);
      res.status(500).json({ error: 'Failed to send funds' });
    }
  }

  async generatePaymentLink(req, res) {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const { amount, currency } = req.body;
      const userId = req.user.id;
      
      const wallet = await User.getWallet(userId);
      if (!wallet) {
        return res.status(404).json({ error: 'Wallet not found' });
      }

      const paymentLink = `stellar:${wallet.public_key}?amount=${amount}&asset=${currency}&memo=leaf_payment_${Date.now()}`;

      res.json({
        success: true,
        paymentLink,
        qrCode: `https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(paymentLink)}`
      });

    } catch (error) {
      logger.error('Generate payment link error:', error);
      res.status(500).json({ error: 'Failed to generate payment link' });
    }
  }

  async exchangeCurrency(req, res) {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const { fromCurrency, toCurrency, amount } = req.body;
      const userId = req.user.id;

      // Get exchange rate
      const exchangeRate = await this.getExchangeRate(fromCurrency, toCurrency);
      const convertedAmount = (amount * exchangeRate).toFixed(7);

      // In a real implementation, this would integrate with a DEX or exchange
      // For now, we'll simulate the exchange
      res.json({
        success: true,
        exchange: {
          from: { currency: fromCurrency, amount },
          to: { currency: toCurrency, amount: convertedAmount },
          rate: exchangeRate,
          fee: '0.001' // 0.1% fee
        }
      });

    } catch (error) {
      logger.error('Exchange currency error:', error);
      res.status(500).json({ error: 'Failed to exchange currency' });
    }
  }

  async getExchangeRates(req, res) {
    try {
      const rates = await this.getAllExchangeRates();
      res.json({
        success: true,
        rates,
        timestamp: new Date().toISOString()
      });

    } catch (error) {
      logger.error('Get exchange rates error:', error);
      res.status(500).json({ error: 'Failed to get exchange rates' });
    }
  }

  async createTrustline(req, res) {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const { assetCode, issuer } = req.body;
      const userId = req.user.id;

      const wallet = await User.getWallet(userId);
      if (!wallet) {
        return res.status(404).json({ error: 'Wallet not found' });
      }

      const keypair = StellarSdk.Keypair.fromSecret(this.decryptSecret(wallet.secret_key));
      
      const transaction = await this.walletService.createTrustline(
        keypair,
        issuer,
        assetCode
      );

      const result = await this.walletService.submitTransaction(transaction);

      res.json({
        success: true,
        transaction: {
          hash: result.hash,
          assetCode,
          issuer,
          status: 'completed'
        }
      });

    } catch (error) {
      logger.error('Create trustline error:', error);
      res.status(500).json({ error: 'Failed to create trustline' });
    }
  }

  async getWalletDetails(req, res) {
    try {
      const userId = req.user.id;
      const wallet = await User.getWallet(userId);

      if (!wallet) {
        return res.status(404).json({ error: 'Wallet not found' });
      }

      const balance = await this.walletService.getAccountBalance(wallet.public_key);
      
      res.json({
        success: true,
        wallet: {
          publicKey: wallet.public_key,
          currency: wallet.currency,
          createdAt: wallet.created_at,
          balances: balance.balances
        }
      });

    } catch (error) {
      logger.error('Get wallet details error:', error);
      res.status(500).json({ error: 'Failed to get wallet details' });
    }
  }

  async backupWallet(req, res) {
    try {
      const userId = req.user.id;
      const wallet = await User.getWallet(userId);

      if (!wallet) {
        return res.status(404).json({ error: 'Wallet not found' });
      }

      // Generate backup phrase (simplified - in production use proper mnemonic)
      const backupCode = this.generateBackupCode(wallet.public_key, wallet.secret_key);

      res.json({
        success: true,
        backupCode,
        instructions: 'Save this backup code safely. It can be used to restore your wallet.'
      });

    } catch (error) {
      logger.error('Backup wallet error:', error);
      res.status(500).json({ error: 'Failed to backup wallet' });
    }
  }

  async restoreWallet(req, res) {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const { backupCode } = req.body;
      const userId = req.user.id;

      const { publicKey, secretKey } = this.decodeBackupCode(backupCode);

      // Verify the restored account exists on Stellar
      try {
        await this.server.loadAccount(publicKey);
      } catch (error) {
        return res.status(400).json({ error: 'Wallet account not found on Stellar network' });
      }

      // Update user's wallet in database
      await User.updateWallet(userId, {
        publicKey,
        secretKey: this.encryptSecret(secretKey)
      });

      res.json({
        success: true,
        wallet: {
          publicKey,
          restored: true
        }
      });

    } catch (error) {
      logger.error('Restore wallet error:', error);
      res.status(500).json({ error: 'Failed to restore wallet' });
    }
  }

  // Helper methods
  encryptSecret(secret) {
    const CryptoJS = require('crypto-js');
    return CryptoJS.AES.encrypt(secret, process.env.ENCRYPTION_KEY).toString();
  }

  decryptSecret(encryptedSecret) {
    const CryptoJS = require('crypto-js');
    const bytes = CryptoJS.AES.decrypt(encryptedSecret, process.env.ENCRYPTION_KEY);
    return bytes.toString(CryptoJS.enc.Utf8);
  }

  generateBackupCode(publicKey, secretKey) {
    const data = `${publicKey}:${secretKey}`;
    return Buffer.from(data).toString('base64');
  }

  decodeBackupCode(backupCode) {
    const data = Buffer.from(backupCode, 'base64').toString();
    const [publicKey, secretKey] = data.split(':');
    return { publicKey, secretKey };
  }

  async getExchangeRate(fromCurrency, toCurrency) {
    // Simplified exchange rate calculation
    // In production, integrate with real exchange rate APIs
    const rates = {
      'XLM-USD': 0.1,
      'USD-XLM': 10,
      'LEAF-USD': 1.0,
      'USD-LEAF': 1.0,
      'XLM-LEAF': 0.1,
      'LEAF-XLM': 10
    };
    
    return rates[`${fromCurrency}-${toCurrency}`] || 1.0;
  }

  async getAllExchangeRates() {
    return {
      'XLM-USD': 0.1,
      'USD-XLM': 10,
      'LEAF-USD': 1.0,
      'USD-LEAF': 1.0,
      'XLM-LEAF': 0.1,
      'LEAF-XLM': 10
    };
  }
}

module.exports = new WalletController();
