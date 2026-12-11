import { MapPin, Upload } from 'lucide-react';
import { useState, type ChangeEvent, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { BookCoverArt } from '../components/BookCoverArt';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { apiRequest } from '../lib/api';
import { BOOK_CATEGORIES } from '../lib/categories';
import {
  BANGLADESH_CITIES,
  CITY_AREAS,
  CITY_QUICK_SPOTS,
  type BangladeshCity,
} from '../lib/locations';
import type { Book, BookCategory, CoverTheme } from '../types';

const CATEGORIES = BOOK_CATEGORIES;
const COVER_THEMES: { id: CoverTheme; label: string; swatch: string }[] = [
  { id: 'gold-filigree', label: 'Gold Filigree', swatch: 'bg-[#141210] border-[#D4AF5A]' },
  { id: 'celestial', label: 'Celestial Indigo', swatch: 'bg-[#12203E] border-[#F3DFB0]' },
  { id: 'dune', label: 'Desert Sienna', swatch: 'bg-[#7A2D12] border-[#F2BD6D]' },
  { id: 'storybook', label: 'Starlit Blue', swatch: 'bg-[#1D3359] border-[#F3CE72]' },
  { id: 'compass', label: 'Crimson Atlas', swatch: 'bg-[#4C1514] border-[#CFA458]' },
  { id: 'ivory', label: 'Ivory Cloth', swatch: 'bg-[#ECE6DA] border-stone-300' },
  { id: 'forest', label: 'Forest Green', swatch: 'bg-[#1B3A2B] border-emerald-900' },
  { id: 'ochre', label: 'Warm Ochre', swatch: 'bg-[#C89328] border-amber-700' },
];

export function AddBookPage() {
  useDocumentTitle('Add Book');

  const { user } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [title, setTitle] = useState('');
  const [author, setAuthor] = useState('');
  const [category, setCategory] = useState<BookCategory>('Fiction');
  const [totalCopies, setTotalCopies] = useState(3);
  const [city, setCity] = useState<BangladeshCity>('Dhaka');
  const [area, setArea] = useState<string>(CITY_AREAS.Dhaka[0]);
  const [fixedLocation, setFixedLocation] = useState('Bashundhara R/A, NSU Gate 2');
  const [image, setImage] = useState('');
  const [coverTheme, setCoverTheme] = useState<CoverTheme>('ivory');
  const [description, setDescription] = useState('');
  const [quote, setQuote] = useState('');
  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const handleCityChange = (nextCity: BangladeshCity) => {
    setCity(nextCity);
    const defaultArea = CITY_AREAS[nextCity][0];
    setArea(defaultArea);
    const defaultSpot = CITY_QUICK_SPOTS[nextCity][0];
    setFixedLocation(`${defaultArea}, ${defaultSpot}`);
  };

  const handleImageUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      showToast('Please select an image smaller than 5 MB.', 'error');
      return;
    }

    setUploading(true);
    try {
      const dataUrl = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result));
        reader.onerror = () => reject(new Error('Failed to read image file.'));
        reader.readAsDataURL(file);
      });

      setImage(dataUrl);
      showToast('Book cover image uploaded.', 'success');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Image upload failed.', 'error');
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !author.trim() || !description.trim()) {
      showToast('Please fill in title, author, and description.', 'error');
      return;
    }
    if (!city || !area.trim() || !fixedLocation.trim()) {
      showToast('Please set your City, Neighborhood Area, and Fixed Handover Spot.', 'error');
      return;
    }
    if (totalCopies < 1) {
      showToast('Total copies must be at least 1.', 'error');
      return;
    }

    setSubmitting(true);
    try {
      const created = await apiRequest<Book>('/api/books', {
        method: 'POST',
        body: JSON.stringify({
          title: title.trim(),
          author: author.trim(),
          category,
          totalCopies,
          city,
          area: area.trim(),
          fixedLocation: fixedLocation.trim(),
          image: image.trim(),
          coverTheme,
          description: description.trim(),
          quote: quote.trim() || undefined,
        }),
      });
      showToast(`"${created.title}" added with Fixed Spot in ${created.city}.`, 'success');
      navigate('/my-books');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Could not add book.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-16">
      <div className="border-b border-stone-200/80 dark:border-stone-800 pb-6 mb-8 sm:mb-10">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#E87A14]">
          Contribute to the Shelf
        </p>
        <h1 className="font-serif text-3xl sm:text-5xl font-semibold text-stone-900 dark:text-stone-100 mt-1">
          Add a New Book
        </h1>
        <p className="text-sm sm:text-base text-stone-600 dark:text-stone-400 mt-2">
          Set your preferred handover spot so neighborhood readers know where to meet for book exchange &amp; cha.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-8 rounded-2xl border border-stone-200/80 dark:border-stone-800 bg-white dark:bg-[#1B1815] p-5 sm:p-8 space-y-6"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div>
              <label
                htmlFor="book-title"
                className="block text-xs font-medium uppercase tracking-wider text-stone-600 dark:text-stone-300 mb-1.5"
              >
                Book Title
              </label>
              <input
                id="book-title"
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. The Left Hand of Darkness"
                className="w-full min-h-[44px] px-3.5 py-2.5 rounded-lg border border-stone-300 dark:border-stone-700 bg-transparent text-sm text-stone-900 dark:text-stone-100 focus:outline-none focus:ring-2 focus:ring-[#E87A14]"
              />
            </div>

            <div>
              <label
                htmlFor="book-author"
                className="block text-xs font-medium uppercase tracking-wider text-stone-600 dark:text-stone-300 mb-1.5"
              >
                Author Name
              </label>
              <input
                id="book-author"
                type="text"
                required
                value={author}
                onChange={(e) => setAuthor(e.target.value)}
                placeholder="e.g. Ursula K. Le Guin"
                className="w-full min-h-[44px] px-3.5 py-2.5 rounded-lg border border-stone-300 dark:border-stone-700 bg-transparent text-sm text-stone-900 dark:text-stone-100 focus:outline-none focus:ring-2 focus:ring-[#E87A14]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div>
              <label
                htmlFor="book-category"
                className="block text-xs font-medium uppercase tracking-wider text-stone-600 dark:text-stone-300 mb-1.5"
              >
                Category
              </label>
              <select
                id="book-category"
                value={category}
                onChange={(e) => setCategory(e.target.value as BookCategory)}
                className="w-full min-h-[44px] px-3.5 py-2.5 rounded-lg border border-stone-300 dark:border-stone-700 bg-white dark:bg-[#1B1815] text-sm text-stone-900 dark:text-stone-100 focus:outline-none focus:ring-2 focus:ring-[#E87A14]"
              >
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="book-copies"
                className="block text-xs font-medium uppercase tracking-wider text-stone-600 dark:text-stone-300 mb-1.5"
              >
                Total Copies
              </label>
              <input
                id="book-copies"
                type="number"
                min={1}
                max={100}
                required
                value={totalCopies}
                onChange={(e) => setTotalCopies(Math.max(1, Number(e.target.value) || 1))}
                className="w-full min-h-[44px] px-3.5 py-2.5 rounded-lg border border-stone-300 dark:border-stone-700 bg-transparent text-sm text-stone-900 dark:text-stone-100 tabular-nums focus:outline-none focus:ring-2 focus:ring-[#E87A14]"
              />
            </div>
          </div>

          {/* Owner Handover City, Area & Fixed Handover Spot */}
          <div className="rounded-xl border border-[#E87A14]/30 bg-[#FAF6F0] dark:bg-[#221D18] p-4 sm:p-5 space-y-4">
            <div className="flex items-center gap-2">
              <MapPin className="w-4 h-4 text-[#E87A14] shrink-0" />
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-stone-900 dark:text-stone-100">
                  Owner&apos;s Fixed Handover Location
                </p>
                <p className="text-xs text-stone-500 dark:text-stone-400">
                  Borrowers see this fixed spot first and can accept it or propose another meetup point.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="book-city"
                  className="block text-xs font-medium uppercase tracking-wider text-stone-600 dark:text-stone-300 mb-1.5"
                >
                  City <span className="text-[#E87A14]">*</span>
                </label>
                <select
                  id="book-city"
                  required
                  value={city}
                  onChange={(e) => handleCityChange(e.target.value as BangladeshCity)}
                  className="w-full min-h-[44px] px-3.5 py-2.5 rounded-lg border border-stone-300 dark:border-stone-700 bg-white dark:bg-[#1B1815] text-sm text-stone-900 dark:text-stone-100 focus:outline-none focus:ring-2 focus:ring-[#E87A14]"
                >
                  {BANGLADESH_CITIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="book-area"
                  className="block text-xs font-medium uppercase tracking-wider text-stone-600 dark:text-stone-300 mb-1.5"
                >
                  Neighborhood / Area <span className="text-[#E87A14]">*</span>
                </label>
                <select
                  id="book-area"
                  required
                  value={area}
                  onChange={(e) => setArea(e.target.value)}
                  className="w-full min-h-[44px] px-3.5 py-2.5 rounded-lg border border-stone-300 dark:border-stone-700 bg-white dark:bg-[#1B1815] text-sm text-stone-900 dark:text-stone-100 focus:outline-none focus:ring-2 focus:ring-[#E87A14]"
                >
                  {CITY_AREAS[city].map((a) => (
                    <option key={a} value={a}>
                      {a}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label
                htmlFor="book-fixed-spot"
                className="block text-xs font-medium uppercase tracking-wider text-stone-600 dark:text-stone-300 mb-1.5"
              >
                Fixed Handover Spot <span className="text-[#E87A14]">*</span>
              </label>
              <input
                id="book-fixed-spot"
                type="text"
                required
                value={fixedLocation}
                onChange={(e) => setFixedLocation(e.target.value)}
                placeholder="e.g. Bashundhara R/A, NSU Gate 2 or Kandirpar, Cumilla"
                className="w-full min-h-[44px] px-3.5 py-2.5 rounded-lg border border-stone-300 dark:border-stone-700 bg-white dark:bg-[#1B1815] text-sm text-stone-900 dark:text-stone-100 focus:outline-none focus:ring-2 focus:ring-[#E87A14]"
              />
              <div className="flex flex-wrap gap-1.5 mt-2">
                {CITY_QUICK_SPOTS[city].map((spot) => (
                  <button
                    key={spot}
                    type="button"
                    onClick={() => setFixedLocation(`${area}, ${spot}`)}
                    className="min-h-[34px] px-2.5 py-1 rounded-md border border-stone-200 dark:border-stone-700 bg-white dark:bg-[#1B1815] text-[11px] font-medium text-stone-600 dark:text-stone-300 hover:border-[#E87A14] hover:text-[#E87A14] transition-colors cursor-pointer"
                  >
                    + {spot}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Book Image Upload + Optional URL */}
          <div className="space-y-3">
            <label className="block text-xs font-medium uppercase tracking-wider text-stone-600 dark:text-stone-300">
              Book Image
            </label>
            <div className="flex flex-col sm:flex-row gap-3">
              <label className="inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2.5 rounded-lg border border-stone-300 dark:border-stone-700 text-sm font-medium text-stone-700 dark:text-stone-200 hover:bg-stone-100 dark:hover:bg-stone-800 transition-colors cursor-pointer shrink-0">
                <Upload className="w-4 h-4" />
                {uploading ? 'Uploading...' : 'Upload Cover File'}
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  onChange={handleImageUpload}
                  className="hidden"
                />
              </label>
              <input
                type="url"
                value={image}
                onChange={(e) => setImage(e.target.value)}
                placeholder="Or paste an image URL (optional if using hardcover palette)"
                className="flex-1 min-h-[44px] px-3.5 py-2.5 rounded-lg border border-stone-300 dark:border-stone-700 bg-transparent text-sm text-stone-900 dark:text-stone-100 focus:outline-none focus:ring-2 focus:ring-[#E87A14]"
              />
            </div>

            {!image && (
              <div className="pt-1">
                <p className="text-xs text-stone-500 dark:text-stone-400 mb-2">
                  Hardcover cloth binding color:
                </p>
                <div className="flex flex-wrap items-center gap-2">
                  {COVER_THEMES.map((t) => (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => setCoverTheme(t.id)}
                      className={`inline-flex items-center gap-2 min-h-[38px] px-3 py-1.5 rounded-lg border text-xs font-medium cursor-pointer transition-colors ${
                        coverTheme === t.id
                          ? 'border-[#E87A14] bg-amber-50 dark:bg-amber-950/30 text-stone-900 dark:text-stone-100'
                          : 'border-stone-200 dark:border-stone-800 text-stone-600 dark:text-stone-400'
                      }`}
                    >
                      <span className={`w-3.5 h-3.5 rounded-full border ${t.swatch}`} />
                      {t.label}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div>
            <label
              htmlFor="book-description"
              className="block text-xs font-medium uppercase tracking-wider text-stone-600 dark:text-stone-300 mb-1.5"
            >
              Short Description
            </label>
            <textarea
              id="book-description"
              required
              rows={4}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Write a concise overview of what readers can expect from this book..."
              className="w-full px-3.5 py-2.5 rounded-lg border border-stone-300 dark:border-stone-700 bg-transparent text-sm text-stone-900 dark:text-stone-100 focus:outline-none focus:ring-2 focus:ring-[#E87A14]"
            />
          </div>

          <div>
            <label
              htmlFor="book-quote"
              className="block text-xs font-medium uppercase tracking-wider text-stone-600 dark:text-stone-300 mb-1.5"
            >
              Opening Excerpt / Quote (Optional)
            </label>
            <input
              id="book-quote"
              type="text"
              value={quote}
              onChange={(e) => setQuote(e.target.value)}
              placeholder="A memorable line shown when the book opens on the library desk"
              className="w-full min-h-[44px] px-3.5 py-2.5 rounded-lg border border-stone-300 dark:border-stone-700 bg-transparent text-sm text-stone-900 dark:text-stone-100 focus:outline-none focus:ring-2 focus:ring-[#E87A14]"
            />
          </div>

          {/* Read-only User Info */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 pt-2 border-t border-stone-200/80 dark:border-stone-800">
            <div>
              <label className="block text-xs font-medium uppercase tracking-wider text-stone-500 dark:text-stone-400 mb-1.5">
                Contributor Name
              </label>
              <input
                type="text"
                readOnly
                value={user?.name || ''}
                className="w-full min-h-[44px] px-3.5 py-2.5 rounded-lg border border-stone-200 dark:border-stone-800 bg-stone-100/80 dark:bg-stone-900/60 text-sm text-stone-600 dark:text-stone-300"
              />
            </div>
            <div>
              <label className="block text-xs font-medium uppercase tracking-wider text-stone-500 dark:text-stone-400 mb-1.5">
                Contributor Email
              </label>
              <input
                type="email"
                readOnly
                value={user?.email || ''}
                className="w-full min-h-[44px] px-3.5 py-2.5 rounded-lg border border-stone-200 dark:border-stone-800 bg-stone-100/80 dark:bg-stone-900/60 text-sm text-stone-600 dark:text-stone-300"
              />
            </div>
          </div>

          <div className="pt-2">
            <button
              type="submit"
              disabled={submitting || uploading}
              className="w-full sm:w-auto min-h-[44px] px-6 py-3 rounded-lg bg-[#E87A14] hover:bg-[#cf6b0e] text-white text-sm font-semibold disabled:opacity-60 transition-colors cursor-pointer"
            >
              {submitting ? 'Adding Book...' : 'Add Book to Chapter'}
            </button>
          </div>
        </form>

        {/* Live Cover Preview */}
        <div className="lg:col-span-4 rounded-2xl border border-stone-200/80 dark:border-stone-800 bg-[#EFEAE2] dark:bg-[#1E1A16] p-6 sm:p-8 flex flex-col items-center">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-stone-500 dark:text-stone-400 mb-6">
            Cover Preview
          </p>
          <div className="w-48 sm:w-52 aspect-[3/4] rounded-[4px] shadow-[12px_18px_32px_-8px_rgba(20,14,8,0.42)] overflow-hidden">
            <BookCoverArt
              book={{
                title: title.trim() || 'Untitled Volume',
                author: author.trim() || 'Author Name',
                category,
                image,
                coverTheme,
              }}
            />
          </div>
          <p className="text-xs text-stone-500 dark:text-stone-400 mt-6 text-center tabular-nums">
            {totalCopies} {totalCopies === 1 ? 'copy' : 'copies'} will be marked available
          </p>
          <div className="mt-3 w-full rounded-lg border border-stone-300/70 dark:border-stone-700 bg-white/80 dark:bg-[#141210] px-3 py-2 text-center">
            <p className="text-[11px] font-medium text-stone-700 dark:text-stone-200 flex items-center justify-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-[#E87A14] shrink-0" />
              <span className="truncate">
                Fixed Spot: {fixedLocation.trim() || `${area}, ${city}`}
              </span>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
