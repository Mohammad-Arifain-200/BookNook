import { useState } from 'react';
import type { Book, CoverTheme } from '../types';

interface ThemeStyle {
  bg: string;
  spine: string;
  text: string;
  muted: string;
  rule: string;
  hexBg: string;
  hexSpine: string;
  hexText: string;
  hexSpineText: string;
  ornament?: 'filigree' | 'celestial' | 'dune' | 'storybook' | 'compass';
}

const THEME_STYLES: Record<CoverTheme, ThemeStyle> = {
  ivory: {
    bg: 'bg-[#ECE6DA]',
    spine: 'bg-[#DDD5C5]',
    text: 'text-[#1F1B18]',
    muted: 'text-[#6D655E]',
    rule: 'border-[#1F1B18]/15',
    hexBg: '#ECE6DA',
    hexSpine: '#DDD5C5',
    hexText: '#1F1B18',
    hexSpineText: '#1F1B18',
  },
  charcoal: {
    bg: 'bg-[#191817]',
    spine: 'bg-[#111010]',
    text: 'text-[#F5F0E8]',
    muted: 'text-[#B5ADA3]',
    rule: 'border-[#F5F0E8]/20',
    hexBg: '#191817',
    hexSpine: '#111010',
    hexText: '#F5F0E8',
    hexSpineText: '#F5F0E8',
  },
  forest: {
    bg: 'bg-[#1B3A2B]',
    spine: 'bg-[#13291E]',
    text: 'text-[#F4EFE6]',
    muted: 'text-[#B8C7BE]',
    rule: 'border-[#F4EFE6]/20',
    hexBg: '#1B3A2B',
    hexSpine: '#13291E',
    hexText: '#F4EFE6',
    hexSpineText: '#F4EFE6',
  },
  burgundy: {
    bg: 'bg-[#5E1B1C]',
    spine: 'bg-[#461213]',
    text: 'text-[#FAF3EB]',
    muted: 'text-[#DEC2BC]',
    rule: 'border-[#FAF3EB]/20',
    hexBg: '#5E1B1C',
    hexSpine: '#461213',
    hexText: '#FAF3EB',
    hexSpineText: '#FAF3EB',
  },
  navy: {
    bg: 'bg-[#1A2B48]',
    spine: 'bg-[#111D32]',
    text: 'text-[#F3F5F8]',
    muted: 'text-[#B2C0D4]',
    rule: 'border-[#F3F5F8]/20',
    hexBg: '#1A2B48',
    hexSpine: '#111D32',
    hexText: '#F3F5F8',
    hexSpineText: '#F3F5F8',
  },
  ochre: {
    bg: 'bg-[#C89328]',
    spine: 'bg-[#A6781C]',
    text: 'text-[#1C160C]',
    muted: 'text-[#4B3914]',
    rule: 'border-[#1C160C]/20',
    hexBg: '#C89328',
    hexSpine: '#A6781C',
    hexText: '#1C160C',
    hexSpineText: '#1C160C',
  },
  sand: {
    bg: 'bg-[#EFE8DA]',
    spine: 'bg-[#D3BE8F]',
    text: 'text-[#211D18]',
    muted: 'text-[#685F54]',
    rule: 'border-[#211D18]/15',
    hexBg: '#EFE8DA',
    hexSpine: '#D3BE8F',
    hexText: '#211D18',
    hexSpineText: '#211D18',
  },
  'lean-startup': {
    bg: 'bg-[#EAE3D5]',
    spine: 'bg-[#1B3B2B]',
    text: 'text-[#1F1B18]',
    muted: 'text-[#635B54]',
    rule: 'border-[#1F1B18]/15',
    hexBg: '#EAE3D5',
    hexSpine: '#1B3B2B',
    hexText: '#1F1B18',
    hexSpineText: '#F4EFE6',
  },
  'good-to-great': {
    bg: 'bg-[#EAE3D5]',
    spine: 'bg-[#5E191B]',
    text: 'text-[#1F1B18]',
    muted: 'text-[#635B54]',
    rule: 'border-[#1F1B18]/15',
    hexBg: '#EAE3D5',
    hexSpine: '#5E191B',
    hexText: '#1F1B18',
    hexSpineText: '#FAF3EB',
  },
  'four-hour': {
    bg: 'bg-[#EAE4D8]',
    spine: 'bg-[#C99B34]',
    text: 'text-[#1D1916]',
    muted: 'text-[#685F56]',
    rule: 'border-[#1D1916]/15',
    hexBg: '#EAE4D8',
    hexSpine: '#C99B34',
    hexText: '#1D1916',
    hexSpineText: '#1D1916',
  },
  principles: {
    bg: 'bg-[#ECE6DA]',
    spine: 'bg-[#192A46]',
    text: 'text-[#192A46]',
    muted: 'text-[#54637B]',
    rule: 'border-[#192A46]/15',
    hexBg: '#ECE6DA',
    hexSpine: '#192A46',
    hexText: '#192A46',
    hexSpineText: '#F5F7FA',
  },
  'shoe-dog': {
    bg: 'bg-[#1A1716]',
    spine: 'bg-[#942B1D]',
    text: 'text-[#F5EFE6]',
    muted: 'text-[#B8ACA0]',
    rule: 'border-[#F5EFE6]/20',
    hexBg: '#1A1716',
    hexSpine: '#942B1D',
    hexText: '#F5EFE6',
    hexSpineText: '#FAF0E6',
  },
  espresso: {
    bg: 'bg-[#1F1713]',
    spine: 'bg-[#150F0D]',
    text: 'text-[#F3ECE2]',
    muted: 'text-[#B3A599]',
    rule: 'border-[#F3ECE2]/20',
    hexBg: '#1F1713',
    hexSpine: '#150F0D',
    hexText: '#F3ECE2',
    hexSpineText: '#F3ECE2',
  },
  'gold-filigree': {
    bg: 'bg-gradient-to-b from-[#171513] via-[#100F0E] to-[#1A1613]',
    spine: 'bg-[#110F0D]',
    text: 'text-[#E7C678]',
    muted: 'text-[#C6A253]',
    rule: 'border-[#D4AF5A]/45',
    hexBg: '#141210',
    hexSpine: '#110F0D',
    hexText: '#E7C678',
    hexSpineText: '#E7C678',
    ornament: 'filigree',
  },
  celestial: {
    bg: 'bg-gradient-to-b from-[#0E1830] via-[#152447] to-[#0B1224]',
    spine: 'bg-[#0C1429]',
    text: 'text-[#F3DFB0]',
    muted: 'text-[#A9BDDC]',
    rule: 'border-[#D9BA73]/40',
    hexBg: '#12203E',
    hexSpine: '#0C1429',
    hexText: '#F3DFB0',
    hexSpineText: '#F3DFB0',
    ornament: 'celestial',
  },
  dune: {
    bg: 'bg-gradient-to-b from-[#6B2711] via-[#8E3514] to-[#3B1408]',
    spine: 'bg-[#4E1A0A]',
    text: 'text-[#FBE5B8]',
    muted: 'text-[#E5B883]',
    rule: 'border-[#F2BD6D]/45',
    hexBg: '#7A2D12',
    hexSpine: '#4E1A0A',
    hexText: '#FBE5B8',
    hexSpineText: '#FBE5B8',
    ornament: 'dune',
  },
  storybook: {
    bg: 'bg-gradient-to-b from-[#1A2D4F] via-[#223B66] to-[#13213B]',
    spine: 'bg-[#13213B]',
    text: 'text-[#FBF3DC]',
    muted: 'text-[#BCCCE4]',
    rule: 'border-[#F3CE72]/45',
    hexBg: '#1D3359',
    hexSpine: '#13213B',
    hexText: '#FBF3DC',
    hexSpineText: '#FBF3DC',
    ornament: 'storybook',
  },
  compass: {
    bg: 'bg-gradient-to-b from-[#5B1A19] via-[#451312] to-[#2B0B0A]',
    spine: 'bg-[#360E0E]',
    text: 'text-[#F4DEAC]',
    muted: 'text-[#D6A98F]',
    rule: 'border-[#CFA458]/40',
    hexBg: '#4C1514',
    hexSpine: '#360E0E',
    hexText: '#F4DEAC',
    hexSpineText: '#F4DEAC',
    ornament: 'compass',
  },
};

