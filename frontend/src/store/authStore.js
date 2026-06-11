import { create } from 'zustand';
import { authService } from '../services/auth.service';

/**
 * Global auth state using Zustand.
 * Persists token/user in localStorage; hydrates on first use.
 */
const useAuthStore = create((set, get) => ({
  user: null,
  token: null,
  isAuthenticated: false,
  isLoading: false,

  /**
   * Hydrate auth state from localStorage.
   * Call on app mount (in AuthProvider).
   */
  initialize: () => {
    if (typeof window === 'undefined') return;

    const token = localStorage.getItem('token');
    const userStr = localStorage.getItem('user');

    if (token && userStr) {
      try {
        const user = JSON.parse(userStr);
        set({ user, token, isAuthenticated: true });
      } catch {
        // Corrupt data — clear it
        localStorage.removeItem('token');
        localStorage.removeItem('user');
      }
    }
  },

  login: async (credentials) => {
    set({ isLoading: true });
    try {
      const data = await authService.login(credentials);
      set({
        user: data.user,
        token: data.token,
        isAuthenticated: true,
        isLoading: false,
      });
      return data;
    } catch (error) {
      set({ isLoading: false });
      throw error;
    }
  },

  signup: async (userData) => {
    set({ isLoading: true });
    try {
      const data = await authService.signup(userData);
      // Store and update state after signup (auto-login)
      localStorage.setItem('token', data.token);
      localStorage.setItem('user', JSON.stringify(data.user));
      set({
        user: data.user,
        token: data.token,
        isAuthenticated: true,
        isLoading: false,
      });
      return data;
    } catch (error) {
      set({ isLoading: false });
      throw error;
    }
  },

  logout: () => {
    authService.logout();
    set({ user: null, token: null, isAuthenticated: false });
  },

  // Convenience getters
  isAdmin: () => get().user?.role === 'admin',
}));

export default useAuthStore;
