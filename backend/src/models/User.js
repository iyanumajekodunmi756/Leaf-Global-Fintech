const knex = require('../config/database');

class User {
  static async create(userData) {
    const [user] = await knex('users').insert(userData).returning('*');
    return user;
  }

  static async findById(id) {
    return await knex('users').where({ id }).first();
  }

  static async findByEmail(email) {
    return await knex('users').where({ email }).first();
  }

  static async findByPhone(phone) {
    return await knex('users').where({ phone }).first();
  }

  static async update(id, userData) {
    const [user] = await knex('users').where({ id }).update(userData).returning('*');
    return user;
  }

  static async createWallet(userId, walletData) {
    const [wallet] = await knex('wallets').insert({
      user_id: userId,
      ...walletData
    }).returning('*');
    return wallet;
  }

  static async getWallet(userId) {
    return await knex('wallets').where({ user_id: userId }).first();
  }

  static async updateWallet(userId, walletData) {
    const [wallet] = await knex('wallets')
      .where({ user_id: userId })
      .update(walletData)
      .returning('*');
    return wallet;
  }

  static async getWalletByPublicKey(publicKey) {
    return await knex('wallets').where({ public_key: publicKey }).first();
  }

  static async updateKycStatus(userId, kycData) {
    const [kyc] = await knex('kyc_verifications')
      .insert({ user_id: userId, ...kycData })
      .onConflict('user_id')
      .merge()
      .returning('*');
    return kyc;
  }

  static async getKycStatus(userId) {
    return await knex('kyc_verifications').where({ user_id: userId }).first();
  }

  static async getUserStats(userId) {
    const stats = await knex('transactions')
      .where({ user_id: userId })
      .select(
        knex.raw('COUNT(*) as total_transactions'),
        knex.raw('SUM(CASE WHEN type = "send" THEN amount ELSE 0 END) as total_sent'),
        knex.raw('SUM(CASE WHEN type = "receive" THEN amount ELSE 0 END) as total_received'),
        knex.raw('MAX(created_at) as last_transaction')
      )
      .first();

    return stats;
  }

  static async updateLastLogin(userId) {
    await knex('users').where({ id: userId }).update({
      last_login: knex.fn.now()
    });
  }

  static async createSession(userId, sessionData) {
    const [session] = await knex('user_sessions').insert({
      user_id: userId,
      ...sessionData
    }).returning('*');
    return session;
  }

  static async invalidateSession(sessionId) {
    await knex('user_sessions').where({ id: sessionId }).update({
      is_active: false,
      invalidated_at: knex.fn.now()
    });
  }

  static async getActiveSessions(userId) {
    return await knex('user_sessions')
      .where({ user_id: userId, is_active: true })
      .orderBy('created_at', 'desc');
  }
}

module.exports = User;