export function getCoverThemeStyles(theme?: CoverTheme): ThemeStyle {
  return THEME_STYLES[theme || 'ivory'] || THEME_STYLES.ivory;
}

interface BookCoverArtProps {
  book: Pick<Book, 'title' | 'author' | 'category' | 'image' | 'coverTheme'>;
  className?: string;
  compact?: boolean;
  collectionLabel?: string;
}

export function BookCoverArt({
  book,
  className = '',
  compact = false,
  collectionLabel = 'BOOKNOOK · COLLECTOR EDITION',
}: BookCoverArtProps) {
  const [imgError, setImgError] = useState(false);
  const palette = getCoverThemeStyles(book.coverTheme);

  if (book.image && !imgError) {
    return (
      <div className={`relative w-full h-full overflow-hidden bg-stone-200 dark:bg-stone-800 ${className}`}>
        <img
          src={book.image}
          alt={book.title}
          referrerPolicy="no-referrer"
          onError={() => setImgError(true)}
          className="w-full h-full object-cover"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-0 w-3 bg-gradient-to-r from-black/25 via-black/5 to-transparent"
        />
      </div>
    );
  }

  return (
    <div
      className={`relative w-full h-full flex flex-col justify-between overflow-hidden select-none ${palette.bg} ${palette.text} ${compact ? 'p-3.5' : 'p-5'} ${className}`}
    >
      {/* Hardcover spine crease highlight */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 left-0 w-3.5 bg-gradient-to-r from-black/22 via-white/10 to-transparent z-10"
      />

      {/* Ornate Collector SVG Borders & Motifs */}
      {palette.ornament === 'filigree' && (
        <svg
          aria-hidden="true"
          viewBox="0 0 200 266"
          className="pointer-events-none absolute inset-0 w-full h-full"
          preserveAspectRatio="none"
        >
          <rect x="10" y="10" width="180" height="246" fill="none" stroke="#D4AF5A" strokeWidth="1" opacity="0.7" />
          <rect x="14" y="14" width="172" height="238" fill="none" stroke="#D4AF5A" strokeWidth="0.6" opacity="0.45" />
          {/* Corner Filigree Flourishes */}
          <path d="M14 34 Q14 14 34 14 M16 26 Q24 26 26 16" fill="none" stroke="#E7C678" strokeWidth="1.2" />
          <path d="M186 34 Q186 14 166 14 M184 26 Q176 26 174 16" fill="none" stroke="#E7C678" strokeWidth="1.2" />
          <path d="M14 232 Q14 252 34 252 M16 240 Q24 240 26 250" fill="none" stroke="#E7C678" strokeWidth="1.2" />
          <path d="M186 232 Q186 252 166 252 M184 240 Q176 240 174 250" fill="none" stroke="#E7C678" strokeWidth="1.2" />
          <polygon points="100,48 104,52 100,56 96,52" fill="#E7C678" opacity="0.8" />
          <polygon points="100,206 104,210 100,214 96,210" fill="#E7C678" opacity="0.8" />
        </svg>
      )}

      {palette.ornament === 'celestial' && (
        <svg
          aria-hidden="true"
          viewBox="0 0 200 266"
          className="pointer-events-none absolute inset-0 w-full h-full opacity-60"
        >
          <circle cx="100" cy="133" r="68" fill="none" stroke="#F3DFB0" strokeWidth="0.8" strokeDasharray="3 3" />
          <circle cx="100" cy="133" r="52" fill="none" stroke="#F3DFB0" strokeWidth="0.6" />
          <circle cx="42" cy="48" r="1.5" fill="#F3DFB0" />
          <circle cx="158" cy="54" r="1.8" fill="#F3DFB0" />
          <circle cx="144" cy="218" r="1.5" fill="#F3DFB0" />
          <circle cx="54" cy="204" r="1.2" fill="#F3DFB0" />
        </svg>
      )}

      {palette.ornament === 'dune' && (
        <svg
          aria-hidden="true"
          viewBox="0 0 200 266"
          className="pointer-events-none absolute inset-0 w-full h-full opacity-55"
          preserveAspectRatio="none"
        >
          <circle cx="100" cy="96" r="34" fill="#F2BD6D" opacity="0.22" />
          <circle cx="100" cy="96" r="46" fill="none" stroke="#F2BD6D" strokeWidth="0.8" />
          <path d="M0 210 Q60 185 115 208 T200 198 L200 266 L0 266 Z" fill="#2A0D04" opacity="0.45" />
          <path d="M0 232 Q75 215 140 234 T200 225 L200 266 L0 266 Z" fill="#1C0802" opacity="0.55" />
        </svg>
      )}

      {palette.ornament === 'storybook' && (
        <svg
          aria-hidden="true"
          viewBox="0 0 200 266"
          className="pointer-events-none absolute inset-0 w-full h-full opacity-65"
        >
          <rect x="11" y="11" width="178" height="244" fill="none" stroke="#F3CE72" strokeWidth="0.8" />
          <path d="M148 44 A14 14 0 1 0 162 58 A10 10 0 1 1 148 44 Z" fill="#F3CE72" opacity="0.8" />
          <circle cx="52" cy="56" r="1.5" fill="#F3CE72" />
          <circle cx="78" cy="40" r="1.2" fill="#F3CE72" />
          <circle cx="122" cy="64" r="1.4" fill="#F3CE72" />
        </svg>
      )}

      {palette.ornament === 'compass' && (
        <svg
          aria-hidden="true"
          viewBox="0 0 200 266"
          className="pointer-events-none absolute inset-0 w-full h-full opacity-45"
        >
          <rect x="12" y="12" width="176" height="242" fill="none" stroke="#CFA458" strokeWidth="0.9" />
          <circle cx="100" cy="133" r="56" fill="none" stroke="#CFA458" strokeWidth="0.8" />
          <line x1="100" y1="68" x2="100" y2="198" stroke="#CFA458" strokeWidth="0.6" />
          <line x1="35" y1="133" x2="165" y2="133" stroke="#CFA458" strokeWidth="0.6" />
        </svg>
      )}

      {/* Subtle top collection marker (or ornamental crest for gold-filigree) */}
      {palette.ornament === 'filigree' ? (
        <div className="relative z-10 flex items-center justify-center pt-4 pb-1">
          <span className="w-6 h-px bg-[#D4AF5A]/70" />
          <span className="mx-2 text-[10px] text-[#E7C678]">❧</span>
          <span className="w-6 h-px bg-[#D4AF5A]/70" />
        </div>
      ) : (
        <div className={`relative z-10 text-center border-b pb-1.5 ${palette.rule}`}>
          <p
            className={`text-[7px] sm:text-[8px] uppercase font-medium truncate ${
              compact ? 'tracking-[0.12em]' : 'tracking-[0.2em]'
            } ${palette.muted}`}
          >
            {palette.ornament ? book.category : compact ? 'BOOKNOOK EDITION' : collectionLabel}
          </p>
        </div>
      )}

      {/* Editorial title */}
      <div className="relative z-10 my-auto py-3 text-center px-1.5">
        <h4
          className={`font-serif font-semibold leading-[1.12] tracking-tight ${
            compact ? 'text-lg' : 'text-[21px] sm:text-[24px]'
          }`}
        >
          {book.title}
        </h4>
        {palette.ornament === 'filigree' && (
          <div className="mt-3 flex items-center justify-center">
            <span className="w-5 h-px bg-[#D4AF5A]/60" />
            <span className="mx-1.5 w-1.5 h-1.5 rotate-45 bg-[#E7C678]/85" />
            <span className="w-5 h-px bg-[#D4AF5A]/60" />
          </div>
        )}
      </div>

      {/* Bottom author line */}
      <div
        className={`relative z-10 text-center ${
          palette.ornament === 'filigree' ? 'pb-2 pt-1' : `border-t pt-2 ${palette.rule}`
        }`}
      >
        <p className={`text-[8px] sm:text-[9px] uppercase tracking-[0.18em] font-medium truncate ${palette.muted}`}>
          {book.author}
        </p>
      </div>
    </div>
  );
}
