import {
  ArrowLeft,
  BookOpen,
  Calendar,
  Check,
  Clock,
  Copy,
  KeyRound,
  MapPin,
  User,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { BookCoverArt } from '../components/BookCoverArt';
import { BorrowRequestModal } from '../components/borrow/BorrowRequestModal';
import { LoadingSpinner } from '../components/LoadingSpinner';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { apiRequest } from '../lib/api';
import type { Book, BorrowRecord } from '../types';

export function BookDetailsPage() {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [book, setBook] = useState<Book | null>(null);
  const [activeBorrow, setActiveBorrow] = useState<BorrowRecord | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [borrowModalOpen, setBorrowModalOpen] = useState(false);
  const [copiedPass, setCopiedPass] = useState(false);

  useDocumentTitle(book ? book.title : 'Book Details');

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    document.documentElement.scrollTop = 0;

    let active = true;
    async function loadDetails() {
      if (!id) return;
      setLoading(true);
      try {
        const [bookData, borrowsData] = await Promise.all([
          apiRequest<Book>(`/api/books/${id}`),
          apiRequest<BorrowRecord[]>('/api/borrows?view=mine'),
        ]);
        if (active) {
          setBook(bookData);
          const match =
            borrowsData.find((b) => b.bookId === bookData.id && b.status !== 'rejected') || null;
          setActiveBorrow(match);
          requestAnimationFrame(() => {
            window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
            document.documentElement.scrollTop = 0;
          });
        }
      } catch (err) {
        if (active) {
          setError(err instanceof Error ? err.message : 'Unable to load book details.');
        }
      } finally {
        if (active) setLoading(false);
      }
    }
    loadDetails();
    return () => {
      active = false;
    };
  }, [id]);

  const handleOpenBorrowModal = () => {
    if (!book) return;
    if (book.availableCopies <= 0) {
      showToast('This book currently has no available copies.', 'error');
      return;
    }
    if (activeBorrow) {
      showToast('You already have an active borrow or pending request for this book.', 'error');
      return;
    }
    setBorrowModalOpen(true);
  };

  const handleCopyCode = async (code: string) => {
    try {
      await navigator.clipboard.writeText(code);
      setCopiedPass(true);
      showToast(`Handover code ${code} copied.`, 'success');
      setTimeout(() => setCopiedPass(false), 1800);
    } catch {
      showToast(`Handover pass: ${code}`, 'info');
    }
  };

  if (loading) {
    return <LoadingSpinner label="Retrieving book volume..." />;
  }

  if (error || !book) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 text-center space-y-4">
        <h1 className="font-serif text-3xl font-semibold text-stone-900 dark:text-stone-100">
          Book not found
        </h1>
        <p className="text-sm text-stone-600 dark:text-stone-400">
          {error || 'This book may have been removed from the library.'}
        </p>
        <Link
          to="/books"
          className="inline-flex items-center gap-2 min-h-[44px] px-5 py-2.5 rounded-lg bg-[#E87A14] text-white text-sm font-semibold"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to All Books
        </Link>
      </div>
    );
  }

  const isUnavailable = book.availableCopies <= 0;
  const isOwnBook = Boolean(user && user.email.toLowerCase() === book.addedByEmail.toLowerCase());
  const formattedDate = new Date(book.createdAt).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-16 overflow-x-clip">
      <Link
        to="/books"
        className="inline-flex items-center gap-2 min-h-[40px] text-sm font-medium text-stone-600 dark:text-stone-400 hover:text-[#E87A14] transition-colors mb-6 sm:mb-8"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to All Books
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
        <div className="lg:col-span-5 rounded-2xl bg-[#EFEAE2] dark:bg-[#1E1A16] border border-stone-200/80 dark:border-stone-800 p-8 sm:p-12 flex items-center justify-center">
          <div className="w-full max-w-[260px] aspect-[3/4] rounded-[4px] shadow-[14px_20px_36px_-10px_rgba(20,14,8,0.45)] overflow-hidden">
            <BookCoverArt book={book} />
          </div>
        </div>

        <div className="lg:col-span-7 space-y-6">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#E87A14]">
              {book.category} · {book.city} Chapter
            </p>
            <h1 className="font-serif text-3xl sm:text-5xl font-semibold text-stone-900 dark:text-stone-100 mt-2 leading-tight">
              {book.title}
            </h1>
            <p className="text-lg text-stone-600 dark:text-stone-300 mt-2">
              By {book.author}
              {book.publisher ? ` · ${book.publisher}` : ''}
            </p>
          </div>

          <div className="py-5 border-y border-stone-200 dark:border-stone-800 space-y-3">
            <p className="text-base text-stone-700 dark:text-stone-300 leading-relaxed">
              {book.description}
            </p>
            {book.quote && (
              <blockquote className="font-serif italic text-base text-stone-600 dark:text-stone-400 pt-2">
                “{book.quote}”
              </blockquote>
            )}
          </div>

          <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
            <div className="rounded-xl border border-stone-200/80 dark:border-stone-800 bg-white dark:bg-[#1B1815] p-4">
              <dt className="text-xs uppercase tracking-wider text-stone-500 dark:text-stone-400 flex items-center gap-1.5">
                <BookOpen className="w-3.5 h-3.5 text-[#E87A14]" />
                Availability
              </dt>
              <dd className="mt-1.5 font-medium text-stone-900 dark:text-stone-100 tabular-nums">
                {book.availableCopies > 0
                  ? `${book.availableCopies} of ${book.totalCopies} copies available`
                  : `0 of ${book.totalCopies} copies (All borrowed)`}
              </dd>
            </div>

            <div className="rounded-xl border border-[#E87A14]/35 bg-[#FAF6F0] dark:bg-[#221D18] p-4">
              <dt className="text-xs uppercase tracking-wider text-[#E87A14] font-semibold flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5" />
                Fixed Handover Spot
              </dt>
              <dd className="mt-1.5 font-semibold text-stone-900 dark:text-stone-100">
                {book.fixedLocation || `${book.area}, ${book.city}`}
              </dd>
            </div>

            <div className="rounded-xl border border-stone-200/80 dark:border-stone-800 bg-white dark:bg-[#1B1815] p-4">
              <dt className="text-xs uppercase tracking-wider text-stone-500 dark:text-stone-400 flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5" />
                Added to Shelf
              </dt>
              <dd className="mt-1.5 font-medium text-stone-900 dark:text-stone-100 tabular-nums">
                {formattedDate}
              </dd>
            </div>

            <div className="rounded-xl border border-stone-200/80 dark:border-stone-800 bg-white dark:bg-[#1B1815] p-4">
              <dt className="text-xs uppercase tracking-wider text-stone-500 dark:text-stone-400 flex items-center gap-1.5">
                <User className="w-3.5 h-3.5" />
                Book Owner
              </dt>
              <dd className="mt-1.5 font-medium text-stone-900 dark:text-stone-100 truncate">
                {book.addedByName}
              </dd>
            </div>
          </dl>

          {activeBorrow && activeBorrow.status === 'pending_approval' && (
            <div className="rounded-xl border border-[#E87A14]/45 bg-[#FAF6F0] dark:bg-[#241C14] p-4 space-y-1.5">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#E87A14]">
                <Clock className="w-4 h-4 shrink-0" />
                Pending Owner Approval
              </div>
              <p className="text-sm text-stone-800 dark:text-stone-200">
                Waiting for <strong>{book.addedByName}</strong> to confirm handover spot:{' '}
                <strong className="text-stone-950 dark:text-stone-100">
                  {activeBorrow.locationMode === 'borrower_suggested' && activeBorrow.suggestedLocation
                    ? activeBorrow.suggestedLocation
                    : activeBorrow.ownerFixedLocation}
                </strong>
                . Your Handover Pass unlocks once approved.
              </p>
            </div>
          )}

          {activeBorrow && activeBorrow.status === 'approved' && (
            <div className="rounded-xl border border-emerald-300/70 dark:border-emerald-700/60 bg-emerald-50/70 dark:bg-emerald-950/20 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-emerald-800 dark:text-emerald-300">
                  <KeyRound className="w-3.5 h-3.5" />
                  Approved · Handover Pass #{activeBorrow.handoverCode}
                </div>
                <p className="text-sm text-stone-800 dark:text-stone-200">
                  Confirmed Spot: <strong>{activeBorrow.finalLocation || activeBorrow.handoverLocation}</strong> · Return by{' '}
                  <span className="tabular-nums font-medium">
                    {new Date(activeBorrow.returnDate).toLocaleDateString('en-US', {
                      month: 'short',
                      day: 'numeric',
                      year: 'numeric',
                    })}
                  </span>
                </p>
              </div>
              <button
                type="button"
                onClick={() => handleCopyCode(`#${activeBorrow.handoverCode}`)}
                className="inline-flex items-center justify-center gap-1.5 min-h-[40px] px-3.5 py-2 rounded-lg border border-stone-300 dark:border-stone-700 bg-white dark:bg-[#1B1815] text-xs font-medium text-stone-800 dark:text-stone-100 hover:bg-stone-50 dark:hover:bg-stone-800 cursor-pointer shrink-0"
              >
                {copiedPass ? (
                  <Check className="w-3.5 h-3.5 text-emerald-600" />
                ) : (
                  <Copy className="w-3.5 h-3.5" />
                )}
                {copiedPass ? 'Copied' : 'Copy Code'}
              </button>
            </div>
          )}

          <div className="pt-2 flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-3">
            <button
              type="button"
              onClick={handleOpenBorrowModal}
              disabled={isUnavailable || Boolean(activeBorrow) || isOwnBook}
              className={`min-h-[44px] px-6 py-3 rounded-lg text-sm font-semibold transition-colors ${
                isUnavailable || activeBorrow || isOwnBook
                  ? 'bg-stone-300 dark:bg-stone-800 text-stone-600 dark:text-stone-400 cursor-not-allowed'
                  : 'bg-[#E87A14] hover:bg-[#cf6b0e] text-white cursor-pointer'
              }`}
            >
              {isOwnBook
                ? 'You Own This Copy'
                : activeBorrow?.status === 'pending_approval'
                  ? 'Request Pending Approval'
                  : activeBorrow?.status === 'approved'
                    ? 'Currently Borrowed'
                    : isUnavailable
                      ? 'Not Available'
                      : 'Borrow This Book'}
            </button>

            {activeBorrow && (
              <button
                type="button"
                onClick={() => navigate('/my-borrows')}
                className="min-h-[44px] px-5 py-3 rounded-lg border border-stone-300 dark:border-stone-700 text-sm font-medium text-stone-700 dark:text-stone-200 hover:bg-stone-100 dark:hover:bg-stone-800 transition-colors cursor-pointer"
              >
                View in My Borrows
              </button>
            )}
          </div>
        </div>
      </div>

      <BorrowRequestModal
        open={borrowModalOpen}
        book={book}
        user={user}
        onClose={() => setBorrowModalOpen(false)}
        onSubmitted={(borrow, updatedBook) => {
          setActiveBorrow(borrow);
          setBook(updatedBook);
        }}
      />
    </div>
  );
}
