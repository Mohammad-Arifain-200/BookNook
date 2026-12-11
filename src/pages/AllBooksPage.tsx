import { LocateFixed, MapPin, Plus, Search } from 'lucide-react';
import { motion } from 'motion/react';
import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { BookCard } from '../components/BookCard';
import { LoadingSpinner } from '../components/LoadingSpinner';
import { useToast } from '../context/ToastContext';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { apiRequest } from '../lib/api';
import { BOOK_CATEGORIES } from '../lib/categories';
import {
  BANGLADESH_CITIES,
  CITY_AREAS,
  findNearestCity,
  type BangladeshCity,
} from '../lib/locations';
import type { Book, BookCategory } from '../types';

const CATEGORIES: ('All' | BookCategory)[] = ['All', ...BOOK_CATEGORIES];

export function AllBooksPage() {
  useDocumentTitle('All Books');

  const { showToast } = useToast();
  const [searchParams, setSearchParams] = useSearchParams();

  const initialCategory = (searchParams.get('category') as 'All' | BookCategory) || 'All';
  const initialCity = searchParams.get('city');
  const initialArea = searchParams.get('area') || 'All';

  const [books, setBooks] = useState<Book[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [locating, setLocating] = useState(false);

  const [selectedCategory, setSelectedCategory] = useState<'All' | BookCategory>(
    CATEGORIES.includes(initialCategory) ? initialCategory : 'All'
  );
  const [selectedCity, setSelectedCity] = useState<'All' | BangladeshCity>(
    initialCity && BANGLADESH_CITIES.includes(initialCity as BangladeshCity)
      ? (initialCity as BangladeshCity)
      : 'All'
  );
  const [selectedArea, setSelectedArea] = useState<string>(initialArea);

  useEffect(() => {
    const paramCat = searchParams.get('category') as 'All' | BookCategory | null;
    if (paramCat && CATEGORIES.includes(paramCat)) {
      setSelectedCategory(paramCat);
    } else if (!paramCat) {
      setSelectedCategory('All');
    }

    const paramCity = searchParams.get('city');
    if (paramCity && BANGLADESH_CITIES.includes(paramCity as BangladeshCity)) {
      setSelectedCity(paramCity as BangladeshCity);
    } else if (!paramCity) {
      setSelectedCity('All');
    }

    const paramArea = searchParams.get('area');
    setSelectedArea(paramArea || 'All');
  }, [searchParams]);

  useEffect(() => {
    let active = true;
    async function loadBooks() {
      setLoading(true);
      try {
        const data = await apiRequest<Book[]>('/api/books?sort=newest');
        if (active) {
          setBooks(data);
        }
      } catch (err) {
        if (active) {
          setError(err instanceof Error ? err.message : 'Unable to load catalog.');
        }
      } finally {
        if (active) setLoading(false);
      }
    }
    loadBooks();
    return () => {
      active = false;
    };
  }, []);

  const updateUrlParams = (
    cat: 'All' | BookCategory,
    city: 'All' | BangladeshCity,
    area: string
  ) => {
    const next = new URLSearchParams(searchParams);
    if (cat === 'All') next.delete('category');
    else next.set('category', cat);

    if (city === 'All') next.delete('city');
    else next.set('city', city);

    if (!area || area === 'All' || city === 'All') next.delete('area');
    else next.set('area', area);

    setSearchParams(next, { replace: true });
  };

  const handleCategoryChange = (cat: 'All' | BookCategory) => {
    setSelectedCategory(cat);
    updateUrlParams(cat, selectedCity, selectedArea);
  };

  const handleCityChange = (city: 'All' | BangladeshCity) => {
    setSelectedCity(city);
    setSelectedArea('All');
    updateUrlParams(selectedCategory, city, 'All');
  };

  const handleAreaChange = (area: string) => {
    setSelectedArea(area);
    updateUrlParams(selectedCategory, selectedCity, area);
  };

  const handleNearMe = () => {
    if (!navigator.geolocation) {
      showToast('Location detection is unavailable in this browser. Pick a city instead.', 'info');
      return;
    }
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const nearest = findNearestCity(pos.coords.latitude, pos.coords.longitude);
        handleCityChange(nearest);
        showToast(`Showing books near ${nearest}.`, 'success');
        setLocating(false);
      },
      () => {
        showToast('Could not read GPS location. Choose a city from the dropdown.', 'info');
        setLocating(false);
      },
      { timeout: 6000 }
    );
  };

  const areaOptions = selectedCity === 'All' ? [] : CITY_AREAS[selectedCity];

  const filteredBooks = useMemo(() => {
    const query = search.trim().toLowerCase();
    return books.filter((book) => {
      const matchesCategory = selectedCategory === 'All' || book.category === selectedCategory;
      const matchesCity =
        selectedCity === 'All' || (book.city || '').toLowerCase() === selectedCity.toLowerCase();
      const matchesArea =
        selectedCity === 'All' ||
        selectedArea === 'All' ||
        (book.area || '').toLowerCase() === selectedArea.toLowerCase();
      const matchesQuery =
        !query ||
        book.title.toLowerCase().includes(query) ||
        book.author.toLowerCase().includes(query) ||
        book.category.toLowerCase().includes(query) ||
        (book.city || '').toLowerCase().includes(query) ||
        (book.area || '').toLowerCase().includes(query) ||
        (book.fixedLocation || '').toLowerCase().includes(query);
      return matchesCategory && matchesCity && matchesArea && matchesQuery;
    });
  }, [books, selectedCategory, selectedCity, selectedArea, search]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-16 overflow-x-hidden">
      <div className="border-b border-stone-200/80 dark:border-stone-800 pb-8 mb-8">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#E87A14]">
          Bangladesh Chapters · {BOOK_CATEGORIES.length} Subjects
        </p>

        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mt-1">
          <div>
            <h1 className="font-serif text-3xl sm:text-5xl font-semibold text-stone-900 dark:text-stone-100">
              All Books
            </h1>
            <p className="text-sm sm:text-base text-stone-600 dark:text-stone-400 mt-2">
              Browse every world category and filter by Bangladesh city or neighborhood spot.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full lg:w-auto shrink-0">
            <div className="relative flex-1 lg:w-72">
              <Search className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search title, author, or spot..."
                aria-label="Search books by title, author, or handover spot"
                className="w-full min-h-[44px] pl-10 pr-4 py-2.5 rounded-lg border border-stone-300 dark:border-stone-700 bg-white dark:bg-[#1B1815] text-sm text-stone-900 dark:text-stone-100 placeholder:text-stone-400 focus:outline-none focus:ring-2 focus:ring-[#E87A14]"
              />
            </div>

            <div className="flex flex-wrap sm:flex-nowrap items-center gap-2 min-w-0">
              <div className="relative flex-1 min-w-[140px] sm:flex-initial">
                <MapPin className="w-4 h-4 text-[#E87A14] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <select
                  aria-label="Filter books by city"
                  value={selectedCity}
                  onChange={(e) => handleCityChange(e.target.value as 'All' | BangladeshCity)}
                  className="w-full sm:w-40 min-h-[44px] pl-9 pr-3 py-2 rounded-lg border border-stone-300 dark:border-stone-700 bg-white dark:bg-[#1B1815] text-sm text-stone-900 dark:text-stone-100 focus:outline-none focus:ring-2 focus:ring-[#E87A14]"
                >
                  <option value="All">All Cities</option>
                  {BANGLADESH_CITIES.map((city) => (
                    <option key={city} value={city}>
                      {city}
                    </option>
                  ))}
                </select>
              </div>

              <motion.button
                type="button"
                whileTap={{ scale: 0.96 }}
                onClick={handleNearMe}
                disabled={locating}
                className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-3.5 py-2 rounded-lg border border-[#E87A14]/50 bg-[#FAF6F0] dark:bg-[#241E19] text-xs font-semibold text-[#E87A14] hover:bg-[#E87A14] hover:text-white transition-colors whitespace-nowrap cursor-pointer disabled:opacity-60 shrink-0"
              >
                <LocateFixed className="w-4 h-4 shrink-0" />
                {locating ? 'Locating...' : 'Near Me'}
              </motion.button>
            </div>

            <span className="text-xs text-stone-500 dark:text-stone-400 tabular-nums whitespace-nowrap">
              {filteredBooks.length} {filteredBooks.length === 1 ? 'volume' : 'volumes'}
            </span>
          </div>
        </div>

        {/* Hidden-Scrollbar Horizontally Scrollable Neighborhood Pills */}
        {selectedCity !== 'All' && (
          <div className="mt-5 pt-4 border-t border-stone-200/70 dark:border-stone-800/80">
            <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-stone-500 dark:text-stone-400 whitespace-nowrap shrink-0 mr-1">
                {selectedCity} Areas:
              </span>
              <motion.button
                type="button"
                whileTap={{ scale: 0.96 }}
                onClick={() => handleAreaChange('All')}
                className={`min-h-[44px] px-3.5 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                  selectedArea === 'All'
                    ? 'bg-[#E87A14] text-white'
                    : 'bg-white dark:bg-[#1B1815] border border-stone-200 dark:border-stone-700 text-stone-700 dark:text-stone-300'
                }`}
              >
                All Areas
              </motion.button>
              {areaOptions.map((area) => {
                const active = selectedArea === area;
                return (
                  <motion.button
                    key={area}
                    type="button"
                    whileTap={{ scale: 0.96 }}
                    onClick={() => handleAreaChange(area)}
                    className={`min-h-[44px] px-3.5 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                      active
                        ? 'bg-[#E87A14] text-white'
                        : 'bg-white dark:bg-[#1B1815] border border-stone-200 dark:border-stone-700 text-stone-700 dark:text-stone-300 hover:border-[#E87A14]'
                    }`}
                  >
                    {area}
                  </motion.button>
                );
              })}
            </div>
          </div>
        )}

        {/* World Categories Filter Bar with Hidden Mobile Scrollbar & 44px Pills */}
        <div className="mt-5 flex sm:flex-wrap items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
          {CATEGORIES.map((cat) => {
            const active = selectedCategory === cat;
            return (
              <motion.button
                key={cat}
                type="button"
                whileTap={{ scale: 0.96 }}
                onClick={() => handleCategoryChange(cat)}
                className={`min-h-[44px] sm:min-h-[38px] px-3.5 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-[#E87A14] text-white'
                    : 'bg-stone-200/70 dark:bg-stone-800/80 text-stone-700 dark:text-stone-300 hover:bg-stone-300/70 dark:hover:bg-stone-700'
                }`}
              >
                {cat}
              </motion.button>
            );
          })}
        </div>
      </div>

      {loading ? (
        <LoadingSpinner label="Loading library catalog..." />
      ) : error ? (
        <div className="rounded-xl border border-red-200 dark:border-red-900/60 bg-red-50/70 dark:bg-red-950/20 p-6 text-center text-sm text-red-800 dark:text-red-300">
          {error}
        </div>
      ) : filteredBooks.length === 0 ? (
        <div className="rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-[#1B1815] p-8 sm:p-12 text-center">
          <h2 className="font-serif text-2xl font-semibold text-stone-900 dark:text-stone-100">
            No matching books found{selectedCity !== 'All' ? ` in ${selectedCity}` : ''}
          </h2>
          <p className="text-sm text-stone-600 dark:text-stone-400 mt-2 max-w-md mx-auto">
            Try resetting your city or category filter, or be the first reader in this neighborhood to share a book.
          </p>
          <div className="mt-6 flex flex-col sm:flex-row items-center justify-center gap-3">
            <motion.div whileTap={{ scale: 0.97 }} className="w-full sm:w-auto">
              <Link
                to="/add-book"
                className="inline-flex items-center justify-center gap-1.5 w-full sm:w-auto min-h-[44px] px-5 py-2.5 rounded-lg bg-[#E87A14] hover:bg-[#cf6b0e] text-white text-sm font-semibold transition-colors"
              >
                <Plus className="w-4 h-4" />
                Add First Book
              </Link>
            </motion.div>
            <motion.button
              type="button"
              whileTap={{ scale: 0.97 }}
              onClick={() => {
                setSearch('');
                setSelectedCategory('All');
                setSelectedCity('All');
                setSelectedArea('All');
                setSearchParams(new URLSearchParams(), { replace: true });
              }}
              className="w-full sm:w-auto min-h-[44px] px-5 py-2.5 rounded-lg border border-stone-300 dark:border-stone-700 text-stone-700 dark:text-stone-200 text-sm font-medium hover:bg-stone-100 dark:hover:bg-stone-800 transition-colors cursor-pointer"
            >
              Reset Filters
            </motion.button>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
          {filteredBooks.map((book) => (
            <BookCard
              key={book.id}
              book={book}
              activeCity={selectedCity !== 'All' ? selectedCity : undefined}
            />
          ))}
        </div>
      )}
    </div>
  );
}
