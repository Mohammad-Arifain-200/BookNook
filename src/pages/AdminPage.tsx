import { BookOpen, Coffee, RotateCcw, Search, ShieldCheck, Trash2, Users } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { BookCoverArt } from '../components/BookCoverArt';
import { ConfirmModal } from '../components/ConfirmModal';
import { LoadingSpinner } from '../components/LoadingSpinner';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { apiRequest, getDaysRemaining } from '../lib/api';
import type { AdminStats, Book, BorrowRecord, UserProfile } from '../types';

export function AdminPage() {
  useDocumentTitle('Admin Control Panel');

  const { user: currentUser } = useAuth();
  const { showToast } = useToast();

  const [tab, setTab] = useState<'books' | 'borrows' | 'users'>('books');
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [books, setBooks] = useState<Book[]>([]);
  const [borrows, setBorrows] = useState<BorrowRecord[]>([]);
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  const [deletingBook, setDeletingBook] = useState<Book | null>(null);
  const [forcingBorrow, setForcingBorrow] = useState<BorrowRecord | null>(null);
  const [actionBusy, setActionBusy] = useState(false);
  const [updatingUserId, setUpdatingUserId] = useState<string | null>(null);

  const fetchAdminData = useCallback(async () => {
    setLoading(true);
    try {
      const [statsRes, booksRes, borrowsRes, usersRes] = await Promise.all([
        apiRequest<AdminStats>('/api/admin/stats'),
        apiRequest<Book[]>('/api/books?sort=newest'),
        apiRequest<BorrowRecord[]>('/api/admin/borrows'),
        apiRequest<UserProfile[]>('/api/admin/users'),
      ]);
      setStats(statsRes);
      setBooks(booksRes);
      setBorrows(borrowsRes);
      setUsers(usersRes);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Unable to load admin console.', 'error');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    fetchAdminData();
  }, [fetchAdminData]);

  const handleDeleteBook = async () => {
    if (!deletingBook) return;
    setActionBusy(true);
    try {
      await apiRequest(`/api/books/${deletingBook.id}`, { method: 'DELETE' });
      showToast(`Removed "${deletingBook.title}" from the library.`, 'success');
      setDeletingBook(null);
      await fetchAdminData();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Could not delete book.', 'error');
    } finally {
      setActionBusy(false);
    }
  };

  const handleForceReturn = async () => {
    if (!forcingBorrow) return;
    setActionBusy(true);
    try {
      await apiRequest(`/api/borrows/${forcingBorrow.id}`, { method: 'DELETE' });
      showToast(`Returned "${forcingBorrow.bookTitle}" to shelf inventory.`, 'success');
      setForcingBorrow(null);
      await fetchAdminData();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Could not force return.', 'error');
    } finally {
      setActionBusy(false);
    }
  };

  const handleToggleRole = async (target: UserProfile) => {
    const nextRole = target.role === 'admin' ? 'user' : 'admin';
    setUpdatingUserId(target.id);
    try {
      const res = await apiRequest<{ user: UserProfile }>(`/api/admin/users/${target.id}/role`, {
        method: 'PATCH',
        body: JSON.stringify({ role: nextRole }),
      });
      setUsers((prev) => prev.map((u) => (u.id === target.id ? res.user : u)));
      showToast(`Updated ${res.user.name}'s role to ${res.user.role}.`, 'success');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Could not update role.', 'error');
    } finally {
      setUpdatingUserId(null);
    }
  };

  const filteredBooks = books.filter((b) => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return true;
    return (
      b.title.toLowerCase().includes(q) ||
      b.author.toLowerCase().includes(q) ||
      b.addedByEmail.toLowerCase().includes(q) ||
      (b.city || '').toLowerCase().includes(q)
    );
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-16 overflow-x-hidden">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-stone-200/80 dark:border-stone-800 pb-6 mb-8">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#E87A14]">
            Curator Console
          </p>
          <h1 className="font-serif text-3xl sm:text-5xl font-semibold text-stone-900 dark:text-stone-100 mt-1">
            Admin Control Panel
          </h1>
          <p className="text-sm sm:text-base text-stone-600 dark:text-stone-400 mt-2">
            Monitor chapter shelves, location approvals, return handoffs, and member roles.
          </p>
        </div>

        <Link
          to="/add-book"
          className="inline-flex items-center justify-center min-h-[44px] px-5 py-2.5 rounded-lg bg-[#E87A14] hover:bg-[#cf6b0e] text-white text-sm font-semibold transition-colors whitespace-nowrap shrink-0"
        >
          Add Book to Shelf
        </Link>
      </div>

      {loading ? (
        <LoadingSpinner label="Loading library analytics..." />
      ) : (
        <>
          {/* Summary Metric Cards */}
          {stats && (
            <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-3.5 sm:gap-4 mb-10">
              <div className="rounded-xl border border-stone-200/80 dark:border-stone-800 bg-white dark:bg-[#1B1815] p-4">
                <p className="text-xs text-stone-500 dark:text-stone-400">Total Books</p>
                <p className="font-serif text-3xl font-semibold text-stone-900 dark:text-stone-100 mt-1 tabular-nums">
                  {stats.totalBooks}
                </p>
              </div>
              <div className="rounded-xl border border-stone-200/80 dark:border-stone-800 bg-white dark:bg-[#1B1815] p-4">
                <p className="text-xs text-stone-500 dark:text-stone-400">Available Copies</p>
                <p className="font-serif text-3xl font-semibold text-stone-900 dark:text-stone-100 mt-1 tabular-nums">
                  {stats.totalAvailableCopies}
                </p>
              </div>
              <div className="rounded-xl border border-stone-200/80 dark:border-stone-800 bg-white dark:bg-[#1B1815] p-4">
                <p className="text-xs text-stone-500 dark:text-stone-400">Active Borrows</p>
                <p className="font-serif text-3xl font-semibold text-stone-900 dark:text-stone-100 mt-1 tabular-nums">
                  {stats.activeBorrows}
                </p>
              </div>
              <div className="rounded-xl border border-stone-200/80 dark:border-stone-800 bg-white dark:bg-[#1B1815] p-4">
                <p className="text-xs text-stone-500 dark:text-stone-400">Pending Requests</p>
                <p className="font-serif text-3xl font-semibold text-[#E87A14] mt-1 tabular-nums">
                  {stats.pendingRequests ?? 0}
                </p>
              </div>
              <div className="rounded-xl border border-stone-200/80 dark:border-stone-800 bg-white dark:bg-[#1B1815] p-4">
                <p className="text-xs text-stone-500 dark:text-stone-400">Due Soon / Late</p>
                <p className="font-serif text-3xl font-semibold text-[#E87A14] mt-1 tabular-nums">
                  {stats.dueSoonOrOverdue}
                </p>
              </div>
              <div className="rounded-xl border border-stone-200/80 dark:border-stone-800 bg-white dark:bg-[#1B1815] p-4">
                <p className="text-xs text-stone-500 dark:text-stone-400">Total Users</p>
                <p className="font-serif text-3xl font-semibold text-stone-900 dark:text-stone-100 mt-1 tabular-nums">
                  {stats.totalUsers}
                </p>
              </div>
              <div className="rounded-xl border border-stone-200/80 dark:border-stone-800 bg-white dark:bg-[#1B1815] p-4">
                <p className="text-xs text-stone-500 dark:text-stone-400">Accepted Cha</p>
                <p className="font-serif text-3xl font-semibold text-stone-900 dark:text-stone-100 mt-1 tabular-nums">
                  {stats.acceptedChaTreats}
                </p>
              </div>
            </div>
          )}

          {/* Segmented Management Tabs */}
          <div className="flex flex-wrap items-center gap-2 p-1 rounded-xl bg-stone-100 dark:bg-[#1A1714] border border-stone-200/80 dark:border-stone-800 w-full sm:w-fit mb-6">
            <button
              type="button"
              onClick={() => setTab('books')}
              className={`flex-1 sm:flex-initial inline-flex items-center justify-center gap-2 min-h-[40px] px-4 py-2 rounded-lg text-sm font-medium transition-colors cursor-pointer whitespace-nowrap ${
                tab === 'books'
                  ? 'bg-white dark:bg-[#26211C] text-stone-900 dark:text-stone-100 shadow-xs'
                  : 'text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-200'
              }`}
            >
              <BookOpen className="w-4 h-4" />
              All Books ({books.length})
            </button>
            <button
              type="button"
              onClick={() => setTab('borrows')}
              className={`flex-1 sm:flex-initial inline-flex items-center justify-center gap-2 min-h-[40px] px-4 py-2 rounded-lg text-sm font-medium transition-colors cursor-pointer whitespace-nowrap ${
                tab === 'borrows'
                  ? 'bg-white dark:bg-[#26211C] text-stone-900 dark:text-stone-100 shadow-xs'
                  : 'text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-200'
              }`}
            >
              <Coffee className="w-4 h-4" />
              All Borrows ({borrows.length})
            </button>
            <button
              type="button"
              onClick={() => setTab('users')}
              className={`flex-1 sm:flex-initial inline-flex items-center justify-center gap-2 min-h-[40px] px-4 py-2 rounded-lg text-sm font-medium transition-colors cursor-pointer whitespace-nowrap ${
                tab === 'users'
                  ? 'bg-white dark:bg-[#26211C] text-stone-900 dark:text-stone-100 shadow-xs'
                  : 'text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-200'
              }`}
            >
              <Users className="w-4 h-4" />
              Users ({users.length})
            </button>
          </div>

          {tab === 'books' && (
            <div className="space-y-4">
              <div className="relative max-w-md">
                <Search className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Filter books by title, author, city, or email..."
                  className="w-full min-h-[44px] pl-10 pr-4 py-2.5 rounded-lg border border-stone-300 dark:border-stone-700 bg-white dark:bg-[#1B1815] text-sm text-stone-900 dark:text-stone-100 focus:outline-none focus:ring-2 focus:ring-[#E87A14]"
                />
              </div>

              {/* Mobile Admin Books Cards */}
              <div className="md:hidden space-y-3">
                {filteredBooks.map((book) => (
                  <div
                    key={`admin-m-book-${book.id}`}
                    className="rounded-2xl border border-stone-200/80 dark:border-stone-800 bg-white dark:bg-[#1B1815] p-4 space-y-3"
                  >
                    <div className="flex items-start gap-3">
                      <div className="w-11 h-14 rounded-[2px] overflow-hidden shadow-xs shrink-0">
                        <BookCoverArt book={book} compact />
                      </div>
                      <div className="min-w-0 flex-1">
                        <Link
                          to={`/books/${book.id}`}
                          className="font-serif text-lg font-semibold text-stone-900 dark:text-stone-100 hover:text-[#E87A14] truncate block"
                        >
                          {book.title}
                        </Link>
                        <p className="text-xs text-stone-500 dark:text-stone-400 truncate">
                          {book.author} · {book.category}
                        </p>
                        <p className="text-xs text-stone-600 dark:text-stone-300 mt-1 truncate">
                          Owner: {book.addedByName} · {book.fixedLocation || `${book.area}, ${book.city}`}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center justify-between pt-2 border-t border-stone-100 dark:border-stone-800">
                      <span className="text-xs text-stone-600 dark:text-stone-300 tabular-nums">
                        {book.availableCopies} / {book.totalCopies} available
                      </span>
                      <button
                        type="button"
                        onClick={() => setDeletingBook(book)}
                        className="inline-flex items-center gap-1.5 min-h-[40px] px-3 py-1.5 rounded-lg border border-red-200 dark:border-red-900/60 text-xs font-medium text-red-700 dark:text-red-400 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        Remove
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              {/* Desktop Admin Books Table */}
              <div className="hidden md:block rounded-2xl border border-stone-200/80 dark:border-stone-800 bg-white dark:bg-[#1B1815] overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-stone-200 dark:border-stone-800 text-xs uppercase tracking-wider text-stone-500 dark:text-stone-400 bg-stone-50/70 dark:bg-[#161310]">
                        <th className="py-3.5 px-5 font-semibold">Book</th>
                        <th className="py-3.5 px-5 font-semibold">Owner &amp; Spot</th>
                        <th className="py-3.5 px-5 font-semibold">Category</th>
                        <th className="py-3.5 px-5 font-semibold">Copies</th>
                        <th className="py-3.5 px-5 font-semibold text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-stone-200/70 dark:divide-stone-800/80 text-sm">
                      {filteredBooks.map((book) => (
                        <tr
                          key={book.id}
                          className="hover:bg-stone-50/60 dark:hover:bg-stone-900/40 transition-colors"
                        >
                          <td className="py-4 px-5">
                            <div className="flex items-center gap-3.5">
                              <div className="w-10 h-13 rounded-[2px] overflow-hidden shadow-xs shrink-0">
                                <BookCoverArt book={book} compact />
                              </div>
                              <div className="min-w-0">
                                <Link
                                  to={`/books/${book.id}`}
                                  className="font-serif text-base font-semibold text-stone-900 dark:text-stone-100 hover:text-[#E87A14] truncate block max-w-xs"
                                >
                                  {book.title}
                                </Link>
                                <p className="text-xs text-stone-500 dark:text-stone-400 truncate">
                                  {book.author}
                                </p>
                              </div>
                            </div>
                          </td>
                          <td className="py-4 px-5 text-xs text-stone-600 dark:text-stone-300">
                            <p className="font-medium text-stone-900 dark:text-stone-100">
                              {book.addedByName}
                            </p>
                            <p className="text-stone-500 dark:text-stone-400">
                              {book.fixedLocation || `${book.area}, ${book.city}`}
                            </p>
                          </td>
                          <td className="py-4 px-5 text-stone-700 dark:text-stone-300">
                            {book.category}
                          </td>
                          <td className="py-4 px-5 text-stone-700 dark:text-stone-300 tabular-nums whitespace-nowrap">
                            {book.availableCopies} / {book.totalCopies}
                          </td>
                          <td className="py-4 px-5 text-right">
                            <button
                              type="button"
                              onClick={() => setDeletingBook(book)}
                              className="inline-flex items-center gap-1.5 min-h-[38px] px-3 py-1.5 rounded-lg border border-red-200 dark:border-red-900/60 text-xs font-medium text-red-700 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30 cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                              Remove
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {tab === 'borrows' && (
            <>
              {borrows.length === 0 ? (
                <div className="rounded-2xl border border-stone-200/80 dark:border-stone-800 bg-white dark:bg-[#1B1815] p-10 text-center text-sm text-stone-500 dark:text-stone-400">
                  No borrow requests or checkouts recorded yet.
                </div>
              ) : (
                <>
                  {/* Mobile Admin Borrows Cards */}
                  <div className="md:hidden space-y-3">
                    {borrows.map((rec) => {
                      const daysLeft = getDaysRemaining(rec.returnDate);
                      return (
                        <div
                          key={`admin-m-borrow-${rec.id}`}
                          className="rounded-2xl border border-stone-200/80 dark:border-stone-800 bg-white dark:bg-[#1B1815] p-4 space-y-2.5"
                        >
                          <div className="flex items-start justify-between gap-2">
                            <Link
                              to={`/books/${rec.bookId}`}
                              className="font-serif text-lg font-semibold text-stone-900 dark:text-stone-100 hover:text-[#E87A14] truncate"
                            >
                              {rec.bookTitle}
                            </Link>
                            <span
                              className={`text-xs tabular-nums shrink-0 ${
                                daysLeft <= 2
                                  ? 'font-semibold text-[#E87A14]'
                                  : 'text-stone-500 dark:text-stone-400'
                              }`}
                            >
                              {daysLeft <= 0 ? 'Due/Late' : `${daysLeft}d left`}
                            </span>
                          </div>
                          <p className="text-xs text-stone-600 dark:text-stone-300">
                            <strong className="text-stone-900 dark:text-stone-100">{rec.userName}</strong>{' '}
                            → {rec.ownerName}
                          </p>
                          <p className="text-xs text-stone-700 dark:text-amber-300 font-medium">
                            {rec.status === 'pending_approval'
                              ? 'Pending Approval'
                              : rec.status === 'rejected'
                                ? 'Declined'
                                : `#${rec.handoverCode} (${rec.handoverStatus})`}
                          </p>
                          <p className="text-xs text-stone-500 dark:text-stone-400 truncate">
                            {rec.finalLocation || rec.suggestedLocation || rec.ownerFixedLocation}
                          </p>
                          <div className="pt-2 border-t border-stone-100 dark:border-stone-800 flex items-center justify-between gap-2">
                            <span className="text-xs text-stone-500 dark:text-stone-400">
                              {rec.chaOffer?.offered
                                ? `${rec.chaOffer.drinkType || rec.chaOffer.teaType} · ${rec.chaOffer.status}`
                                : 'No Cha card'}
                            </span>
                            <button
                              type="button"
                              onClick={() => setForcingBorrow(rec)}
                              className="inline-flex items-center gap-1.5 min-h-[40px] px-3 py-1.5 rounded-lg bg-[#E87A14] hover:bg-[#cf6b0e] text-white text-xs font-semibold cursor-pointer"
                            >
                              <RotateCcw className="w-3.5 h-3.5" />
                              Force Return
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {/* Desktop Admin Borrows Table */}
                  <div className="hidden md:block rounded-2xl border border-stone-200/80 dark:border-stone-800 bg-white dark:bg-[#1B1815] overflow-hidden">
                    <div className="overflow-x-auto">
                      <table className="w-full text-left border-collapse">
                        <thead>
                          <tr className="border-b border-stone-200 dark:border-stone-800 text-xs uppercase tracking-wider text-stone-500 dark:text-stone-400 bg-stone-50/70 dark:bg-[#161310]">
                            <th className="py-3.5 px-5 font-semibold">Book</th>
                            <th className="py-3.5 px-5 font-semibold">Borrower → Owner</th>
                            <th className="py-3.5 px-5 font-semibold">Status &amp; Spot</th>
                            <th className="py-3.5 px-5 font-semibold">Due Date</th>
                            <th className="py-3.5 px-5 font-semibold">1 Cup Cha</th>
                            <th className="py-3.5 px-5 font-semibold text-right">Action</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-stone-200/70 dark:divide-stone-800/80 text-sm">
                          {borrows.map((rec) => {
                            const daysLeft = getDaysRemaining(rec.returnDate);
                            return (
                              <tr
                                key={rec.id}
                                className="hover:bg-stone-50/60 dark:hover:bg-stone-900/40 transition-colors"
                              >
                                <td className="py-4 px-5 font-serif text-base font-semibold text-stone-900 dark:text-stone-100">
                                  <Link
                                    to={`/books/${rec.bookId}`}
                                    className="hover:text-[#E87A14]"
                                  >
                                    {rec.bookTitle}
                                  </Link>
                                </td>
                                <td className="py-4 px-5 text-xs text-stone-600 dark:text-stone-300">
                                  <span className="font-medium text-stone-900 dark:text-stone-100">
                                    {rec.userName}
                                  </span>{' '}
                                  → {rec.ownerName}
                                </td>
                                <td className="py-4 px-5 text-xs">
                                  <p className="font-semibold text-stone-900 dark:text-amber-300">
                                    {rec.status === 'pending_approval'
                                      ? 'Pending Approval'
                                      : rec.status === 'rejected'
                                        ? 'Declined'
                                        : `#${rec.handoverCode} (${rec.handoverStatus})`}
                                  </p>
                                  <p className="text-stone-500 dark:text-stone-400">
                                    {rec.finalLocation || rec.suggestedLocation || rec.ownerFixedLocation}
                                  </p>
                                </td>
                                <td className="py-4 px-5 text-xs tabular-nums whitespace-nowrap">
                                  <span
                                    className={
                                      daysLeft <= 2
                                        ? 'font-semibold text-[#E87A14]'
                                        : 'text-stone-600 dark:text-stone-300'
                                    }
                                  >
                                    {new Date(rec.returnDate).toLocaleDateString('en-US', {
                                      month: 'short',
                                      day: 'numeric',
                                    })}{' '}
                                    ({daysLeft <= 0 ? 'Due/Late' : `${daysLeft}d left`})
                                  </span>
                                </td>
                                <td className="py-4 px-5 text-xs text-stone-600 dark:text-stone-300 whitespace-nowrap">
                                  {rec.chaOffer?.offered
                                    ? `${rec.chaOffer.drinkType || rec.chaOffer.teaType} · ${rec.chaOffer.status}`
                                    : 'None'}
                                </td>
                                <td className="py-4 px-5 text-right">
                                  <button
                                    type="button"
                                    onClick={() => setForcingBorrow(rec)}
                                    className="inline-flex items-center gap-1.5 min-h-[38px] px-3 py-1.5 rounded-lg bg-[#E87A14] hover:bg-[#cf6b0e] text-white text-xs font-semibold cursor-pointer whitespace-nowrap"
                                  >
                                    <RotateCcw className="w-3.5 h-3.5" />
                                    Force Return
                                  </button>
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </>
              )}
            </>
          )}

          {tab === 'users' && (
            <>
              {/* Mobile Admin Users Cards */}
              <div className="md:hidden space-y-3">
                {users.map((member) => {
                  const isSelf =
                    currentUser?.email.toLowerCase() === member.email.toLowerCase();
                  const busy = updatingUserId === member.id;
                  return (
                    <div
                      key={`admin-m-user-${member.id}`}
                      className="rounded-2xl border border-stone-200/80 dark:border-stone-800 bg-white dark:bg-[#1B1815] p-4 space-y-2.5"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <p className="font-medium text-stone-900 dark:text-stone-100 truncate">
                            {member.name}
                          </p>
                          <p className="text-xs text-stone-500 dark:text-stone-400 truncate">
                            {member.email}
                          </p>
                        </div>
                        <span
                          className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded text-xs font-medium shrink-0 ${
                            member.role === 'admin'
                              ? 'bg-[#E87A14]/15 text-[#E87A14]'
                              : 'bg-stone-100 text-stone-700 dark:bg-stone-800 dark:text-stone-300'
                          }`}
                        >
                          <ShieldCheck className="w-3 h-3" />
                          {member.role}
                        </span>
                      </div>
                      <div className="pt-2 border-t border-stone-100 dark:border-stone-800 flex items-center justify-between gap-2">
                        <span className="text-xs uppercase tracking-wider text-stone-500 dark:text-stone-400">
                          {member.provider}
                        </span>
                        <button
                          type="button"
                          disabled={busy || (isSelf && member.role === 'admin')}
                          onClick={() => handleToggleRole(member)}
                          className="min-h-[40px] px-3 py-1.5 rounded-lg border border-stone-300 dark:border-stone-700 text-xs font-medium text-stone-700 dark:text-stone-200 disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer"
                        >
                          {busy
                            ? 'Updating...'
                            : member.role === 'admin'
                              ? 'Set as User'
                              : 'Promote to Admin'}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Desktop Admin Users Table */}
              <div className="hidden md:block rounded-2xl border border-stone-200/80 dark:border-stone-800 bg-white dark:bg-[#1B1815] overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-stone-200 dark:border-stone-800 text-xs uppercase tracking-wider text-stone-500 dark:text-stone-400 bg-stone-50/70 dark:bg-[#161310]">
                        <th className="py-3.5 px-5 font-semibold">Member</th>
                        <th className="py-3.5 px-5 font-semibold">Email</th>
                        <th className="py-3.5 px-5 font-semibold">Sign-In</th>
                        <th className="py-3.5 px-5 font-semibold">Role</th>
                        <th className="py-3.5 px-5 font-semibold text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-stone-200/70 dark:divide-stone-800/80 text-sm">
                      {users.map((member) => {
                        const isSelf =
                          currentUser?.email.toLowerCase() === member.email.toLowerCase();
                        const busy = updatingUserId === member.id;
                        return (
                          <tr
                            key={member.id}
                            className="hover:bg-stone-50/60 dark:hover:bg-stone-900/40 transition-colors"
                          >
                            <td className="py-4 px-5 font-medium text-stone-900 dark:text-stone-100">
                              {member.name}
                            </td>
                            <td className="py-4 px-5 text-stone-600 dark:text-stone-300">
                              {member.email}
                            </td>
                            <td className="py-4 px-5 text-xs uppercase tracking-wider text-stone-500 dark:text-stone-400">
                              {member.provider}
                            </td>
                            <td className="py-4 px-5">
                              <span
                                className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded text-xs font-medium ${
                                  member.role === 'admin'
                                    ? 'bg-[#E87A14]/15 text-[#E87A14]'
                                    : 'bg-stone-100 text-stone-700 dark:bg-stone-800 dark:text-stone-300'
                                }`}
                              >
                                <ShieldCheck className="w-3 h-3" />
                                {member.role}
                              </span>
                            </td>
                            <td className="py-4 px-5 text-right">
                              <button
                                type="button"
                                disabled={busy || (isSelf && member.role === 'admin')}
                                onClick={() => handleToggleRole(member)}
                                className="min-h-[38px] px-3 py-1.5 rounded-lg border border-stone-300 dark:border-stone-700 text-xs font-medium text-stone-700 dark:text-stone-200 hover:bg-stone-100 dark:hover:bg-stone-800 disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer whitespace-nowrap"
                              >
                                {busy
                                  ? 'Updating...'
                                  : member.role === 'admin'
                                    ? 'Set as User'
                                    : 'Promote to Admin'}
                              </button>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            </>
          )}
        </>
      )}

      <ConfirmModal
        open={Boolean(deletingBook)}
        title="Remove Book From Library"
        description={`Delete "${deletingBook?.title || ''}" and any active borrow records tied to it?`}
        confirmLabel="Remove Book"
        loading={actionBusy}
        onConfirm={handleDeleteBook}
        onCancel={() => setDeletingBook(null)}
      />

      <ConfirmModal
        open={Boolean(forcingBorrow)}
        title="Force Return Book"
        description={`Mark "${forcingBorrow?.bookTitle || ''}" returned from ${forcingBorrow?.userName || 'borrower'} and restore shelf availability?`}
        confirmLabel="Confirm Force Return"
        loading={actionBusy}
        onConfirm={handleForceReturn}
        onCancel={() => setForcingBorrow(null)}
      />
    </div>
  );
}
