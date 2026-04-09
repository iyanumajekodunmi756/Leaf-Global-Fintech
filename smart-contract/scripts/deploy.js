require('dotenv').config();
const StellarSdk = require('stellar-sdk');
const LeafWalletContract = require('../src/wallet-contract');
const LeafEscrowContract = require('../src/escrow-contract');

async function deploy() {
  try {
    console.log('Deploying Leaf Global Fintech Smart Contracts...');
    
    // Initialize contracts
    const walletContract = new LeafWalletContract();
    const escrowContract = new LeafEscrowContract();
    
    // Generate issuer account for stablecoin
    const issuerKeypair = StellarSdk.Keypair.random();
    console.log(`Issuer Account: ${issuerKeypair.publicKey()}`);
    console.log(`Issuer Secret: ${issuerKeypair.secret()}`);
    
    // Generate test user accounts
    const user1Keypair = StellarSdk.Keypair.random();
    const user2Keypair = StellarSdk.Keypair.random();
    
    console.log(`User 1 Account: ${user1Keypair.publicKey()}`);
    console.log(`User 1 Secret: ${user1Keypair.secret()}`);
    console.log(`User 2 Account: ${user2Keypair.publicKey()}`);
    console.log(`User 2 Secret: ${user2Keypair.secret()}`);
    
    // Fund accounts from friendbot (testnet only)
    console.log('Funding accounts from friendbot...');
    
    try {
      await StellarSdk.Friendbot.friendbot(issuerKeypair.publicKey());
      console.log('Issuer account funded successfully');
    } catch (error) {
      console.log('Issuer account already funded or funding failed');
    }
    
    try {
      await StellarSdk.Friendbot.friendbot(user1Keypair.publicKey());
      console.log('User 1 account funded successfully');
    } catch (error) {
      console.log('User 1 account already funded or funding failed');
    }
    
    try {
      await StellarSdk.Friendbot.friendbot(user2Keypair.publicKey());
      console.log('User 2 account funded successfully');
    } catch (error) {
      console.log('User 2 account already funded or funding failed');
    }
    
    // Wait for funding to process
    await new Promise(resolve => setTimeout(resolve, 3000));
    
    // Create trustlines for users
    console.log('Creating trustlines...');
    
    const user1TrustlineTx = await walletContract.createTrustline(
      user1Keypair, 
      issuerKeypair.publicKey()
    );
    user1TrustlineTx.sign(user1Keypair);
    await walletContract.submitTransaction(user1TrustlineTx);
    console.log('User 1 trustline created');
    
    const user2TrustlineTx = await walletContract.createTrustline(
      user2Keypair, 
      issuerKeypair.publicKey()
    );
    user2TrustlineTx.sign(user2Keypair);
    await walletContract.submitTransaction(user2TrustlineTx);
    console.log('User 2 trustline created');
    
    // Issue stablecoins to users
    console.log('Issuing stablecoins...');
    
    const user1PaymentTx = await walletContract.issueStablecoin(
      issuerKeypair,
      user1Keypair.publicKey(),
      '1000', // 1000 LEAF tokens
      'LEAF'
    );
    await walletContract.submitTransaction(user1PaymentTx);
    console.log('Issued 1000 LEAF to User 1');
    
    const user2PaymentTx = await walletContract.issueStablecoin(
      issuerKeypair,
      user2Keypair.publicKey(),
      '500', // 500 LEAF tokens
      'LEAF'
    );
    await walletContract.submitTransaction(user2PaymentTx);
    console.log('Issued 500 LEAF to User 2');
    
    // Test transfer between users
    console.log('Testing transfer...');
    
    const transferTx = await walletContract.transferStablecoin(
      user1Keypair,
      user2Keypair.publicKey(),
      '100', // Transfer 100 LEAF
      issuerKeypair.publicKey(),
      'LEAF'
    );
    await walletContract.submitTransaction(transferTx);
    console.log('Transferred 100 LEAF from User 1 to User 2');
    
    // Check final balances
    console.log('\nFinal Balances:');
    const user1Balance = await walletContract.getAccountBalance(user1Keypair.publicKey());
    const user2Balance = await walletContract.getAccountBalance(user2Keypair.publicKey());
    
    console.log('User 1:', user1Balance.balances);
    console.log('User 2:', user2Balance.balances);
    
    console.log('\nDeployment completed successfully!');
    console.log('Save these keys for testing:');
    console.log('Issuer:', issuerKeypair.secret());
    console.log('User 1:', user1Keypair.secret());
    console.log('User 2:', user2Keypair.secret());
    
  } catch (error) {
    console.error('Deployment failed:', error.message);
    process.exit(1);
  }
}

if (require.main === module) {
  deploy();
}

module.exports = deploy;
