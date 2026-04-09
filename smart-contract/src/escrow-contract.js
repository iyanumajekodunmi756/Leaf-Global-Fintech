const StellarSdk = require('stellar-sdk');

class LeafEscrowContract {
  constructor(serverUrl = 'https://horizon-testnet.stellar.org') {
    this.server = new StellarSdk.Server(serverUrl);
    this.networkPassphrase = StellarSdk.Networks.TESTNET;
  }

  /**
   * Create an escrow account for secure fund holding
   */
  async createEscrowAccount(funderAccount, escrowPublicKey, amount) {
    try {
      const account = await this.server.loadAccount(funderAccount.publicKey());
      
      const transaction = new StellarSdk.TransactionBuilder(account, {
        fee: StellarSdk.BASE_FEE,
        networkPassphrase: this.networkPassphrase,
      })
        .addOperation(StellarSdk.Operation.createAccount({
          destination: escrowPublicKey,
          startingBalance: amount,
        }))
        .addOperation(StellarSdk.Operation.setOptions({
          destination: escrowPublicKey,
          masterWeight: 0,
          lowThreshold: 1,
          medThreshold: 1,
          highThreshold: 1,
          signer: {
            ed25519PublicKey: funderAccount.publicKey(),
            weight: 1,
          },
        }))
        .setTimeout(30)
        .build();

      transaction.sign(funderAccount);
      return transaction;
    } catch (error) {
      throw new Error(`Failed to create escrow account: ${error.message}`);
    }
  }

  /**
   * Create multi-signature escrow with release conditions
   */
  async createMultiSigEscrow(funderAccount, escrowPublicKey, releaseSigners, amount) {
    try {
      const account = await this.server.loadAccount(funderAccount.publicKey());
      
      let transaction = new StellarSdk.TransactionBuilder(account, {
        fee: StellarSdk.BASE_FEE,
        networkPassphrase: this.networkPassphrase,
      })
        .addOperation(StellarSdk.Operation.createAccount({
          destination: escrowPublicKey,
          startingBalance: amount,
        }));

      // Add multiple signers for release conditions
      releaseSigners.forEach(signer => {
        transaction = transaction.addOperation(StellarSdk.Operation.setOptions({
          destination: escrowPublicKey,
          signer: {
            ed25519PublicKey: signer.publicKey,
            weight: 1,
          },
        }));
      });

      // Set thresholds
      transaction = transaction
        .addOperation(StellarSdk.Operation.setOptions({
          destination: escrowPublicKey,
          masterWeight: 0,
          lowThreshold: releaseSigners.length,
          medThreshold: releaseSigners.length,
          highThreshold: releaseSigners.length,
        }))
        .setTimeout(30)
        .build();

      transaction.sign(funderAccount);
      return transaction;
    } catch (error) {
      throw new Error(`Failed to create multi-sig escrow: ${error.message}`);
    }
  }

  /**
   * Release funds from escrow with proper authorization
   */
  async releaseEscrowFunds(escrowAccount, recipientAddress, amount, assetCode = 'XLM', issuerPublicKey = null) {
    try {
      const account = await this.server.loadAccount(escrowAccount.publicKey());
      
      let asset;
      if (assetCode === 'XLM') {
        asset = StellarSdk.Asset.native();
      } else {
        asset = new StellarSdk.Asset(assetCode, issuerPublicKey);
      }

      const transaction = new StellarSdk.TransactionBuilder(account, {
        fee: StellarSdk.BASE_FEE,
        networkPassphrase: this.networkPassphrase,
      })
        .addOperation(StellarSdk.Operation.payment({
          destination: recipientAddress,
          asset: asset,
          amount: amount.toString(),
        }))
        .setTimeout(30)
        .build();

      return transaction;
    } catch (error) {
      throw new Error(`Failed to release escrow funds: ${error.message}`);
    }
  }

  /**
   * Create time-locked escrow with automatic release
   */
  async createTimeLockedEscrow(funderAccount, escrowPublicKey, recipientAddress, releaseTime, amount) {
    try {
      const account = await this.server.loadAccount(funderAccount.publicKey());
      
      const transaction = new StellarSdk.TransactionBuilder(account, {
        fee: StellarSdk.BASE_FEE,
        networkPassphrase: this.networkPassphrase,
        timebounds: {
          minTime: 0,
          maxTime: releaseTime,
        },
      })
        .addOperation(StellarSdk.Operation.createAccount({
          destination: escrowPublicKey,
          startingBalance: amount,
        }))
        .addOperation(StellarSdk.Operation.setOptions({
          destination: escrowPublicKey,
          masterWeight: 0,
          lowThreshold: 1,
          medThreshold: 1,
          highThreshold: 1,
          signer: {
            ed25519PublicKey: funderAccount.publicKey(),
            weight: 1,
          },
        }))
        .addOperation(StellarSdk.Operation.precondition({
          timeBounds: {
            minTime: releaseTime,
            maxTime: Math.floor(Date.now() / 1000) + 86400, // 24 hours after release
          },
        }))
        .setTimeout(30)
        .build();

      transaction.sign(funderAccount);
      return transaction;
    } catch (error) {
      throw new Error(`Failed to create time-locked escrow: ${error.message}`);
    }
  }

  /**
   * Check escrow account status
   */
  async getEscrowStatus(escrowAccountId) {
    try {
      const account = await this.server.loadAccount(escrowAccountId);
      
      return {
        accountId: escrowAccountId,
        balances: account.balances,
        signers: account.signers,
        thresholds: account.thresholds,
        sequence: account.sequence,
      };
    } catch (error) {
      throw new Error(`Failed to get escrow status: ${error.message}`);
    }
  }

  /**
   * Submit escrow transaction
   */
  async submitEscrowTransaction(transaction) {
    try {
      const result = await this.server.submitTransaction(transaction);
      return result;
    } catch (error) {
      throw new Error(`Failed to submit escrow transaction: ${error.message}`);
    }
  }
}

module.exports = LeafEscrowContract;
