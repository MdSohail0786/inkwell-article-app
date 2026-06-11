'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  FileText,
  FilePlus,
  Shield,
  ChevronRight,
} from 'lucide-react';
import useAuthStore from '../store/authStore';
import clsx from 'clsx';

const navItems = [
  {
    label: 'Dashboard',
    href: '/dashboard',
    icon: LayoutDashboard,
    roles: ['user', 'admin'],
  },
  {
    label: 'My Articles',
    href: '/articles',
    icon: FileText,
    roles: ['user', 'admin'],
  },
  {
    label: 'New Article',
    href: '/articles/create',
    icon: FilePlus,
    roles: ['user'],
  },
];

export default function Sidebar() {
  const pathname = usePathname();
  const { user } = useAuthStore();

  const visibleItems = navItems.filter(
    (item) => user && item.roles.includes(user.role)
  );

  return (
    <aside className="w-56 shrink-0 hidden lg:block">
      <div className="sticky top-20">
        {/* Role badge */}
        {user?.role === 'admin' && (
          <div className="flex items-center gap-2 px-3 py-2 mb-4 bg-amber-500/10 border border-amber-500/25 rounded-lg">
            <Shield className="w-3.5 h-3.5 text-amber-500" />
            <span className="text-xs font-semibold text-amber-500 uppercase tracking-wide">
              Admin Mode
            </span>
          </div>
        )}

        {/* Nav items */}
        <nav className="space-y-1">
          {visibleItems.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href || pathname.startsWith(item.href + '/');

            return (
              <Link
                key={item.href}
                href={item.href}
                className={clsx(
                  'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 group',
                  isActive
                    ? 'bg-amber-500/15 text-amber-400 border border-amber-500/25'
                    : 'text-ink-400 hover:text-ink-200 hover:bg-ink-800'
                )}
              >
                <Icon className={clsx('w-4 h-4', isActive ? 'text-amber-500' : '')} />
                <span className="flex-1">{item.label}</span>
                {isActive && (
                  <ChevronRight className="w-3.5 h-3.5 text-amber-500/60" />
                )}
              </Link>
            );
          })}
        </nav>
      </div>
    </aside>
  );
}
