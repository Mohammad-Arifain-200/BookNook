export function LoadingSpinner({ label = 'Opening the shelf...' }: { label?: string }) {
  return (
    <div
      role="status"
      aria-live="polite"
      className="flex flex-col items-center justify-center py-20 px-4 gap-4"
    >
      <div className="relative w-11 h-11">
        <div className="absolute inset-0 rounded-full border-2 border-stone-200 dark:border-stone-800" />
        <div className="absolute inset-0 rounded-full border-2 border-transparent border-t-[#7C2D12] dark:border-t-amber-500 animate-spin" />
      </div>
      <p className="text-sm font-medium text-stone-600 dark:text-stone-300 tracking-wide">
        {label}
      </p>
    </div>
  );
}
