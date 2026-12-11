import { BookOpen, Mail, MapPin, Phone } from 'lucide-react';
import { Link } from 'react-router-dom';

export function Footer() {
  return (
    <footer className="border-t border-stone-200/80 dark:border-stone-800/80 bg-[#F4EFE7] dark:bg-[#161310] text-stone-700 dark:text-stone-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10">
          {/* Brand Summary */}
          <div className="md:col-span-5 space-y-4">
            <Link to="/" className="inline-flex items-center gap-2.5">
              <span className="w-8 h-8 rounded-lg bg-[#7C2D12] dark:bg-amber-600 text-white flex items-center justify-center">
                <BookOpen className="w-4 h-4" />
              </span>
              <span className="font-serif text-2xl font-semibold tracking-tight text-stone-900 dark:text-stone-100">
                BookNook
              </span>
            </Link>
            <p className="text-sm leading-relaxed text-stone-600 dark:text-stone-400 max-w-sm">
              A quiet neighborhood online library where readers share personal shelves—add a book,
              borrow a volume for a few days, and return it for the next reader.
            </p>
          </div>

          {/* Quick Links */}
          <div className="md:col-span-3 space-y-3">
            <h4 className="text-xs font-semibold uppercase tracking-widest text-stone-500 dark:text-stone-400">
              Library
            </h4>
            <ul className="space-y-2 text-sm">
              <li>
                <Link to="/" className="hover:text-[#7C2D12] dark:hover:text-amber-400 transition-colors">
                  Home
                </Link>
              </li>
              <li>
                <Link to="/books" className="hover:text-[#7C2D12] dark:hover:text-amber-400 transition-colors">
                  All Books
                </Link>
              </li>
              <li>
                <Link to="/add-book" className="hover:text-[#7C2D12] dark:hover:text-amber-400 transition-colors">
                  Add a Book
                </Link>
              </li>
              <li>
                <Link to="/my-borrows" className="hover:text-[#7C2D12] dark:hover:text-amber-400 transition-colors">
                  My Borrows
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact & Social (with new X logo) */}
          <div className="md:col-span-4 space-y-3">
            <h4 className="text-xs font-semibold uppercase tracking-widest text-stone-500 dark:text-stone-400">
              Contact & Community
            </h4>
            <ul className="space-y-2.5 text-sm text-stone-600 dark:text-stone-400">
              <li className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-[#7C2D12] dark:text-amber-400 shrink-0" />
                <span>hello@booknook.library</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-[#7C2D12] dark:text-amber-400 shrink-0" />
                <span className="tabular-nums">+1 (555) 234-8910</span>
              </li>
              <li className="flex items-center gap-2.5">
                <MapPin className="w-4 h-4 text-[#7C2D12] dark:text-amber-400 shrink-0" />
                <span>42 Reading Lane, Study Hall</span>
              </li>
            </ul>

            <div className="pt-2 flex items-center gap-3">
              {/* New X Logo (not legacy Twitter bird) */}
              <a
                href="https://x.com"
                target="_blank"
                rel="noreferrer"
                aria-label="BookNook on X"
                className="w-9 h-9 rounded-lg border border-stone-300/80 dark:border-stone-700 flex items-center justify-center text-stone-700 dark:text-stone-300 hover:bg-stone-200/70 dark:hover:bg-stone-800 transition-colors"
              >
                <svg viewBox="0 0 24 24" aria-hidden="true" className="w-4 h-4 fill-current">
                  <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                </svg>
              </a>
              <a
                href="https://github.com"
                target="_blank"
                rel="noreferrer"
                aria-label="BookNook on GitHub"
                className="w-9 h-9 rounded-lg border border-stone-300/80 dark:border-stone-700 flex items-center justify-center text-stone-700 dark:text-stone-300 hover:bg-stone-200/70 dark:hover:bg-stone-800 transition-colors"
              >
                <svg viewBox="0 0 24 24" aria-hidden="true" className="w-4 h-4 fill-current">
                  <path d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z" />
                </svg>
              </a>
            </div>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-stone-300/60 dark:border-stone-800 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-stone-500 dark:text-stone-400">
          <p>© {new Date().getFullYear()} BookNook Community Library. All rights reserved.</p>
          <p>Add a book · Borrow a book · Return a book</p>
        </div>
      </div>
    </footer>
  );
}
