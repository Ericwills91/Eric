import { apiService } from './api';
import { User } from '../types';

interface LoginCredentials {
  username: string;
  password: string;
}

interface LoginResponse {
  message: string;
  token: string;
  user: User;
}

interface RegisterData {
  username: string;
  email: string;
  password: string;
  role: string;
  firstName: string;
  lastName: string;
  phone?: string;
}

interface PasswordChangeData {
  currentPassword: string;
  newPassword: string;
}

class AuthService {
  async login(credentials: LoginCredentials): Promise<LoginResponse> {
    return apiService.post('/auth/login', credentials);
  }

  async register(userData: RegisterData): Promise<{ message: string; user: User }> {
    return apiService.post('/auth/register', userData);
  }

  async getCurrentUser(): Promise<{ user: User }> {
    return apiService.get('/auth/me');
  }

  async updateProfile(profileData: Partial<User>): Promise<{ message: string; user: User }> {
    return apiService.put('/auth/profile', profileData);
  }

  async changePassword(passwordData: PasswordChangeData): Promise<{ message: string }> {
    return apiService.put('/auth/change-password', passwordData);
  }

  async getUsers(params: {
    page?: number;
    limit?: number;
    role?: string;
    search?: string;
  } = {}): Promise<{
    users: User[];
    totalPages: number;
    currentPage: number;
    total: number;
  }> {
    const queryParams = new URLSearchParams();
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined) {
        queryParams.append(key, value.toString());
      }
    });

    return apiService.get(`/auth/users?${queryParams.toString()}`);
  }

  async toggleUserStatus(userId: string, isActive: boolean): Promise<{ message: string; user: User }> {
    return apiService.put(`/auth/users/${userId}/status`, { isActive });
  }

  logout(): void {
    localStorage.removeItem('token');
  }

  isAuthenticated(): boolean {
    const token = localStorage.getItem('token');
    return !!token;
  }

  getToken(): string | null {
    return localStorage.getItem('token');
  }
}

export const authService = new AuthService();
export default authService;