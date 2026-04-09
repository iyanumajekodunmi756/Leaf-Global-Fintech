import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import walletService from '../../services/walletService';
import toast from 'react-hot-toast';

// Async thunks
export const fetchWalletBalance = createAsyncThunk(
  'wallet/fetchBalance',
  async (_, { rejectWithValue }) => {
    try {
      const response = await walletService.getBalance();
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch balance');
    }
  }
);

export const createWallet = createAsyncThunk(
  'wallet/createWallet',
  async (walletData, { rejectWithValue }) => {
    try {
      const response = await walletService.createWallet(walletData);
      toast.success('Wallet created successfully');
      return response.data;
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to create wallet';
      toast.error(message);
      return rejectWithValue(message);
    }
  }
);

export const sendFunds = createAsyncThunk(
  'wallet/sendFunds',
  async (sendData, { rejectWithValue }) => {
    try {
      const response = await walletService.sendFunds(sendData);
      toast.success('Funds sent successfully');
      return response.data;
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to send funds';
      toast.error(message);
      return rejectWithValue(message);
    }
  }
);

export const fetchTransactions = createAsyncThunk(
  'wallet/fetchTransactions',
  async (params = {}, { rejectWithValue }) => {
    try {
      const response = await walletService.getTransactions(params);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch transactions');
    }
  }
);

export const generatePaymentLink = createAsyncThunk(
  'wallet/generatePaymentLink',
  async (linkData, { rejectWithValue }) => {
    try {
      const response = await walletService.generatePaymentLink(linkData);
      return response.data;
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to generate payment link';
      toast.error(message);
      return rejectWithValue(message);
    }
  }
);

export const exchangeCurrency = createAsyncThunk(
  'wallet/exchangeCurrency',
  async (exchangeData, { rejectWithValue }) => {
    try {
      const response = await walletService.exchangeCurrency(exchangeData);
      toast.success('Currency exchanged successfully');
      return response.data;
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to exchange currency';
      toast.error(message);
      return rejectWithValue(message);
    }
  }
);

export const createTrustline = createAsyncThunk(
  'wallet/createTrustline',
  async (trustlineData, { rejectWithValue }) => {
    try {
      const response = await walletService.createTrustline(trustlineData);
      toast.success('Trustline created successfully');
      return response.data;
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to create trustline';
      toast.error(message);
      return rejectWithValue(message);
    }
  }
);

export const getWalletDetails = createAsyncThunk(
  'wallet/getWalletDetails',
  async (_, { rejectWithValue }) => {
    try {
      const response = await walletService.getWalletDetails();
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to get wallet details');
    }
  }
);

export const backupWallet = createAsyncThunk(
  'wallet/backupWallet',
  async (_, { rejectWithValue }) => {
    try {
      const response = await walletService.backupWallet();
      return response.data;
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to backup wallet';
      toast.error(message);
      return rejectWithValue(message);
    }
  }
);

export const restoreWallet = createAsyncThunk(
  'wallet/restoreWallet',
  async (backupData, { rejectWithValue }) => {
    try {
      const response = await walletService.restoreWallet(backupData);
      toast.success('Wallet restored successfully');
      return response.data;
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to restore wallet';
      toast.error(message);
      return rejectWithValue(message);
    }
  }
);

export const getExchangeRates = createAsyncThunk(
  'wallet/getExchangeRates',
  async (_, { rejectWithValue }) => {
    try {
      const response = await walletService.getExchangeRates();
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to get exchange rates');
    }
  }
);

// Initial state
const initialState = {
  wallet: null,
  balance: [],
  transactions: [],
  exchangeRates: {},
  paymentLink: null,
  loading: false,
  error: null,
  lastUpdated: null,
};

// Slice
const walletSlice = createSlice({
  name: 'wallet',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
    clearPaymentLink: (state) => {
      state.paymentLink = null;
    },
    updateBalance: (state, action) => {
      state.balance = action.payload;
      state.lastUpdated = new Date().toISOString();
    },
    addTransaction: (state, action) => {
      state.transactions.unshift(action.payload);
    },
    updateTransaction: (state, action) => {
      const index = state.transactions.findIndex(tx => tx.id === action.payload.id);
      if (index !== -1) {
        state.transactions[index] = action.payload;
      }
    },
  },
  extraReducers: (builder) => {
    builder
      // Create wallet
      .addCase(createWallet.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(createWallet.fulfilled, (state, action) => {
        state.loading = false;
        state.wallet = action.payload.wallet;
        state.balance = action.payload.wallet.balances || [];
      })
      .addCase(createWallet.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // Fetch balance
      .addCase(fetchWalletBalance.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchWalletBalance.fulfilled, (state, action) => {
        state.loading = false;
        state.balance = action.payload.balances;
        state.lastUpdated = new Date().toISOString();
      })
      .addCase(fetchWalletBalance.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // Send funds
      .addCase(sendFunds.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(sendFunds.fulfilled, (state, action) => {
        state.loading = false;
        // Add transaction to the list
        state.transactions.unshift(action.payload.transaction);
      })
      .addCase(sendFunds.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // Fetch transactions
      .addCase(fetchTransactions.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchTransactions.fulfilled, (state, action) => {
        state.loading = false;
        state.transactions = action.payload.transactions;
      })
      .addCase(fetchTransactions.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // Generate payment link
      .addCase(generatePaymentLink.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(generatePaymentLink.fulfilled, (state, action) => {
        state.loading = false;
        state.paymentLink = action.payload;
      })
      .addCase(generatePaymentLink.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // Exchange currency
      .addCase(exchangeCurrency.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(exchangeCurrency.fulfilled, (state, action) => {
        state.loading = false;
        // Add exchange transaction
        state.transactions.unshift({
          ...action.payload.exchange,
          type: 'exchange',
          timestamp: new Date().toISOString(),
        });
      })
      .addCase(exchangeCurrency.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // Create trustline
      .addCase(createTrustline.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(createTrustline.fulfilled, (state, action) => {
        state.loading = false;
        // Refresh balance after trustline creation
        dispatch(fetchWalletBalance());
      })
      .addCase(createTrustline.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // Get wallet details
      .addCase(getWalletDetails.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getWalletDetails.fulfilled, (state, action) => {
        state.loading = false;
        state.wallet = action.payload.wallet;
        state.balance = action.payload.wallet.balances;
      })
      .addCase(getWalletDetails.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // Backup wallet
      .addCase(backupWallet.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(backupWallet.fulfilled, (state, action) => {
        state.loading = false;
      })
      .addCase(backupWallet.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // Restore wallet
      .addCase(restoreWallet.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(restoreWallet.fulfilled, (state, action) => {
        state.loading = false;
        state.wallet = action.payload.wallet;
      })
      .addCase(restoreWallet.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // Get exchange rates
      .addCase(getExchangeRates.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getExchangeRates.fulfilled, (state, action) => {
        state.loading = false;
        state.exchangeRates = action.payload.rates;
      })
      .addCase(getExchangeRates.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export const { 
  clearError, 
  clearPaymentLink, 
  updateBalance, 
  addTransaction, 
  updateTransaction 
} = walletSlice.actions;

export default walletSlice.reducer;
