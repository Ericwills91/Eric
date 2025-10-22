import axios, { AxiosInstance, AxiosRequestConfig, AxiosResponse } from 'axios';
import { toast } from 'react-hot-toast';

class ApiService {
  private api: AxiosInstance;

  constructor() {
    this.api = axios.create({
      baseURL: process.env.REACT_APP_API_URL || 'http://localhost:5000/api',
      timeout: 10000,
      headers: {
        'Content-Type': 'application/json',
      },
    });

    this.setupInterceptors();
  }

  private setupInterceptors() {
    // Request interceptor to add auth token
    this.api.interceptors.request.use(
      (config) => {
        const token = localStorage.getItem('token');
        if (token) {
          config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
      },
      (error) => {
        return Promise.reject(error);
      }
    );

    // Response interceptor for error handling
    this.api.interceptors.response.use(
      (response: AxiosResponse) => {
        return response;
      },
      (error) => {
        const message = error.response?.data?.message || error.message || 'An error occurred';
        
        // Don't show toast for 401 errors (handled by auth)
        if (error.response?.status !== 401) {
          toast.error(message);
        }

        // Redirect to login on 401
        if (error.response?.status === 401) {
          localStorage.removeItem('token');
          localStorage.removeItem('user');
          window.location.href = '/login';
        }

        return Promise.reject(error);
      }
    );
  }

  // Generic request method
  private async request<T>(config: AxiosRequestConfig): Promise<T> {
    const response = await this.api.request<T>(config);
    return response.data;
  }

  // Auth endpoints
  auth = {
    login: (credentials: { email: string; password: string }) =>
      this.request({
        method: 'POST',
        url: '/auth/login',
        data: credentials,
      }),

    register: (userData: any) =>
      this.request({
        method: 'POST',
        url: '/auth/register',
        data: userData,
      }),

    getMe: () =>
      this.request({
        method: 'GET',
        url: '/auth/me',
      }),

    updateProfile: (data: any) =>
      this.request({
        method: 'PUT',
        url: '/auth/profile',
        data,
      }),

    changePassword: (data: { currentPassword: string; newPassword: string }) =>
      this.request({
        method: 'PUT',
        url: '/auth/change-password',
        data,
      }),

    logout: () =>
      this.request({
        method: 'POST',
        url: '/auth/logout',
      }),
  };

  // Menu endpoints
  menu = {
    getAll: (params?: any) =>
      this.request({
        method: 'GET',
        url: '/menu',
        params,
      }),

    getById: (id: string) =>
      this.request({
        method: 'GET',
        url: `/menu/${id}`,
      }),

    getByCategory: (category: string, params?: any) =>
      this.request({
        method: 'GET',
        url: `/menu/category/${category}`,
        params,
      }),

    getCategories: () =>
      this.request({
        method: 'GET',
        url: '/menu/categories',
      }),

    create: (data: any) =>
      this.request({
        method: 'POST',
        url: '/menu',
        data,
      }),

    update: (id: string, data: any) =>
      this.request({
        method: 'PUT',
        url: `/menu/${id}`,
        data,
      }),

    delete: (id: string) =>
      this.request({
        method: 'DELETE',
        url: `/menu/${id}`,
      }),

    uploadImage: (id: string, formData: FormData) =>
      this.request({
        method: 'POST',
        url: `/menu/${id}/image`,
        data: formData,
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      }),

    toggleAvailability: (id: string) =>
      this.request({
        method: 'PATCH',
        url: `/menu/${id}/availability`,
      }),
  };

  // Order endpoints
  orders = {
    getAll: (params?: any) =>
      this.request({
        method: 'GET',
        url: '/orders',
        params,
      }),

    getById: (id: string) =>
      this.request({
        method: 'GET',
        url: `/orders/${id}`,
      }),

    getByTable: (tableId: string, params?: any) =>
      this.request({
        method: 'GET',
        url: `/orders/table/${tableId}`,
        params,
      }),

    getKitchenOrders: () =>
      this.request({
        method: 'GET',
        url: '/orders/kitchen',
      }),

    create: (data: any) =>
      this.request({
        method: 'POST',
        url: '/orders',
        data,
      }),

    updateStatus: (id: string, status: string) =>
      this.request({
        method: 'PUT',
        url: `/orders/${id}/status`,
        data: { status },
      }),

    updateItemStatus: (orderId: string, itemId: string, status: string) =>
      this.request({
        method: 'PUT',
        url: `/orders/${orderId}/items/${itemId}/status`,
        data: { status },
      }),

    cancel: (id: string) =>
      this.request({
        method: 'DELETE',
        url: `/orders/${id}`,
      }),
  };

  // Table endpoints
  tables = {
    getAll: (params?: any) =>
      this.request({
        method: 'GET',
        url: '/tables',
        params,
      }),

    getById: (id: string) =>
      this.request({
        method: 'GET',
        url: `/tables/${id}`,
      }),

    getByQR: (qrCode: string) =>
      this.request({
        method: 'GET',
        url: `/tables/qr/${qrCode}`,
      }),

    create: (data: any) =>
      this.request({
        method: 'POST',
        url: '/tables',
        data,
      }),

    update: (id: string, data: any) =>
      this.request({
        method: 'PUT',
        url: `/tables/${id}`,
        data,
      }),

    updateStatus: (id: string, status: string) =>
      this.request({
        method: 'PATCH',
        url: `/tables/${id}/status`,
        data: { status },
      }),

    assignWaiter: (id: string, waiterId: string) =>
      this.request({
        method: 'PATCH',
        url: `/tables/${id}/assign-waiter`,
        data: { waiterId },
      }),

    generateQR: (id: string) =>
      this.request({
        method: 'GET',
        url: `/tables/${id}/qr-code`,
      }),

    requestAssistance: (id: string, data: any) =>
      this.request({
        method: 'POST',
        url: `/tables/${id}/assistance`,
        data,
      }),

    requestBill: (id: string, data: any) =>
      this.request({
        method: 'POST',
        url: `/tables/${id}/bill`,
        data,
      }),

    delete: (id: string) =>
      this.request({
        method: 'DELETE',
        url: `/tables/${id}`,
      }),
  };

  // User endpoints
  users = {
    getAll: (params?: any) =>
      this.request({
        method: 'GET',
        url: '/users',
        params,
      }),

    getWaiters: () =>
      this.request({
        method: 'GET',
        url: '/users/waiters',
      }),

    update: (id: string, data: any) =>
      this.request({
        method: 'PUT',
        url: `/users/${id}`,
        data,
      }),

    toggleActive: (id: string) =>
      this.request({
        method: 'PATCH',
        url: `/users/${id}/toggle-active`,
      }),

    delete: (id: string) =>
      this.request({
        method: 'DELETE',
        url: `/users/${id}`,
      }),
  };

  // Inventory endpoints
  inventory = {
    getAll: (params?: any) =>
      this.request({
        method: 'GET',
        url: '/inventory',
        params,
      }),

    getAlerts: () =>
      this.request({
        method: 'GET',
        url: '/inventory/alerts',
      }),

    create: (data: any) =>
      this.request({
        method: 'POST',
        url: '/inventory',
        data,
      }),

    update: (id: string, data: any) =>
      this.request({
        method: 'PUT',
        url: `/inventory/${id}`,
        data,
      }),

    updateStock: (id: string, data: { quantity: number; reason: string; notes?: string }) =>
      this.request({
        method: 'PATCH',
        url: `/inventory/${id}/stock`,
        data,
      }),

    delete: (id: string) =>
      this.request({
        method: 'DELETE',
        url: `/inventory/${id}`,
      }),
  };

  // Reports endpoints
  reports = {
    getSales: (params?: any) =>
      this.request({
        method: 'GET',
        url: '/reports/sales',
        params,
      }),

    getPopularItems: (params?: any) =>
      this.request({
        method: 'GET',
        url: '/reports/popular-items',
        params,
      }),

    getTablePerformance: (params?: any) =>
      this.request({
        method: 'GET',
        url: '/reports/table-performance',
        params,
      }),

    getDailySummary: (params?: any) =>
      this.request({
        method: 'GET',
        url: '/reports/daily-summary',
        params,
      }),
  };

  // Health check
  health = () =>
    this.request({
      method: 'GET',
      url: '/health',
    });
}

export const apiService = new ApiService();
export default apiService;