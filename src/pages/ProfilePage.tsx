import { useEffect, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { apiRequest } from '../lib/api';
import type { Book, BorrowRecord } from '../types';

export function ProfilePage() {
  useDocumentTitle('My Profile');

  const { user, updateProfile } = useAuth();
  const { showToast } = useToast();

  const [name, setName] = useState(user?.name || '');
  const [photoUrl, setPhotoUrl] = useState(user?.photoUrl || '');
  const [myBooksCount, setMyBooksCount] = useState(0);
  const [myBorrowsCount, setMyBorrowsCount] = useState(0);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (user) {
      setName(user.name);
      setPhotoUrl(user.photoUrl || '');
    }
  }, [user]);

  useEffect(() => {
    let active = true;
    async function loadStats() {
      if (!user) return;
      try {
        const [books, borrows] = await Promise.all([
          apiRequest<Book[]>(`/api/books?ownerEmail=${encodeURIComponent(user.email)}`),
          apiRequest<BorrowRecord[]>('/api/borrows'),
        ]);
        if (active) {
          setMyBooksCount(books.length);
          setMyBorrowsCount(borrows.length);
        }
      } catch {
        // Ignore stat load errors
      }
    }
    loadStats();
    return () => {
      active = false;
    };
  }, [user]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      showToast('Display name cannot be empty.', 'error');
      return;
    }
    setSaving(true);
    try {
      await updateProfile({ name: name.trim(), photoUrl: photoUrl.trim() });
      showToast('Profile updated.', 'success');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Unable to update profile.', 'error');
    } finally {
      setSaving(false);
    }
  };

  if (!user) return null;

  const initials = user.name
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
      <div className="border-b border-stone-200/80 dark:border-stone-800 pb-6 mb-10">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#7C2D12] dark:text-amber-400">
          Member Card
        </p>
        <h1 className="font-serif text-4xl sm:text-5xl font-semibold text-stone-900 dark:text-stone-100 mt-1">
          My Profile
        </h1>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
        {/* Left Summary Card */}
        <div className="md:col-span-5 rounded-2xl border border-stone-200/80 dark:border-stone-800 bg-white dark:bg-[#1B1815] p-6 space-y-6">
          <div className="flex items-center gap-4">
            {user.photoUrl ? (
              <img
                src={user.photoUrl}
                alt={user.name}
                referrerPolicy="no-referrer"
                className="w-16 h-16 rounded-full object-cover border border-stone-200 dark:border-stone-700"
              />
            ) : (
              <span className="w-16 h-16 rounded-full bg-[#7C2D12] dark:bg-amber-600 text-white font-serif text-2xl font-semibold flex items-center justify-center shrink-0">
                {initials}
              </span>
            )}
            <div className="min-w-0">
              <h2 className="font-serif text-2xl font-semibold text-stone-900 dark:text-stone-100 truncate">
                {user.name}
              </h2>
              <p className="text-xs text-stone-500 dark:text-stone-400 truncate mt-0.5">
                {user.email}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 pt-4 border-t border-stone-200/80 dark:border-stone-800">
            <Link
              to="/my-books"
              className="rounded-xl bg-[#FAF7F2] dark:bg-[#24201C] p-4 hover:bg-stone-100 dark:hover:bg-stone-800 transition-colors"
            >
              <p className="text-xs text-stone-500 dark:text-stone-400">Contributed</p>
              <p className="font-serif text-3xl font-semibold text-stone-900 dark:text-stone-100 tabular-nums mt-1">
                {myBooksCount}
              </p>
            </Link>
            <Link
              to="/my-borrows"
              className="rounded-xl bg-[#FAF7F2] dark:bg-[#24201C] p-4 hover:bg-stone-100 dark:hover:bg-stone-800 transition-colors"
            >
              <p className="text-xs text-stone-500 dark:text-stone-400">Borrowed</p>
              <p className="font-serif text-3xl font-semibold text-stone-900 dark:text-stone-100 tabular-nums mt-1">
                {myBorrowsCount}
              </p>
            </Link>
          </div>
        </div>

        {/* Right Edit Profile Form */}
        <form
          onSubmit={handleSubmit}
          className="md:col-span-7 rounded-2xl border border-stone-200/80 dark:border-stone-800 bg-white dark:bg-[#1B1815] p-6 sm:p-8 space-y-5"
        >
          <h2 className="font-serif text-2xl font-semibold text-stone-900 dark:text-stone-100">
            Update Details
          </h2>

          <div>
            <label
              htmlFor="profile-name"
              className="block text-xs font-medium uppercase tracking-wider text-stone-600 dark:text-stone-300 mb-1.5"
            >
              Display Name
            </label>
            <input
              id="profile-name"
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-lg border border-stone-300 dark:border-stone-700 bg-transparent text-sm text-stone-900 dark:text-stone-100 focus:outline-none focus:ring-2 focus:ring-[#7C2D12] dark:focus:ring-amber-500"
            />
          </div>

          <div>
            <label
              htmlFor="profile-email"
              className="block text-xs font-medium uppercase tracking-wider text-stone-500 dark:text-stone-400 mb-1.5"
            >
              Email Address
            </label>
            <input
              id="profile-email"
              type="email"
              readOnly
              value={user.email}
              className="w-full px-3.5 py-2.5 rounded-lg border border-stone-200 dark:border-stone-800 bg-stone-100/80 dark:bg-stone-900/60 text-sm text-stone-600 dark:text-stone-300"
            />
          </div>

          <div>
            <label
              htmlFor="profile-photo"
              className="block text-xs font-medium uppercase tracking-wider text-stone-600 dark:text-stone-300 mb-1.5"
            >
              Photo URL
            </label>
            <input
              id="profile-photo"
              type="url"
              value={photoUrl}
              onChange={(e) => setPhotoUrl(e.target.value)}
              placeholder="https://example.com/photo.jpg"
              className="w-full px-3.5 py-2.5 rounded-lg border border-stone-300 dark:border-stone-700 bg-transparent text-sm text-stone-900 dark:text-stone-100 focus:outline-none focus:ring-2 focus:ring-[#7C2D12] dark:focus:ring-amber-500"
            />
          </div>

          <button
            type="submit"
            disabled={saving}
            className="px-5 py-2.5 rounded-lg bg-[#7C2D12] dark:bg-amber-600 text-white text-sm font-medium hover:bg-[#64230D] dark:hover:bg-amber-500 disabled:opacity-60 transition-colors cursor-pointer"
          >
            {saving ? 'Saving...' : 'Save Profile'}
          </button>
        </form>
      </div>
    </div>
  );
}
