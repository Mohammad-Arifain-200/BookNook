export function LibraryBackdrop() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden select-none bg-[#1B221D] dark:bg-[#0B1522]"
    >
      {/* DAY MODE IMAGE: Exact sunlit scene (image_2eeeb967.png) */}
      <img
        src="/assets/aistudio/image_2eeeb967.png"
        alt=""
        className="absolute inset-0 w-full h-full object-fill opacity-100 dark:opacity-0 transition-opacity duration-700"
      />

      {/* NIGHT / DARK MODE IMAGE: Exact moonlit night scene with glowing bookcase lights (image_a78c173f.png) */}
      <img
        src="/assets/aistudio/image_a78c173f.png"
        alt=""
        className="absolute inset-0 w-full h-full object-fill opacity-0 dark:opacity-100 transition-opacity duration-700"
      />

      {/* DAY MODE: Clean Seamless Wall Mask behind the live 3D books (hides static baked-in row of books: x 29.8%..69.4%, y 49.5%..94%) */}
      <div
        className="opacity-100 dark:opacity-0 transition-opacity duration-700 absolute"
        style={{
          left: '29.8%',
          top: '49.5%',
          width: '39.6%',
          height: '44.5%',
          background:
            'linear-gradient(90deg, rgba(102,94,65,0) 0%, rgba(114,102,71,1) 3.5%, rgba(72,76,61,1) 34%, rgba(61,66,55,1) 66%, rgba(56,56,42,1) 95.5%, rgba(56,56,42,0) 100%)',
          maskImage: 'linear-gradient(180deg, transparent 0%, black 4%, black 98%, transparent 100%)',
          WebkitMaskImage:
            'linear-gradient(180deg, transparent 0%, black 4%, black 98%, transparent 100%)',
        }}
      />
      {/* Sunlit window-frame diagonal shadow continuation over the left side of the Day wall mask */}
      <div
        className="opacity-100 dark:opacity-0 transition-opacity duration-700 absolute"
        style={{
          left: '31.5%',
          top: '49.5%',
          width: '12%',
          height: '38%',
          background:
            'linear-gradient(132deg, rgba(208,168,112,0.48) 0%, rgba(168,132,84,0.22) 45%, transparent 78%)',
        }}
      />
      {/* Day Desktop Strip directly beneath live 3D books */}
      <div
        className="opacity-100 dark:opacity-0 transition-opacity duration-700 absolute"
        style={{
          left: '29.8%',
          top: '92.4%',
          width: '39.6%',
          height: '7.6%',
          background:
            'linear-gradient(180deg, rgba(168,94,54,1) 0%, rgba(84,30,6,1) 52%, rgba(76,24,4,1) 100%)',
          maskImage: 'linear-gradient(90deg, transparent 0%, black 2.5%, black 97.5%, transparent 100%)',
          WebkitMaskImage:
            'linear-gradient(90deg, transparent 0%, black 2.5%, black 97.5%, transparent 100%)',
        }}
      />

      {/* DARK MODE: Clean Seamless Navy Wall Mask behind the live 3D books */}
      <div
        className="opacity-0 dark:opacity-100 transition-opacity duration-700 absolute"
        style={{
          left: '29.8%',
          top: '49.5%',
          width: '39.6%',
          height: '44.5%',
          background:
            'linear-gradient(90deg, rgba(14,28,44,0) 0%, rgba(17,34,55,1) 3.5%, rgba(16,30,48,1) 38%, rgba(17,28,44,1) 70%, rgba(17,27,36,1) 95.5%, rgba(17,27,36,0) 100%)',
          maskImage: 'linear-gradient(180deg, transparent 0%, black 4%, black 98%, transparent 100%)',
          WebkitMaskImage:
            'linear-gradient(180deg, transparent 0%, black 4%, black 98%, transparent 100%)',
        }}
      />
      {/* Soft moonlit window-pane gleam continuation over the left side of the Night wall mask */}
      <div
        className="opacity-0 dark:opacity-100 transition-opacity duration-700 absolute"
        style={{
          left: '31.5%',
          top: '49.5%',
          width: '12%',
          height: '38%',
          background:
            'linear-gradient(132deg, rgba(72,114,168,0.22) 0%, rgba(44,76,120,0.08) 45%, transparent 78%)',
        }}
      />
      {/* Night Desktop Strip directly beneath live 3D books */}
      <div
        className="opacity-0 dark:opacity-100 transition-opacity duration-700 absolute"
        style={{
          left: '29.8%',
          top: '92.4%',
          width: '39.6%',
          height: '7.6%',
          background:
            'linear-gradient(180deg, rgba(112,72,58,1) 0%, rgba(92,38,14,1) 48%, rgba(68,24,7,1) 100%)',
          maskImage: 'linear-gradient(90deg, transparent 0%, black 2.5%, black 97.5%, transparent 100%)',
          WebkitMaskImage:
            'linear-gradient(90deg, transparent 0%, black 2.5%, black 97.5%, transparent 100%)',
        }}
      />
    </div>
  );
}
