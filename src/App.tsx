import { useEffect } from 'react';
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom';
import { MotionConfig } from 'framer-motion';
import { ToastProvider } from './context/ToastContext';
import { HomePage } from './pages/HomePage';
import { BookPickupPage } from './pages/BookPickupPage';
import { AdminDashboardPage } from './pages/AdminDashboardPage';
import { TrackRequestPage } from './pages/TrackRequestPage';

function ScrollToTopOnRoute() {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    if (!hash) {
      window.scrollTo(0, 0);
    }
  }, [pathname, hash]);
  return null;
}

export function App() {
  return (
    <MotionConfig reducedMotion="user">
      <ToastProvider>
        <BrowserRouter>
          <ScrollToTopOnRoute />
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/book" element={<BookPickupPage />} />
            <Route path="/admin" element={<AdminDashboardPage />} />
            <Route path="/track" element={<TrackRequestPage />} />
            <Route path="*" element={<HomePage />} />
          </Routes>
        </BrowserRouter>
      </ToastProvider>
    </MotionConfig>
  );
}

export default App;
