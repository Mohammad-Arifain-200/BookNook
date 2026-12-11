import { Coffee, Lock, MapPin, Pencil, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useState, type FormEvent } from 'react';
import { useToast } from '../../context/ToastContext';
import { apiRequest } from '../../lib/api';
import { CITY_QUICK_SPOTS } from '../../lib/locations';
import type { Book, BorrowRecord, ChaLanguage, DrinkType, UserProfile } from '../../types';
import { BookCoverArt } from '../BookCoverArt';

const DURATION_OPTIONS = [7, 14, 21] as const;

const PRESET_NOTES: Record<DrinkType, Record<ChaLanguage, string>> = {
  Cha: {
    bn: 'বই নেওয়ার সাথে ১ কাপ চা আমার পক্ষ থেকে!',
    en: '1 cup of Cha on me when we meet for the book!',
  },
  Coffee: {
    bn: 'বই নেওয়ার সাথে ১ কাপ কফি আমার পক্ষ থেকে!',
    en: '1 cup of Coffee on me when we meet for the book!',
  },
};

const ALL_PRESET_VALUES = new Set<string>([
  PRESET_NOTES.Cha.bn,
  PRESET_NOTES.Cha.en,
  PRESET_NOTES.Coffee.bn,
  PRESET_NOTES.Coffee.en,
]);

interface BorrowRequestModalProps {
  open: boolean;
  book: Book;
  user: UserProfile | null;
  onClose: () => void;
  onSubmitted: (borrow: BorrowRecord, updatedBook: Book) => void;
}

