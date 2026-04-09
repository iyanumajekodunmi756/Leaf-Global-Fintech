const StellarSdk = require('stellar-sdk');
const LeafWalletContract = require('../../smart-contract/src/wallet-contract');
const LeafEscrowContract = require('../../smart-contract/src/escrow-contract');

class WalletService {
  constructor() {
    this.server = new StellarSdk.Server(process.env.STELLAR_HORIZON_URL);
    this.networkPassphrase = process.env.STELLAR_NETWORK === 'mainnet' 
      ? StellarSdk.Networks.PUBLIC 
      : StellarSdk.Networks.TESTNET;
    
    this.walletContract = new LeafWalletContract(process.env.STELLAR_HORIZON_URL);
    this.escrowContract = new LeafEscrowContract(process.env.STELLAR_HORIZON_URL);
  }

  async transferXLM(fromKeypair, toAddress, amount, memo = null) {
    try {
      const account = await this.server.loadAccount(fromKeypair.publicKey());
      
      let transaction = new StellarSdk.TransactionBuilder(account, {
        fee: StellarSdk.BASE_FEE,
        networkPassphrase: this.networkPassphrase,
      });

      if (memo) {
        transaction = transaction.addMemo(StellarSdk.Memo.text(memo));
      }

      transaction = transaction
        .addOperation(StellarSdk.Operation.payment({
          destination: toAddress,
          asset: StellarSdk.Asset.native(),
          amount: amount.toString(),
        }))
        .setTimeout(30)
        .build();

      transaction.sign(fromKeypair);
      return transaction;
    } catch (error) {
      throw new Error(`XLM transfer failed: ${error.message}`);
    }
  }

  async createMultiSigTransaction(fromKeypair, operations, requiredSignatures = 2) {
    try {
      const account = await this.server.loadAccount(fromKeypair.publicKey());
      
      const transaction = new StellarSdk.TransactionBuilder(account, {
        fee: operations.length * StellarSdk.BASE_FEE,
        networkPassphrase: this.networkPassphrase,
      });

      operations.forEach(op => {
        transaction.addOperation(op);
      });

      return transaction
        .setTimeout(30)
        .build();
    } catch (error) {
      throw new Error(`Multi-sig transaction creation failed: ${error.message}`);
    }
  }

  async createEscrowForTransfer(senderKeypair, recipientAddress, amount, releaseTime) {
    try {
      // Generate escrow account
      const escrowKeypair = StellarSdk.Keypair.random();
      
      // Create escrow account
      const createEscrowTx = await this.escrowContract.createEscrowAccount(
        senderKeypair,
        escrowKeypair.publicKey(),
        amount
      );

      // Fund escrow and set up release conditions
      await this.walletContract.submitTransaction(createEscrowTx);

      return {
        escrowAccountId: escrowKeypair.publicKey(),
        escrowSecret: escrowKeypair.secret(),
        releaseTime,
        amount
      };
    } catch (error) {
      throw new Error(`Escrow creation failed: ${error.message}`);
    }
  }

  async batchTransfer(fromKeypair, transfers) {
    try {
      const account = await this.server.loadAccount(fromKeypair.publicKey());
      
      const transaction = new StellarSdk.TransactionBuilder(account, {
        fee: transfers.length * StellarSdk.BASE_FEE,
        networkPassphrase: this.networkPassphrase,
      });

      transfers.forEach(transfer => {
        const asset = transfer.assetCode === 'XLM' 
          ? StellarSdk.Asset.native()
          : new StellarSdk.Asset(transfer.assetCode, transfer.issuer);

        transaction.addOperation(StellarSdk.Operation.payment({
          destination: transfer.address,
          asset: asset,
          amount: transfer.amount.toString(),
        }));
      });

      const tx = transaction
        .setTimeout(30)
        .build();

      tx.sign(fromKeypair);
      return tx;
    } catch (error) {
      throw new Error(`Batch transfer failed: ${error.message}`);
    }
  }

  async getAccountInfo(accountId) {
    try {
      const account = await this.server.loadAccount(accountId);
      
      return {
        accountId,
        sequence: account.sequence,
        balances: account.balances,
        signers: account.signers,
        thresholds: account.thresholds,
        flags: account.flags,
        subentries: account.subentries,
        lastModifiedLedger: account.last_modified_ledger,
        inflationDestination: account.inflation_destination
      };
    } catch (error) {
      throw new Error(`Failed to get account info: ${error.message}`);
    }
  }

