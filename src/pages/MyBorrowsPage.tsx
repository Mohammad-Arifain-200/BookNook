import {
  BellRing,
  BookOpen,
  Clock,
  Coffee,
  KeyRound,
  MapPin,
  RotateCcw,
  X,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { BookCoverArt } from '../components/BookCoverArt';
import { ChaCardPreview } from '../components/ChaCardPreview';
import { LoadingSpinner } from '../components/LoadingSpinner';
import { ReaderPreviewModal } from '../components/ReaderPreviewModal';
import { useToast } from '../context/ToastContext';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { apiRequest, getDaysRemaining } from '../lib/api';
import type { Book, BorrowRecord } from '../types';

function formatDueBadge(daysLeft: number) {
  if (daysLeft < 0) {
    return {
      label: `Overdue by ${Math.abs(daysLeft)}d`,
      tone: 'border-red-300 bg-red-50 text-red-800 dark:border-red-900/70 dark:bg-red-950/40 dark:text-red-300',
    };
  }
  if (daysLeft === 0) {
    return {
      label: 'Due Today',
      tone: 'border-red-300 bg-red-50 text-red-800 dark:border-red-900/70 dark:bg-red-950/40 dark:text-red-300',
    };
  }
  if (daysLeft === 1) {
    return {
      label: 'Due Tomorrow — Plan Return!',
      tone: 'border-amber-300 bg-amber-50 text-amber-900 dark:border-amber-700/70 dark:bg-amber-950/40 dark:text-amber-300',
    };
  }
  if (daysLeft === 2) {
    return {
      label: 'Due in 2 Days',
      tone: 'border-amber-200 bg-amber-50/70 text-amber-800 dark:border-amber-800/60 dark:bg-amber-950/30 dark:text-amber-300',
    };
  }
  return {
    label: `${daysLeft} days left`,
    tone: 'border-stone-200 bg-stone-50 text-stone-700 dark:border-stone-700 dark:bg-stone-900/60 dark:text-stone-300',
  };
}

export function MyBorrowsPage() {
  useDocumentTitle('My Borrows');

  const { showToast } = useToast();
  const [borrows, setBorrows] = useState<BorrowRecord[]>([]);
  const [booksById, setBooksById] = useState<Record<string, Book>>({});
  const [loading, setLoading] = useState(true);
  const [returningId, setReturningId] = useState<string | null>(null);
  const [previewRecord, setPreviewRecord] = useState<BorrowRecord | null>(null);
  const [chaModalRecord, setChaModalRecord] = useState<BorrowRecord | null>(null);

  useEffect(() => {
    let active = true;
    async function loadBorrows() {
      setLoading(true);
      try {
        const [borrowList, bookList] = await Promise.all([
          apiRequest<BorrowRecord[]>('/api/borrows?view=mine'),
          apiRequest<Book[]>('/api/books'),
        ]);
        if (active) {
          setBorrows(borrowList);
          const map: Record<string, Book> = {};
          for (const b of bookList) {
            map[b.id] = b;
          }
          setBooksById(map);
        }
      } catch (err) {
        showToast(err instanceof Error ? err.message : 'Unable to load borrowed books.', 'error');
      } finally {
        if (active) setLoading(false);
      }
    }
    loadBorrows();
    return () => {
      active = false;
    };
  }, [showToast]);

  const handleReturnBook = async (record: BorrowRecord) => {
    setReturningId(record.id);
    try {
      await apiRequest(`/api/borrows/${record.id}`, { method: 'DELETE' });
      setBorrows((prev) => prev.filter((item) => item.id !== record.id));
      showToast(
        record.status === 'pending_approval'
          ? `Cancelled borrow request for "${record.bookTitle}".`
          : `Returned "${record.bookTitle}" to the shelf.`,
        'success'
      );
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Could not update borrow.', 'error');
    } finally {
      setReturningId(null);
    }
  };

  const approvedBorrows = borrows.filter((b) => b.status === 'approved');
  const urgentOneDay = approvedBorrows.filter((b) => getDaysRemaining(b.returnDate) <= 1);
  const reminderTwoDays = approvedBorrows.filter((b) => getDaysRemaining(b.returnDate) === 2);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-16 overflow-x-hidden">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-stone-200/80 dark:border-stone-800 pb-6 mb-8">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#E87A14]">
            Active Reading &amp; Requests
          </p>
          <h1 className="font-serif text-3xl sm:text-5xl font-semibold text-stone-900 dark:text-stone-100 mt-1">
            My Borrows
          </h1>
          <p className="text-sm sm:text-base text-stone-600 dark:text-stone-400 mt-2">
            Track pending location approvals, confirmed #BN-XXXX handover passes, and 2–1 day return reminders.
          </p>
        </div>

        <Link
          to="/books"
          className="inline-flex items-center justify-center min-h-[44px] px-5 py-2.5 rounded-lg border border-stone-300 dark:border-stone-700 text-sm font-medium text-stone-700 dark:text-stone-200 hover:bg-stone-100 dark:hover:bg-stone-800 transition-colors whitespace-nowrap shrink-0"
        >
          Browse More Books
        </Link>
      </div>

      {/* 2-Day & 1-Day Return Reminders (for Approved Borrows) */}
      {!loading && (urgentOneDay.length > 0 || reminderTwoDays.length > 0) && (
        <div className="space-y-3 mb-8">
          {urgentOneDay.map((rec) => {
            const daysLeft = getDaysRemaining(rec.returnDate);
            return (
              <div
                key={`alert-1d-${rec.id}`}
                className="rounded-xl border border-amber-300 dark:border-amber-700/70 bg-amber-50/90 dark:bg-amber-950/30 px-4 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="flex items-start gap-3">
                  <BellRing className="w-4 h-4 text-[#E87A14] mt-0.5 shrink-0" />
                  <p className="text-sm text-stone-800 dark:text-stone-200">
                    <strong className="font-semibold">
                      {daysLeft < 0
                        ? 'Overdue Return Reminder:'
                        : daysLeft === 0
                          ? 'Due Today — Plan Return:'
                          : 'Due Tomorrow — Plan Return:'}
                    </strong>{' '}
                    Please coordinate returning <span className="font-semibold">{rec.bookTitle}</span>{' '}
                    to {rec.ownerName} at{' '}
                    <span className="font-semibold">{rec.finalLocation || rec.handoverLocation}</span>{' '}
                    (Pass <span className="font-mono font-semibold">#{rec.handoverCode}</span>).
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => handleReturnBook(rec)}
                  disabled={returningId === rec.id}
                  className="min-h-[40px] px-4 py-1.5 rounded-lg bg-[#E87A14] hover:bg-[#cf6b0e] text-white text-xs font-semibold cursor-pointer shrink-0 whitespace-nowrap"
                >
                  {returningId === rec.id ? 'Returning...' : 'Return Now'}
                </button>
              </div>
            );
          })}

          {reminderTwoDays.map((rec) => (
            <div
              key={`alert-2d-${rec.id}`}
              className="rounded-xl border border-stone-200 dark:border-stone-700 bg-[#F4EFE7] dark:bg-[#1E1A16] px-4 py-3 flex items-center gap-3"
            >
              <BellRing className="w-4 h-4 text-[#E87A14] shrink-0" />
              <p className="text-sm text-stone-700 dark:text-stone-300">
                <strong className="font-semibold text-stone-900 dark:text-stone-100">
                  Due in 2 Days:
                </strong>{' '}
                Your {rec.durationDays}-day borrow for{' '}
                <span className="font-medium text-stone-900 dark:text-stone-100">{rec.bookTitle}</span>{' '}
                wraps up on{' '}
                <span className="tabular-nums">
                  {new Date(rec.returnDate).toLocaleDateString('en-US', {
                    month: 'short',
                    day: 'numeric',
                  })}
                </span>
                .
              </p>
            </div>
          ))}
        </div>
      )}

      {loading ? (
        <LoadingSpinner label="Loading your borrowed books..." />
      ) : borrows.length === 0 ? (
        <div className="rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-[#1B1815] p-10 sm:p-12 text-center">
          <h2 className="font-serif text-2xl font-semibold text-stone-900 dark:text-stone-100">
            No active borrows or pending requests
          </h2>
          <p className="text-sm text-stone-600 dark:text-stone-400 mt-2 max-w-md mx-auto">
            Visit All Books to pick a city chapter, choose a handover spot, and request your next read.
          </p>
          <Link
            to="/books"
            className="inline-flex items-center justify-center mt-6 min-h-[44px] px-5 py-2.5 rounded-lg bg-[#E87A14] hover:bg-[#cf6b0e] text-white text-sm font-semibold"
          >
            Browse All Books
          </Link>
        </div>
      ) : (
        <>
          {/* Mobile Full-Width Borrow Cards */}
          <div className="md:hidden space-y-3">
            {borrows.map((record) => {
              const daysLeft = getDaysRemaining(record.returnDate);
              const due = formatDueBadge(daysLeft);
              const cha = record.chaOffer;
              const isPending = record.status === 'pending_approval';
              const isApproved = record.status === 'approved';
              const isRejected = record.status === 'rejected';
              const spotText = isPending
                ? record.locationMode === 'borrower_suggested' && record.suggestedLocation
                  ? `Proposed: ${record.suggestedLocation}`
                  : `Fixed Spot: ${record.ownerFixedLocation}`
                : `Confirmed: ${record.finalLocation || record.handoverLocation}`;
              const borrowDateLabel = new Date(record.borrowDate).toLocaleDateString('en-US', {
                month: 'short',
                day: 'numeric',
              });
              const returnDateLabel = new Date(record.returnDate).toLocaleDateString('en-US', {
                month: 'short',
                day: 'numeric',
              });

              return (
                <div
                  key={`mobile-borrow-${record.id}`}
                  className="rounded-2xl border border-stone-200/80 dark:border-stone-800 bg-white dark:bg-[#1B1815] p-4 space-y-3"
                >
                  <div className="flex items-start gap-3.5">
                    <div className="w-14 h-20 rounded-[3px] overflow-hidden shadow-sm shrink-0">
                      <BookCoverArt
                        book={{
                          title: record.bookTitle,
                          author: record.bookAuthor,
                          category: booksById[record.bookId]?.category || 'Others',
                          image: record.bookImage,
                          coverTheme: record.coverTheme,
                        }}
                        compact
                      />
                    </div>
                    <div className="min-w-0 flex-1 space-y-1">
                      <Link
                        to={`/books/${record.bookId}`}
                        className="font-serif text-xl font-semibold text-stone-900 dark:text-stone-100 hover:text-[#E87A14] block truncate"
                      >
                        {record.bookTitle}
                      </Link>
                      <p className="text-xs text-stone-500 dark:text-stone-400 truncate">
                        {record.bookAuthor} · Owner: {record.ownerName}
                      </p>
                      <div className="flex flex-wrap items-center gap-1.5 pt-1">
                        {isPending ? (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#FBF0DA] dark:bg-amber-950/60 border border-[#E6C78F] dark:border-amber-700/60 text-[11px] font-semibold text-[#8F5914] dark:text-amber-300">
                            <Clock className="w-3 h-3" />
                            Pending Approval
                          </span>
                        ) : isRejected ? (
                          <span className="inline-block px-2 py-0.5 rounded-full bg-stone-100 dark:bg-stone-800 text-[11px] font-medium text-stone-600 dark:text-stone-400">
                            Declined
                          </span>
                        ) : (
                          <>
                            <span className="inline-block px-2 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800 text-[11px] font-semibold text-emerald-800 dark:text-emerald-300">
                              Approved
                            </span>
                            <span
                              className={`inline-block px-2 py-0.5 rounded border text-[11px] font-medium tabular-nums ${due.tone}`}
                            >
                              {due.label}
                            </span>
                          </>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="rounded-xl bg-[#FAF6F0] dark:bg-[#151210] border border-stone-200/70 dark:border-stone-800 p-3 space-y-1.5 text-xs">
                    <p className="flex items-center gap-1.5 text-stone-700 dark:text-stone-300">
                      <MapPin className="w-3.5 h-3.5 text-[#E87A14] shrink-0" />
                      <span className="truncate">{spotText}</span>
                    </p>
                    <p className="text-stone-600 dark:text-stone-400 tabular-nums">
                      Borrowed: <strong className="text-stone-900 dark:text-stone-200">{borrowDateLabel}</strong> · Return:{' '}
                      <strong className="text-stone-900 dark:text-stone-200">{returnDateLabel}</strong>
                    </p>
                    {isApproved && (
                      <p className="flex items-center gap-1.5 font-mono text-stone-900 dark:text-amber-300 tabular-nums">
                        <KeyRound className="w-3.5 h-3.5 text-[#E87A14]" />
                        Pass #{record.handoverCode} · {record.handoverStatus}
                      </p>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    {cha?.offered && (
                      <button
                        type="button"
                        onClick={() => setChaModalRecord(record)}
                        className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-3 py-2 rounded-lg border border-stone-200 dark:border-stone-700 text-xs font-medium text-stone-800 dark:text-stone-200 cursor-pointer"
                      >
                        <Coffee className="w-3.5 h-3.5 text-[#E87A14]" />
                        {cha.drinkType === 'Coffee' ? 'Coffee' : 'Cha'}
                      </button>
                    )}
                    {isApproved && (
                      <button
                        type="button"
                        onClick={() => setPreviewRecord(record)}
                        className="flex-1 inline-flex items-center justify-center gap-1.5 min-h-[44px] px-3 py-2 rounded-lg border border-stone-300 dark:border-stone-700 text-xs font-medium text-stone-700 dark:text-stone-200 cursor-pointer"
                      >
                        <BookOpen className="w-3.5 h-3.5" />
                        Preview
                      </button>
                    )}
                    <button
                      type="button"
                      disabled={returningId === record.id}
                      onClick={() => handleReturnBook(record)}
                      className={`flex-1 inline-flex items-center justify-center gap-1.5 min-h-[44px] px-3.5 py-2 rounded-lg text-xs font-semibold cursor-pointer disabled:opacity-60 ${
                        isPending
                          ? 'border border-stone-300 dark:border-stone-700 text-stone-700 dark:text-stone-200'
                          : 'bg-[#E87A14] hover:bg-[#cf6b0e] text-white'
                      }`}
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      {returningId === record.id
                        ? 'Updating...'
                        : isPending
                          ? 'Cancel Request'
                          : isRejected
                            ? 'Dismiss'
                            : 'Return Book'}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Desktop & Tablet Table */}
          <div className="hidden md:block rounded-2xl border border-stone-200/80 dark:border-stone-800 bg-white dark:bg-[#1B1815] overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-stone-200 dark:border-stone-800 text-xs uppercase tracking-wider text-stone-500 dark:text-stone-400 bg-stone-50/70 dark:bg-[#161310]">
                    <th className="py-3.5 px-5 font-semibold">Book &amp; Owner</th>
                    <th className="py-3.5 px-5 font-semibold">Status &amp; Meetup Spot</th>
                    <th className="py-3.5 px-5 font-semibold">Borrow &amp; Return Dates</th>
                    <th className="py-3.5 px-5 font-semibold">Handover Pass</th>
                    <th className="py-3.5 px-5 font-semibold">1 Cup Cha</th>
                    <th className="py-3.5 px-5 font-semibold text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-200/70 dark:divide-stone-800/80 text-sm">
                  {borrows.map((record) => {
                    const daysLeft = getDaysRemaining(record.returnDate);
                    const due = formatDueBadge(daysLeft);
                    const cha = record.chaOffer;
                    const isPending = record.status === 'pending_approval';
                    const isApproved = record.status === 'approved';
                    const isRejected = record.status === 'rejected';
                    const spotText = isPending
                      ? record.locationMode === 'borrower_suggested' && record.suggestedLocation
                        ? `Proposed: ${record.suggestedLocation}`
                        : `Fixed Spot: ${record.ownerFixedLocation}`
                      : `Confirmed: ${record.finalLocation || record.handoverLocation}`;
                    const borrowDateLabel = new Date(record.borrowDate).toLocaleDateString('en-US', {
                      month: 'short',
                      day: 'numeric',
                      year: 'numeric',
                    });
                    const returnDateLabel = new Date(record.returnDate).toLocaleDateString('en-US', {
                      month: 'short',
                      day: 'numeric',
                      year: 'numeric',
                    });

                    return (
                      <tr
                        key={record.id}
                        className="hover:bg-stone-50/60 dark:hover:bg-stone-900/40 transition-colors"
                      >
                        <td className="py-4 px-5">
                          <div className="flex items-center gap-4">
                            <div className="w-11 h-14 rounded-[2px] overflow-hidden shadow-sm shrink-0">
                              <BookCoverArt
                                book={{
                                  title: record.bookTitle,
                                  author: record.bookAuthor,
                                  category: booksById[record.bookId]?.category || 'Others',
                                  image: record.bookImage,
                                  coverTheme: record.coverTheme,
                                }}
                                compact
                              />
                            </div>
                            <div className="min-w-0">
                              <Link
                                to={`/books/${record.bookId}`}
                                className="font-serif text-lg font-semibold text-stone-900 dark:text-stone-100 hover:text-[#E87A14] transition-colors block truncate max-w-xs"
                              >
                                {record.bookTitle}
                              </Link>
                              <p className="text-xs text-stone-500 dark:text-stone-400 truncate">
                                {record.bookAuthor} · Owner: {record.ownerName}
                              </p>
                            </div>
                          </div>
                        </td>

                        <td className="py-4 px-5">
                          {isPending ? (
                            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#FBF0DA] dark:bg-amber-950/60 border border-[#E6C78F] dark:border-amber-700/60 text-xs font-semibold text-[#8F5914] dark:text-amber-300">
                              <Clock className="w-3 h-3" />
                              Pending Owner Approval
                            </span>
                          ) : isRejected ? (
                            <span className="inline-block px-2.5 py-0.5 rounded-full bg-stone-100 dark:bg-stone-800 text-xs font-medium text-stone-600 dark:text-stone-400">
                              Declined by Owner
                            </span>
                          ) : (
                            <div>
                              <span className="inline-block px-2.5 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800 text-xs font-semibold text-emerald-800 dark:text-emerald-300">
                                Approved
                              </span>
                              <span
                                className={`inline-block ml-1.5 px-2 py-0.5 rounded border text-[11px] font-medium tabular-nums ${due.tone}`}
                              >
                                {due.label}
                              </span>
                            </div>
                          )}

                          <p className="mt-1.5 flex items-center gap-1 text-xs text-stone-700 dark:text-stone-300">
                            <MapPin className="w-3.5 h-3.5 text-[#E87A14] shrink-0" />
                            <span className="truncate max-w-[230px]">{spotText}</span>
                          </p>
                        </td>

                        <td className="py-4 px-5 whitespace-nowrap text-xs text-stone-700 dark:text-stone-300 tabular-nums">
                          <p>
                            Borrow: <strong className="text-stone-900 dark:text-stone-100">{borrowDateLabel}</strong>
                          </p>
                          <p className="mt-0.5">
                            Return: <strong className="text-[#E87A14]">{returnDateLabel}</strong>
                          </p>
                        </td>

                        <td className="py-4 px-5 whitespace-nowrap">
                          {isApproved ? (
                            <div>
                              <div className="inline-flex items-center gap-1.5 font-mono text-sm font-semibold text-stone-900 dark:text-amber-300 tabular-nums">
                                <KeyRound className="w-3.5 h-3.5 text-[#E87A14]" />
                                #{record.handoverCode}
                              </div>
                              <p className="text-xs text-stone-500 dark:text-stone-400 mt-0.5">
                                {record.handoverStatus}
                              </p>
                            </div>
                          ) : (
                            <span className="text-xs text-stone-500 dark:text-stone-400">
                              {isPending ? 'Unlocks on approval' : '—'}
                            </span>
                          )}
                        </td>

                        <td className="py-4 px-5 whitespace-nowrap">
                          {cha?.offered ? (
                            <button
                              type="button"
                              onClick={() => setChaModalRecord(record)}
                              className="inline-flex items-center gap-1.5 min-h-[36px] px-2.5 py-1.5 rounded-lg border border-stone-200 dark:border-stone-700 hover:bg-stone-100 dark:hover:bg-stone-800 text-xs font-medium text-stone-800 dark:text-stone-200 cursor-pointer"
                            >
                              <Coffee className="w-3.5 h-3.5 text-[#E87A14]" />
                              <span>
                                {cha.drinkType === 'Coffee' ? 'Coffee' : 'Cha'} ·{' '}
                                {cha.status === 'accepted'
                                  ? 'Accepted'
                                  : cha.status === 'rejected'
                                    ? 'Declined'
                                    : 'Pending'}
                              </span>
                            </button>
                          ) : (
                            <span className="text-xs text-stone-400 dark:text-stone-500">
                              No card sent
                            </span>
                          )}
                        </td>

                        <td className="py-4 px-5 text-right">
                          <div className="inline-flex items-center justify-end gap-2">
                            {isApproved && (
                              <button
                                type="button"
                                onClick={() => setPreviewRecord(record)}
                                className="inline-flex items-center gap-1.5 min-h-[38px] px-3 py-2 rounded-lg border border-stone-300 dark:border-stone-700 text-xs font-medium text-stone-700 dark:text-stone-200 hover:bg-stone-100 dark:hover:bg-stone-800 transition-colors cursor-pointer whitespace-nowrap"
                              >
                                <BookOpen className="w-3.5 h-3.5" />
                                Read Preview
                              </button>
                            )}
                            <button
                              type="button"
                              disabled={returningId === record.id}
                              onClick={() => handleReturnBook(record)}
                              className={`inline-flex items-center gap-1.5 min-h-[38px] px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap disabled:opacity-60 ${
                                isPending
                                  ? 'border border-stone-300 dark:border-stone-700 text-stone-700 dark:text-stone-200 hover:bg-stone-100 dark:hover:bg-stone-800'
                                  : 'bg-[#E87A14] hover:bg-[#cf6b0e] text-white'
                              }`}
                            >
                              <RotateCcw className="w-3.5 h-3.5" />
                              {returningId === record.id
                                ? 'Updating...'
                                : isPending
                                  ? 'Cancel Request'
                                  : isRejected
                                    ? 'Dismiss'
                                    : 'Return Book'}
                            </button>
                          </div>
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

      {/* Handover Pass & Reader Preview Modal */}
      <ReaderPreviewModal
        open={Boolean(previewRecord)}
        record={previewRecord}
        book={previewRecord ? booksById[previewRecord.bookId] : undefined}
        onClose={() => setPreviewRecord(null)}
      />

      {/* Sent Cha Card Quick Modal */}
      <AnimatePresence>
        {chaModalRecord && chaModalRecord.chaOffer?.offered && (
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="sent-cha-modal-title"
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setChaModalRecord(null)}
              className="fixed inset-0 bg-black/55 backdrop-blur-xs"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 10 }}
              transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
              className="relative z-10 w-full max-w-md rounded-2xl bg-white dark:bg-[#1B1815] border border-stone-200 dark:border-stone-800 p-6 shadow-2xl"
            >
              <div className="flex items-center justify-between pb-3 mb-4 border-b border-stone-100 dark:border-stone-800">
                <h2
                  id="sent-cha-modal-title"
                  className="font-serif text-2xl font-semibold text-stone-900 dark:text-stone-100"
                >
                  Sent 1 Cup {chaModalRecord.chaOffer.drinkType === 'Coffee' ? 'Coffee' : 'Cha'} Card
                </h2>
                <button
                  type="button"
                  onClick={() => setChaModalRecord(null)}
                  aria-label="Close cha card preview"
                  className="w-9 h-9 rounded-lg flex items-center justify-center text-stone-400 hover:text-stone-700 dark:hover:text-stone-200 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <ChaCardPreview
                teaType={chaModalRecord.chaOffer.teaType}
                drinkType={chaModalRecord.chaOffer.drinkType}
                language={chaModalRecord.chaOffer.language}
                message={chaModalRecord.chaOffer.message}
                cardTheme={chaModalRecord.chaOffer.cardTheme}
                fromName={chaModalRecord.userName}
                toName={chaModalRecord.ownerName}
                bookTitle={chaModalRecord.bookTitle}
                handoverLocation={chaModalRecord.finalLocation || chaModalRecord.handoverLocation}
                preferredTime={chaModalRecord.preferredTime}
                status={chaModalRecord.chaOffer.status}
              />
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
