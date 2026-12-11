import { ArrowRight, ChevronLeft, ChevronRight, X } from 'lucide-react';
import { AnimatePresence, motion, type PanInfo } from 'motion/react';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { BookPrism3D } from './shelf/BookPrism3D';
import { OpenBookSpread3D } from './shelf/OpenBookSpread3D';
import type { ShelfEntry } from './shelf/shelfCatalog';

interface MobileReadingHourStageProps {
  entries: ShelfEntry[];
  trioEntries: ShelfEntry[];
  introPhase: 'trio' | 'shelf';
  selectedId: string;
  openedBookId: string | null;
  onSelectBook: (id: string) => void;
  onOpenBook: (id: string | null) => void;
  onFinishIntro: () => void;
  onTouchPauseChange: (paused: boolean) => void;
}

export function MobileReadingHourStage({
  entries,
  trioEntries,
  introPhase,
  selectedId,
  openedBookId,
  onSelectBook,
  onOpenBook,
  onFinishIntro,
  onTouchPauseChange,
}: MobileReadingHourStageProps) {
  const stageRef = useRef<HTMLDivElement>(null);
  const pillTrackRef = useRef<HTMLDivElement>(null);
  const pillRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const [stageWidth, setStageWidth] = useState(375);

  useLayoutEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const syncWidth = () => {
      if (el.clientWidth > 0) setStageWidth(el.clientWidth);
    };
    syncWidth();
    const ro = new ResizeObserver(syncWidth);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const selectedIndex = Math.max(
    0,
    entries.findIndex((entry) => entry.book.id === selectedId)
  );
  const selectedEntry = entries[selectedIndex] || entries[0];
  const openedBook = entries.find((entry) => entry.book.id === openedBookId)?.book || null;

  useEffect(() => {
    const track = pillTrackRef.current;
    const activeBtn = pillRefs.current[selectedId];
    if (!track || !activeBtn) return;

    const targetLeft =
      activeBtn.offsetLeft - track.clientWidth / 2 + activeBtn.clientWidth / 2;
    track.scrollTo({ left: Math.max(0, targetLeft), behavior: 'smooth' });
  }, [selectedId]);

  const stepBook = (delta: number) => {
    if (entries.length === 0) return;
    onSelectBook(entries[(selectedIndex + delta + entries.length) % entries.length].book.id);
  };

  const handleSwipeEnd = (_: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
    onTouchPauseChange(false);
    if (info.offset.x < -36 || info.velocity.x < -240) {
      stepBook(1);
    } else if (info.offset.x > 36 || info.velocity.x > 240) {
      stepBook(-1);
    }
  };

  const isCompactPhone = stageWidth < 370;
  const visibleSideCount = isCompactPhone ? 4 : 5;
  const windowSize = visibleSideCount * 2 + 1;
  const spinePx = isCompactPhone ? 15 : 17;
  const centerCoverWidth = isCompactPhone ? 114 : 126;
  const centerHeight = isCompactPhone ? 162 : 178;
  const trioCoverWidth = isCompactPhone ? 76 : 86;
  const trioHeight = isCompactPhone ? 124 : 138;
  const shelfRowHeight = isCompactPhone ? 172 : 188;

  const windowStart = Math.max(
    0,
    Math.min(selectedIndex - visibleSideCount, Math.max(0, entries.length - windowSize))
  );
  const shelfSlice =
    introPhase === 'trio' ? trioEntries : entries.slice(windowStart, windowStart + windowSize);

  return (
    <div ref={stageRef} className="md:hidden w-full overflow-hidden">
      <div className="relative w-full bg-[#1C272B] dark:bg-[#0A1320] px-3 pt-5 pb-0 flex flex-col items-center text-center">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 select-none overflow-hidden">
          <div
            className="absolute inset-y-0 left-0 w-[62%]"
            style={{
              maskImage: 'linear-gradient(90deg, black 44%, transparent 98%)',
              WebkitMaskImage: 'linear-gradient(90deg, black 44%, transparent 98%)',
            }}
          >
            <img
              src="/assets/aistudio/image_2eeeb967.png"
              alt=""
              className="w-full h-full object-cover object-[12%_62%] opacity-100 dark:opacity-0 transition-opacity duration-700"
            />
            <img
              src="/assets/aistudio/image_a78c173f.png"
              alt=""
              className="absolute inset-0 w-full h-full object-cover object-[12%_62%] opacity-0 dark:opacity-100 transition-opacity duration-700"
            />
          </div>

          <div
            className="absolute inset-y-0 right-0 w-[62%]"
            style={{
              maskImage: 'linear-gradient(270deg, black 46%, transparent 98%)',
              WebkitMaskImage: 'linear-gradient(270deg, black 46%, transparent 98%)',
            }}
          >
            <img
              src="/assets/aistudio/image_2eeeb967.png"
              alt=""
              className="w-full h-full object-cover object-[90%_62%] opacity-100 dark:opacity-0 transition-opacity duration-700"
            />
            <img
              src="/assets/aistudio/image_a78c173f.png"
              alt=""
              className="absolute inset-0 w-full h-full object-cover object-[90%_62%] opacity-0 dark:opacity-100 transition-opacity duration-700"
            />
          </div>

          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center_top,rgba(16,22,25,0.72)_0%,rgba(16,22,25,0.28)_64%,rgba(16,12,8,0.34)_100%)] dark:bg-[radial-gradient(ellipse_at_center_top,rgba(8,14,24,0.68)_0%,rgba(8,14,24,0.26)_64%,rgba(10,12,18,0.36)_100%)]" />
        </div>

        <motion.div
          animate={{
            opacity: openedBook ? 0.35 : 1,
            y: openedBook ? -6 : 0,
          }}
          transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
          className="relative z-20 max-w-xs mx-auto"
        >
          <div className="flex items-center justify-center gap-2.5 mb-1">
            <span className="w-10 h-px bg-gradient-to-r from-transparent to-[#DFB670]/90" />
            <svg aria-hidden="true" viewBox="0 0 44 34" className="w-6 h-5">
              <path
                d="M22 8 C17 4, 8 4, 4 7 L4 29 C9 26, 17 26, 22 30 C27 26, 35 26, 40 29 L40 7 C36 4, 27 4, 22 8 Z"
                fill="#F3DEC0"
                stroke="#1B221D"
                strokeWidth="1.4"
              />
              <path d="M22 8 L22 30" stroke="#C59853" strokeWidth="1.3" />
            </svg>
            <span className="w-10 h-px bg-gradient-to-l from-transparent to-[#DFB670]/90" />
          </div>
          <h1 className="font-serif italic text-[36px] leading-[1.03] font-medium text-[#FAF5EC] drop-shadow-[0_4px_14px_rgba(0,0,0,0.68)]">
            The <span className="text-[#F1B45B]">Reading</span> Hour
          </h1>
          <p className="font-serif italic text-xs text-[#EDE3D3]/95 mt-1 drop-shadow-[0_2px_6px_rgba(0,0,0,0.65)]">
            Because better books make a better you.
          </p>
        </motion.div>

        <div className="relative z-20 w-full mt-4 flex flex-col items-center">
          <AnimatePresence mode="wait">
            {!openedBook ? (
              <motion.div
                key="mobile-3d-shelf"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0, transition: { duration: 0.18 } }}
                drag="x"
                dragConstraints={{ left: 0, right: 0 }}
                dragElastic={0.18}
                onDragStart={() => onTouchPauseChange(true)}
                onDragEnd={handleSwipeEnd}
                className="book-stage-perspective w-full flex flex-col items-center touch-pan-y select-none"
              >
                <div
                  style={{ height: shelfRowHeight }}
                  className={`w-full flex items-end justify-center transition-all duration-500 ${
                    introPhase === 'trio' ? 'gap-7' : 'gap-[1.5px]'
                  }`}
                >
                  {shelfSlice.map((entry) => {
                    const isTrio = introPhase === 'trio';
                    const isCenter = !isTrio && entry.book.id === selectedEntry?.book.id;
                    const globalIdx = entries.findIndex((item) => item.book.id === entry.book.id);
                    const offset = globalIdx - selectedIndex;

                    const targetRotateY = isTrio ? 26 : isCenter ? 0 : offset < 0 ? 81 : -81;
                    const spineHeight = Math.round(entry.spine.height * (isCompactPhone ? 0.7 : 0.77));

                    return (
                      <BookPrism3D
                        key={entry.book.id}
                        book={entry.book}
                        spine={entry.spine}
                        coverWidth={isTrio ? trioCoverWidth : centerCoverWidth}
                        spineWidth={spinePx}
                        slotWidth={isTrio ? trioCoverWidth : isCenter ? centerCoverWidth + 4 : spinePx}
                        height={isTrio ? trioHeight : isCenter ? centerHeight : spineHeight}
                        rotateY={targetRotateY}
                        liftY={isCenter ? -2 : 0}
                        liftZ={isCenter ? 24 : isTrio ? 12 : 0}
                        zIndex={isCenter ? 40 : 25 - Math.abs(offset)}
                        isCenter={isCenter}
                        showOpenBadge={false}
                        onClick={() => {
                          if (isTrio) {
                            onFinishIntro();
                            onSelectBook(entry.book.id);
                          } else if (isCenter) {
                            onOpenBook(entry.book.id);
                          } else {
                            onSelectBook(entry.book.id);
                          }
                        }}
                      />
                    );
                  })}
                </div>
              </motion.div>
            ) : (
              <motion.div
                key={`mobile-spread-${openedBook.id}`}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 8 }}
                transition={{ duration: 0.24 }}
                className="w-full pt-1 pb-2 flex flex-col items-center"
              >
                <OpenBookSpread3D
                  book={openedBook}
                  width={isCompactPhone ? 268 : 296}
                  height={isCompactPhone ? 196 : 214}
                />
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Seamless Polished Mahogany Desk Surface Housing Controls, Open-Book Details & Pills */}
      <div className="relative z-30 w-full wood-desk-surface wood-grain-overlay border-t border-[#D29A64]/45 px-3 pt-3.5 pb-4 space-y-3">
        {openedBook ? (
          <motion.div
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            className="rounded-xl bg-[#111820]/88 backdrop-blur-md border border-white/15 p-3.5 text-left space-y-2.5 shadow-xl"
          >
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <p className="text-[10px] uppercase tracking-[0.2em] text-[#F1B45B] font-semibold">
                  {openedBook.category}
                </p>
                <h2 className="font-serif text-xl font-semibold text-[#FAF6EE] leading-tight truncate">
                  {openedBook.title}
                </h2>
                <p className="text-xs text-stone-300 truncate">By {openedBook.author}</p>
              </div>
              <motion.button
                type="button"
                whileTap={{ scale: 0.92 }}
                onClick={() => onOpenBook(null)}
                aria-label="Close mobile book preview"
                className="w-9 h-9 rounded-full border border-white/20 bg-white/10 text-stone-100 flex items-center justify-center shrink-0 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </motion.button>
            </div>

            <p className="text-xs text-stone-200 leading-relaxed line-clamp-2">
              {openedBook.description}
            </p>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5">
              <Link
                to={`/books/${openedBook.id}`}
                className="inline-flex items-center justify-center gap-1.5 min-h-[40px] px-4 py-2 rounded-full bg-[#E87A14] text-white text-xs font-semibold shadow-md"
              >
                Borrow This Book
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
              <span className="text-xs text-stone-300 tabular-nums">
                {openedBook.availableCopies}/{openedBook.totalCopies} available
              </span>
            </div>
          </motion.div>
        ) : (
          selectedEntry && (
            <div className="flex items-center justify-center gap-2.5">
              <motion.button
                type="button"
                whileTap={{ scale: 0.92 }}
                onClick={() => stepBook(-1)}
                aria-label="Previous book"
                className="w-10 h-10 rounded-full border border-white/25 bg-black/40 text-stone-100 flex items-center justify-center cursor-pointer shrink-0"
              >
                <ChevronLeft className="w-4 h-4" />
              </motion.button>
              <motion.button
                type="button"
                whileTap={{ scale: 0.96 }}
                onClick={() => onOpenBook(selectedEntry.book.id)}
                className="min-h-[40px] px-5 py-2 rounded-full bg-[#F3ECE2] text-[#181411] text-xs font-semibold shadow-md cursor-pointer whitespace-nowrap"
              >
                Open &amp; Preview Book
              </motion.button>
              <motion.button
                type="button"
                whileTap={{ scale: 0.92 }}
                onClick={() => stepBook(1)}
                aria-label="Next book"
                className="w-10 h-10 rounded-full border border-white/25 bg-black/40 text-stone-100 flex items-center justify-center cursor-pointer shrink-0"
              >
                <ChevronRight className="w-4 h-4" />
              </motion.button>
            </div>
          )
        )}

        {entries.length > 0 && (
          <div
            ref={pillTrackRef}
            onTouchStart={() => onTouchPauseChange(true)}
            onTouchEnd={() => onTouchPauseChange(false)}
            style={{
              maskImage: 'linear-gradient(90deg, transparent, black 5%, black 95%, transparent)',
              WebkitMaskImage:
                'linear-gradient(90deg, transparent, black 5%, black 95%, transparent)',
            }}
            className="flex items-center gap-2 overflow-x-auto px-3 pb-0.5 no-scrollbar [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]"
          >
            {entries.map((entry) => {
              const active = entry.book.id === selectedEntry?.book.id;
              return (
                <motion.button
                  key={entry.book.id}
                  ref={(el) => {
                    pillRefs.current[entry.book.id] = el;
                  }}
                  type="button"
                  whileTap={{ scale: 0.96 }}
                  onClick={() => {
                    if (openedBookId) onOpenBook(null);
                    if (introPhase === 'trio') onFinishIntro();
                    onSelectBook(entry.book.id);
                  }}
                  className={`relative min-h-[38px] px-3.5 py-1.5 rounded-full text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                    active ? 'text-[#1F1B18]' : 'text-stone-100 border border-white/20 bg-black/35'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="mobile-hero-active-pill"
                      transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                      className="absolute inset-0 rounded-full bg-[#F5EFE6] shadow-sm"
                    />
                  )}
                  <span className="relative z-10">{entry.book.title}</span>
                </motion.button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
