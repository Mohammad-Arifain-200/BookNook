import { BookOpen, Check, Copy, KeyRound, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useState } from 'react';
import { useToast } from '../context/ToastContext';
import type { Book, BorrowRecord } from '../types';
import { BookCoverArt } from './BookCoverArt';
import { ChaCardPreview } from './ChaCardPreview';

interface ReaderPreviewModalProps {
  open: boolean;
  record: BorrowRecord | null;
  book?: Book;
  onClose: () => void;
}

export function ReaderPreviewModal({ open, record, book, onClose }: ReaderPreviewModalProps) {
  const { showToast } = useToast();
  const [copied, setCopied] = useState(false);

  if (!record) return null;

  const passCode = `#${record.handoverCode}`;
  const excerptText =
    book?.previewExcerpt ||
    book?.description ||
    'Keep this Handover Pass ready when meeting the book owner to collect or return your copy.';

  const handleCopyPass = async () => {
    try {
      await navigator.clipboard.writeText(passCode);
      setCopied(true);
      showToast(`Copied Handover Pass ${passCode}.`, 'success');
      setTimeout(() => setCopied(false), 1800);
    } catch {
      showToast(`Handover Pass: ${passCode}`, 'info');
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="reader-preview-title"
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/60 backdrop-blur-xs"
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 12 }}
            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-10 w-full max-w-2xl rounded-2xl bg-white dark:bg-[#1B1815] border border-stone-200 dark:border-stone-800 p-6 sm:p-7 shadow-2xl max-h-[90vh] overflow-y-auto"
          >
            <div className="flex items-start justify-between gap-4 border-b border-stone-100 dark:border-stone-800 pb-4">
              <div className="flex items-center gap-3.5 min-w-0">
                <div className="w-12 h-16 rounded-[3px] overflow-hidden shadow-md shrink-0">
                  <BookCoverArt
                    book={{
                      title: record.bookTitle,
                      author: record.bookAuthor,
                      category: book?.category || 'Others',
                      image: record.bookImage,
                      coverTheme: record.coverTheme,
                    }}
                    compact
                  />
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#7C2D12] dark:text-amber-400">
                    Handover Pass &amp; Reader Preview
                  </p>
                  <h2
                    id="reader-preview-title"
                    className="font-serif text-2xl sm:text-3xl font-semibold text-stone-900 dark:text-stone-100 truncate"
                  >
                    {record.bookTitle}
                  </h2>
                  <p className="text-xs text-stone-500 dark:text-stone-400 truncate">
                    By {record.bookAuthor} · Shared by {record.ownerName}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label="Close reader preview"
                className="p-1.5 rounded-lg text-stone-400 hover:text-stone-700 dark:hover:text-stone-200 cursor-pointer shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="mt-5 space-y-5">
              {/* Handover Pass Ticket */}
              <div className="rounded-xl border border-amber-300/70 dark:border-amber-700/60 bg-amber-50/70 dark:bg-amber-950/20 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#7C2D12] dark:text-amber-400">
                    <KeyRound className="w-3.5 h-3.5" />
                    Handover Pass · {record.handoverStatus}
                  </div>
                  <p className="font-mono text-2xl font-bold text-stone-950 dark:text-amber-300 mt-1 tabular-nums">
                    {passCode}
                  </p>
                  <p className="text-xs text-stone-600 dark:text-stone-400 mt-0.5 tabular-nums">
                    Owner contact: {record.ownerEmail} · Due{' '}
                    {new Date(record.returnDate).toLocaleDateString('en-US', {
                      month: 'short',
                      day: 'numeric',
                      year: 'numeric',
                    })}
                    {record.finalLocation || record.handoverLocation
                      ? ` · Spot: ${record.finalLocation || record.handoverLocation}`
                      : ''}
                    {record.preferredTime ? ` (${record.preferredTime})` : ''}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={handleCopyPass}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-stone-300 dark:border-stone-700 bg-white dark:bg-[#1B1815] text-xs font-medium text-stone-800 dark:text-stone-100 hover:bg-stone-50 dark:hover:bg-stone-800 cursor-pointer shrink-0"
                >
                  {copied ? (
                    <Check className="w-3.5 h-3.5 text-emerald-600" />
                  ) : (
                    <Copy className="w-3.5 h-3.5" />
                  )}
                  {copied ? 'Copied Pass' : 'Copy Code'}
                </button>
              </div>

              {/* Opening Excerpt / Description */}
              <div className="rounded-xl border border-stone-200 dark:border-stone-800 bg-[#FAF7F2] dark:bg-[#15120F] p-5 space-y-3">
                <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-stone-500 dark:text-stone-400">
                  <BookOpen className="w-3.5 h-3.5 text-[#7C2D12] dark:text-amber-400" />
                  Edition Excerpt
                </div>
                {book?.quote && (
                  <blockquote className="font-serif italic text-lg text-stone-900 dark:text-stone-100 leading-relaxed">
                    “{book.quote}”
                  </blockquote>
                )}
                <p className="text-sm text-stone-700 dark:text-stone-300 leading-relaxed">
                  {excerptText}
                </p>
              </div>

              {/* Attached Cha / Coffee Invitation if offered */}
              {record.chaOffer?.offered && (
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-stone-500 dark:text-stone-400 mb-2">
                    Your Attached 1 Cup {record.chaOffer.drinkType === 'Coffee' ? 'Coffee' : 'Cha'} Card
                  </p>
                  <ChaCardPreview
                    teaType={record.chaOffer.teaType}
                    drinkType={record.chaOffer.drinkType}
                    language={record.chaOffer.language}
                    message={record.chaOffer.message}
                    cardTheme={record.chaOffer.cardTheme}
                    fromName={record.userName}
                    toName={record.ownerName}
                    bookTitle={record.bookTitle}
                    handoverLocation={record.handoverLocation}
                    preferredTime={record.preferredTime}
                    status={record.chaOffer.status}
                    compact
                  />
                </div>
              )}
            </div>

            <div className="mt-6 pt-4 border-t border-stone-100 dark:border-stone-800 flex justify-end">
              <button
                type="button"
                onClick={onClose}
                className="px-5 py-2.5 rounded-lg bg-[#7C2D12] dark:bg-amber-600 text-white text-sm font-medium hover:bg-[#64230D] dark:hover:bg-amber-500 cursor-pointer"
              >
                Close Preview
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
