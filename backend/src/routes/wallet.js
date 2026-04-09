const express = require('express');
const { body, validationResult } = require('express-validator');
const router = express.Router();
const walletController = require('../controllers/walletController');
const auth = require('../middleware/auth');

// Create new wallet
router.post('/create', auth, [
  body('currency').isIn(['USD', 'EUR', 'GBP', 'XLM']).withMessage('Invalid currency'),
  body('initialAmount').isFloat({ min: 0 }).withMessage('Initial amount must be positive'),
], walletController.createWallet);

// Get wallet balance
router.get('/balance', auth, walletController.getBalance);

// Get wallet transactions
router.get('/transactions', auth, walletController.getTransactions);

// Send funds
router.post('/send', auth, [
  body('recipientAddress').isLength({ min: 56, max: 56 }).withMessage('Invalid Stellar address'),
  body('amount').isFloat({ min: 0 }).withMessage('Amount must be positive'),
  body('currency').isIn(['XLM', 'LEAF']).withMessage('Invalid currency'),
  body('memo').optional().isLength({ max: 28 }).withMessage('Memo too long'),
], walletController.sendFunds);

// Receive funds (generate payment link)
router.post('/receive', auth, [
  body('amount').isFloat({ min: 0 }).withMessage('Amount must be positive'),
  body('currency').isIn(['XLM', 'LEAF']).withMessage('Invalid currency'),
], walletController.generatePaymentLink);

// Exchange currency
router.post('/exchange', auth, [
  body('fromCurrency').isIn(['XLM', 'LEAF', 'USD', 'EUR']).withMessage('Invalid source currency'),
  body('toCurrency').isIn(['XLM', 'LEAF', 'USD', 'EUR']).withMessage('Invalid target currency'),
  body('amount').isFloat({ min: 0 }).withMessage('Amount must be positive'),
], walletController.exchangeCurrency);

// Get exchange rates
router.get('/exchange-rates', walletController.getExchangeRates);

// Create trustline
router.post('/trustline', auth, [
  body('assetCode').isLength({ min: 1, max: 12 }).withMessage('Invalid asset code'),
  body('issuer').isLength({ min: 56, max: 56 }).withMessage('Invalid issuer address'),
], walletController.createTrustline);

// Get wallet details
router.get('/details', auth, walletController.getWalletDetails);

// Backup wallet
router.post('/backup', auth, walletController.backupWallet);

// Restore wallet
router.post('/restore', [
  body('backupCode').isLength({ min: 24 }).withMessage('Invalid backup code'),
], walletController.restoreWallet);

module.exports = router;
