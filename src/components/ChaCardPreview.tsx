import { Coffee } from 'lucide-react';
import type { ChaCardTheme, ChaLanguage, ChaStatus, DrinkType, PreferredTime, TeaType } from '../types';

interface ChaCardPreviewProps {
  teaType: TeaType;
  drinkType?: DrinkType;
  language?: ChaLanguage;
  message: string;
  cardTheme: ChaCardTheme;
  fromName: string;
  toName: string;
  bookTitle: string;
  handoverLocation?: string;
  preferredTime?: PreferredTime;
  status?: ChaStatus;
  compact?: boolean;
}

const THEME_CLASSES: Record<
  ChaCardTheme,
  {
    wrapper: string;
    border: string;
    accent: string;
    muted: string;
    pill: string;
  }
> = {
  'Warm Cream': {
    wrapper: 'bg-gradient-to-br from-[#FBF6EC] via-[#F4EAD8] to-[#EADBC2] text-[#2C1E16]',
    border: 'border-[#C8A97E]/70',
    accent: 'text-[#7C2D12]',
    muted: 'text-[#6D5645]',
    pill: 'bg-[#7C2D12]/10 text-[#7C2D12] border-[#7C2D12]/20',
  },
  Terracotta: {
    wrapper: 'bg-gradient-to-br from-[#7C2D12] via-[#68230D] to-[#4A1708] text-[#FAF3EB]',
    border: 'border-[#E6B980]/55',
    accent: 'text-[#F6C87C]',
    muted: 'text-[#E7CBC0]',
    pill: 'bg-white/10 text-[#F8DFC1] border-white/20',
  },
  Espresso: {
    wrapper: 'bg-gradient-to-br from-[#1C1613] via-[#261D18] to-[#130E0C] text-[#F5EFE6]',
    border: 'border-[#D4AF5A]/55',
    accent: 'text-[#E7C678]',
    muted: 'text-[#C2B2A3]',
    pill: 'bg-[#D4AF5A]/15 text-[#F1D58E] border-[#D4AF5A]/30',
  },
};

export function ChaCardPreview({
  teaType,
  drinkType,
  language,
  message,
  cardTheme,
  fromName,
  toName,
  bookTitle,
  handoverLocation,
  preferredTime,
  status,
  compact = false,
}: ChaCardPreviewProps) {
  const styles = THEME_CLASSES[cardTheme] || THEME_CLASSES['Warm Cream'];
  const isCoffee = drinkType === 'Coffee' || teaType === 'Coffee';
  const drinkTitle = isCoffee ? '1 Cup Coffee Invitation' : '1 Cup Cha Invitation';
  const drinkLabel = isCoffee ? 'Coffee' : teaType || 'Cha';

  const statusText =
    status === 'accepted'
      ? 'Accepted · Treat On'
      : status === 'rejected'
        ? 'Declined (Book Active)'
        : status === 'pending'
          ? 'Pending Response'
          : isCoffee
            ? '1 Cup Coffee Pass'
            : '1 Cup Cha Pass';

  const defaultMessage =
    language === 'bn'
      ? isCoffee
        ? 'বই নেওয়ার সাথে ১ কাপ কফি আমার পক্ষ থেকে!'
        : 'বই নেওয়ার সাথে ১ কাপ চা আমার পক্ষ থেকে!'
      : isCoffee
        ? '1 cup of Coffee on me when we meet for the book!'
        : '1 cup of Cha on me when we meet for the book!';

  return (
    <div
      className={`relative rounded-xl border shadow-md overflow-hidden ${styles.wrapper} ${styles.border} ${
        compact ? 'p-3.5' : 'p-5'
      }`}
    >
      <div className="flex items-start justify-between gap-2 pb-2.5 border-b border-current/15">
        <div className="flex items-center gap-2">
          <span
            className={`w-7 h-7 rounded-lg border flex items-center justify-center shrink-0 ${styles.pill}`}
          >
            <Coffee className="w-3.5 h-3.5" />
          </span>
          <div>
            <p className={`text-[10px] uppercase tracking-[0.2em] font-semibold ${styles.accent}`}>
              {drinkTitle}
            </p>
            <p className={`font-serif font-semibold ${compact ? 'text-base' : 'text-lg'}`}>
              {drinkLabel}
              {language ? (
                <span className="ml-2 text-[10px] font-sans uppercase tracking-wider opacity-70">
                  ({language === 'bn' ? 'বাংলা' : 'EN'})
                </span>
              ) : null}
            </p>
          </div>
        </div>
        <span
          className={`px-2 py-0.5 rounded-full border text-[10px] font-medium whitespace-nowrap ${styles.pill}`}
        >
          {statusText}
        </span>
      </div>

      <p
        className={`font-serif italic leading-relaxed my-3 ${
          compact ? 'text-sm' : 'text-base'
        }`}
      >
        “{message.trim() || defaultMessage}”
      </p>

      <div
        className={`pt-2.5 border-t border-current/15 flex flex-wrap items-center justify-between gap-2 text-[11px] ${styles.muted}`}
      >
        <span className="truncate">
          From <strong className="font-semibold text-current">{fromName}</strong> to{' '}
          <strong className="font-semibold text-current">{toName}</strong>
        </span>
        <span className="truncate max-w-[200px] opacity-90">
          {handoverLocation
            ? `Spot: ${handoverLocation}${preferredTime ? ` · ${preferredTime}` : ''}`
            : bookTitle}
        </span>
      </div>
    </div>
  );
}
