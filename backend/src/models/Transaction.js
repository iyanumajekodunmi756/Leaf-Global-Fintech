const knex = require('../config/database');

class Transaction {
  static async create(transactionData) {
    const [transaction] = await knex('transactions').insert(transactionData).returning('*');
    return transaction;
  }

  static async findById(id) {
    return await knex('transactions').where({ id }).first();
  }

  static async findByHash(hash) {
    return await knex('transactions').where({ transaction_hash: hash }).first();
  }

  static async getUserTransactions(userId, options = {}) {
    const { limit = 20, offset = 0, type, status, currency } = options;
    
    let query = knex('transactions').where({ user_id: userId });
    
    if (type) {
      query = query.where({ type });
    }
    
    if (status) {
      query = query.where({ status });
    }
    
    if (currency) {
      query = query.where({ currency });
    }
    
    const transactions = await query
      .orderBy('created_at', 'desc')
      .limit(limit)
      .offset(offset);
    
    const totalCount = await knex('transactions')
      .where({ user_id: userId })
      .count('* as count')
      .first();
    
    return {
      transactions,
      pagination: {
        limit,
        offset,
        total: parseInt(totalCount.count),
        hasMore: (offset + limit) < parseInt(totalCount.count)
      }
    };
  }

  static async updateStatus(id, status, metadata = {}) {
    const [transaction] = await knex('transactions')
      .where({ id })
      .update({ 
        status, 
        updated_at: knex.fn.now(),
        ...metadata 
      })
      .returning('*');
    return transaction;
  }

  static async getPendingTransactions() {
    return await knex('transactions')
      .where({ status: 'pending' })
      .orderBy('created_at', 'asc');
  }

  static async getFailedTransactions() {
    return await knex('transactions')
      .where({ status: 'failed' })
      .orderBy('created_at', 'desc');
  }

  static async retryTransaction(id) {
    const transaction = await this.findById(id);
    if (!transaction || transaction.status !== 'failed') {
      throw new Error('Cannot retry transaction');
    }

    return await this.updateStatus(id, 'pending', { retry_count: (transaction.retry_count || 0) + 1 });
  }

  static async getTransactionStats(userId, period = '30d') {
    let dateFilter;
    const now = new Date();
    
    switch (period) {
      case '7d':
        dateFilter = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
        break;
      case '30d':
        dateFilter = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
        break;
      case '90d':
        dateFilter = new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000);
        break;
      default:
        dateFilter = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
    }

    const stats = await knex('transactions')
      .where({ user_id: userId })
      .where('created_at', '>=', dateFilter)
      .select(
        knex.raw('COUNT(*) as total_transactions'),
        knex.raw('SUM(CASE WHEN type = "send" THEN amount ELSE 0 END) as total_sent'),
        knex.raw('SUM(CASE WHEN type = "receive" THEN amount ELSE 0 END) as total_received'),
        knex.raw('SUM(CASE WHEN type = "exchange" THEN amount ELSE 0 END) as total_exchanged'),
        knex.raw('COUNT(CASE WHEN status = "completed" THEN 1 END) as completed_transactions'),
        knex.raw('COUNT(CASE WHEN status = "failed" THEN 1 END) as failed_transactions'),
        knex.raw('AVG(amount) as average_transaction_amount')
      )
      .first();

    return stats;
  }

  static async getDailyTransactionVolume(userId, days = 30) {
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);

    return await knex('transactions')
      .where({ user_id: userId })
      .where('created_at', '>=', startDate)
      .select(
        knex.raw('DATE(created_at) as date'),
        knex.raw('COUNT(*) as transaction_count'),
        knex.raw('SUM(amount) as total_volume'),
        knex.raw('AVG(amount) as average_amount')
      )
      .groupBy(knex.raw('DATE(created_at)'))
      .orderBy('date', 'asc');
  }

  static async createEscrowTransaction(escrowData) {
    const [escrow] = await knex('escrow_transactions').insert(escrowData).returning('*');
    return escrow;
  }

  static async getEscrowTransaction(escrowId) {
    return await knex('escrow_transactions').where({ id: escrowId }).first();
  }

  static async updateEscrowStatus(escrowId, status, metadata = {}) {
    const [escrow] = await knex('escrow_transactions')
      .where({ id: escrowId })
      .update({ 
        status, 
        updated_at: knex.fn.now(),
        ...metadata 
      })
      .returning('*');
    return escrow;
  }

  static async getUserEscrowTransactions(userId) {
    return await knex('escrow_transactions')
      .where({ user_id: userId })
      .orderBy('created_at', 'desc');
  }

  static async getPendingEscrowReleases() {
    return await knex('escrow_transactions')
      .where({ status: 'funded' })
      .where('release_time', '<=', knex.fn.now())
      .orderBy('release_time', 'asc');
  }

  static async createBatchTransaction(batchData) {
    const [batch] = await knex('batch_transactions').insert(batchData).returning('*');
    return batch;
  }

  static async getBatchTransaction(batchId) {
    return await knex('batch_transactions').where({ id: batchId }).first();
  }

  static async updateBatchStatus(batchId, status, metadata = {}) {
    const [batch] = await knex('batch_transactions')
      .where({ id: batchId })
      .update({ 
        status, 
        updated_at: knex.fn.now(),
        ...metadata 
      })
      .returning('*');
    return batch;
  }

  static async getTransactionFees(userId, period = '30d') {
    let dateFilter;
    const now = new Date();
    
    switch (period) {
      case '7d':
        dateFilter = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
        break;
      case '30d':
        dateFilter = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
        break;
      case '90d':
        dateFilter = new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000);
        break;
      default:
        dateFilter = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
    }

    return await knex('transactions')
      .where({ user_id: userId })
      .where('created_at', '>=', dateFilter)
      .whereNotNull('fee')
      .select(
        knex.raw('SUM(fee) as total_fees'),
        knex.raw('AVG(fee) as average_fee'),
        knex.raw('COUNT(*) as fee_transactions')
      )
      .first();
  }
}

module.exports = Transaction;
