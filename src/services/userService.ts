import api from '../config/api';

export const userService = {
  // Get user profile
  getUserProfile: async () => {
    const response = await api.get('/users/profile');
    return response.data;
  },

  // Update user profile
  updateUserProfile: async (profileData: any) => {
    const response = await api.put('/users/profile', profileData);
    return response.data;
  },

  // Get user wallet
  getUserWallet: async () => {
    const response = await api.get('/users/wallet');
    return response.data;
  },

  // Update wallet balance
  updateWalletBalance: async (amount: number, type: 'credit' | 'debit') => {
    const response = await api.put('/users/wallet', { amount, type });
    return response.data;
  },

  // Get user dashboard stats
  getUserDashboardStats: async () => {
    const response = await api.get('/users/dashboard');
    return response.data;
  }
};