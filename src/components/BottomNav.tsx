
import { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';

import { useAppDispatch, useAppSelector } from '../app/hooks';

import { logoutRequest } from '../features/auth/authApi';
import { logoutSuccess } from '../features/auth/authSlice';

import { resetFilters } from '../features/filters/filterSlice';
import { clearGases } from '../features/gases/gasesSlice';

import { BusyOverlay } from './BusyOverlay';


export function BottomNav() {
  const user = useAppSelector((s) => s.auth.user);

  const dispatch = useAppDispatch();
  const navigate = useNavigate();

  const [leaving, setLeaving] = useState(false);

  const leave = async () => {
    if (leaving) {
      return;
    }

    setLeaving(true);

    try {
      await logoutRequest();
    } catch {
      // Даже если серверный выход завершился ошибкой,
      // локально возвращаем приложение в состояние гостя.
    }

    dispatch(logoutSuccess());
    dispatch(resetFilters());
    dispatch(clearGases());

    navigate('/');

    setLeaving(false);
  };

  return (
    <>
      <BusyOverlay show={leaving} />

      <nav
        className="bottom-nav"
        aria-label="Основная навигация"
      >
        <NavLink
          to="/"
          end
          className={({ isActive }) =>
            `nav-item${isActive ? ' active' : ''}`
          }
        >
          <span className="nav-icon">⌂</span>
          <span className="nav-label">Лента</span>
        </NavLink>

        <NavLink
          to="/add"
          className={({ isActive }) =>
            `nav-item${isActive ? ' active' : ''}`
          }
        >
          <span className="nav-icon">＋</span>
          <span className="nav-label">Заявка</span>
        </NavLink>

        <NavLink
          to="/catalog"
          className={({ isActive }) =>
            `nav-item${isActive ? ' active' : ''}`
          }
        >
          <span className="nav-icon">▦</span>
          <span className="nav-label">Каталог</span>
        </NavLink>

        {user ? (
          <button
            type="button"
            className="nav-item nav-button"
            onClick={leave}
            disabled={leaving}
          >
            <span className="nav-icon">↪</span>
            <span className="nav-label">Выход</span>
          </button>
        ) : (
          <NavLink
            to="/auth"
            className={({ isActive }) =>
              `nav-item${isActive ? ' active' : ''}`
            }
          >
            <span className="nav-icon">⇥</span>
            <span className="nav-label">Войти</span>
          </NavLink>
        )}
      </nav>
    </>
  );
}
