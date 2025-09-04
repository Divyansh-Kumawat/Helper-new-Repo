import api from '../config/api';

export const serviceService = {
  // Get all services
  getAllServices: async (category?: string, search?: string, page = 1, limit = 20) => {
    const params = new URLSearchParams();
    if (category) params.append('category', category);
    if (search) params.append('search', search);
    params.append('page', page.toString());
    params.append('limit', limit.toString());

    const response = await api.get(`/services?${params}`);
    return response.data;
  },

  // Get service by ID
  getServiceById: async (serviceId: string) => {
    const response = await api.get(`/services/${serviceId}`);
    return response.data;
  }
};