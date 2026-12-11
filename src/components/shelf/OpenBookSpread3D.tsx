import { motion } from 'motion/react';
import type { Book } from '../../types';
import { BookCoverArt } from '../BookCoverArt';

interface OpenBookSpread3DProps {
  book: Book;
  width?: number;
  height?: number;
}

export function OpenBookSpread3D({
  book,
  width = 364,
  height = 272,
}: OpenBookSpread3DProps) {
  const isCompact = width < 320;

  return (
    <div className="relative flex justify-center">
      <div
        aria-hidden="true"
        style={{ width: width * 0.96 }}
        className="pointer-events-none absolute -bottom-2 left-1/2 -translate-x-1/2 h-5 rounded-full bg-black/55 blur-md"
      />

      <div
        className="book-stage-perspective relative flex justify-end"
        style={{ width, height }}
      >
        <div
          className={`relative w-1/2 h-full rounded-r-md bg-gradient-to-r from-[#E6DDD0] via-[#F4EEE4] to-[#EDE5D7] text-[#1F1B18] shadow-[16px_22px_40px_-10px_rgba(15,10,5,0.65)] border border-stone-300/80 flex flex-col justify-between ${
            isCompact ? 'p-3.5' : 'p-5'
          }`}
        >
          <div
            aria-hidden="true"
            className="absolute inset-y-1 -right-1.5 w-1.5 rounded-r-sm bg-gradient-to-l from-[#CFC4B0] to-[#EAE2D3]"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 left-0 w-6 bg-gradient-to-r from-black/18 via-black/5 to-transparent"
          />

          <div className="relative flex justify-center pt-1">
            <span className="w-6 h-px bg-stone-400/75" />
          </div>

          <blockquote
            className={`relative font-serif italic text-stone-800 text-center my-auto px-1 leading-[1.38] ${
              isCompact ? 'text-[12.5px] line-clamp-5' : 'text-[15px]'
            }`}
          >
            “{book.quote || book.description.slice(0, 110)}”
          </blockquote>

          <p className="relative text-[7.5px] uppercase tracking-[0.16em] text-stone-500 text-center truncate">
            {book.title.toUpperCase()} · {book.author.toUpperCase()}
          </p>
        </div>

        <motion.div
          initial={{ rotateY: 0 }}
          animate={{ rotateY: -180 }}
          transition={{ duration: 0.72, ease: [0.22, 1, 0.36, 1] }}
          style={{
            transformOrigin: 'left center',
            transformStyle: 'preserve-3d',
          }}
          className="absolute right-0 top-0 w-1/2 h-full z-20"
        >
          <div className="absolute inset-0 rounded-r-md overflow-hidden backface-hidden shadow-lg">
            <BookCoverArt book={book} compact />
          </div>

          <div
            className={`absolute inset-0 rounded-l-md bg-gradient-to-l from-[#E2D9CB] via-[#EFE9DE] to-[#E6DDD0] text-[#1F1B18] border border-stone-300/80 flex flex-col justify-between backface-hidden shadow-[-14px_22px_40px_-10px_rgba(15,10,5,0.5)] ${
              isCompact ? 'p-3.5' : 'p-5'
            }`}
            style={{ transform: 'rotateY(180deg)' }}
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 right-0 w-6 bg-gradient-to-l from-black/18 via-black/5 to-transparent"
            />
            <div className="relative my-auto text-center px-1">
              <p className="text-[7.5px] uppercase tracking-[0.2em] text-stone-500 mb-2">
                From the Library of
              </p>
              <h3
                className={`font-serif font-semibold text-stone-900 leading-tight ${
                  isCompact ? 'text-base' : 'text-lg'
                }`}
              >
                {book.title}
              </h3>
              <p className="text-xs text-stone-600 mt-1">{book.author}</p>
            </div>
            <div className="relative text-center text-[7.5px] uppercase tracking-[0.18em] text-stone-400 truncate">
              {book.category}
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
