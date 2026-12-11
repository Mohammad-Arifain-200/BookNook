import { X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useEffect, useState, type FormEvent } from 'react';
import { useToast } from '../../context/ToastContext';
import { apiRequest } from '../../lib/api';
import { BOOK_CATEGORIES } from '../../lib/categories';
import { BANGLADESH_CITIES, CITY_AREAS, type BangladeshCity } from '../../lib/locations';
import type { Book, BookCategory } from '../../types';

interface EditBookModalProps {
  book: Book | null;
  onClose: () => void;
  onSaved: (updated: Book) => void;
}

export function EditBookModal({ book, onClose, onSaved }: EditBookModalProps) {
  const { showToast } = useToast();

  const [title, setTitle] = useState('');
  const [author, setAuthor] = useState('');
  const [category, setCategory] = useState<BookCategory>('Fiction');
  const [city, setCity] = useState<BangladeshCity>('Dhaka');
  const [area, setArea] = useState('');
  const [fixedLocation, setFixedLocation] = useState('');
  const [image, setImage] = useState('');
  const [totalCopies, setTotalCopies] = useState(1);
  const [description, setDescription] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!book) return;
    setTitle(book.title);
    setAuthor(book.author);
    setCategory(book.category);
    const cityVal = BANGLADESH_CITIES.includes(book.city as BangladeshCity)
      ? (book.city as BangladeshCity)
      : 'Dhaka';
    setCity(cityVal);
    setArea(book.area || CITY_AREAS[cityVal][0]);
    setFixedLocation(book.fixedLocation || `${CITY_AREAS[cityVal][0]}, ${cityVal}`);
    setImage(book.image || '');
    setTotalCopies(book.totalCopies);
    setDescription(book.description);
  }, [book]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!book) return;
    setSaving(true);
    try {
      const updated = await apiRequest<Book>(`/api/books/${book.id}`, {
        method: 'PATCH',
        body: JSON.stringify({
          title: title.trim(),
          author: author.trim(),
          category,
          city,
          area: area.trim(),
          fixedLocation: fixedLocation.trim(),
          image: image.trim(),
          totalCopies,
          description: description.trim(),
        }),
      });
      onSaved(updated);
      onClose();
      showToast(`Updated "${updated.title}".`, 'success');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to update book.', 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <AnimatePresence>
      {book && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="edit-book-title"
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/55 backdrop-blur-xs"
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 10 }}
            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-10 w-full max-w-lg rounded-2xl bg-white dark:bg-[#1B1815] border border-stone-200 dark:border-stone-800 p-5 sm:p-6 shadow-2xl max-h-[90svh] overflow-y-auto"
          >
            <div className="flex items-center justify-between border-b border-stone-100 dark:border-stone-800 pb-4">
              <h2
                id="edit-book-title"
                className="font-serif text-2xl font-semibold text-stone-900 dark:text-stone-100"
              >
                Edit Book &amp; Fixed Spot
              </h2>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close edit modal"
                className="w-10 h-10 rounded-lg flex items-center justify-center text-stone-400 hover:text-stone-700 dark:hover:text-stone-200 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="mt-5 space-y-4">
              <div>
                <label className="block text-xs font-medium uppercase tracking-wider text-stone-500 dark:text-stone-400 mb-1.5">
                  Book Title
                </label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full min-h-[44px] px-3.5 py-2.5 rounded-lg border border-stone-300 dark:border-stone-700 bg-transparent text-sm text-stone-900 dark:text-stone-100 focus:outline-none focus:ring-2 focus:ring-[#E87A14]"
                />
              </div>

              <div>
                <label className="block text-xs font-medium uppercase tracking-wider text-stone-500 dark:text-stone-400 mb-1.5">
                  Author Name
                </label>
                <input
                  type="text"
                  required
                  value={author}
                  onChange={(e) => setAuthor(e.target.value)}
                  className="w-full min-h-[44px] px-3.5 py-2.5 rounded-lg border border-stone-300 dark:border-stone-700 bg-transparent text-sm text-stone-900 dark:text-stone-100 focus:outline-none focus:ring-2 focus:ring-[#E87A14]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium uppercase tracking-wider text-stone-500 dark:text-stone-400 mb-1.5">
                    Category
                  </label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value as BookCategory)}
                    className="w-full min-h-[44px] px-3.5 py-2.5 rounded-lg border border-stone-300 dark:border-stone-700 bg-white dark:bg-[#1B1815] text-sm text-stone-900 dark:text-stone-100"
                  >
                    {BOOK_CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium uppercase tracking-wider text-stone-500 dark:text-stone-400 mb-1.5">
                    Total Copies
                  </label>
                  <input
                    type="number"
                    min={1}
                    required
                    value={totalCopies}
                    onChange={(e) => setTotalCopies(Math.max(1, Number(e.target.value) || 1))}
                    className="w-full min-h-[44px] px-3.5 py-2.5 rounded-lg border border-stone-300 dark:border-stone-700 bg-transparent text-sm text-stone-900 dark:text-stone-100 tabular-nums"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium uppercase tracking-wider text-stone-500 dark:text-stone-400 mb-1.5">
                    City
                  </label>
                  <select
                    value={city}
                    onChange={(e) => {
                      const nextCity = e.target.value as BangladeshCity;
                      setCity(nextCity);
                      setArea(CITY_AREAS[nextCity][0]);
                    }}
                    className="w-full min-h-[44px] px-3.5 py-2.5 rounded-lg border border-stone-300 dark:border-stone-700 bg-white dark:bg-[#1B1815] text-sm text-stone-900 dark:text-stone-100"
                  >
                    {BANGLADESH_CITIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium uppercase tracking-wider text-stone-500 dark:text-stone-400 mb-1.5">
                    Area
                  </label>
                  <input
                    type="text"
                    required
                    value={area}
                    onChange={(e) => setArea(e.target.value)}
                    className="w-full min-h-[44px] px-3.5 py-2.5 rounded-lg border border-stone-300 dark:border-stone-700 bg-transparent text-sm text-stone-900 dark:text-stone-100"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium uppercase tracking-wider text-stone-500 dark:text-stone-400 mb-1.5">
                  Fixed Handover Spot
                </label>
                <input
                  type="text"
                  required
                  value={fixedLocation}
                  onChange={(e) => setFixedLocation(e.target.value)}
                  className="w-full min-h-[44px] px-3.5 py-2.5 rounded-lg border border-stone-300 dark:border-stone-700 bg-transparent text-sm text-stone-900 dark:text-stone-100"
                />
              </div>

              <div>
                <label className="block text-xs font-medium uppercase tracking-wider text-stone-500 dark:text-stone-400 mb-1.5">
                  Image URL (Optional)
                </label>
                <input
                  type="text"
                  value={image}
                  onChange={(e) => setImage(e.target.value)}
                  placeholder="Leave blank to keep hardcover design"
                  className="w-full min-h-[44px] px-3.5 py-2.5 rounded-lg border border-stone-300 dark:border-stone-700 bg-transparent text-sm text-stone-900 dark:text-stone-100"
                />
              </div>

              <div>
                <label className="block text-xs font-medium uppercase tracking-wider text-stone-500 dark:text-stone-400 mb-1.5">
                  Short Description
                </label>
                <textarea
                  rows={3}
                  required
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-stone-300 dark:border-stone-700 bg-transparent text-sm text-stone-900 dark:text-stone-100"
                />
              </div>

              <div className="pt-2 flex flex-col-reverse sm:flex-row sm:items-center sm:justify-end gap-2.5">
                <button
                  type="button"
                  onClick={onClose}
                  className="w-full sm:w-auto min-h-[44px] px-4 py-2.5 rounded-lg border border-stone-300 dark:border-stone-700 text-sm font-medium text-stone-700 dark:text-stone-200 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="w-full sm:w-auto min-h-[44px] px-5 py-2.5 rounded-lg bg-[#E87A14] hover:bg-[#cf6b0e] text-white text-sm font-semibold disabled:opacity-60 cursor-pointer"
                >
                  {saving ? 'Saving...' : 'Save Changes'}
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
