import { ArrowUpRight, Coffee, MapPin } from 'lucide-react';
import { motion } from 'motion/react';
import { Link } from 'react-router-dom';
import type { Book } from '../types';
import { BookCoverArt } from './BookCoverArt';

interface BookCardProps {
  book: Book;
  activeCity?: string;
}

export function BookCard({ book, activeCity }: BookCardProps) {
  const isAvailable = book.availableCopies > 0;
  const bookHref = `/books/${book.id}`;
  const isSameCity = Boolean(
    activeCity && book.city && book.city.toLowerCase() === activeCity.toLowerCase()
  );

  return (
    <motion.article
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.1 }}
      whileTap={{ scale: 0.97 }}
      transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
      className="group flex flex-col h-full rounded-xl bg-white dark:bg-[#1B1815] border border-stone-200/80 dark:border-stone-800/90 overflow-hidden transition-transform duration-200 ease-out hover:-translate-y-0.5 hover:shadow-[0_14px_30px_-14px_rgba(31,27,24,0.16)] dark:hover:shadow-[0_14px_30px_-14px_rgba(0,0,0,0.65)]"
    >
      <Link
        to={bookHref}
        className="relative bg-[#EFEAE2] dark:bg-[#24201C] px-7 pt-7 pb-6 flex items-center justify-center focus-visible:outline-2 focus-visible:outline-[#E87A14]"
      >
        <div className="w-full max-w-[176px] aspect-[3/4] rounded-[3px] shadow-[8px_12px_22px_-6px_rgba(20,16,12,0.34)] overflow-hidden transition-transform duration-200 ease-out group-hover:scale-[1.02]">
          <BookCoverArt book={book} compact />
        </div>
      </Link>

      <div className="flex flex-col flex-1 p-5 gap-3">
        <div className="flex items-center justify-between gap-2 text-xs text-stone-500 dark:text-stone-400">
          <div className="flex items-center gap-2 min-w-0">
            <span className="font-medium text-stone-700 dark:text-stone-300 truncate max-w-[140px]">
              {book.category}
            </span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums whitespace-nowrap">
              {isAvailable ? `${book.availableCopies} available` : 'All borrowed'}
            </span>
          </div>
        </div>

        <div className="flex-1">
          <Link
            to={bookHref}
            className="block group-hover:text-[#E87A14] transition-colors"
          >
            <h3 className="font-serif text-xl font-semibold text-stone-900 dark:text-stone-100 leading-snug line-clamp-2 group-hover:text-[#E87A14]">
              {book.title}
            </h3>
          </Link>
          <p className="text-sm text-stone-600 dark:text-stone-400 mt-1 truncate">
            {book.author}
          </p>

          <p className="mt-2.5 inline-flex items-center gap-1.5 text-xs text-stone-600 dark:text-stone-300 max-w-full">
            <MapPin className="w-3.5 h-3.5 text-[#E87A14] shrink-0" />
            <span className="truncate">
              Fixed Spot: {book.fixedLocation || `${book.area || 'Central'}, ${book.city || 'Dhaka'}`}
            </span>
          </p>

          {isSameCity && (
            <p className="mt-1 flex items-center gap-1 text-[11px] font-medium text-[#E87A14]">
              <Coffee className="w-3 h-3 shrink-0" />
              Same City · Cha Meetup Ready
            </p>
          )}
        </div>

        <div className="pt-3 border-t border-stone-200/70 dark:border-stone-800 flex items-center justify-between">
          <Link
            to={bookHref}
            className="inline-flex items-center gap-1.5 min-h-[44px] text-sm font-medium text-[#7C2D12] dark:text-amber-400 hover:text-[#E87A14] hover:underline underline-offset-4 whitespace-nowrap shrink-0"
          >
            View Details
            <ArrowUpRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </motion.article>
  );
}
