import { BookOpen, Eye, EyeOff, Lock } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import loginStudyImg from '../assets/images/auth_login_study_1796752315834.jpg';
import { GoogleAuthModal } from '../components/GoogleAuthModal';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { useDocumentTitle } from '../hooks/useDocumentTitle';

export function LoginPage() {
  useDocumentTitle('Login');

  const { login, loginWithGoogle } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  const rawFrom = (location.state as { from?: string } | null)?.from;
  const destination =
    rawFrom && rawFrom !== '/login' && rawFrom !== '/register' ? rawFrom : '/';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [googleOpen, setGoogleOpen] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setFormError('');
    setSubmitting(true);
    try {
      const user = await login(email, password);
      showToast(`Welcome back, ${user.name}.`, 'success');
      navigate(destination, { replace: true });
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Invalid email or password.';
      setFormError(msg);
      showToast(msg, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleGoogleSelect = async (account: { name: string; email: string; photoUrl: string }) => {
    setSubmitting(true);
    try {
      const user = await loginWithGoogle(account);
      setGoogleOpen(false);
      showToast(`Signed in with Google as ${user.name}.`, 'success');
      navigate(destination, { replace: true });
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Google sign-in failed.';
      setFormError(msg);
      showToast(msg, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-[calc(100svh-4rem)] grid grid-cols-1 lg:grid-cols-2 bg-[#FAF6F0] dark:bg-[#14110F]">
      {/* Left Form Column */}
      <div className="flex flex-col justify-center px-5 py-10 sm:px-12 lg:px-16 xl:px-20">
        <div className="w-full max-w-md mx-auto">
          {/* BookNook Editorial Brand */}
          <Link to="/" className="inline-flex items-center gap-3 mb-8 group">
            <span className="w-10 h-10 rounded-xl bg-[#E87A14] text-white flex items-center justify-center shadow-sm">
              <BookOpen className="w-5 h-5" />
            </span>
            <div>
              <p className="font-serif text-2xl font-semibold text-stone-900 dark:text-stone-100 leading-none">
                BookNook
              </p>
              <p className="text-xs text-stone-500 dark:text-stone-400 mt-1">
                A Small Online Library
              </p>
            </div>
          </Link>

          <div className="mb-6">
            <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-stone-900 dark:text-stone-100">
              Welcome Back
            </h1>
            <p className="text-sm text-stone-600 dark:text-stone-400 mt-2">
              Enter your details to access your library · New here?{' '}
              <Link
                to="/register"
                state={{ from: destination }}
                className="font-semibold text-[#E87A14] hover:underline underline-offset-4"
              >
                Create Account
              </Link>
            </p>
          </div>

          {formError && (
            <div
              role="alert"
              className="mb-5 rounded-lg border border-red-200 dark:border-red-900/60 bg-red-50/80 dark:bg-red-950/30 px-4 py-3 text-sm text-red-800 dark:text-red-300"
            >
              {formError}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label
                htmlFor="login-email"
                className="block text-xs font-semibold text-stone-700 dark:text-stone-300 mb-1.5"
              >
                Email Address <span className="text-[#E87A14]">*</span>
              </label>
              <input
                id="login-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="example@email.com"
                className="w-full min-h-[44px] px-3.5 py-2.5 rounded-lg border border-stone-300 dark:border-stone-700 bg-white dark:bg-[#1B1815] text-sm text-stone-900 dark:text-stone-100 placeholder:text-stone-400 focus:outline-none focus:ring-2 focus:ring-[#E87A14]"
              />
            </div>

            <div>
              <label
                htmlFor="login-password"
                className="block text-xs font-semibold text-stone-700 dark:text-stone-300 mb-1.5"
              >
                Password <span className="text-[#E87A14]">*</span>
              </label>
              <div className="relative">
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="w-full min-h-[44px] pl-3.5 pr-11 py-2.5 rounded-lg border border-stone-300 dark:border-stone-700 bg-white dark:bg-[#1B1815] text-sm text-stone-900 dark:text-stone-100 placeholder:text-stone-400 focus:outline-none focus:ring-2 focus:ring-[#E87A14]"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-1.5 top-1/2 -translate-y-1/2 w-9 h-9 flex items-center justify-center text-stone-400 hover:text-stone-600 dark:hover:text-stone-200 cursor-pointer"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between text-xs pt-0.5">
              <label className="inline-flex items-center gap-2 text-stone-600 dark:text-stone-400 cursor-pointer select-none min-h-[36px]">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="w-4 h-4 rounded border-stone-300 text-[#E87A14] focus:ring-[#E87A14]"
                />
                Remember me for 30 days
              </label>
              <button
                type="button"
                onClick={() =>
                  showToast(
                    'Please contact your BookNook chapter coordinator or continue with Google.',
                    'info'
                  )
                }
                className="font-medium text-[#E87A14] hover:underline cursor-pointer min-h-[36px]"
              >
                Forgot Password?
              </button>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full min-h-[44px] py-2.5 rounded-lg bg-[#E87A14] hover:bg-[#cf6b0e] text-white text-sm font-semibold disabled:opacity-60 transition-colors cursor-pointer shadow-xs"
            >
              {submitting ? 'Signing in...' : 'Log In'}
            </button>
          </form>

          <div className="my-5 flex items-center gap-3">
            <div className="flex-1 h-px bg-stone-200 dark:bg-stone-800" />
            <span className="text-xs text-stone-500 dark:text-stone-400">Or continue with</span>
            <div className="flex-1 h-px bg-stone-200 dark:bg-stone-800" />
          </div>

          {/* Google Social Login */}
          <button
            type="button"
            onClick={() => setGoogleOpen(true)}
            className="w-full min-h-[44px] py-2.5 px-4 rounded-lg border border-stone-300 dark:border-stone-700 bg-white dark:bg-[#1E1A16] text-sm font-medium text-stone-800 dark:text-stone-100 hover:bg-stone-50 dark:hover:bg-stone-800 transition-colors flex items-center justify-center gap-2.5 cursor-pointer"
          >
            <svg viewBox="0 0 24 24" className="w-4 h-4" aria-hidden="true">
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
            Continue with Google
          </button>

          <p className="mt-6 flex items-center justify-center gap-1.5 text-xs text-stone-500 dark:text-stone-400">
            <Lock className="w-3 h-3" />
            Secure Member Session · BookNook Library
          </p>
        </div>
      </div>

      {/* Right Full-Bleed Editorial Study Photography */}
      <div className="hidden lg:block relative overflow-hidden">
        <img
          src={loginStudyImg}
          alt="Sunlit reading room with leather armchairs, wooden bookshelves, an open book, and a warm cup of coffee"
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-black/10"
        />
        <div className="relative h-full flex flex-col justify-end p-12 text-center text-white">
          <h2 className="font-serif text-4xl font-semibold tracking-tight drop-shadow-md">
            Welcome Back, Reader!
          </h2>
          <p className="text-base text-stone-200 mt-2 max-w-md mx-auto">
            Your reading journey resumes right where you left off.
          </p>
        </div>
      </div>

      <GoogleAuthModal
        open={googleOpen}
        loading={submitting}
        onClose={() => setGoogleOpen(false)}
        onSelectAccount={handleGoogleSelect}
      />
    </div>
  );
}
