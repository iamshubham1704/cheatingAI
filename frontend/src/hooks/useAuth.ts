import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { AuthService } from '@/services/auth.service';
import { LoginCredentials, RegisterData, User } from '@/types/user.types';

interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
}

export const useAuth = () => {
  const router = useRouter();
  const [state, setState] = useState<AuthState>({
    user: null,
    token: null,
    isAuthenticated: false,
    isLoading: false,
    error: null
  });

  // Initialize auth state from storage
  const initializeAuth = useCallback(async (): Promise<void> => {
    const { user: storedUser, token: storedToken } = AuthService.getStoredAuthData();
    
    if (storedUser && storedToken) {
      try {
        // Validate session
        const isValid = await AuthService.validateSession();
        if (isValid) {
          setState(prev => ({
            ...prev,
            user: storedUser,
            token: storedToken,
            isAuthenticated: true
          }));
          
          // Refresh user data from server
          const currentUser = await AuthService.getCurrentUser();
          setState(prev => ({
            ...prev,
            user: currentUser
          }));
        } else {
          // Session is invalid, clear auth data
          AuthService.clearAuthData();
        }
      } catch (error) {
        console.error('Failed to validate session:', error);
        AuthService.clearAuthData();
      }
    }
  }, []);

  // Login
  const login = useCallback(async (credentials: LoginCredentials): Promise<void> => {
    setState(prev => ({ ...prev, isLoading: true, error: null }));
    
    try {
      const { user, token } = await AuthService.login(credentials);
      
      // Store auth data
      AuthService.storeAuthData(user, token);
      
      // Update state
      setState(prev => ({
        ...prev,
        user,
        token,
        isAuthenticated: true,
        isLoading: false
      }));
      
      // Redirect based on user role
      const redirectPath = user.role === 'admin' ? '/admin' : '/dashboard';
      router.push(redirectPath);
    } catch (error: any) {
      const errorMessage = error.message || 'Login failed';
      setState(prev => ({
        ...prev,
        isLoading: false,
        error: errorMessage
      }));
      throw new Error(errorMessage);
    }
  }, [router]);

  // Register
  const register = useCallback(async (data: RegisterData): Promise<void> => {
    setState(prev => ({ ...prev, isLoading: true, error: null }));
    
    try {
      const { user, token } = await AuthService.register(data);
      
      // Store auth data
      AuthService.storeAuthData(user, token);
      
      // Update state
      setState(prev => ({
        ...prev,
        user,
        token,
        isAuthenticated: true,
        isLoading: false
      }));
      
      // Redirect to dashboard
      router.push('/dashboard');
    } catch (error: any) {
      const errorMessage = error.message || 'Registration failed';
      setState(prev => ({
        ...prev,
        isLoading: false,
        error: errorMessage
      }));
      throw new Error(errorMessage);
    }
  }, [router]);

  // Logout
  const logout = useCallback(async (): Promise<void> => {
    try {
      await AuthService.logout();
    } catch (error) {
      console.error('Logout error:', error);
    } finally {
      // Clear state
      setState({
        user: null,
        token: null,
        isAuthenticated: false,
        isLoading: false,
        error: null
      });
      
      // Redirect to login
      router.push('/login');
    }
  }, [router]);

  // Update profile
  const updateProfile = useCallback(async (data: Partial<User>): Promise<void> => {
    try {
      const updatedUser = await AuthService.updateProfile(data);
      
      // Update stored user data
      if (state.token) {
        AuthService.storeAuthData(updatedUser, state.token);
      }
      
      // Update state
      setState(prev => ({
        ...prev,
        user: updatedUser
      }));
    } catch (error: any) {
      const errorMessage = error.message || 'Profile update failed';
      setState(prev => ({
        ...prev,
        error: errorMessage
      }));
      throw new Error(errorMessage);
    }
  }, [state.token]);

  // Change password
  const changePassword = useCallback(async (data: {
    currentPassword: string;
    newPassword: string;
  }): Promise<void> => {
    try {
      await AuthService.changePassword(data);
    } catch (error: any) {
      const errorMessage = error.message || 'Password change failed';
      throw new Error(errorMessage);
    }
  }, []);

  // Forgot password
  const forgotPassword = useCallback(async (email: string): Promise<void> => {
    try {
      await AuthService.forgotPassword(email);
    } catch (error: any) {
      const errorMessage = error.message || 'Failed to send reset email';
      throw new Error(errorMessage);
    }
  }, []);

  // Reset password
  const resetPassword = useCallback(async (data: {
    token: string;
    newPassword: string;
  }): Promise<void> => {
    try {
      await AuthService.resetPassword(data);
    } catch (error: any) {
      const errorMessage = error.message || 'Password reset failed';
      throw new Error(errorMessage);
    }
  }, []);

  // Upload avatar
  const uploadAvatar = useCallback(async (file: File): Promise<void> => {
    try {
      const { url } = await AuthService.uploadAvatar(file);
      
      if (state.user) {
        const updatedUser = { ...state.user, avatar: url };
        
        // Update stored user data
        if (state.token) {
          AuthService.storeAuthData(updatedUser, state.token);
        }
        
        // Update state
        setState(prev => ({
          ...prev,
          user: updatedUser
        }));
      }
    } catch (error: any) {
      const errorMessage = error.message || 'Avatar upload failed';
      throw new Error(errorMessage);
    }
  }, [state.user, state.token]);

  // Check permissions
  const hasPermission = useCallback((permission: string): boolean => {
    return AuthService.hasPermission(permission);
  }, []);

  // Check role
  const hasRole = useCallback((role: string): boolean => {
    return state.user?.role === role;
  }, [state.user]);

  // Clear error
  const clearAuthError = useCallback((): void => {
    setState(prev => ({ ...prev, error: null }));
  }, []);

  // Refresh token
  const refreshToken = useCallback(async (): Promise<void> => {
    try {
      const { token: newToken } = await AuthService.refreshToken();
      
      if (state.user) {
        AuthService.storeAuthData(state.user, newToken);
        setState(prev => ({
          ...prev,
          token: newToken
        }));
      }
    } catch (error: any) {
      console.error('Token refresh failed:', error);
      // Force logout on refresh failure
      logout();
    }
  }, [state.user, logout]);

  // Initialize auth on mount
  useEffect(() => {
    initializeAuth();
  }, [initializeAuth]);

  // Auto-refresh token before expiration
  useEffect(() => {
    if (!state.token || !state.isAuthenticated) return;

    // Check if token expires soon (within 5 minutes)
    try {
      const payload = JSON.parse(atob(state.token.split('.')[1]));
      const expirationTime = payload.exp * 1000; // Convert to milliseconds
      const currentTime = Date.now();
      const timeUntilExpiration = expirationTime - currentTime;
      const refreshThreshold = 5 * 60 * 1000; // 5 minutes

      if (timeUntilExpiration > 0 && timeUntilExpiration <= refreshThreshold) {
        refreshToken();
      }

      // Set up interval to check token expiration
      const checkInterval = setInterval(() => {
        const now = Date.now();
        const timeLeft = expirationTime - now;

        if (timeLeft <= refreshThreshold && timeLeft > 0) {
          refreshToken();
        } else if (timeLeft <= 0) {
          logout();
        }
      }, 60000); // Check every minute

      return () => clearInterval(checkInterval);
    } catch (error) {
      console.error('Error parsing token:', error);
      logout();
    }
  }, [state.token, state.isAuthenticated, refreshToken, logout]);

  return {
    // State
    user: state.user,
    token: state.token,
    isAuthenticated: state.isAuthenticated,
    isLoading: state.isLoading,
    error: state.error,
    
    // Actions
    login,
    register,
    logout,
    updateProfile,
    changePassword,
    forgotPassword,
    resetPassword,
    uploadAvatar,
    refreshToken,
    clearAuthError,
    
    // Utilities
    hasPermission,
    hasRole,
    initializeAuth
  };
};