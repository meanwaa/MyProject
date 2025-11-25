import api from './api';
import {jwtDecode} from 'jwt-decode';
import axios from 'axios'; 

const API_URL = 'https://localhost:7258/api'; // Thay đổi port phù hợp với backend

// Tạo axios instance với cấu hình mặc định
const axiosInstance = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Interceptor để tự động thêm token vào mọi request
axiosInstance.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    console.log('Sending request with token:', token ? 'YES' : 'NO');
    console.log('Token being sent:', token);
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    console.log('Request headers:', config.headers);
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

export const authService = {
  login: async (username, password) => {
    try {
      const response = await api.post('/auth/login', { username, password });
      console.log('Login response:', response.data);
      const { token, ...user } = response.data;
      
      localStorage.setItem('token', token);
      localStorage.setItem('user', JSON.stringify(user));
      
      return response.data;
    } catch (error) {
      throw error.response?.data?.message || 'Đăng nhập thất bại';
    }
  },

  register: async (userData) => {
  try {
    const response = await axios.post(`${API_URL}/auth/register`, userData);
    console.log('Full response:', response); // Thêm log này
    return response.data;
  } catch (error) {
    console.error('Full error:', error); // Log toàn bộ error
    console.error('Error response:', error.response); // Response từ server
    throw error;
  }
},

  logout: () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    window.location.href = '/login';
  },

  getCurrentUser: () => {
    const userStr = localStorage.getItem('user');
    return userStr ? JSON.parse(userStr) : null;
  },

  isAuthenticated: () => {
    const token = localStorage.getItem('token');
    if (!token) return false;
    
    try {
      const decoded = jwtDecode(token);
      return decoded.exp * 1000 > Date.now();
    } catch {
      return false;
    }
  },

  isAdmin: () => {
    const user = authService.getCurrentUser();
    return user?.role === 'Admin';
  }
  
};
// Customer service
export const customerService = {
  getMyProfile: async () => {
    const response = await axiosInstance.get('/Customers/my-profile');
    return response.data;
  },

  getMyBookings: async () => {
    const response = await axiosInstance.get('/Customers/my-bookings');
    return response.data;
  },

  getMyContracts: async () => {
    const response = await axiosInstance.get('/Customers/my-contracts');
    return response.data;
  }
};
