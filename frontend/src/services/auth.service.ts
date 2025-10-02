import { apiClient, apiRequest } from './api';
import { User, LoginCredentials, RegisterData, AuthState } from '@/types/user.types';
import { STORAGE_KEYS } from '@/utils/constants';
import { storage } from '@/utils/helpers';

export class AuthService {
  // Login user
  static async login(credentials: LoginCredentials): Promise<{ user: User; token: string }> {
    return apiRequest(async () => {
      return apiClient.post('/auth/login', credentials);
    });
  }

  // Register user
  static async register(data: RegisterData): Promise<{ user: User; token: string }> {
    return apiRequest(async () => {
      return apiClient.post('/auth/register', data);
    });
  }

  // Logout user
  static async logout(): Promise<void> {
    try {
      await apiClient.post('/auth/logout');
    } catch (error) {
      console.error('Logout error:', error);
    } finally {
      // Clear local storage regardless of API call result
      this.clearAuthData();
    }
  }

  // Refresh token
  static async refreshToken(): Promise<{ token: string }> {
    return apiRequest(async () => {
      return apiClient.post('/auth/refresh');
    });
  }

  // Get current user profile
  static async getCurrentUser(): Promise<User> {
    return apiRequest(async () => {
      return apiClient.get('/auth/me');
    });
  }

  // Update user profile
  static async updateProfile(data: Partial<User>): Promise<User> {
    return apiRequest(async () => {
      return apiClient.put('/auth/profile', data);
    });
  }

  // Change password
  static async changePassword(data: {
    currentPassword: string;
    newPassword: string;
  }): Promise<void> {
    return apiRequest(async () => {
      return apiClient.post('/auth/change-password', data);
    });
  }

  // Forgot password
  static async forgotPassword(email: string): Promise<void> {
    return apiRequest(async () => {
      return apiClient.post('/auth/forgot-password', { email });
    });
  }

  // Reset password
  static async resetPassword(data: {
    token: string;
    newPassword: string;
  }): Promise<void> {
    return apiRequest(async () => {
      return apiClient.post('/auth/reset-password', data);
    });
  }

  // Verify email
  static async verifyEmail(token: string): Promise<void> {
    return apiRequest(async () => {
      return apiClient.post('/auth/verify-email', { token });
    });
  }

  // Resend verification email
  static async resendVerificationEmail(): Promise<void> {
    return apiRequest(async () => {
      return apiClient.post('/auth/resend-verification');
    });
  }

  // Store auth data in local storage
  static storeAuthData(user: User, token: string): void {
    storage.set(STORAGE_KEYS.AUTH_TOKEN, token);
    storage.set(STORAGE_KEYS.USER_DATA, user);
  }

  // Get stored auth data
  static getStoredAuthData(): { user: User | null; token: string | null } {
    const token = storage.get<string>(STORAGE_KEYS.AUTH_TOKEN);
    const user = storage.get<User>(STORAGE_KEYS.USER_DATA);
    
    return { user, token };
  }

  // Clear auth data from local storage
  static clearAuthData(): void {
    storage.remove(STORAGE_KEYS.AUTH_TOKEN);
    storage.remove(STORAGE_KEYS.USER_DATA);
  }

  // Check if user is authenticated
  static isAuthenticated(): boolean {
    const token = storage.get<string>(STORAGE_KEYS.AUTH_TOKEN);
    return !!token;
  }

  // Check if token is expired
  static isTokenExpired(token: string): boolean {
    try {
      const payload = JSON.parse(atob(token.split('.')[1]));
      const currentTime = Date.now() / 1000;
      return payload.exp < currentTime;
    } catch (error) {
      return true;
    }
  }

  // Get user role
  static getUserRole(): string | null {
    const user = storage.get<User>(STORAGE_KEYS.USER_DATA);
    return user?.role || null;
  }

  // Check if user has permission
  static hasPermission(permission: string): boolean {
    const user = storage.get<User>(STORAGE_KEYS.USER_DATA);
    if (!user) return false;

    // Admin has all permissions
    if (user.role === 'admin') return true;

    // Check if user has specific permission
    // This would typically come from the backend
    // For now, we'll implement basic role-based permissions
    const rolePermissions: Record<string, string[]> = {
      admin: ['*'], // All permissions
      recruiter: [
        'manage_interviews',
        'conduct_interviews',
        'view_analytics',
        'view_recordings'
      ],
      candidate: [
        'join_interviews'
      ]
    };

    const userPermissions = rolePermissions[user.role] || [];
    return userPermissions.includes('*') || userPermissions.includes(permission);
  }

  // Initialize auth state from storage
  static initializeAuthState(): AuthState {
    const { user, token } = this.getStoredAuthData();
    
    return {
      user,
      token,
      isAuthenticated: !!token && !!user,
      isLoading: false,
      error: null
    };
  }

  // Validate session
  static async validateSession(): Promise<boolean> {
    const token = storage.get<string>(STORAGE_KEYS.AUTH_TOKEN);
    
    if (!token) {
      return false;
    }

    // Check if token is expired
    if (this.isTokenExpired(token)) {
      try {
        // Try to refresh token
        const { token: newToken } = await this.refreshToken();
        storage.set(STORAGE_KEYS.AUTH_TOKEN, newToken);
        return true;
      } catch (error) {
        this.clearAuthData();
        return false;
      }
    }

    return true;
  }

  // Upload avatar
  static async uploadAvatar(file: File): Promise<{ url: string }> {
    return apiRequest(async () => {
      return apiClient.upload('/auth/avatar', file);
    });
  }

  // Delete account
  static async deleteAccount(password: string): Promise<void> {
    return apiRequest(async () => {
      return apiClient.delete('/auth/account', {
        data: { password }
      });
    });
  }
}