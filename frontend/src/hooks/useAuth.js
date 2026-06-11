import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import useAuthStore from '../store/authStore';

/**
 * Hook that ensures user is authenticated.
 * Redirects to /login if not.
 * @param {string} requiredRole - Optional: 'admin' to restrict to admins only
 */
export function useRequireAuth(requiredRole = null) {
  const router = useRouter();
  const { user, isAuthenticated, initialize } = useAuthStore();

  useEffect(() => {
    initialize();
  }, [initialize]);

  useEffect(() => {
    if (!isAuthenticated) {
      router.replace('/login');
      return;
    }

    if (requiredRole && user?.role !== requiredRole) {
      router.replace('/dashboard');
    }
  }, [isAuthenticated, user, requiredRole, router]);

  return { user, isAuthenticated };
}

/**
 * Hook that checks if current user is an admin.
 */
export function useIsAdmin() {
  const { user } = useAuthStore();
  return user?.role === 'admin';
}
