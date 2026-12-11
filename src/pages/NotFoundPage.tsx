import { ArrowLeft } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useDocumentTitle } from '../hooks/useDocumentTitle';

export function NotFoundPage() {
  useDocumentTitle('Page Not Found');

  return (
    <div className="max-w-2xl mx-auto px-4 py-24 sm:py-32 text-center">
      <p className="font-mono text-xs uppercase tracking-[0.25em] text-[#7C2D12] dark:text-amber-400">
        404 · Shelf Not Found
      </p>
      <h1 className="font-serif text-5xl sm:text-6xl font-semibold text-stone-900 dark:text-stone-100 mt-3">
        This page isn’t in our catalog
      </h1>
      <p className="text-sm sm:text-base text-stone-600 dark:text-stone-400 mt-4 leading-relaxed max-w-md mx-auto">
        The volume or route you requested may have been moved or removed from the shelf.
      </p>
      <div className="mt-8 flex justify-center">
        <Link
          to="/"
          className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-[#7C2D12] dark:bg-amber-600 text-white text-sm font-medium hover:bg-[#64230D] dark:hover:bg-amber-500 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Home
        </Link>
      </div>
    </div>
  );
}
