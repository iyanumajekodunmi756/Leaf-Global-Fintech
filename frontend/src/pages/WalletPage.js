import React, { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet-async';
import { useTranslation } from 'react-i18next';
import { motion } from 'framer-motion';
import {
  Wallet,
  Copy,
  Eye,
  EyeOff,
  Download,
  Upload,
  RefreshCw,
  Shield
} from 'lucide-react';
import toast from 'react-hot-toast';

import { useAppDispatch, useAppSelector } from '../hooks/redux';
import { fetchWalletBalance, createWallet, backupWallet } from '../store/slices/walletSlice';
import Card from '../components/UI/Card';
import Button from '../components/UI/Button';
import QRCodeDisplay from '../components/Wallet/QRCodeDisplay';
import BalanceChart from '../components/Wallet/BalanceChart';
import WalletActions from '../components/Wallet/WalletActions';

const WalletPage = () => {
  const { t } = useTranslation();
  const dispatch = useAppDispatch();
  const { balance, wallet, loading } = useAppSelector(state => state.wallet);
  const [showPrivateKey, setShowPrivateKey] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    dispatch(fetchWalletBalance());
  }, [dispatch]);

  const handleCopyAddress = () => {
    if (wallet?.publicKey) {
      navigator.clipboard.writeText(wallet.publicKey);
      setCopied(true);
      toast.success(t('wallet.addressCopied'));
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleBackupWallet = async () => {
    try {
      const result = await dispatch(backupWallet()).unwrap();
      toast.success(t('wallet.backupSuccess'));
    } catch (error) {
      toast.error(t('wallet.backupError'));
    }
  };

  const handleRefreshBalance = () => {
    dispatch(fetchWalletBalance());
    toast.success(t('wallet.balanceRefreshed'));
  };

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
        <title>{t('wallet.title')} - Leaf Global Fintech</title>
        <meta name="description" content={t('wallet.description')} />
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
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-3xl font-bold text-gray-900 mb-2">
                  {t('wallet.title')}
                </h1>
                <p className="text-gray-600">
                  {t('wallet.subtitle')}
                </p>
              </div>
              <Button
                variant="outline"
                onClick={handleRefreshBalance}
                loading={loading}
                className="flex items-center space-x-2"
              >
                <RefreshCw className="w-4 h-4" />
                <span>{t('wallet.refresh')}</span>
              </Button>
            </div>
          </motion.div>

          {/* Wallet Info */}
          {wallet && (
            <motion.div variants={itemVariants} className="mb-8">
              <Card title={t('wallet.walletInfo')}>
                <div className="space-y-4">
                  {/* Public Key */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      {t('wallet.publicKey')}
                    </label>
                    <div className="flex items-center space-x-2">
                      <div className="flex-1 p-3 bg-gray-50 rounded-lg font-mono text-sm break-all">
                        {wallet.publicKey}
                      </div>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={handleCopyAddress}
                        className="flex items-center space-x-1"
                      >
                        <Copy className="w-4 h-4" />
                        <span>{copied ? t('wallet.copied') : t('wallet.copy')}</span>
                      </Button>
                    </div>
                  </div>

                  {/* QR Code */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      {t('wallet.qrCode')}
                    </label>
                    <QRCodeDisplay value={wallet.publicKey} />
                  </div>

                  {/* Security Warning */}
                  <div className="flex items-center space-x-3 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
                    <Shield className="w-5 h-5 text-yellow-600 flex-shrink-0" />
                    <div className="text-sm text-yellow-800">
                      <strong>{t('wallet.securityWarning')}</strong>
                      <p className="mt-1">{t('wallet.securityWarningDesc')}</p>
                    </div>
                  </div>
                </div>
              </Card>
            </motion.div>
          )}

          {/* Balance Overview */}
          <motion.div variants={itemVariants} className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
            <Card title={t('wallet.balanceOverview')}>
              <div className="space-y-4">
                {balance?.map((asset, index) => (
                  <div key={index} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                    <div>
                      <p className="font-semibold text-gray-900">
                        {asset.asset_code}
                      </p>
                      <p className="text-sm text-gray-600">
                        {asset.asset_type === 'native' ? t('wallet.native') : t('wallet.custom')}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-lg font-bold text-gray-900">
                        {parseFloat(asset.balance).toFixed(7)}
                      </p>
                      <p className="text-sm text-gray-600">
                        {asset.asset_code === 'XLM' 
                          ? `$${(parseFloat(asset.balance) * 0.1).toFixed(2)}`
                          : `$${parseFloat(asset.balance).toFixed(2)}`
                        }
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </Card>

            <Card title={t('wallet.actions')}>
              <WalletActions />
            </Card>
          </motion.div>

          {/* Balance Chart */}
          <motion.div variants={itemVariants} className="mb-8">
            <Card title={t('wallet.balanceHistory')}>
              <BalanceChart />
            </Card>
          </motion.div>

          {/* Backup Section */}
          <motion.div variants={itemVariants}>
            <Card title={t('wallet.backup')}>
              <div className="space-y-4">
                <p className="text-gray-600">
                  {t('wallet.backupDesc')}
                </p>
                
                <div className="flex space-x-4">
                  <Button
                    onClick={handleBackupWallet}
                    className="flex items-center space-x-2"
                  >
                    <Download className="w-4 h-4" />
                    <span>{t('wallet.createBackup')}</span>
                  </Button>
                  
                  <Button
                    variant="outline"
                    className="flex items-center space-x-2"
                  >
                    <Upload className="w-4 h-4" />
                    <span>{t('wallet.restoreBackup')}</span>
                  </Button>
                </div>

                <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
                  <h4 className="font-semibold text-blue-900 mb-2">
                    {t('wallet.backupTips')}
                  </h4>
                  <ul className="text-sm text-blue-800 space-y-1">
                    <li>· {t('wallet.backupTip1')}</li>
                    <li>· {t('wallet.backupTip2')}</li>
                    <li>· {t('wallet.backupTip3')}</li>
                    <li>· {t('wallet.backupTip4')}</li>
                  </ul>
                </div>
              </div>
            </Card>
          </motion.div>
        </motion.div>
      </div>
    </>
  );
};

export default WalletPage;
