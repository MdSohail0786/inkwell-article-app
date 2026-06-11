'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { PenLine, LogOut, User, LayoutDashboard } from 'lucide-react';
import useAuthStore from '../store/authStore';
import toast from 'react-hot-toast';

export default function Navbar() {
  const { user, logout, isAuthenticated } = useAuthStore();
  const router = useRouter();

  const handleLogout = () => {
    logout();
    toast.success('Logged out successfully');
    router.push('/login');
  };

  return (
    <header className="sticky top-0 z-40 bg-ink-950/80 backdrop-blur-md border-b border-ink-800">
      <nav className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-14 flex items-center justify-between">
        {/* Logo */}
        <Link
          href={isAuthenticated ? '/dashboard' : '/'}
          className="flex items-center gap-2 text-amber-500 hover:text-amber-400 transition-colors"
        >
          <PenLine className="w-5 h-5" />
          <span className="font-bold text-lg tracking-tight">Inkwell</span>
        </Link>

        {/* Right side */}
        {isAuthenticated && user ? (
          <div className="flex items-center gap-1">
            {/* Dashboard link */}
            <Link href="/dashboard" className="btn-ghost hidden sm:flex text-sm">
              <LayoutDashboard className="w-4 h-4" />
              Dashboard
            </Link>

            {/* User info */}
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-ink-900 border border-ink-800 ml-2">
              <div className="w-6 h-6 rounded-full bg-amber-500/20 border border-amber-500/40 flex items-center justify-center">
                <User className="w-3 h-3 text-amber-500" />
              </div>
              <div className="hidden sm:block">
                <p className="text-xs font-medium text-ink-200 leading-none">{user.name}</p>
                <p className="text-xs text-ink-500 capitalize mt-0.5">{user.role}</p>
              </div>
            </div>

            {/* Logout */}
            <button
              onClick={handleLogout}
              className="btn-ghost ml-1 text-sm text-red-400 hover:text-red-300 hover:bg-red-900/20"
              title="Logout"
            >
              <LogOut className="w-4 h-4" />
              <span className="hidden sm:inline">Logout</span>
            </button>
          </div>
        ) : (
          <div className="flex items-center gap-2">
            <Link href="/login" className="btn-ghost text-sm">
              Login
            </Link>
            <Link href="/signup" className="btn-primary text-sm py-2">
              Get Started
            </Link>
          </div>
        )}
      </nav>
    </header>
  );
}
