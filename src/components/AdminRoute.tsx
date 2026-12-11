import { ShieldAlert } from 'lucide-react';
import type { ReactNode } from 'react';
import { Link, Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { LoadingSpinner } from './LoadingSpinner';

export function AdminRoute({ children }: { children: ReactNode }) {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return <LoadingSpinner label="Verifying curator permissions..." />;
  }

  if (!user) {
    return <Navigate to="/login" state={{ from: location.pathname + location.search }} replace />;
  }

  if (user.role !== 'admin') {
    return (
      <div className="max-w-lg mx-auto px-4 py-20 text-center space-y-4">
        <div className="w-12 h-12 rounded-xl bg-amber-100 dark:bg-amber-950/50 text-[#7C2D12] dark:text-amber-400 flex items-center justify-center mx-auto">
          <ShieldAlert className="w-6 h-6" />
        </div>
        <h1 className="font-serif text-3xl font-semibold text-stone-900 dark:text-stone-100">
          Admin Access Required
        </h1>
        <p className="text-sm text-stone-600 dark:text-stone-400">
          This area is reserved for BookNook library curators. You are signed in as a standard member.
        </p>
        <Link
          to="/"
          className="inline-flex items-center px-5 py-2.5 rounded-lg bg-[#7C2D12] dark:bg-amber-600 text-white text-sm font-medium"
        >
          Return Home
        </Link>
      </div>
    );
  }

  return <>{children}</>;
}
