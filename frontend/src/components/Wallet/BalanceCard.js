import React from 'react';
import { motion } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { Wallet, TrendingUp, ArrowUpRight, ArrowDownLeft } from 'lucide-react';

const BalanceCard = ({ balance, loading }) => {
  const { t } = useTranslation();

  const calculateTotalBalance = () => {
    if (!balance) return 0;
    
    return balance.reduce((total, asset) => {
      const value = parseFloat(asset.balance);
      if (asset.asset_code === 'XLM') {
        return total + (value * 0.1); // XLM to USD conversion
      }
      return total + value; // LEAF tokens are 1:1 with USD
    }, 0);
  };

  const getAssetIcon = (assetCode) => {
    switch (assetCode) {
      case 'XLM':
        return <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
          <span className="text-blue-600 font-bold text-xs">XLM</span>
        </div>;
      case 'LEAF':
        return <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center">
          <span className="text-green-600 font-bold text-xs">LEAF</span>
        </div>;
      default:
        return <div className="w-8 h-8 bg-gray-100 rounded-full flex items-center justify-center">
          <span className="text-gray-600 font-bold text-xs">{assetCode?.slice(0, 2)}</span>
        </div>;
    }
  };

  const cardVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: {
      y: 0,
      opacity: 1,
      transition: {
        duration: 0.5,
        ease: "easeOut"
      }
    }
  };

  if (loading) {
    return (
      <motion.div
        variants={cardVariants}
        className="bg-white rounded-xl shadow-lg p-6"
      >
        <div className="animate-pulse">
          <div className="h-4 bg-gray-200 rounded w-1/4 mb-4"></div>
          <div className="h-8 bg-gray-200 rounded w-1/2 mb-6"></div>
          <div className="space-y-3">
            <div className="h-12 bg-gray-200 rounded"></div>
            <div className="h-12 bg-gray-200 rounded"></div>
          </div>
        </div>
      </motion.div>
    );
  }

  const totalBalance = calculateTotalBalance();

  return (
    <motion.div
      variants={cardVariants}
      className="bg-gradient-to-r from-green-600 to-blue-600 rounded-xl shadow-lg p-6 text-white"
    >
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center space-x-3">
          <Wallet className="w-6 h-6" />
          <h2 className="text-lg font-semibold">{t('wallet.totalBalance')}</h2>
        </div>
        <div className="flex items-center space-x-2 text-green-100">
          <TrendingUp className="w-4 h-4" />
          <span className="text-sm">+2.5%</span>
        </div>
      </div>

      <div className="mb-6">
        <div className="text-3xl font-bold mb-2">
          ${totalBalance.toFixed(2)}
        </div>
        <div className="text-green-100 text-sm">
          {t('wallet.lastUpdated')}: {new Date().toLocaleTimeString()}
        </div>
      </div>

      <div className="space-y-3">
        {balance?.map((asset, index) => (
          <div key={index} className="flex items-center justify-between p-3 bg-white/10 rounded-lg backdrop-blur-sm">
            <div className="flex items-center space-x-3">
              {getAssetIcon(asset.asset_code)}
              <div>
                <p className="font-semibold">
                  {asset.asset_code}
                </p>
                <p className="text-xs text-green-100">
                  {asset.asset_type === 'native' ? t('wallet.native') : t('wallet.custom')}
                </p>
              </div>
            </div>
            <div className="text-right">
              <p className="font-bold">
                {parseFloat(asset.balance).toFixed(7)}
              </p>
              <p className="text-xs text-green-100">
                {asset.asset_code === 'XLM' 
                  ? `$${(parseFloat(asset.balance) * 0.1).toFixed(2)}`
                  : `$${parseFloat(asset.balance).toFixed(2)}`
                }
              </p>
            </div>
          </div>
        ))}

        {(!balance || balance.length === 0) && (
          <div className="text-center py-8 text-green-100">
            <Wallet className="w-12 h-12 mx-auto mb-3 opacity-50" />
            <p>{t('wallet.noBalance')}</p>
          </div>
        )}
      </div>

      {/* Quick Actions */}
      <div className="mt-6 pt-6 border-t border-white/20">
        <div className="flex justify-around">
          <button className="flex flex-col items-center space-y-1 p-2 rounded-lg hover:bg-white/10 transition-colors">
            <ArrowUpRight className="w-5 h-5" />
            <span className="text-xs">{t('wallet.send')}</span>
          </button>
          <button className="flex flex-col items-center space-y-1 p-2 rounded-lg hover:bg-white/10 transition-colors">
            <ArrowDownLeft className="w-5 h-5" />
            <span className="text-xs">{t('wallet.receive')}</span>
          </button>
          <button className="flex flex-col items-center space-y-1 p-2 rounded-lg hover:bg-white/10 transition-colors">
            <TrendingUp className="w-5 h-5" />
            <span className="text-xs">{t('wallet.exchange')}</span>
          </button>
        </div>
      </div>
    </motion.div>
  );
};

export default BalanceCard;
