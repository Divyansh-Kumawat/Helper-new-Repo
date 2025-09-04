import api from '../config/api';

export interface LoginData {
  email: string;
  password: string;
}

export interface UserRegistrationData {
  name: string;
  email: string;
  phone: string;
  password: string;
}

export interface HelperRegistrationData extends UserRegistrationData {
  helperType: 'professional' | 'casual';
  profession?: string;
  address: string;
  aadharNumber: string;
  photo: File;
  aadhar?: File;
  certificate?: File;
}

export const authService = {
  // User registration
  registerUser: async (userData: UserRegistrationData) => {
    const response = await api.post('/auth/register/user', userData);
    return response.data;
  },

  // Helper registration
  registerHelper: async (helperData: HelperRegistrationData) => {
    const formData = new FormData();
    
    // Add text fields
    Object.entries(helperData).forEach(([key, value]) => {
      if (key !== 'photo' && key !== 'aadhar' && key !== 'certificate' && value !== undefined) {
        formData.append(key, value.toString());
      }
    });

    // Add files
    if (helperData.photo) formData.append('photo', helperData.photo);
    if (helperData.aadhar) formData.append('aadhar', helperData.aadhar);
    if (helperData.certificate) formData.append('certificate', helperData.certificate);

    const response = await api.post('/auth/register/helper', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  },

  // Login
  login: async (loginData: LoginData) => {
    const response = await api.post('/auth/login', loginData);
    return response.data;
  },

  // Get current user
  getCurrentUser: async () => {
    const response = await api.get('/auth/me');
    return response.data;
  },

  // Logout
  logout: () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  }
};