import { Check, CheckCircle2, Coffee, KeyRound, MapPin } from 'lucide-react';
import { Link } from 'react-router-dom';
import { getDaysRemaining } from '../../lib/api';
import type { BorrowRecord } from '../../types';
import { BookCoverArt } from '../BookCoverArt';

interface IncomingRequestCardProps {
  record: BorrowRecord;
  busy: boolean;
  onLocationDecision: (
    record: BorrowRecord,
    decision: 'keep_fixed' | 'accept_suggested' | 'reject'
  ) => void;
  onToggleHandover: (record: BorrowRecord) => void;
  onChaDecision: (record: BorrowRecord, status: 'accepted' | 'rejected') => void;
}

export function IncomingRequestCard({
  record,
  busy,
  onLocationDecision,
  onToggleHandover,
  onChaDecision,
}: IncomingRequestCardProps) {
  const daysLeft = getDaysRemaining(record.returnDate);
  const isPending = record.status === 'pending_approval';
  const isApproved = record.status === 'approved';
  const isRejected = record.status === 'rejected';
  const hasSuggestedSpot =
    record.locationMode === 'borrower_suggested' && Boolean(record.suggestedLocation);
  const drinkLabel = record.chaOffer?.drinkType === 'Coffee' ? 'Coffee' : 'Cha';

  return (
    <div className="rounded-2xl border border-[#E5D9C8] dark:border-stone-800 bg-[#FAF6F0]/75 dark:bg-[#1B1815] p-5 sm:p-6 space-y-4 shadow-xs">
      <div className="flex items-start justify-between gap-3">
        <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#8C5A32] dark:text-amber-400">
          Step 2 · Incoming Request
        </p>
        <span
          className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold border whitespace-nowrap ${
            isApproved
              ? 'bg-emerald-50 dark:bg-emerald-950/50 border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300'
              : isRejected
                ? 'bg-stone-100 dark:bg-stone-800 border-stone-300 dark:border-stone-700 text-stone-600 dark:text-stone-400'
                : hasSuggestedSpot
                  ? 'bg-[#FBF0DA] dark:bg-amber-950/60 border-[#E6C78F] dark:border-amber-700/70 text-[#8F5914] dark:text-amber-300'
                  : 'bg-white dark:bg-stone-800 border-stone-200 dark:border-stone-700 text-stone-700 dark:text-stone-300'
          }`}
        >
          {isApproved
            ? 'Approved'
            : isRejected
              ? 'Declined'
              : hasSuggestedSpot
                ? 'Spot Suggested'
                : 'Fixed Spot'}
        </span>
      </div>

      <div className="flex items-center gap-3.5 pb-3 border-b border-[#E7DAC7] dark:border-stone-800">
        <div className="w-12 h-16 rounded-[4px] overflow-hidden shadow-sm shrink-0 border border-stone-300/60 dark:border-stone-700">
          <BookCoverArt
            book={{
              title: record.bookTitle,
              author: record.bookAuthor,
              category: 'Others',
              image: record.bookImage,
              coverTheme: record.coverTheme,
            }}
            compact
          />
        </div>
        <div className="min-w-0">
          <Link
            to={`/books/${record.bookId}`}
            className="font-serif text-xl sm:text-2xl font-semibold text-stone-900 dark:text-stone-100 hover:text-[#E87A14] truncate block"
          >
            {record.bookTitle}
          </Link>
          <p className="text-xs text-stone-600 dark:text-stone-400 mt-1 tabular-nums">
            Requested by <strong className="text-stone-900 dark:text-stone-200">{record.userName}</strong>{' '}
            · {record.durationDays} Days · Due{' '}
            {new Date(record.returnDate).toLocaleDateString('en-US', {
              month: 'short',
              day: 'numeric',
              year: 'numeric',
            })}
            {isApproved && ` (${daysLeft <= 0 ? 'Due Today' : `${daysLeft}d left`})`}
          </p>
        </div>
      </div>

      <div className="space-y-1.5">
        <p className="text-[11px] font-bold uppercase tracking-wider text-stone-600 dark:text-stone-400">
          Location Decision
        </p>
        <div className="rounded-xl border border-[#E2D6C5] dark:border-stone-800 bg-white dark:bg-[#161310] p-3.5 space-y-2.5">
          <div>
            <p className="text-xs text-stone-500 dark:text-stone-400">Your Fixed Spot:</p>
            <p className="mt-1 flex items-center gap-1.5 text-sm font-semibold text-stone-900 dark:text-stone-100">
              <MapPin className="w-4 h-4 text-[#B97843] dark:text-[#E87A14] shrink-0" />
              {record.ownerFixedLocation || record.handoverLocation}
            </p>
          </div>

          {hasSuggestedSpot && (
            <div className="rounded-lg bg-[#FAF2E5] dark:bg-[#2A221A] border border-[#E7C99E] dark:border-amber-800/60 px-3 py-2.5">
              <p className="text-xs font-medium text-[#8C5A32] dark:text-amber-300">
                Borrower Suggested:
              </p>
              <p className="mt-0.5 flex items-center gap-1.5 text-sm font-semibold text-stone-950 dark:text-stone-100">
                <MapPin className="w-4 h-4 text-[#E87A14] shrink-0" />
                {record.suggestedLocation}
              </p>
            </div>
          )}

          {isApproved && (
            <div className="pt-2 border-t border-stone-100 dark:border-stone-800 flex flex-wrap items-center justify-between gap-2">
              <div className="space-y-0.5">
                <p className="text-xs text-emerald-700 dark:text-emerald-300 font-semibold flex items-center gap-1.5">
                  <KeyRound className="w-3.5 h-3.5" />
                  Pass #{record.handoverCode} · {record.handoverStatus}
                </p>
                <p className="text-xs text-stone-600 dark:text-stone-400">
                  Confirmed Spot: <strong>{record.finalLocation || record.handoverLocation}</strong>
                </p>
              </div>
              <button
                type="button"
                disabled={busy}
                onClick={() => onToggleHandover(record)}
                className="inline-flex items-center gap-1.5 min-h-[38px] px-3 py-1.5 rounded-lg border border-stone-300 dark:border-stone-700 bg-white dark:bg-[#1E1A16] text-xs font-medium text-stone-800 dark:text-stone-200 hover:bg-stone-100 dark:hover:bg-stone-800 disabled:opacity-60 cursor-pointer whitespace-nowrap"
              >
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                {record.handoverStatus === 'In Hand' ? 'Mark Pending' : 'Confirm In Hand'}
              </button>
            </div>
          )}
        </div>
      </div>

      {record.chaOffer?.offered && (
        <div className="space-y-1.5">
          <p className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#8C5A32] dark:text-amber-300">
            <Coffee className="w-3.5 h-3.5" />1 Cup {drinkLabel} Offer
          </p>
          <div className="rounded-xl border border-[#DFCEB5] dark:border-stone-700 bg-[#FBF6EC] dark:bg-[#231D16] px-3.5 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <p className="text-sm font-medium text-[#2C1E16] dark:text-stone-200 leading-snug">
              {record.chaOffer.message}
            </p>
            <div className="flex items-center sm:flex-col gap-2 shrink-0">
              <button
                type="button"
                disabled={busy || record.chaOffer.status === 'accepted'}
                onClick={() => onChaDecision(record, 'accepted')}
                className={`inline-flex items-center justify-center gap-1 min-h-[36px] px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors cursor-pointer whitespace-nowrap ${
                  record.chaOffer.status === 'accepted'
                    ? 'bg-emerald-600 border-emerald-600 text-white'
                    : 'bg-[#EEF5EB] border-[#C9DEC2] text-[#28592C] hover:bg-[#DFEDD9]'
                }`}
              >
                {record.chaOffer.status === 'accepted'
                  ? `${drinkLabel} Accepted ✓`
                  : `Accept ${drinkLabel} ☕`}
              </button>
              <button
                type="button"
                disabled={busy || record.chaOffer.status === 'rejected'}
                onClick={() => onChaDecision(record, 'rejected')}
                className={`min-h-[36px] px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors cursor-pointer whitespace-nowrap ${
                  record.chaOffer.status === 'rejected'
                    ? 'bg-stone-200 border-stone-300 text-stone-600 dark:bg-stone-800 dark:border-stone-700 dark:text-stone-400'
                    : 'bg-white border-stone-300 text-stone-700 hover:bg-stone-100 dark:bg-[#1B1815] dark:border-stone-700 dark:text-stone-300'
                }`}
              >
                {record.chaOffer.status === 'rejected' ? 'Declined' : 'No Thanks'}
              </button>
            </div>
          </div>
        </div>
      )}

      {isPending && (
        <div className="pt-2 border-t border-[#E7DAC7] dark:border-stone-800 space-y-2">
          {hasSuggestedSpot ? (
            <div className="flex flex-col sm:flex-row gap-2.5">
              <button
                type="button"
                disabled={busy}
                onClick={() => onLocationDecision(record, 'keep_fixed')}
                className="flex-1 min-h-[44px] px-4 py-2.5 rounded-lg border border-stone-300 dark:border-stone-700 bg-white dark:bg-[#161310] text-sm font-medium text-stone-800 dark:text-stone-200 hover:bg-stone-100 dark:hover:bg-stone-800 disabled:opacity-60 transition-colors cursor-pointer"
              >
                Keep My Fixed Spot
              </button>
              <button
                type="button"
                disabled={busy}
                onClick={() => onLocationDecision(record, 'accept_suggested')}
                className="flex-1 inline-flex items-center justify-center gap-1.5 min-h-[44px] px-4 py-2.5 rounded-lg bg-[#E87A14] hover:bg-[#cf6b0e] text-white text-sm font-semibold disabled:opacity-60 transition-colors cursor-pointer"
              >
                Accept Suggested Spot
                <Check className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <div className="flex flex-col sm:flex-row gap-2.5">
              <button
                type="button"
                disabled={busy}
                onClick={() => onLocationDecision(record, 'reject')}
                className="sm:w-auto min-h-[44px] px-4 py-2.5 rounded-lg border border-stone-300 dark:border-stone-700 bg-white dark:bg-[#161310] text-sm font-medium text-stone-700 dark:text-stone-300 hover:bg-stone-100 dark:hover:bg-stone-800 disabled:opacity-60 transition-colors cursor-pointer"
              >
                Decline
              </button>
              <button
                type="button"
                disabled={busy}
                onClick={() => onLocationDecision(record, 'keep_fixed')}
                className="flex-1 inline-flex items-center justify-center gap-1.5 min-h-[44px] px-4 py-2.5 rounded-lg bg-[#E87A14] hover:bg-[#cf6b0e] text-white text-sm font-semibold disabled:opacity-60 transition-colors cursor-pointer"
              >
                Accept Borrow Request
                <Check className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
