import { ArrowRight, ChevronLeft, ChevronRight, MapPin } from 'lucide-react';
import { motion } from 'motion/react';
import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Autoplay, Navigation, Pagination } from 'swiper/modules';
import { Swiper, SwiperSlide } from 'swiper/react';
import 'swiper/css';
import 'swiper/css/pagination';
import { BookCard } from '../components/BookCard';
import { LoadingSpinner } from '../components/LoadingSpinner';
import { ReadingHourShelf } from '../components/ReadingHourShelf';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { apiRequest } from '../lib/api';
import { BOOK_CATEGORIES } from '../lib/categories';
import { BANGLADESH_CITIES, CITY_COORDINATES } from '../lib/locations';
import type { Book, BookCategory } from '../types';

const BANNER_SLIDES = [
  {
    kicker: 'Curated Library',
    title: 'Discover thoughtfully shared books from neighborhood shelves',
    description:
      'Browse fiction, science, history, and founder essays—inspect excerpts on the desk and request a local handover spot.',
  },
  {
    kicker: 'Fixed Spot & Cha Meetup',
    title: 'Agree on a city handover spot over 1 cup of cha or coffee',
    description:
      'Owners set their preferred spot in Dhaka, Cumilla, Chattogram, or Sylhet, and borrowers can accept or propose an alternative point.',
  },
  {
    kicker: 'Evening & Daylight Reading',
    title: 'Explore all categories across the BookNook catalog',
    description:
      'Filter by city, neighborhood area, and subject with live copy availability updated as requests are approved.',
  },
];

const BORROW_STEPS = [
  {
    step: '01',
    title: 'Add with a Fixed Spot',
    body: 'Share books from your study shelf and pick your city and preferred handover spot.',
  },
  {
    step: '02',
    title: 'Request & Suggest Spot',
    body: 'Keep the owner’s fixed spot or suggest a closer meetup point alongside an optional Bangla/EN Cha offer.',
  },
  {
    step: '03',
    title: 'Owner Approves & Pass',
    body: 'Owners confirm the final location to unlock your #BN-XXXX Handover Pass and 2–1 day reminders.',
  },
  {
    step: '04',
    title: 'Return & Share Again',
    body: 'Return your copy in one click when finished so shelf availability updates immediately.',
  },
];

const FEATURED_CATEGORIES: { name: BookCategory; note: string }[] = [
  { name: 'Fiction', note: 'Literary novels, quiet mysteries, and modern fables.' },
  { name: 'Literature & Classics', note: 'Enduring world classics and modern literary masterpieces.' },
  { name: 'Science', note: 'Physics, astronomy, and accessible explorations of nature.' },
  { name: 'Technology & Computing', note: 'Software craft, systems thinking, and engineering history.' },
  { name: 'History', note: 'World crossroads, archival chronicles, and civilizations.' },
  { name: 'Biography & Memoir', note: 'Lives of artists, founders, and pioneering voices.' },
  { name: 'Philosophy', note: 'Ethics, stoicism, logic, and timeless human questions.' },
  { name: 'Psychology', note: 'Human behavior, memory, decision-making, and focus.' },
  { name: 'Business & Economics', note: 'Markets, startups, leadership, and stewardship.' },
  { name: 'Fantasy & Sci-Fi', note: 'Expansive galaxies, mythic realms, and speculative futures.' },
];

const READER_REVIEWS = [
  {
    quote:
      'I listed three books at NSU Gate 2 on Sunday morning and approved a fellow reader’s Jamuna Future Park meetup request over one cup of cha.',
    name: 'Nadia Rahman',
    role: 'Architectural Illustrator · Dhaka Chapter',
  },
  {
    quote:
      'Kandirpar book swaps used to take endless messages. Now the owner sets one fixed spot and the confirmed handover pass keeps everything effortless.',
    name: 'Daniel Kowalski',
    role: 'Physics Lecturer · Cumilla Readers',
  },
  {
    quote:
      'Clean, calm, and completely free of clutter. My daughter and I filter Sylhet neighborhood shelves together every Friday night.',
    name: 'Meera Patel',
    role: 'Pediatric Nurse · Sylhet Chapter',
  },
];

const MOBILE_VIEWPORT = { once: true, amount: 'some' } as const;

