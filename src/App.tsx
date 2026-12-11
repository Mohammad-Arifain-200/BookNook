import { MotionConfig } from 'motion/react';
import { useEffect } from 'react';
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom';
import { AdminRoute } from './components/AdminRoute';
import { Footer } from './components/Footer';
import { Navbar } from './components/Navbar';
import { ProtectedRoute } from './components/ProtectedRoute';
import { AuthProvider } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import { ToastProvider } from './context/ToastContext';
import { AddBookPage } from './pages/AddBookPage';
import { AdminPage } from './pages/AdminPage';
import { AllBooksPage } from './pages/AllBooksPage';
import { BookDetailsPage } from './pages/BookDetailsPage';
import { HomePage } from './pages/HomePage';
import { LoginPage } from './pages/LoginPage';
import { MyBooksPage } from './pages/MyBooksPage';
import { MyBorrowsPage } from './pages/MyBorrowsPage';
import { NotFoundPage } from './pages/NotFoundPage';
import { ProfilePage } from './pages/ProfilePage';
import { RegisterPage } from './pages/RegisterPage';

function ScrollToTop() {
  const { pathname, search } = useLocation();

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    document.documentElement.scrollTop = 0;
    document.body.scrollTop = 0;
  }, [pathname, search]);

  return null;
}

export default function App() {
  return (
    <MotionConfig reducedMotion="never">
      <ThemeProvider>
        <ToastProvider>
          <AuthProvider>
            <BrowserRouter>
              <ScrollToTop />
              <div className="min-h-screen w-full max-w-full flex flex-col overflow-x-clip bg-[#FAF6F0] dark:bg-[#12100E] text-stone-900 dark:text-stone-100">
              <Navbar />
              <main className="flex-1 min-w-0 w-full">
                <Routes>
                  {/* Public Routes */}
                  <Route path="/" element={<HomePage />} />
                  <Route path="/books" element={<AllBooksPage />} />
                  <Route path="/login" element={<LoginPage />} />
                  <Route path="/register" element={<RegisterPage />} />

                  {/* Private Routes */}
                  <Route
                    path="/books/:id"
                    element={
                      <ProtectedRoute>
                        <BookDetailsPage />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/add-book"
                    element={
                      <ProtectedRoute>
                        <AddBookPage />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/my-books"
                    element={
                      <ProtectedRoute>
                        <MyBooksPage />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/my-borrows"
                    element={
                      <ProtectedRoute>
                        <MyBorrowsPage />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/profile"
                    element={
                      <ProtectedRoute>
                        <ProfilePage />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/admin"
                    element={
                      <AdminRoute>
                        <AdminPage />
                      </AdminRoute>
                    }
                  />

                  {/* Custom 404 */}
                  <Route path="*" element={<NotFoundPage />} />
                </Routes>
              </main>
                <Footer />
              </div>
            </BrowserRouter>
          </AuthProvider>
        </ToastProvider>
      </ThemeProvider>
    </MotionConfig>
  );
}
