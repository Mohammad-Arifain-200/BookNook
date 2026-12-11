import { ArrowRight, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import type { Book } from '../types';
import { LibraryBackdrop } from './LibraryBackdrop';
import { MobileReadingHourStage } from './MobileReadingHourStage';
import { BookPrism3D } from './shelf/BookPrism3D';
import { OpenBookSpread3D } from './shelf/OpenBookSpread3D';
import {
  AUTO_CYCLE_IDS,
  INTRO_TRIO_IDS,
  SHELF_SEQUENCE,
  type ShelfEntry,
} from './shelf/shelfCatalog';

interface ReadingHourShelfProps {
  books: Book[];
}

export function ReadingHourShelf({ books }: ReadingHourShelfProps) {
  const shelfEntries = useMemo(() => {
    const byId = new Map(books.map((b) => [b.id, b]));
    return SHELF_SEQUENCE.map((item) => {
      const book = byId.get(item.id);
      return book ? { book, spine: item.spine } : null;
    }).filter((entry): entry is ShelfEntry => Boolean(entry));
  }, [books]);

  const stageRef = useRef<HTMLDivElement>(null);
  const autoStepRef = useRef(0);

  const [stageScale, setStageScale] = useState(1);
  const [introPhase, setIntroPhase] = useState<'trio' | 'shelf'>('trio');
  const [selectedId, setSelectedId] = useState<string>('bk-hard-thing');
  const [openedBookId, setOpenedBookId] = useState<string | null>(null);
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [shelfPaused, setShelfPaused] = useState(false);

  useLayoutEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const syncScale = () => {
      if (el.clientWidth > 0) setStageScale(el.clientWidth / 1740);
    };
    syncScale();
    const ro = new ResizeObserver(syncScale);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    if (shelfEntries.length > 0 && !shelfEntries.some((entry) => entry.book.id === selectedId)) {
      setSelectedId(shelfEntries[shelfEntries.length - 1].book.id);
    }
  }, [shelfEntries, selectedId]);

  useEffect(() => {
    if (introPhase !== 'trio') return;
    const timer = window.setTimeout(() => setIntroPhase('shelf'), 950);
    return () => window.clearTimeout(timer);
  }, [introPhase]);

  useEffect(() => {
    if (introPhase !== 'shelf' || shelfPaused || openedBookId || shelfEntries.length === 0) {
      return;
    }
    const interval = window.setInterval(() => {
      autoStepRef.current = (autoStepRef.current + 1) % AUTO_CYCLE_IDS.length;
      const nextId = AUTO_CYCLE_IDS[autoStepRef.current];
      if (shelfEntries.some((entry) => entry.book.id === nextId)) {
        setSelectedId(nextId);
      }
    }, 2400);

    return () => window.clearInterval(interval);
  }, [introPhase, shelfPaused, openedBookId, shelfEntries]);

  const selectedIndex = Math.max(
    0,
    shelfEntries.findIndex((entry) => entry.book.id === selectedId)
  );
  const selectedBook = shelfEntries[selectedIndex]?.book || shelfEntries[0]?.book;
  const openedBook = shelfEntries.find((entry) => entry.book.id === openedBookId)?.book || null;

  const trioEntries = useMemo(() => {
    const picked = INTRO_TRIO_IDS.map((id) =>
      shelfEntries.find((entry) => entry.book.id === id)
    ).filter((entry): entry is ShelfEntry => Boolean(entry));
    return picked.length === 3 ? picked : shelfEntries.slice(0, 3);
  }, [shelfEntries]);

  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape' && openedBookId) {
        setOpenedBookId(null);
        return;
      }
      if (!openedBookId && introPhase === 'shelf' && shelfEntries.length > 0) {
        if (e.key === 'ArrowRight') {
          setSelectedId(shelfEntries[(selectedIndex + 1) % shelfEntries.length].book.id);
        } else if (e.key === 'ArrowLeft') {
          setSelectedId(
            shelfEntries[(selectedIndex - 1 + shelfEntries.length) % shelfEntries.length].book.id
          );
        }
      }
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [openedBookId, introPhase, selectedIndex, shelfEntries]);

  const visibleEntries = introPhase === 'trio' ? trioEntries : shelfEntries;

  return (
    <section
      aria-label="The Reading Hour Interactive Study"
      className="relative w-full overflow-hidden border-b border-stone-300/60 dark:border-stone-800/80 bg-[#1B221D] dark:bg-[#0B1522]"
    >
      <div
        ref={stageRef}
        className="hidden md:block relative w-full aspect-[1740/544] overflow-hidden"
      >
        <LibraryBackdrop />

        <div
          style={{
            width: 1740,
            height: 544,
            transform: `scale(${stageScale})`,
            transformOrigin: 'top left',
          }}
          className="absolute top-0 left-0 z-20"
        >
          <motion.div
            animate={{
              opacity: introPhase === 'shelf' && !openedBook ? 1 : 0,
              y: introPhase === 'shelf' && !openedBook ? 0 : -14,
              pointerEvents: introPhase === 'shelf' && !openedBook ? 'auto' : 'none',
            }}
            transition={{ duration: 0.42, ease: [0.16, 1, 0.3, 1] }}
            style={{ top: 36, left: 530, width: 650 }}
            className="absolute text-center select-none"
          >
            <div className="flex items-center justify-center gap-3.5 mb-1.5">
              <div className="flex items-center">
                <span className="w-32 h-[1.2px] bg-gradient-to-r from-transparent to-[#DFB670]/90" />
                <span className="w-1.5 h-1.5 rotate-45 bg-[#DFB670] ml-0.5" />
              </div>
              <svg
                aria-hidden="true"
                viewBox="0 0 44 34"
                className="w-9 h-7 drop-shadow-[0_4px_10px_rgba(0,0,0,0.45)]"
              >
                <path
                  d="M22 8 C17 4, 8 4, 4 7 L4 29 C9 26, 17 26, 22 30 C27 26, 35 26, 40 29 L40 7 C36 4, 27 4, 22 8 Z"
                  fill="#F3DEC0"
                  stroke="#1B221D"
                  strokeWidth="1.4"
                />
                <path d="M22 8 L22 30" stroke="#C59853" strokeWidth="1.3" />
                <path
                  d="M8 12 Q14 10 19 12 M8 17 Q14 15 19 17 M8 22 Q14 20 19 22"
                  stroke="#C59853"
                  strokeWidth="1"
                  fill="none"
                />
                <path
                  d="M36 12 Q30 10 25 12 M36 17 Q30 15 25 17 M36 22 Q30 20 25 22"
                  stroke="#C59853"
                  strokeWidth="1"
                  fill="none"
                />
              </svg>
              <div className="flex items-center">
                <span className="w-1.5 h-1.5 rotate-45 bg-[#DFB670] mr-0.5" />
                <span className="w-32 h-[1.2px] bg-gradient-to-l from-transparent to-[#DFB670]/90" />
              </div>
            </div>

            <h1 className="font-serif italic text-[64px] font-medium tracking-[-0.01em] text-[#FAF5EC] leading-[1.02] drop-shadow-[0_6px_22px_rgba(0,0,0,0.5)]">
              The <span className="text-[#F1B45B]">Reading</span> Hour
            </h1>

            <div className="flex items-center justify-center gap-4 mt-2.5">
              <span className="w-24 h-[1px] bg-gradient-to-r from-transparent via-[#DFB670]/85 to-[#DFB670]" />
              <p className="font-serif italic text-[19px] text-[#EDE3D3] tracking-wide whitespace-nowrap drop-shadow-[0_2px_8px_rgba(0,0,0,0.55)]">
                Because better books make a better you.
              </p>
              <span className="w-24 h-[1px] bg-gradient-to-l from-transparent via-[#DFB670]/85 to-[#DFB670]" />
            </div>
          </motion.div>

          <div
            onMouseEnter={() => setShelfPaused(true)}
            onMouseLeave={() => {
              setShelfPaused(false);
              setHoveredId(null);
            }}
            style={
              openedBook
                ? { left: 320, width: 1100, bottom: 34, height: 420 }
                : { left: 518, width: 696, bottom: 34, height: 270 }
            }
            className="absolute flex flex-col justify-end"
          >
            <AnimatePresence mode="wait">
              {!openedBook ? (
                <motion.div
                  key="shelf-stage"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0, transition: { duration: 0.2 } }}
                  className="book-stage-perspective w-full flex items-end justify-center"
                >
                  <div
                    className={`flex items-end justify-center transition-all duration-500 ${
                      introPhase === 'trio' ? 'gap-20' : 'gap-[1.5px]'
                    }`}
                  >
                    {visibleEntries.map((entry, idx) => {
                      const { book, spine } = entry;
                      const isTrio = introPhase === 'trio';
                      const isCenter = !isTrio && book.id === selectedBook?.id;
                      const isHovered = book.id === hoveredId;
                      const offset = idx - selectedIndex;

                      const baseRotate = isTrio ? 28 : isCenter ? 0 : offset < 0 ? 79 : -79;
                      const hoverLift = !isCenter && !isTrio && isHovered ? -12 : 0;
                      const hoverTwist =
                        !isCenter && !isTrio && isHovered ? (offset < 0 ? -12 : 12) : 0;

                      return (
                        <BookPrism3D
                          key={book.id}
                          book={book}
                          spine={spine}
                          coverWidth={162}
                          spineWidth={spine.width}
                          slotWidth={isTrio ? 156 : isCenter ? 168 : spine.width}
                          height={isTrio ? 222 : isCenter ? 228 : spine.height}
                          rotateY={baseRotate + hoverTwist}
                          liftY={isCenter ? -2 : hoverLift}
                          liftZ={isCenter ? 44 : isTrio ? 20 : 0}
                          zIndex={isCenter ? 50 : isTrio ? 25 : 30 - Math.abs(offset)}
                          isCenter={isCenter}
                          onHover={() => {
                            setHoveredId(book.id);
                            if (!isTrio && !isCenter) setSelectedId(book.id);
                          }}
                          onClick={() => {
                            if (isTrio) {
                              setIntroPhase('shelf');
                              setSelectedId(book.id);
                            } else if (isCenter) {
                              setOpenedBookId(book.id);
                            } else {
                              setSelectedId(book.id);
                            }
                          }}
                        />
                      );
                    })}
                  </div>
                </motion.div>
              ) : (
                <motion.div
                  key={`opened-${openedBook.id}`}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.25 }}
                  className="w-full grid grid-cols-12 gap-8 items-end pb-1"
                >
                  <div className="col-span-6">
                    <OpenBookSpread3D book={openedBook} width={364} height={272} />
                  </div>

                  <motion.div
                    initial={{ opacity: 0, x: 18 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.4, delay: 0.14, ease: [0.16, 1, 0.3, 1] }}
                    className="col-span-6 rounded-2xl bg-[#111820]/90 backdrop-blur-md border border-white/15 p-5 space-y-3 shadow-2xl"
                  >
                    <div className="flex items-center justify-between gap-3">
                      <p className="text-[10px] uppercase tracking-[0.22em] text-[#F1B45B] font-medium">
                        HARDCOVER ·{' '}
                        {(openedBook.publisher || openedBook.author.split(' ').slice(-1)[0]).toUpperCase()}
                      </p>
                      <button
                        type="button"
                        onClick={() => setOpenedBookId(null)}
                        className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-white/25 bg-white/10 text-[10px] uppercase tracking-[0.18em] font-medium text-stone-100 hover:bg-white/20 transition-colors cursor-pointer"
                      >
                        Close
                        <X className="w-3 h-3" />
                      </button>
                    </div>
                    <div>
                      <h2 className="font-serif text-3xl font-semibold text-[#FAF6EE] leading-[1.06]">
                        {openedBook.title}
                      </h2>
                      <p className="font-serif italic text-base text-stone-300 mt-0.5">
                        By {openedBook.author}
                      </p>
                    </div>
                    <p className="text-xs text-stone-200 leading-relaxed line-clamp-3">
                      {openedBook.description}
                    </p>
                    <div className="pt-1 flex flex-wrap items-center justify-between gap-3">
                      <Link
                        to={`/books/${openedBook.id}`}
                        className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#F3ECE2] text-[#181411] text-[11px] uppercase tracking-[0.16em] font-semibold hover:bg-white transition-colors shadow-lg"
                      >
                        Borrow This Book
                        <ArrowRight className="w-3.5 h-3.5" />
                      </Link>
                      <span className="text-xs text-stone-300 tabular-nums">
                        {openedBook.availableCopies}/{openedBook.totalCopies} available · ESC
                      </span>
                    </div>
                  </motion.div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>

      <MobileReadingHourStage
        entries={shelfEntries}
        trioEntries={trioEntries}
        introPhase={introPhase}
        selectedId={selectedBook?.id || selectedId}
        openedBookId={openedBookId}
        onSelectBook={setSelectedId}
        onOpenBook={setOpenedBookId}
        onFinishIntro={() => setIntroPhase('shelf')}
        onTouchPauseChange={setShelfPaused}
      />
    </section>
  );
}