  async streamTransactions(accountId, callback) {
    try {
      const es = this.server.transactions()
        .forAccount(accountId)
        .cursor('now')
        .stream({
          onmessage: (transaction) => {
            callback(transaction);
          },
          onerror: (error) => {
            console.error('Stream error:', error);
          }
        });

      return es;
    } catch (error) {
      throw new Error(`Failed to stream transactions: ${error.message}`);
    }
  }

  async validateAddress(address) {
    try {
      StellarSdk.StrKey.decodeEd25519PublicKey(address);
      return true;
    } catch (error) {
      return false;
    }
  }

  async estimateTransactionFee(operations) {
    try {
      const baseFee = await this.server.fetchBaseFee();
      return {
        baseFee: baseFee.fee_rate,
        totalFee: operations.length * baseFee.fee_rate,
        recommendedFee: operations.length * StellarSdk.BASE_FEE
      };
    } catch (error) {
      throw new Error(`Failed to estimate fee: ${error.message}`);
    }
  }

  async getNetworkInfo() {
    try {
      const latestLedger = await this.server.ledgers().order('desc').limit(1).call();
      
      return {
        horizonUrl: process.env.STELLAR_HORIZON_URL,
        network: process.env.STELLAR_NETWORK,
        latestLedger: latestLedger.records[0].sequence,
        baseFee: StellarSdk.BASE_FEE,
        networkPassphrase: this.networkPassphrase
      };
    } catch (error) {
      throw new Error(`Failed to get network info: ${error.message}`);
    }
  }

  async createPathPayment(fromKeypair, destination, sendAsset, destAsset, sendMax, destAmount) {
    try {
      const account = await this.server.loadAccount(fromKeypair.publicKey());
      
      const sendStellarAsset = sendAsset === 'XLM' 
        ? StellarSdk.Asset.native()
        : new StellarSdk.Asset(sendAsset.code, sendAsset.issuer);

      const destStellarAsset = destAsset === 'XLM'
        ? StellarSdk.Asset.native()
        : new StellarSdk.Asset(destAsset.code, destAsset.issuer);

      const transaction = new StellarSdk.TransactionBuilder(account, {
        fee: StellarSdk.BASE_FEE,
        networkPassphrase: this.networkPassphrase,
      })
        .addOperation(StellarSdk.Operation.pathPayment({
          destination: destination,
          sendAsset: sendStellarAsset,
          sendMax: sendMax.toString(),
          destAsset: destStellarAsset,
          destAmount: destAmount.toString(),
        }))
        .setTimeout(30)
        .build();

      transaction.sign(fromKeypair);
      return transaction;
    } catch (error) {
      throw new Error(`Path payment creation failed: ${error.message}`);
    }
  }

  async findPaymentPaths(sourceAccount, destinationAsset, destinationAmount) {
    try {
      const sourceStellarAsset = sourceAccount.asset === 'XLM'
        ? StellarSdk.Asset.native()
        : new StellarSdk.Asset(sourceAccount.asset.code, sourceAccount.asset.issuer);

      const destStellarAsset = destinationAsset === 'XLM'
        ? StellarSdk.Asset.native()
        : new StellarSdk.Asset(destinationAsset.code, destinationAsset.issuer);

      const paths = await this.server.strictSendPaths(sourceStellarAsset, destStellarAsset, destinationAmount)
        .call();

      return paths.records.map(path => ({
        path: path.path,
        sourceAmount: path.source_amount,
        destinationAmount: path.destination_amount
      }));
    } catch (error) {
      throw new Error(`Failed to find payment paths: ${error.message}`);
    }
  }

  async submitAndConfirmTransaction(transaction, timeout = 30000) {
    try {
      const result = await this.server.submitTransaction(transaction);
      
      // Wait for transaction confirmation
      return new Promise((resolve, reject) => {
        const timer = setTimeout(() => {
          reject(new Error('Transaction confirmation timeout'));
        }, timeout);

        this.server.transactions()
          .transaction(result.hash)
          .call()
          .then(tx => {
            clearTimeout(timer);
            resolve(tx);
          })
          .catch(error => {
            clearTimeout(timer);
            reject(error);
          });
      });
    } catch (error) {
      throw new Error(`Transaction submission failed: ${error.message}`);
    }
  }
}

module.exports = WalletService;
