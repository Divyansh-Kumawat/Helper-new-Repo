import api from '../config/api';

export const helperService = {
  // Get helper profile
  getHelperProfile: async () => {
    const response = await api.get('/helpers/profile');
    return response.data;
  },

  // Update helper profile
  updateHelperProfile: async (profileData: any) => {
    const response = await api.put('/helpers/profile', profileData);
    return response.data;
  },

  // Update availability
  updateAvailability: async (availabilityData: any) => {
    const response = await api.put('/helpers/availability', availabilityData);
    return response.data;
  },

  // Get helper earnings
  getHelperEarnings: async () => {
    const response = await api.get('/helpers/earnings');
    return response.data;
  },

  // Get helper dashboard stats
  getHelperDashboardStats: async () => {
    const response = await api.get('/helpers/dashboard');
    return response.data;
  },

  // Get nearby requests
  getNearbyRequests: async () => {
    const response = await api.get('/helpers/nearby-requests');
    return response.data;
  }
};