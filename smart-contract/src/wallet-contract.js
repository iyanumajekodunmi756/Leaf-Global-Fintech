const StellarSdk = require('stellar-sdk');

class LeafWalletContract {
  constructor(serverUrl = 'https://horizon-testnet.stellar.org') {
    this.server = new StellarSdk.Server(serverUrl);
    this.networkPassphrase = StellarSdk.Networks.TESTNET;
  }

  /**
   * Create a new wallet account for a refugee user
   */
  async createWallet(userPublicKey, initialBalance = '1.5') {
    try {
      const account = await this.server.loadAccount(userPublicKey);
      
      const transaction = new StellarSdk.TransactionBuilder(account, {
        fee: StellarSdk.BASE_FEE,
        networkPassphrase: this.networkPassphrase,
      })
        .addOperation(StellarSdk.Operation.createAccount({
          destination: userPublicKey,
          startingBalance: initialBalance,
        }))
        .setTimeout(30)
        .build();

      return transaction;
    } catch (error) {
      throw new Error(`Failed to create wallet: ${error.message}`);
    }
  }

  /**
   * Issue stablecoin token (USDC equivalent) for local currency deposit
   */
  async issueStablecoin(issuerAccount, recipientAddress, amount, assetCode = 'LEAF') {
    try {
      const leafAsset = new StellarSdk.Asset(assetCode, issuerAccount.publicKey());
      
      const account = await this.server.loadAccount(issuerAccount.publicKey());
      
      const transaction = new StellarSdk.TransactionBuilder(account, {
        fee: StellarSdk.BASE_FEE,
        networkPassphrase: this.networkPassphrase,
      })
        .addOperation(StellarSdk.Operation.payment({
          destination: recipientAddress,
          asset: leafAsset,
          amount: amount.toString(),
        }))
        .setTimeout(30)
        .build();

      transaction.sign(issuerAccount);
      return transaction;
    } catch (error) {
      throw new Error(`Failed to issue stablecoin: ${error.message}`);
    }
  }

  /**
   * Create trustline for stablecoin asset
   */
  async createTrustline(userAccount, issuerPublicKey, assetCode = 'LEAF') {
    try {
      const leafAsset = new StellarSdk.Asset(assetCode, issuerPublicKey);
      
      const account = await this.server.loadAccount(userAccount.publicKey());
      
      const transaction = new StellarSdk.TransactionBuilder(account, {
        fee: StellarSdk.BASE_FEE,
        networkPassphrase: this.networkPassphrase,
      })
        .addOperation(StellarSdk.Operation.changeTrust({
          asset: leafAsset,
          limit: '1000000',
        }))
        .setTimeout(30)
        .build();

      transaction.sign(userAccount);
      return transaction;
    } catch (error) {
      throw new Error(`Failed to create trustline: ${error.message}`);
    }
  }

  /**
   * Transfer stablecoin between users
   */
  async transferStablecoin(fromAccount, toAddress, amount, issuerPublicKey, assetCode = 'LEAF') {
    try {
      const leafAsset = new StellarSdk.Asset(assetCode, issuerPublicKey);
      
      const account = await this.server.loadAccount(fromAccount.publicKey());
      
      const transaction = new StellarSdk.TransactionBuilder(account, {
        fee: StellarSdk.BASE_FEE,
        networkPassphrase: this.networkPassphrase,
      })
        .addOperation(StellarSdk.Operation.payment({
          destination: toAddress,
          asset: leafAsset,
          amount: amount.toString(),
        }))
        .setTimeout(30)
        .build();

      transaction.sign(fromAccount);
      return transaction;
    } catch (error) {
      throw new Error(`Failed to transfer stablecoin: ${error.message}`);
    }
  }

  /**
   * Get account balance and assets
   */
  async getAccountBalance(accountId) {
    try {
      const account = await this.server.loadAccount(accountId);
      const balances = account.balances.map(balance => ({
        asset_type: balance.asset_type,
        asset_code: balance.asset_code || 'XLM',
        balance: balance.balance,
        limit: balance.limit,
      }));
      
      return {
        accountId,
        balances,
        sequence: account.sequence,
      };
    } catch (error) {
      throw new Error(`Failed to get account balance: ${error.message}`);
    }
  }

  /**
   * Get transaction history for an account
   */
  async getTransactionHistory(accountId, limit = 10) {
    try {
      const transactions = await this.server
        .transactions()
        .forAccount(accountId)
        .order('desc')
        .limit(limit)
        .call();

      return transactions.records.map(tx => ({
        id: tx.id,
        hash: tx.hash,
        created_at: tx.created_at,
        source_account: tx.source_account,
        successful: tx.successful,
        fee_paid: tx.fee_paid,
      }));
    } catch (error) {
      throw new Error(`Failed to get transaction history: ${error.message}`);
    }
  }

  /**
   * Submit transaction to Stellar network
   */
  async submitTransaction(transaction) {
    try {
      const result = await this.server.submitTransaction(transaction);
      return result;
    } catch (error) {
      throw new Error(`Failed to submit transaction: ${error.message}`);
    }
  }
}

module.exports = LeafWalletContract;
