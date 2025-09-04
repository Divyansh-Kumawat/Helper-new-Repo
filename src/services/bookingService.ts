import api from '../config/api';

export interface BookingData {
  serviceId: string;
  serviceName: string;
  description: string;
  location: {
    address: string;
    coordinates?: {
      latitude: number;
      longitude: number;
    };
  };
  urgency: 'low' | 'medium' | 'high' | 'emergency';
  scheduledDate?: string;
}

export const bookingService = {
  // Create booking
  createBooking: async (bookingData: BookingData) => {
    const response = await api.post('/bookings', bookingData);
    return response.data;
  },

  // Get user bookings
  getUserBookings: async (status?: string, page = 1, limit = 10) => {
    const params = new URLSearchParams();
    if (status) params.append('status', status);
    params.append('page', page.toString());
    params.append('limit', limit.toString());

    const response = await api.get(`/bookings/user?${params}`);
    return response.data;
  },

  // Get helper bookings
  getHelperBookings: async (status?: string, page = 1, limit = 10) => {
    const params = new URLSearchParams();
    if (status) params.append('status', status);
    params.append('page', page.toString());
    params.append('limit', limit.toString());

    const response = await api.get(`/bookings/helper?${params}`);
    return response.data;
  },

  // Accept booking (Helper)
  acceptBooking: async (bookingId: string) => {
    const response = await api.put(`/bookings/${bookingId}/accept`);
    return response.data;
  },

  // Update booking status
  updateBookingStatus: async (bookingId: string, status: string, finalAmount?: number) => {
    const response = await api.put(`/bookings/${bookingId}/status`, {
      status,
      finalAmount
    });
    return response.data;
  },

  // Rate booking
  rateBooking: async (bookingId: string, rating: number, review?: string) => {
    const response = await api.put(`/bookings/${bookingId}/rate`, {
      rating,
      review
    });
    return response.data;
  },

  // Cancel booking
  cancelBooking: async (bookingId: string, reason?: string) => {
    const response = await api.put(`/bookings/${bookingId}/cancel`, { reason });
    return response.data;
  }
};