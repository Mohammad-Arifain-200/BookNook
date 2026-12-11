import { X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useState, type FormEvent } from 'react';

interface GoogleAuthModalProps {
  open: boolean;
  loading?: boolean;
  onClose: () => void;
  onSelectAccount: (account: { name: string; email: string; photoUrl: string }) => void;
}

const PRESET_GOOGLE_ACCOUNTS = [
  {
    name: 'Arifain Nayem',
    email: 'arifain.nayem@northsouth.edu',
    photoUrl: '',
  },
  {
    name: 'Eleanor Vance',
    email: 'curator@booknook.org',
    photoUrl: '',
  },
];

export function GoogleAuthModal({
  open,
  loading = false,
  onClose,
  onSelectAccount,
}: GoogleAuthModalProps) {
  const [customEmail, setCustomEmail] = useState('');
  const [customName, setCustomName] = useState('');

  const handleCustomSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!customEmail.includes('@')) return;
    onSelectAccount({
      name: customName.trim() || customEmail.split('@')[0],
      email: customEmail.trim(),
      photoUrl: '',
    });
  };

  return (
    <AnimatePresence>
      {open && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="google-auth-title"
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/55 backdrop-blur-xs"
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 10 }}
            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-10 w-full max-w-md rounded-2xl bg-white dark:bg-[#1B1815] border border-stone-200 dark:border-stone-800 p-6 shadow-2xl max-h-[90svh] overflow-y-auto"
          >
            <div className="flex items-center justify-between border-b border-stone-100 dark:border-stone-800 pb-4">
              <div className="flex items-center gap-2.5">
                <svg viewBox="0 0 24 24" className="w-5 h-5" aria-hidden="true">
                  <path
                    fill="#4285F4"
                    d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17z"
                  />
                  <path
                    fill="#34A853"
                    d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14z"
                  />
                  <path
                    fill="#EA4335"
                    d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96z"
                  />
                </svg>
                <h3
                  id="google-auth-title"
                  className="font-serif text-xl font-semibold text-stone-900 dark:text-stone-100"
                >
                  Choose a Google Account
                </h3>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close Google sign-in"
                className="p-1.5 rounded-lg text-stone-400 hover:text-stone-700 dark:hover:text-stone-200"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="mt-4 space-y-2.5">
              {PRESET_GOOGLE_ACCOUNTS.map((acct) => (
                <button
                  key={acct.email}
                  type="button"
                  disabled={loading}
                  onClick={() => onSelectAccount(acct)}
                  className="w-full flex items-center gap-3 p-3 rounded-xl border border-stone-200 dark:border-stone-800 hover:bg-stone-50 dark:hover:bg-stone-800/70 transition-colors text-left cursor-pointer"
                >
                  <span className="w-9 h-9 rounded-full bg-[#7C2D12] dark:bg-amber-600 text-white text-xs font-semibold flex items-center justify-center shrink-0">
                    {acct.name
                      .split(' ')
                      .map((p) => p[0])
                      .join('')
                      .slice(0, 2)}
                  </span>
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-stone-900 dark:text-stone-100 truncate">
                      {acct.name}
                    </p>
                    <p className="text-xs text-stone-500 dark:text-stone-400 truncate">
                      {acct.email}
                    </p>
                  </div>
                </button>
              ))}
            </div>

            <form onSubmit={handleCustomSubmit} className="mt-5 pt-4 border-t border-stone-200 dark:border-stone-800 space-y-3">
              <p className="text-xs font-medium text-stone-500 dark:text-stone-400">
                Or continue with another Google email
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <input
                  type="text"
                  placeholder="Full name"
                  value={customName}
                  onChange={(e) => setCustomName(e.target.value)}
                  className="px-3 py-2 rounded-lg border border-stone-300 dark:border-stone-700 bg-transparent text-sm text-stone-900 dark:text-stone-100 focus:outline-none focus:ring-2 focus:ring-[#7C2D12] dark:focus:ring-amber-500"
                />
                <input
                  type="email"
                  required
                  placeholder="name@gmail.com"
                  value={customEmail}
                  onChange={(e) => setCustomEmail(e.target.value)}
                  className="px-3 py-2 rounded-lg border border-stone-300 dark:border-stone-700 bg-transparent text-sm text-stone-900 dark:text-stone-100 focus:outline-none focus:ring-2 focus:ring-[#7C2D12] dark:focus:ring-amber-500"
                />
              </div>
              <button
                type="submit"
                disabled={loading}
                className="w-full py-2.5 rounded-lg bg-stone-900 dark:bg-stone-100 text-white dark:text-stone-900 text-sm font-medium hover:opacity-90 transition-opacity cursor-pointer"
              >
                {loading ? 'Signing in...' : 'Continue with Google'}
              </button>
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