export function BorrowRequestModal({
  open,
  book,
  user,
  onClose,
  onSubmitted,
}: BorrowRequestModalProps) {
  const { showToast } = useToast();

  const [durationDays, setDurationDays] = useState<number>(7);
  const [suggestAnotherSpot, setSuggestAnotherSpot] = useState(false);
  const [suggestedLocation, setSuggestedLocation] = useState('');

  const [offerCha, setOfferCha] = useState(true);
  const [drinkType, setDrinkType] = useState<DrinkType>('Cha');
  const [language, setLanguage] = useState<ChaLanguage>('bn');
  const [chaMessage, setChaMessage] = useState<string>(PRESET_NOTES.Cha.bn);
  const [submitting, setSubmitting] = useState(false);

  const handleDrinkSwitch = (nextDrink: DrinkType) => {
    setDrinkType(nextDrink);
    if (!chaMessage.trim() || ALL_PRESET_VALUES.has(chaMessage.trim())) {
      setChaMessage(PRESET_NOTES[nextDrink][language]);
    }
  };

  const handleLanguageSwitch = (nextLang: ChaLanguage) => {
    setLanguage(nextLang);
    if (!chaMessage.trim() || ALL_PRESET_VALUES.has(chaMessage.trim())) {
      setChaMessage(PRESET_NOTES[drinkType][nextLang]);
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const cleanSuggested = suggestedLocation.trim();
    if (suggestAnotherSpot && !cleanSuggested) {
      showToast('Please enter your suggested handover spot or toggle it off.', 'error');
      return;
    }

    setSubmitting(true);
    try {
      const locationMode = suggestAnotherSpot && cleanSuggested ? 'borrower_suggested' : 'owner_fixed';
      const resolvedMessage = chaMessage.trim() || PRESET_NOTES[drinkType][language];

      const res = await apiRequest<{ borrow: BorrowRecord; book: Book }>('/api/borrows', {
        method: 'POST',
        body: JSON.stringify({
          bookId: book.id,
          durationDays,
          locationMode,
          suggestedLocation: locationMode === 'borrower_suggested' ? cleanSuggested : undefined,
          chaOffer: offerCha
            ? {
                offered: true,
                beverage: drinkType === 'Coffee' ? 'coffee' : 'cha',
                drinkType,
                language,
                teaType: drinkType === 'Coffee' ? 'Coffee' : 'Dudh Cha',
                message: resolvedMessage,
                cardTheme: 'Warm Cream',
              }
            : { offered: false },
        }),
      });

      onSubmitted(res.borrow, res.book);
      onClose();
      showToast(
        locationMode === 'borrower_suggested'
          ? `Borrow request sent to ${book.addedByName} with your suggested spot "${cleanSuggested}".`
          : `Borrow request sent to ${book.addedByName} for Fixed Spot "${book.fixedLocation}".`,
        'success'
      );
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Could not send borrow request.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const expectedReturnDate = new Date(Date.now() + durationDays * 86400 * 1000).toLocaleDateString(
    'en-US',
    { year: 'numeric', month: 'short', day: 'numeric' }
  );

  const quickCitySpots = CITY_QUICK_SPOTS[book.city] || CITY_QUICK_SPOTS.Dhaka;
  const previewSpotLabel =
    suggestAnotherSpot && suggestedLocation.trim()
      ? `Suggested Spot: ${suggestedLocation.trim()}`
      : `Spot: ${book.fixedLocation}`;

  return (
    <AnimatePresence>
      {open && user && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="borrow-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/60 backdrop-blur-xs"
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 10 }}
            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-10 w-full max-w-[460px] rounded-2xl bg-[#FAF6F0] dark:bg-[#191411] border border-[#E6DAC8] dark:border-stone-800 p-4 sm:p-5 shadow-2xl max-h-[92svh] overflow-y-auto"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#8C5A32] dark:text-amber-400">
                  Step 1 · Borrow Request
                </p>
                <div className="flex items-center gap-3 mt-2">
                  <div className="w-11 h-14 rounded-[4px] overflow-hidden shadow-sm shrink-0 border border-stone-300/60 dark:border-stone-700">
                    <BookCoverArt book={book} compact />
                  </div>
                  <div className="min-w-0">
                    <h2
                      id="borrow-modal-title"
                      className="font-serif text-xl sm:text-2xl font-semibold text-stone-900 dark:text-stone-100 leading-tight truncate"
                    >
                      {book.title}
                    </h2>
                    <span className="inline-block mt-1 px-2.5 py-0.5 rounded-full bg-[#F3E6D3] dark:bg-amber-950/60 border border-[#E5CFAF] dark:border-amber-800/60 text-[11px] font-medium text-[#7C4D1E] dark:text-amber-300">
                      Owner: {book.addedByName}
                    </span>
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close borrow modal"
                className="w-10 h-10 -mr-1.5 -mt-1.5 rounded-lg flex items-center justify-center text-stone-500 hover:text-stone-800 dark:text-stone-400 dark:hover:text-stone-100 cursor-pointer shrink-0"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="mt-4 space-y-3.5">
              <div className="flex items-center gap-2.5 rounded-xl border border-[#E5D9C8] dark:border-stone-800 bg-white dark:bg-[#221C17] px-3.5 min-h-[44px] text-sm text-stone-800 dark:text-stone-200">
                <Lock className="w-4 h-4 text-stone-500 dark:text-stone-400 shrink-0" />
                <span className="truncate font-medium">
                  {user.name} <span className="text-stone-400 mx-1">·</span>{' '}
                  <span className="text-stone-600 dark:text-stone-300 font-normal">{user.email}</span>
                </span>
              </div>

              <div>
                <div className="flex items-center justify-between gap-2 mb-1.5">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-stone-600 dark:text-stone-400">
                    Borrow Duration
                  </span>
                  <span className="text-xs text-stone-600 dark:text-stone-400 tabular-nums">
                    Due:{' '}
                    <strong className="text-[#E87A14] font-semibold">{expectedReturnDate}</strong>
                  </span>
                </div>
                <div className="grid grid-cols-3 gap-2">
                  {DURATION_OPTIONS.map((days) => (
                    <button
                      key={days}
                      type="button"
                      onClick={() => setDurationDays(days)}
                      className={`min-h-[44px] px-3 rounded-lg border text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                        durationDays === days
                          ? 'border-[#E87A14] bg-[#E87A14] text-white'
                          : 'border-[#E2D6C5] dark:border-stone-700 bg-white dark:bg-[#1E1915] text-stone-800 dark:text-stone-200 hover:bg-stone-50 dark:hover:bg-stone-800'
                      }`}
                    >
                      {days} Days
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-1.5">
                <span className="block text-[11px] font-bold uppercase tracking-wider text-stone-600 dark:text-stone-400">
                  Handover Location
                </span>
                <div className="rounded-xl border border-[#E2D6C5] dark:border-stone-800 bg-white dark:bg-[#1E1915] overflow-hidden">
                  <div className="flex items-center gap-2 bg-[#FAF1E4] dark:bg-[#292119] border-b border-[#E7DAC7] dark:border-stone-800 px-3.5 py-2.5 text-sm text-stone-800 dark:text-stone-200">
                    <MapPin className="w-4 h-4 text-[#B97843] dark:text-[#E87A14] shrink-0" />
                    <span className="truncate">
                      Owner&apos;s Fixed Spot:{' '}
                      <strong className="font-semibold text-stone-950 dark:text-stone-100">
                        {book.fixedLocation || `${book.area}, ${book.city}`}
                      </strong>
                    </span>
                  </div>

                  <div className="p-3.5 space-y-2.5">
                    <div className="flex items-center justify-between gap-3">
                      <span className="text-xs font-medium text-stone-700 dark:text-stone-300">
                        Suggest another spot? (Optional)
                      </span>
                      <button
                        type="button"
                        role="switch"
                        aria-checked={suggestAnotherSpot}
                        aria-label="Suggest another handover spot"
                        onClick={() => setSuggestAnotherSpot((prev) => !prev)}
                        className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors ${
                          suggestAnotherSpot ? 'bg-[#E87A14]' : 'bg-stone-300 dark:bg-stone-700'
                        }`}
                      >
                        <span
                          className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-sm transition-transform ${
                            suggestAnotherSpot ? 'translate-x-5' : 'translate-x-0'
                          }`}
                        />
                      </button>
                    </div>

                    {suggestAnotherSpot && (
                      <div className="space-y-2 pt-0.5">
                        <div className="relative">
                          <MapPin className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                          <input
                            type="text"
                            value={suggestedLocation}
                            onChange={(e) => setSuggestedLocation(e.target.value)}
                            placeholder={`e.g. ${quickCitySpots[1] || quickCitySpots[0]}`}
                            className="w-full min-h-[44px] pl-9 pr-3 rounded-lg border border-stone-300 dark:border-stone-700 bg-white dark:bg-[#14110E] text-sm text-stone-900 dark:text-stone-100 focus:outline-none focus:ring-2 focus:ring-[#E87A14]"
                          />
                        </div>
                        <div className="flex flex-wrap gap-1.5">
                          {quickCitySpots.slice(0, 3).map((spot) => (
                            <button
                              key={spot}
                              type="button"
                              onClick={() => setSuggestedLocation(spot)}
                              className={`min-h-[32px] px-2.5 py-1 rounded-md text-xs font-medium border transition-colors cursor-pointer ${
                                suggestedLocation === spot
                                  ? 'border-[#E87A14] bg-amber-50 dark:bg-amber-950/40 text-[#E87A14]'
                                  : 'border-stone-200 dark:border-stone-700 bg-stone-50 dark:bg-[#16120F] text-stone-600 dark:text-stone-300 hover:border-[#E87A14]'
                              }`}
                            >
                              {spot}
                            </button>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              <div className="space-y-2.5 pt-0.5">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <Coffee className="w-4 h-4 text-[#8C5A32] dark:text-[#E87A14] shrink-0" />
                    <span className="text-[11px] font-bold uppercase tracking-wider text-[#8C5A32] dark:text-amber-300">
                      Offer 1 Cup Cha or Coffee? (Optional)
                    </span>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={offerCha}
                    aria-label="Offer 1 Cup Cha or Coffee"
                    onClick={() => setOfferCha((prev) => !prev)}
                    className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors ${
                      offerCha ? 'bg-[#E87A14]' : 'bg-stone-300 dark:bg-stone-700'
                    }`}
                  >
                    <span
                      className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-sm transition-transform ${
                        offerCha ? 'translate-x-5' : 'translate-x-0'
                      }`}
                    />
                  </button>
                </div>

                {offerCha && (
                  <div className="relative rounded-xl bg-[#FBF6EC] text-[#2C1E16] border border-[#DECBB0] px-4 py-3 shadow-xs overflow-hidden">
                    <span
                      aria-hidden="true"
                      className="absolute -left-2.5 top-1/2 -translate-y-1/2 w-4 h-4 rounded-full bg-[#FAF6F0] dark:bg-[#191411] border border-[#DECBB0]"
                    />
                    <span
                      aria-hidden="true"
                      className="absolute -right-2.5 top-1/2 -translate-y-1/2 w-4 h-4 rounded-full bg-[#FAF6F0] dark:bg-[#191411] border border-[#DECBB0]"
                    />

                    <div className="flex flex-wrap items-center justify-between gap-2 pb-2">
                      <div className="inline-flex items-center rounded-lg bg-[#EFE4D2] p-0.5 border border-[#DFCBB0]">
                        {(['Cha', 'Coffee'] as const).map((item) => (
                          <button
                            key={item}
                            type="button"
                            onClick={() => handleDrinkSwitch(item)}
                            className={`inline-flex items-center gap-1 min-h-[32px] px-2.5 py-1 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
                              drinkType === item
                                ? 'bg-[#E87A14] text-white'
                                : 'text-[#5A4738] hover:text-[#2C1E16]'
                            }`}
                          >
                            <Coffee className="w-3.5 h-3.5" />
                            {item}
                          </button>
                        ))}
                      </div>

                      <div className="inline-flex items-center rounded-lg bg-[#EFE4D2] p-0.5 border border-[#DFCBB0]">
                        <button
                          type="button"
                          onClick={() => handleLanguageSwitch('bn')}
                          className={`min-h-[32px] px-2.5 py-1 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
                            language === 'bn'
                              ? 'bg-[#E87A14] text-white'
                              : 'text-[#5A4738] hover:text-[#2C1E16]'
                          }`}
                        >
                          বাংলা
                        </button>
                        <button
                          type="button"
                          onClick={() => handleLanguageSwitch('en')}
                          className={`min-h-[32px] px-2.5 py-1 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
                            language === 'en'
                              ? 'bg-[#E87A14] text-white'
                              : 'text-[#5A4738] hover:text-[#2C1E16]'
                          }`}
                        >
                          EN
                        </button>
                      </div>
                    </div>

                    <div className="relative flex items-center border-b border-dashed border-[#D3BEA0] pb-2">
                      <input
                        id="cha-note-input"
                        type="text"
                        maxLength={140}
                        value={chaMessage}
                        onChange={(e) => setChaMessage(e.target.value)}
                        aria-label="Cha or Coffee invitation note"
                        placeholder={PRESET_NOTES[drinkType][language]}
                        className="w-full bg-transparent pr-6 py-1 text-sm font-medium text-[#2C1E16] placeholder:text-[#8A7360] focus:outline-none"
                      />
                      <Pencil className="w-3.5 h-3.5 text-[#8A7360] shrink-0 pointer-events-none" />
                    </div>

                    <div className="pt-2 flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#6B5442]">
                      <span className="truncate">
                        From <strong className="text-[#2C1E16] font-semibold">{user.name}</strong> to{' '}
                        <strong className="text-[#2C1E16] font-semibold">{book.addedByName}</strong>
                      </span>
                      <span className="truncate max-w-[190px] font-medium text-[#2C1E16]">
                        {previewSpotLabel}
                      </span>
                    </div>
                  </div>
                )}
              </div>

              <div className="pt-2 border-t border-[#E6DAC8] dark:border-stone-800 flex flex-col-reverse sm:flex-row sm:items-center sm:justify-end gap-2.5">
                <button
                  type="button"
                  onClick={onClose}
                  className="w-full sm:w-auto min-h-[44px] px-4 py-2.5 rounded-lg border border-stone-300 dark:border-stone-700 bg-white dark:bg-[#1E1915] text-sm font-medium text-stone-800 dark:text-stone-200 hover:bg-stone-100 dark:hover:bg-stone-800 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full sm:w-auto min-h-[44px] px-5 py-2.5 rounded-lg bg-[#E87A14] hover:bg-[#cf6b0e] text-white text-sm font-semibold disabled:opacity-60 transition-colors cursor-pointer"
                >
                  {submitting ? 'Sending Request...' : 'Send Borrow Request'}
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
