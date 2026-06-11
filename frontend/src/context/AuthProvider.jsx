'use client';

import { useEffect } from 'react';
import useAuthStore from '../store/authStore';

/**
 * AuthProvider: hydrates Zustand auth state from localStorage on mount.
 * Wrap the app root with this.
 */
export function AuthProvider({ children }) {
  const initialize = useAuthStore((s) => s.initialize);

  useEffect(() => {
    initialize();
  }, [initialize]);

  return children;
}
