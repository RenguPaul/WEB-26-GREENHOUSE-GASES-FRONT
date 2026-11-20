
import { useEffect } from 'react';

import {
  BrowserRouter,
  Navigate,
  Route,
  Routes,
  useLocation,
} from 'react-router-dom';

import { BottomNav } from './components/BottomNav';

import { AddPage } from './pages/AddPage';
import { AuthPage } from './pages/AuthPage';
import { CatalogPage } from './pages/CatalogPage';
import { FeedPage } from './pages/FeedPage';


function AppFrame() {
  const location = useLocation();

  const isFeed = location.pathname === '/';
  const isAuth = location.pathname === '/auth';

  useEffect(() => {
    window.scrollTo({
      top: 0,
      behavior: 'auto',
    });
  }, [location.pathname]);

  return (
    <div
      className={`phone-screen${
        isFeed ? '' : ' light-screen'
      }`}
    >
      <Routes>
        <Route
          path="/"
          element={<FeedPage />}
        />

        <Route
          path="/catalog"
          element={<CatalogPage />}
        />

        <Route
          path="/add"
          element={<AddPage />}
        />

        <Route
          path="/auth"
          element={<AuthPage />}
        />

        <Route
          path="*"
          element={<Navigate to="/" replace />}
        />
      </Routes>

      {!isAuth && <BottomNav />}
    </div>
  );
}


export default function App() {
  return (
    <BrowserRouter>
      <AppFrame />
    </BrowserRouter>
  );
}
