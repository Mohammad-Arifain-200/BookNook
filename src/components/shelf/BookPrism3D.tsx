import { motion } from 'motion/react';
import type { Book } from '../../types';
import { BookCoverArt, getCoverThemeStyles } from '../BookCoverArt';
import type { SpineVisual } from './shelfCatalog';

interface BookPrism3DProps {
  book: Book;
  spine: SpineVisual;
  coverWidth: number;
  spineWidth: number;
  slotWidth: number;
  height: number;
  rotateY: number;
  liftY: number;
  liftZ: number;
  zIndex: number;
  isCenter: boolean;
  showOpenBadge?: boolean;
  onHover?: () => void;
  onClick: () => void;
}

function SpineFace({
  title,
  textSizeClass = 'text-[9.5px]',
  maxTitleHeight = 145,
}: {
  title: string;
  textSizeClass?: string;
  maxTitleHeight?: number;
}) {
  return (
    <>
      <div className="w-[70%] flex flex-col items-center gap-[2px] opacity-75">
        <span className="w-full h-[1px] bg-current" />
        <span className="text-[6px] leading-none">✦</span>
      </div>
      <span
        style={{
          writingMode: 'vertical-rl',
          textOrientation: 'mixed',
          maxHeight: maxTitleHeight,
        }}
        className={`font-serif font-medium tracking-[0.08em] whitespace-nowrap overflow-hidden text-ellipsis select-none ${textSizeClass}`}
      >
        {title}
      </span>
      <div className="w-[70%] flex flex-col items-center gap-[2px] opacity-75">
        <span className="text-[6px] leading-none">✦</span>
        <span className="w-full h-[1px] bg-current" />
      </div>
    </>
  );
}

export function BookPrism3D({
  book,
  spine,
  coverWidth,
  spineWidth,
  slotWidth,
  height,
  rotateY,
  liftY,
  liftZ,
  zIndex,
  isCenter,
  showOpenBadge = true,
  onHover,
  onClick,
}: BookPrism3DProps) {
  const palette = getCoverThemeStyles(book.coverTheme);
  const halfCover = coverWidth / 2;
  const halfSpine = spineWidth / 2;
  const compactSpine = coverWidth < 130;

  return (
    <motion.div
      initial={{ opacity: 0, y: 22, rotateY: 36 }}
      animate={{
        opacity: 1,
        y: liftY,
        z: liftZ,
        rotateY,
        width: slotWidth,
        height,
      }}
      transition={{
        type: 'spring',
        stiffness: 185,
        damping: 24,
        mass: 0.9,
      }}
      style={{ transformStyle: 'preserve-3d', zIndex }}
      onMouseEnter={onHover}
      onClick={onClick}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onClick();
        }
      }}
      aria-label={
        isCenter ? `Open ${book.title} by ${book.author}` : `Select ${book.title} by ${book.author}`
      }
      className="relative cursor-pointer shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-400"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-1.5 left-1/2 -translate-x-1/2 w-[92%] h-3 rounded-full bg-black/55 blur-[3px]"
      />

      <div
        className="absolute inset-y-0 left-1/2 preserve-3d"
        style={{ width: coverWidth, marginLeft: -halfCover }}
      >
        <div
          className="group absolute inset-0 rounded-[2px] overflow-hidden shadow-[0_14px_26px_rgba(0,0,0,0.55)] backface-hidden"
          style={{ transform: `translateZ(${halfSpine}px)` }}
        >
          <BookCoverArt book={book} compact />
          {isCenter && showOpenBadge && (
            <span className="absolute bottom-2.5 right-2.5 px-2.5 py-1 rounded-full bg-black/75 text-white text-[9px] tracking-wider uppercase font-medium opacity-0 group-hover:opacity-100 transition-opacity">
              Open
            </span>
          )}
        </div>

        <div
          className="absolute inset-0 rounded-[2px] backface-hidden"
          style={{
            backgroundColor: spine.bg,
            transform: `rotateY(180deg) translateZ(${halfSpine}px)`,
          }}
        />

        <div
          className="absolute inset-y-0 left-1/2 flex flex-col items-center justify-between py-2 px-0.5 border-x border-black/25 backface-hidden overflow-hidden"
          style={{
            width: spineWidth,
            marginLeft: -halfSpine,
            backgroundColor: spine.bg,
            color: spine.text,
            backgroundImage:
              'linear-gradient(90deg, rgba(255,255,255,0.14) 0%, transparent 28%, rgba(0,0,0,0.34) 100%)',
            transform: `rotateY(-90deg) translateZ(${halfCover}px)`,
          }}
        >
          <SpineFace
            title={book.title}
            textSizeClass={compactSpine ? 'text-[8px]' : 'text-[9.5px]'}
            maxTitleHeight={compactSpine ? 112 : 145}
          />
        </div>

        <div
          className="absolute inset-y-0 left-1/2 flex flex-col items-center justify-between py-2 px-0.5 border-x border-black/25 backface-hidden overflow-hidden"
          style={{
            width: spineWidth,
            marginLeft: -halfSpine,
            backgroundColor: isCenter ? '#EAE2D3' : spine.bg,
            color: isCenter ? '#1F1B18' : spine.text,
            backgroundImage: isCenter
              ? 'repeating-linear-gradient(90deg, #EDE6D8 0px, #EDE6D8 2px, #DFD6C3 2px, #DFD6C3 3px)'
              : 'linear-gradient(90deg, rgba(255,255,255,0.14) 0%, transparent 28%, rgba(0,0,0,0.34) 100%)',
            transform: `rotateY(90deg) translateZ(${halfCover}px)`,
          }}
        >
          {!isCenter && (
            <SpineFace
              title={book.title}
              textSizeClass={compactSpine ? 'text-[8px]' : 'text-[9.5px]'}
              maxTitleHeight={compactSpine ? 112 : 145}
            />
          )}
        </div>

        <div
          className="absolute left-0 right-0 top-1/2 backface-hidden"
          style={{
            height: spineWidth,
            marginTop: -halfSpine,
            backgroundColor: palette.hexSpine,
            transform: `rotateX(90deg) translateZ(${height / 2}px)`,
          }}
        />
      </div>
    </motion.div>
  );
}
