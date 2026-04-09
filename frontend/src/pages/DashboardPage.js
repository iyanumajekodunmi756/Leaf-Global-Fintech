import React, { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet-async';
import { useTranslation } from 'react-i18next';
import { motion } from 'framer-motion';
import {
  Wallet,
  ArrowUpRight,
  ArrowDownLeft,
  TrendingUp,
  Users,
  Shield,
  Globe,
  Smartphone
} from 'lucide-react';

import { useAppDispatch, useAppSelector } from '../hooks/redux';
import { fetchWalletBalance, fetchTransactions } from '../store/slices/walletSlice';
import { fetchUserProfile } from '../store/slices/authSlice';
import Card from '../components/UI/Card';
import BalanceCard from '../components/Wallet/BalanceCard';
import TransactionList from '../components/Transactions/TransactionList';
import QuickActions from '../components/Dashboard/QuickActions';
import StatsCard from '../components/Dashboard/StatsCard';
import RecentActivity from '../components/Dashboard/RecentActivity';

const DashboardPage = () => {
  const { t } = useTranslation();
  const dispatch = useAppDispatch();
  const { user } = useAppSelector(state => state.auth);
  const { balance, transactions, loading } = useAppSelector(state => state.wallet);
  const [stats, setStats] = useState(null);

  useEffect(() => {
    dispatch(fetchWalletBalance());
    dispatch(fetchTransactions({ limit: 5 }));
    dispatch(fetchUserProfile());
    
    // Calculate dashboard stats
    if (transactions.length > 0) {
      const totalSent = transactions
        .filter(tx => tx.type === 'send')
        .reduce((sum, tx) => sum + parseFloat(tx.amount), 0);
      
      const totalReceived = transactions
        .filter(tx => tx.type === 'receive')
        .reduce((sum, tx) => sum + parseFloat(tx.amount), 0);

      setStats({
        totalTransactions: transactions.length,
        totalSent,
        totalReceived,
        averageTransaction: transactions.reduce((sum, tx) => sum + parseFloat(tx.amount), 0) / transactions.length
      });
    }
  }, [dispatch, transactions]);

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1
      }
    }
  };

  const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: {
      y: 0,
      opacity: 1,
      transition: {
        duration: 0.5
      }
    }
  };

  return (
    <>
      <Helmet>
        <title>{t('dashboard.title')} - Leaf Global Fintech</title>
        <meta name="description" content={t('dashboard.description')} />
      </Helmet>

      <div className="min-h-screen bg-gradient-to-br from-green-50 to-blue-50 p-4">
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="max-w-7xl mx-auto"
        >
          {/* Header */}
          <motion.div variants={itemVariants} className="mb-8">
            <h1 className="text-3xl font-bold text-gray-900 mb-2">
              {t('dashboard.welcome')}, {user?.name || t('dashboard.user')}
            </h1>
            <p className="text-gray-600">
              {t('dashboard.subtitle')}
            </p>
          </motion.div>

          {/* Balance Overview */}
          <motion.div variants={itemVariants} className="mb-8">
            <BalanceCard balance={balance} loading={loading} />
          </motion.div>

          {/* Quick Actions */}
          <motion.div variants={itemVariants} className="mb-8">
            <QuickActions />
          </motion.div>

          {/* Stats Grid */}
          {stats && (
            <motion.div 
              variants={itemVariants}
              className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8"
            >
              <StatsCard
                title={t('dashboard.stats.totalTransactions')}
                value={stats.totalTransactions}
                icon={<TrendingUp className="w-5 h-5" />}
                color="blue"
              />
              <StatsCard
                title={t('dashboard.stats.totalSent')}
                value={`$${stats.totalSent.toFixed(2)}`}
                icon={<ArrowUpRight className="w-5 h-5" />}
                color="red"
              />
              <StatsCard
                title={t('dashboard.stats.totalReceived')}
                value={`$${stats.totalReceived.toFixed(2)}`}
                icon={<ArrowDownLeft className="w-5 h-5" />}
                color="green"
              />
              <StatsCard
                title={t('dashboard.stats.averageTransaction')}
                value={`$${stats.averageTransaction.toFixed(2)}`}
                icon={<Wallet className="w-5 h-5" />}
                color="purple"
              />
            </motion.div>
          )}

          {/* Recent Activity */}
          <motion.div variants={itemVariants} className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <Card title={t('dashboard.recentActivity')}>
              <RecentActivity transactions={transactions.slice(0, 3)} />
            </Card>

            <Card title={t('dashboard.features')}>
              <div className="space-y-4">
                <div className="flex items-center space-x-3 p-3 bg-green-50 rounded-lg">
                  <Shield className="w-6 h-6 text-green-600" />
                  <div>
                    <h3 className="font-semibold text-green-900">
                      {t('dashboard.features.security')}
                    </h3>
                    <p className="text-sm text-green-700">
                      {t('dashboard.features.securityDesc')}
                    </p>
                  </div>
                </div>

                <div className="flex items-center space-x-3 p-3 bg-blue-50 rounded-lg">
                  <Globe className="w-6 h-6 text-blue-600" />
                  <div>
                    <h3 className="font-semibold text-blue-900">
                      {t('dashboard.features.global')}
                    </h3>
                    <p className="text-sm text-blue-700">
                      {t('dashboard.features.globalDesc')}
                    </p>
                  </div>
                </div>

                <div className="flex items-center space-x-3 p-3 bg-purple-50 rounded-lg">
                  <Smartphone className="w-6 h-6 text-purple-600" />
                  <div>
                    <h3 className="font-semibold text-purple-900">
                      {t('dashboard.features.mobile')}
                    </h3>
                    <p className="text-sm text-purple-700">
                      {t('dashboard.features.mobileDesc')}
                    </p>
                  </div>
                </div>

                <div className="flex items-center space-x-3 p-3 bg-orange-50 rounded-lg">
                  <Users className="w-6 h-6 text-orange-600" />
                  <div>
                    <h3 className="font-semibold text-orange-900">
                      {t('dashboard.features.community')}
                    </h3>
                    <p className="text-sm text-orange-700">
                      {t('dashboard.features.communityDesc')}
                    </p>
                  </div>
                </div>
              </div>
            </Card>
          </motion.div>
        </motion.div>
      </div>
    </>
  );
};

export default DashboardPage;
