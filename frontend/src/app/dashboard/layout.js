import { AuthProvider } from '../../context/AuthProvider';
import Navbar from '../../components/Navbar';
import Sidebar from '../../components/Sidebar';

/**
 * Shared layout for all authenticated pages.
 * Wraps content with Navbar + Sidebar.
 */
export default function AppLayout({ children }) {
  return (
    <AuthProvider>
      <div className="min-h-screen bg-ink-950">
        <Navbar />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex gap-8">
            <Sidebar />
            <main className="flex-1 min-w-0">
              {children}
            </main>
          </div>
        </div>
      </div>
    </AuthProvider>
  );
}
