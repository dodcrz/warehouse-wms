import axios, { type AxiosInstance, AxiosError } from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

class ApiService {
  private api: AxiosInstance;

  constructor() {
    this.api = axios.create({
      baseURL: API_BASE_URL,
      headers: {
        'Content-Type': 'application/json',
      },
    });

    // Request interceptor to add token
    this.api.interceptors.request.use(
      (config) => {
        // Get token from zustand persisted storage
        const authStorage = localStorage.getItem('auth-storage');
        if (authStorage) {
          try {
            const parsed = JSON.parse(authStorage);
            const token = parsed.state?.token;
            
            if (token) {
              config.headers.Authorization = `Bearer ${token}`;
              console.log('Token attached:', token.substring(0, 20) + '...'); // Debug log
            } else {
              console.warn('No token found in storage');
            }
          } catch (error) {
            console.error('Error parsing auth storage:', error);
          }
        } else {
          console.warn('No auth-storage found');
        }
        return config;
      },
      (error) => Promise.reject(error)
    );

    // Response interceptor to handle errors
    this.api.interceptors.response.use(
      (response) => response,
      (error: AxiosError) => {
        if (error.response?.status === 401) {
          console.error('Unauthorized - token invalid or expired');
          localStorage.removeItem('auth-storage');
          window.location.href = '/login';
        }
        return Promise.reject(error);
      }
    );
  }

  async register(data: any) {
    const response = await this.api.post('/auth/register', data);
    return response.data;
  }

  async login(credentials: any) {
    const response = await this.api.post('/auth/login', credentials);
    return response.data;
  }

  async getProfile() {
    const response = await this.api.get('/auth/profile');
    return response.data;
  }

  async updateProfile(data: { name: string }) {
    const response = await this.api.put('/auth/profile', data);
    return response.data;
  }

  async changePassword(data: { currentPassword: string; newPassword: string }) {
    const response = await this.api.post('/auth/change-password', data);
    return response.data;
  }

  async get(url: string) {
    const response = await this.api.get(url);
    return response.data;
  }

  async post(url: string, data: any) {
    const response = await this.api.post(url, data);
    return response.data;
  }

  async put(url: string, data: any) {
    const response = await this.api.put(url, data);
    return response.data;
  }

  async delete(url: string) {
    const response = await this.api.delete(url);
    return response.data;
  }
}

export const apiService = new ApiService();