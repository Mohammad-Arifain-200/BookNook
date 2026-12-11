import { MapPin, Pencil, Plus, Trash2, Users } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { BookCoverArt } from '../components/BookCoverArt';
import { EditBookModal } from '../components/books/EditBookModal';
import { IncomingRequestCard } from '../components/borrow/IncomingRequestCard';
import { ConfirmModal } from '../components/ConfirmModal';
import { LoadingSpinner } from '../components/LoadingSpinner';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { apiRequest } from '../lib/api';
import type { Book, BorrowRecord } from '../types';

export function MyBooksPage() {
  useDocumentTitle('My Books');

  const { user } = useAuth();
  const { showToast } = useToast();

  const [activeTab, setActiveTab] = useState<'catalog' | 'requests'>('catalog');
  const [books, setBooks] = useState<Book[]>([]);
  const [incomingBorrows, setIncomingBorrows] = useState<BorrowRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingBook, setEditingBook] = useState<Book | null>(null);
  const [deletingBook, setDeletingBook] = useState<Book | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [busyRecordId, setBusyRecordId] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    async function loadMyBooks() {
      if (!user) return;
      setLoading(true);
      try {
        const [ownedBooks, incoming] = await Promise.all([
          apiRequest<Book[]>(
            `/api/books?ownerEmail=${encodeURIComponent(user.email)}&sort=newest`
          ),
          apiRequest<BorrowRecord[]>('/api/borrows?view=incoming'),
        ]);
        if (active) {
          setBooks(ownedBooks);
          setIncomingBorrows(incoming);
        }
      } catch (err) {
        showToast(err instanceof Error ? err.message : 'Unable to load your books.', 'error');
      } finally {
        if (active) setLoading(false);
      }
    }
    loadMyBooks();
    return () => {
      active = false;
    };
  }, [user, showToast]);

  const handleConfirmDelete = async () => {
    if (!deletingBook) return;
    setDeleting(true);
    try {
      await apiRequest(`/api/books/${deletingBook.id}`, { method: 'DELETE' });
      setBooks((prev) => prev.filter((b) => b.id !== deletingBook.id));
      setIncomingBorrows((prev) => prev.filter((br) => br.bookId !== deletingBook.id));
      showToast(`Removed "${deletingBook.title}" from the shelf.`, 'success');
      setDeletingBook(null);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to delete book.', 'error');
    } finally {
      setDeleting(false);
    }
  };

  const handleLocationDecision = async (
    record: BorrowRecord,
    decision: 'keep_fixed' | 'accept_suggested' | 'reject'
  ) => {
    setBusyRecordId(record.id);
    try {
      const res = await apiRequest<{ borrow?: BorrowRecord; book?: Book; removedId?: string }>(
        `/api/borrows/${record.id}/decision`,
        {
          method: 'PATCH',
          body: JSON.stringify({ decision }),
        }
      );
      if (decision === 'reject' || res.removedId) {
        setIncomingBorrows((prev) => prev.filter((r) => r.id !== (res.removedId || record.id)));
        showToast(`Declined request for "${record.bookTitle}".`, 'info');
      } else if (res.borrow) {
        setIncomingBorrows((prev) => prev.map((r) => (r.id === res.borrow!.id ? res.borrow! : r)));
        if (res.book) {
          setBooks((prev) => prev.map((b) => (b.id === res.book!.id ? res.book! : b)));
        }
        showToast(
          decision === 'accept_suggested'
            ? `Approved! Handover confirmed at ${res.borrow.finalLocation} (#${res.borrow.handoverCode}).`
            : `Approved with your Fixed Spot: ${res.borrow.finalLocation} (#${res.borrow.handoverCode}).`,
          'success'
        );
      }
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Unable to save decision.', 'error');
    } finally {
      setBusyRecordId(null);
    }
  };

  const handleToggleHandover = async (record: BorrowRecord) => {
    const nextStatus = record.handoverStatus === 'In Hand' ? 'Pending Handover' : 'In Hand';
    setBusyRecordId(record.id);
    try {
      const updated = await apiRequest<BorrowRecord>(`/api/borrows/${record.id}/handover`, {
        method: 'PATCH',
        body: JSON.stringify({ handoverStatus: nextStatus }),
      });
      setIncomingBorrows((prev) => prev.map((r) => (r.id === updated.id ? updated : r)));
      showToast(
        nextStatus === 'In Hand'
          ? `Marked "${record.bookTitle}" as handed over to ${record.userName}.`
          : `Reset handover status for "${record.bookTitle}".`,
        'success'
      );
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Unable to update handover.', 'error');
    } finally {
      setBusyRecordId(null);
    }
  };

  const handleChaDecision = async (record: BorrowRecord, status: 'accepted' | 'rejected') => {
    setBusyRecordId(record.id);
    try {
      const updated = await apiRequest<BorrowRecord>(`/api/borrows/${record.id}/cha-response`, {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      });
      setIncomingBorrows((prev) => prev.map((r) => (r.id === updated.id ? updated : r)));
      const drinkName = record.chaOffer.drinkType === 'Coffee' ? 'Coffee' : 'Cha';
      showToast(
        status === 'accepted'
          ? `Accepted ${record.userName}'s 1 Cup ${drinkName} invitation!`
          : `Declined the ${drinkName} offer. Book borrow approval stays independent.`,
        status === 'accepted' ? 'success' : 'info'
      );
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Unable to save Cha response.', 'error');
    } finally {
      setBusyRecordId(null);
    }
  };

  const pendingApprovalsCount = incomingBorrows.filter(
    (b) => b.status === 'pending_approval'
  ).length;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-16 overflow-x-clip">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-stone-200/80 dark:border-stone-800 pb-6 mb-8">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#E87A14]">
            Contributor Shelf &amp; Owner Inbox
          </p>
          <h1 className="font-serif text-3xl sm:text-5xl font-semibold text-stone-900 dark:text-stone-100 mt-1">
            My Books
          </h1>
          <p className="text-sm sm:text-base text-stone-600 dark:text-stone-400 mt-2">
            Manage fixed handover spots, review incoming location proposals, and respond to 1 Cup Cha cards.
          </p>
        </div>

        <Link
          to="/add-book"
          className="inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-2.5 rounded-lg bg-[#E87A14] hover:bg-[#cf6b0e] text-white text-sm font-semibold transition-colors whitespace-nowrap shrink-0"
        >
          <Plus className="w-4 h-4" />
          Add New Book
        </Link>
      </div>

      <div className="flex flex-wrap items-center gap-2 p-1 rounded-xl bg-stone-100 dark:bg-[#1A1714] border border-stone-200/80 dark:border-stone-800 w-full sm:w-fit mb-8">
        <button
          type="button"
          onClick={() => setActiveTab('catalog')}
          className={`flex-1 sm:flex-initial min-h-[40px] px-4 py-2 rounded-lg text-sm font-medium transition-colors cursor-pointer whitespace-nowrap ${
            activeTab === 'catalog'
              ? 'bg-white dark:bg-[#26211C] text-stone-900 dark:text-stone-100 shadow-xs'
              : 'text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-200'
          }`}
        >
          Books I Added ({books.length})
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('requests')}
          className={`flex-1 sm:flex-initial inline-flex items-center justify-center gap-2 min-h-[40px] px-4 py-2 rounded-lg text-sm font-medium transition-colors cursor-pointer whitespace-nowrap ${
            activeTab === 'requests'
              ? 'bg-white dark:bg-[#26211C] text-stone-900 dark:text-stone-100 shadow-xs'
              : 'text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-200'
          }`}
        >
          <Users className="w-4 h-4" />
          Incoming Requests ({incomingBorrows.length})
          {pendingApprovalsCount > 0 && (
            <span className="px-1.5 py-0.5 rounded bg-[#E87A14] text-white text-[11px] font-semibold tabular-nums">
              {pendingApprovalsCount}
            </span>
          )}
        </button>
      </div>

      {loading ? (
        <LoadingSpinner label="Loading your shelf & requests..." />
      ) : activeTab === 'catalog' ? (
        books.length === 0 ? (
          <div className="rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-[#1B1815] p-10 sm:p-12 text-center">
            <h2 className="font-serif text-2xl font-semibold text-stone-900 dark:text-stone-100">
              You haven’t added any books yet
            </h2>
            <p className="text-sm text-stone-600 dark:text-stone-400 mt-2 max-w-md mx-auto">
              Share a favorite novel, textbook, or essay collection with your fixed handover spot.
            </p>
            <Link
              to="/add-book"
              className="inline-flex items-center justify-center mt-6 min-h-[44px] px-5 py-2.5 rounded-lg bg-[#E87A14] hover:bg-[#cf6b0e] text-white text-sm font-semibold"
            >
              Add Your First Book
            </Link>
          </div>
        ) : (
          <>
            <div className="md:hidden space-y-3">
              {books.map((book) => (
                <div
                  key={`mobile-${book.id}`}
                  className="rounded-2xl border border-stone-200/80 dark:border-stone-800 bg-white dark:bg-[#1B1815] p-4 space-y-3"
                >
                  <div className="flex items-start gap-3.5">
                    <div className="w-14 h-20 rounded-[3px] overflow-hidden shadow-sm shrink-0">
                      <BookCoverArt book={book} compact />
                    </div>
                    <div className="min-w-0 flex-1">
                      <Link
                        to={`/books/${book.id}`}
                        className="font-serif text-xl font-semibold text-stone-900 dark:text-stone-100 hover:text-[#E87A14] block truncate"
                      >
                        {book.title}
                      </Link>
                      <p className="text-xs text-stone-500 dark:text-stone-400 truncate mt-0.5">
                        {book.author} · {book.category}
                      </p>
                      <p className="inline-flex items-center gap-1.5 text-xs font-medium text-stone-700 dark:text-stone-300 mt-2">
                        <MapPin className="w-3.5 h-3.5 text-[#E87A14] shrink-0" />
                        <span className="truncate">{book.fixedLocation || `${book.area}, ${book.city}`}</span>
                      </p>
                      <p className="text-xs text-stone-500 dark:text-stone-400 tabular-nums mt-1">
                        {book.availableCopies} / {book.totalCopies} copies available
                      </p>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-2 pt-2 border-t border-stone-100 dark:border-stone-800">
                    <button
                      type="button"
                      onClick={() => setEditingBook(book)}
                      className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-3 py-2 rounded-lg border border-stone-300 dark:border-stone-700 text-xs font-medium text-stone-700 dark:text-stone-200 hover:bg-stone-100 dark:hover:bg-stone-800 cursor-pointer"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeletingBook(book)}
                      className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-3 py-2 rounded-lg border border-red-200 dark:border-red-900/60 text-xs font-medium text-red-700 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <div className="hidden md:block rounded-2xl border border-stone-200/80 dark:border-stone-800 bg-white dark:bg-[#1B1815] overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-stone-200 dark:border-stone-800 text-xs uppercase tracking-wider text-stone-500 dark:text-stone-400 bg-stone-50/70 dark:bg-[#161310]">
                      <th className="py-3.5 px-5 font-semibold">Book</th>
                      <th className="py-3.5 px-5 font-semibold">Fixed Spot</th>
                      <th className="py-3.5 px-5 font-semibold">Copies</th>
                      <th className="py-3.5 px-5 font-semibold text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-stone-200/70 dark:divide-stone-800/80 text-sm">
                    {books.map((book) => (
                      <tr
                        key={book.id}
                        className="hover:bg-stone-50/60 dark:hover:bg-stone-900/40 transition-colors"
                      >
                        <td className="py-4 px-5">
                          <div className="flex items-center gap-4">
                            <div className="w-11 h-14 rounded-[2px] overflow-hidden shadow-sm shrink-0">
                              <BookCoverArt book={book} compact />
                            </div>
                            <div className="min-w-0">
                              <Link
                                to={`/books/${book.id}`}
                                className="font-serif text-lg font-semibold text-stone-900 dark:text-stone-100 hover:text-[#E87A14] transition-colors block truncate max-w-xs"
                              >
                                {book.title}
                              </Link>
                              <p className="text-xs text-stone-500 dark:text-stone-400 truncate">
                                {book.author} · {book.category}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="py-4 px-5 text-stone-700 dark:text-stone-300">
                          <p className="inline-flex items-center gap-1.5 text-xs font-medium">
                            <MapPin className="w-3.5 h-3.5 text-[#E87A14] shrink-0" />
                            <span>{book.fixedLocation || `${book.area}, ${book.city}`}</span>
                          </p>
                        </td>
                        <td className="py-4 px-5 text-stone-700 dark:text-stone-300 tabular-nums whitespace-nowrap">
                          {book.availableCopies} / {book.totalCopies} available
                        </td>
                        <td className="py-4 px-5">
                          <div className="flex items-center justify-end gap-2">
                            <button
                              type="button"
                              onClick={() => setEditingBook(book)}
                              className="inline-flex items-center gap-1.5 min-h-[38px] px-3 py-1.5 rounded-lg border border-stone-300 dark:border-stone-700 text-xs font-medium text-stone-700 dark:text-stone-200 hover:bg-stone-100 dark:hover:bg-stone-800 transition-colors cursor-pointer"
                            >
                              <Pencil className="w-3.5 h-3.5" />
                              Edit
                            </button>
                            <button
                              type="button"
                              onClick={() => setDeletingBook(book)}
                              className="inline-flex items-center gap-1.5 min-h-[38px] px-3 py-1.5 rounded-lg border border-red-200 dark:border-red-900/60 text-xs font-medium text-red-700 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30 transition-colors cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                              Delete
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        )
      ) : incomingBorrows.length === 0 ? (
        <div className="rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-[#1B1815] p-10 sm:p-12 text-center">
          <h2 className="font-serif text-2xl font-semibold text-stone-900 dark:text-stone-100">
            No incoming borrow requests yet
          </h2>
          <p className="text-sm text-stone-600 dark:text-stone-400 mt-2 max-w-md mx-auto">
            When readers request one of your books—accepting your fixed spot or suggesting a meetup point—they will appear here for your decision.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {incomingBorrows.map((record) => (
            <IncomingRequestCard
              key={record.id}
              record={record}
              busy={busyRecordId === record.id}
              onLocationDecision={handleLocationDecision}
              onToggleHandover={handleToggleHandover}
              onChaDecision={handleChaDecision}
            />
          ))}
        </div>
      )}

      <EditBookModal
        book={editingBook}
        onClose={() => setEditingBook(null)}
        onSaved={(updated) => setBooks((prev) => prev.map((b) => (b.id === updated.id ? updated : b)))}
      />

      <ConfirmModal
        open={Boolean(deletingBook)}
        title="Delete Book"
        description={`Remove "${deletingBook?.title || ''}" permanently from the BookNook catalog? This cannot be undone.`}
        confirmLabel="Delete Book"
        loading={deleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeletingBook(null)}
      />
    </div>
  );
}
