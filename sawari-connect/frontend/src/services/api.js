import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || '/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json'
  }
});

// Request interceptor to add auth token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor for error handling
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Auth API
export const authAPI = {
  sendOTP: (phone) => api.post('/auth/passenger/send-otp', { phone }),
  verifyOTP: (phone, otp) => api.post('/auth/passenger/verify-otp', { phone, otp }),
  updatePassengerProfile: (data) => api.put('/auth/passenger/update-profile', data),
  driverRegister: (data) => api.post('/auth/driver/register', data),
  driverLogin: (phone, password) => api.post('/auth/driver/login', { phone, password }),
  adminLogin: (phone, password) => api.post('/auth/admin/login', { phone, password }),
  getMe: () => api.get('/auth/me'),
};

// Drivers API
export const driversAPI = {
  getAll: (params) => api.get('/drivers', { params }),
  getById: (id) => api.get(`/drivers/${id}`),
  updateProfile: (data) => api.put('/drivers/profile', data),
  toggleAvailability: (isAvailable) => api.put('/drivers/availability', { isAvailable }),
};

// Search API
export const searchAPI = {
  search: (params) => api.get('/search', { params }),
  suggestions: (q) => api.get('/search/suggestions', { params: { q } }),
};

// Reviews API
export const reviewsAPI = {
  addReview: (driverId, data) => api.post(`/reviews/${driverId}`, data),
  getDriverReviews: (driverId, params) => api.get(`/reviews/${driverId}`, { params }),
  deleteReview: (reviewId) => api.delete(`/reviews/${reviewId}`),
};

// Admin API
export const adminAPI = {
  getStats: () => api.get('/admin/stats'),
  getDrivers: (params) => api.get('/admin/drivers', { params }),
  approveDriver: (id) => api.put(`/admin/drivers/${id}/approve`),
  banDriver: (id) => api.put(`/admin/drivers/${id}/ban`),
  unbanDriver: (id) => api.put(`/admin/drivers/${id}/unban`),
  deleteDriver: (id) => api.delete(`/admin/drivers/${id}`),
  banUser: (id) => api.put(`/admin/users/${id}/ban`),
  getReviews: (params) => api.get('/admin/reviews', { params }),
  deleteReview: (id) => api.delete(`/admin/reviews/${id}`),
};

export default api;