export function HomePage() {
  useDocumentTitle('Home');

  const [books, setBooks] = useState<Book[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const all = await apiRequest<Book[]>('/api/books?sort=newest');
        if (active) {
          setBooks(all);
        }
      } catch (err) {
        if (active) {
          setError(err instanceof Error ? err.message : 'Could not load books.');
        }
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, []);

  const newArrivals = books.slice(0, 6);

  const cityCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const city of BANGLADESH_CITIES) {
      counts[city] = 0;
    }
    for (const book of books) {
      if (book.city && counts[book.city] !== undefined) {
        counts[book.city] += 1;
      }
    }
    return counts;
  }, [books]);

  return (
    <div className="w-full max-w-full overflow-x-clip">
      <ReadingHourShelf books={books} />

      {/* Swiper Catalog Banner */}
      <motion.section
        initial={{ opacity: 0, y: 16 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={MOBILE_VIEWPORT}
        transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
        className="border-b border-stone-200/80 dark:border-stone-800 bg-[#F4EFE7]/75 dark:bg-[#161310] overflow-x-clip"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
          <Swiper
            modules={[Autoplay, Pagination, Navigation]}
            spaceBetween={16}
            slidesPerView={1}
            loop
            autoplay={{ delay: 5500, disableOnInteraction: true }}
            pagination={{ clickable: true, el: '.catalog-swiper-pagination' }}
            navigation={{
              prevEl: '.catalog-swiper-prev',
              nextEl: '.catalog-swiper-next',
            }}
            className="booknook-swiper w-full max-w-full overflow-hidden"
          >
            {BANNER_SLIDES.map((slide) => (
              <SwiperSlide key={slide.kicker}>
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-5 sm:gap-6 rounded-2xl border border-stone-200/80 dark:border-stone-800 bg-white dark:bg-[#1B1815] p-5 sm:p-10">
                  <div className="max-w-2xl">
                    <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#E87A14]">
                      {slide.kicker}
                    </p>
                    <h2 className="font-serif text-2xl sm:text-4xl font-semibold text-stone-900 dark:text-stone-100 mt-1.5">
                      {slide.title}
                    </h2>
                    <p className="mt-2.5 text-sm sm:text-base text-stone-600 dark:text-stone-400 leading-relaxed">
                      {slide.description}
                    </p>
                  </div>
                  <div className="shrink-0">
                    <motion.div whileTap={{ scale: 0.97 }}>
                      <Link
                        to="/books"
                        className="inline-flex items-center justify-center gap-2 min-h-[44px] px-6 py-3 rounded-lg bg-[#E87A14] hover:bg-[#cf6b0e] text-white text-sm font-semibold transition-colors whitespace-nowrap"
                      >
                        Browse Books
                        <ArrowRight className="w-4 h-4" />
                      </Link>
                    </motion.div>
                  </div>
                </div>
              </SwiperSlide>
            ))}
          </Swiper>

          <div className="flex items-center justify-center gap-4 mt-5">
            <motion.button
              type="button"
              whileTap={{ scale: 0.92 }}
              aria-label="Previous library highlight"
              className="catalog-swiper-prev w-11 h-11 rounded-full border border-stone-300 dark:border-stone-700 text-stone-700 dark:text-stone-300 flex items-center justify-center hover:bg-white dark:hover:bg-stone-800 transition-colors cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </motion.button>
            <div className="catalog-swiper-pagination flex items-center justify-center gap-2 !w-auto" />
            <motion.button
              type="button"
              whileTap={{ scale: 0.92 }}
              aria-label="Next library highlight"
              className="catalog-swiper-next w-11 h-11 rounded-full border border-stone-300 dark:border-stone-700 text-stone-700 dark:text-stone-300 flex items-center justify-center hover:bg-white dark:hover:bg-stone-800 transition-colors cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
            </motion.button>
          </div>
        </div>
      </motion.section>

      {/* Explore Local Chapters */}
      <motion.section
        initial={{ opacity: 0, y: 16 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={MOBILE_VIEWPORT}
        transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-14 sm:pt-16"
      >
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-7">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#E87A14]">
              Bangladesh Neighborhood Shelves
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-stone-900 dark:text-stone-100 mt-1">
              Explore Local Chapters
            </h2>
          </div>
          <Link
            to="/books"
            className="text-sm font-medium text-[#E87A14] hover:underline underline-offset-4"
          >
            Filter by Near Me →
          </Link>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 sm:gap-4">
          {BANGLADESH_CITIES.map((city) => {
            const count = cityCounts[city] ?? 0;
            return (
              <motion.div
                key={city}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={MOBILE_VIEWPORT}
                whileTap={{ scale: 0.97 }}
                transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
                className="min-w-0"
              >
                <Link
                  to={`/books?city=${encodeURIComponent(city)}`}
                  className="group rounded-xl border border-stone-200/80 dark:border-stone-800 bg-white dark:bg-[#1B1815] p-3.5 sm:p-4 min-h-[112px] flex flex-col justify-between hover:border-[#E87A14] transition-colors h-full"
                >
                  <div className="flex items-start justify-between gap-2">
                    <span className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-[#FAF6F0] dark:bg-[#26211B] text-[#E87A14]">
                      <MapPin className="w-4 h-4" />
                    </span>
                    <span className="text-xs font-semibold text-stone-500 dark:text-stone-400 tabular-nums">
                      {count} {count === 1 ? 'book' : 'books'}
                    </span>
                  </div>
                  <div className="mt-3">
                    <h3 className="font-serif text-lg font-semibold text-stone-900 dark:text-stone-100 group-hover:text-[#E87A14] transition-colors">
                      {city}
                    </h3>
                    <p className="text-[11px] text-stone-500 dark:text-stone-400 line-clamp-1 mt-0.5">
                      {CITY_COORDINATES[city].subtitle}
                    </p>
                  </div>
                </Link>
              </motion.div>
            );
          })}
        </div>
      </motion.section>

      {/* New Arrivals */}
      <motion.section
        initial={{ opacity: 0, y: 16 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={MOBILE_VIEWPORT}
        transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20"
      >
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-stone-200/80 dark:border-stone-800 pb-6 mb-10">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#E87A14]">
              Recently Added
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-stone-900 dark:text-stone-100 mt-1">
              New Arrivals
            </h2>
          </div>
          <p className="text-sm text-stone-600 dark:text-stone-400 max-w-md">
            The six most recent volumes contributed by BookNook members, complete with fixed handover spots.
          </p>
        </div>

        {loading ? (
          <LoadingSpinner label="Gathering new arrivals..." />
        ) : error ? (
          <div className="rounded-xl border border-red-200 dark:border-red-900/60 bg-red-50/70 dark:bg-red-950/20 p-6 text-center text-sm text-red-800 dark:text-red-300">
            {error}
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
              {newArrivals.map((book) => (
                <BookCard key={book.id} book={book} />
              ))}
            </div>

            <div className="mt-12 flex justify-center">
              <motion.div whileTap={{ scale: 0.97 }}>
                <Link
                  to="/books"
                  className="inline-flex items-center justify-center gap-2 min-h-[44px] px-6 py-3 rounded-lg bg-[#E87A14] hover:bg-[#cf6b0e] text-white text-sm font-semibold transition-colors"
                >
                  See All Books
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </motion.div>
            </div>
          </>
        )}
      </motion.section>

      {/* How BookNook & 1 Cup Cha Works */}
      <motion.section
        initial={{ opacity: 0, y: 16 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={MOBILE_VIEWPORT}
        transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
        className="border-y border-stone-200/80 dark:border-stone-800 bg-[#F4EFE7]/75 dark:bg-[#171411]"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
          <div className="max-w-2xl mb-12">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#E87A14]">
              2-Step Handover Flow
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-stone-900 dark:text-stone-100 mt-1">
              How BookNook &amp; 1 Cup Cha Works
            </h2>
            <p className="mt-3 text-sm sm:text-base text-stone-600 dark:text-stone-400 leading-relaxed">
              Four community steps connecting neighborhood book owners and readers over agreed handover spots
              and warm tea.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {BORROW_STEPS.map((item) => (
              <motion.div
                key={item.step}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={MOBILE_VIEWPORT}
                transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
                className="rounded-xl bg-white dark:bg-[#1E1A16] border border-stone-200/80 dark:border-stone-800 p-6 flex flex-col justify-between"
              >
                <div>
                  <span className="font-mono text-xs font-semibold text-[#E87A14] tracking-widest tabular-nums">
                    {item.step}
                  </span>
                  <h3 className="font-serif text-2xl font-semibold text-stone-900 dark:text-stone-100 mt-3">
                    {item.title}
                  </h3>
                  <p className="mt-3 text-sm text-stone-600 dark:text-stone-400 leading-relaxed">
                    {item.body}
                  </p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </motion.section>

      {/* Top Categories & Reader Reviews */}
      <motion.section
        initial={{ opacity: 0, y: 16 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={MOBILE_VIEWPORT}
        transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20 space-y-16"
      >
        <div>
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#E87A14]">
                Browse by Subject
              </p>
              <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-stone-900 dark:text-stone-100 mt-1">
                Top Categories
              </h2>
            </div>
            <Link
              to="/books"
              className="text-sm font-medium text-[#E87A14] hover:underline underline-offset-4"
            >
              Explore full catalog →
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            {FEATURED_CATEGORIES.map((cat) => (
              <motion.div
                key={cat.name}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={MOBILE_VIEWPORT}
                whileTap={{ scale: 0.97 }}
                transition={{ duration: 0.25 }}
              >
                <Link
                  to={`/books?category=${encodeURIComponent(cat.name)}`}
                  className="group rounded-xl border border-stone-200/80 dark:border-stone-800 bg-white dark:bg-[#1B1815] p-5 hover:border-[#E87A14]/60 transition-colors flex flex-col justify-between min-h-[140px] h-full"
                >
                  <div>
                    <h3 className="font-serif text-xl font-semibold text-stone-900 dark:text-stone-100 group-hover:text-[#E87A14] transition-colors">
                      {cat.name}
                    </h3>
                    <p className="text-xs text-stone-600 dark:text-stone-400 mt-2 leading-relaxed">
                      {cat.note}
                    </p>
                  </div>
                  <span className="text-xs font-medium text-stone-500 dark:text-stone-400 mt-4 group-hover:text-[#E87A14]">
                    Browse shelf →
                  </span>
                </Link>
              </motion.div>
            ))}
          </div>

          <div className="mt-6 rounded-xl border border-stone-200/80 dark:border-stone-800 bg-[#F4EFE7]/65 dark:bg-[#171411] p-5">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-stone-500 dark:text-stone-400 mb-3">
              Every World Category in Our Library ({BOOK_CATEGORIES.length})
            </p>
            <div className="flex flex-wrap gap-2">
              {BOOK_CATEGORIES.map((category) => (
                <motion.div key={category} whileTap={{ scale: 0.96 }}>
                  <Link
                    to={`/books?category=${encodeURIComponent(category)}`}
                    className="inline-flex items-center min-h-[38px] px-3 py-1.5 rounded-lg border border-stone-200 dark:border-stone-700/80 bg-white dark:bg-[#1E1A16] text-xs font-medium text-stone-700 dark:text-stone-300 hover:border-[#E87A14] hover:text-[#E87A14] transition-colors"
                  >
                    {category}
                  </Link>
                </motion.div>
              ))}
            </div>
          </div>
        </div>

        {/* Reader Notes */}
        <div className="pt-8 border-t border-stone-200/80 dark:border-stone-800">
          <div className="mb-8">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#E87A14]">
              Community Voices
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-stone-900 dark:text-stone-100 mt-1">
              Reader Reviews
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8">
            {READER_REVIEWS.map((review) => (
              <motion.figure
                key={review.name}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={MOBILE_VIEWPORT}
                transition={{ duration: 0.3 }}
                className="rounded-xl border border-stone-200/80 dark:border-stone-800 bg-white dark:bg-[#1B1815] p-6 flex flex-col justify-between"
              >
                <blockquote className="font-serif italic text-lg text-stone-800 dark:text-stone-200 leading-relaxed">
                  “{review.quote}”
                </blockquote>
                <figcaption className="mt-5 pt-4 border-t border-stone-100 dark:border-stone-800">
                  <p className="text-sm font-semibold text-stone-900 dark:text-stone-100">
                    {review.name}
                  </p>
                  <p className="text-xs text-stone-500 dark:text-stone-400 mt-0.5">
                    {review.role}
                  </p>
                </figcaption>
              </motion.figure>
            ))}
          </div>
        </div>
      </motion.section>
    </div>
  );
}
