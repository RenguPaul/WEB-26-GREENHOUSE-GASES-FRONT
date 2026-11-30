
import { useState, type FormEvent } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';

import { useAppDispatch } from '../app/hooks';
import {
  loginRequest,
  registerRequest,
} from '../features/auth/authApi';
import { loginSuccess } from '../features/auth/authSlice';
import { clearGases } from '../features/gases/gasesSlice';

const IS_PAGES_DEMO = import.meta.env.MODE === 'pages';

export function AuthPage() {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const location = useLocation();

  const [isRegister, setIsRegister] = useState(false);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const returnTo =
    (location.state as { returnTo?: string } | null)
      ?.returnTo || '/';

  const submit = async (
    event: FormEvent<HTMLFormElement>,
  ) => {
    event.preventDefault();

    setError('');

    if (IS_PAGES_DEMO) {
      setError(
        'В демонстрационной версии GitHub Pages авторизация недоступна. Запустите локальную версию вместе с backend.',
      );
      return;
    }

    setLoading(true);

    try {
      if (isRegister) {
        await registerRequest(username.trim(), password);
      }

      const user = await loginRequest(
        username.trim(),
        password,
      );

      dispatch(loginSuccess(user));
      dispatch(clearGases());

      navigate(returnTo, { replace: true });
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Не удалось выполнить запрос',
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="add-content">
      <header className="page-header">
        <div className="page-header-content">
          <div className="page-label">GREENHOUSE GASES</div>
          <h1>{isRegister ? 'Регистрация' : 'Вход'}</h1>
        </div>
      </header>

      <section className="form-section">
        <h2>
          {isRegister
            ? 'Создание аккаунта'
            : 'Войдите в свой аккаунт'}
        </h2>

        {IS_PAGES_DEMO && (
          <p className="form-notice" role="status">
            Демонстрационный режим. Для регистрации и входа
            используйте локальную версию приложения с backend.
          </p>
        )}

        {error && (
          <p className="form-notice error-notice" role="alert">
            {error}
          </p>
        )}

        <form onSubmit={submit}>
          <label className="field-label" htmlFor="username">
            Имя пользователя
          </label>

          <input
            id="username"
            className="field-input"
            type="text"
            value={username}
            onChange={(event) =>
              setUsername(event.target.value)
            }
            minLength={3}
            maxLength={255}
            autoComplete="username"
            required
          />

          <label className="field-label" htmlFor="password">
            Пароль
          </label>

          <input
            id="password"
            className="field-input"
            type="password"
            value={password}
            onChange={(event) =>
              setPassword(event.target.value)
            }
            minLength={isRegister ? 8 : 1}
            maxLength={128}
            autoComplete={
              isRegister ? 'new-password' : 'current-password'
            }
            required
          />

          <button
            className="primary-button"
            type="submit"
            disabled={loading}
          >
            {loading
              ? 'Подождите...'
              : isRegister
                ? 'Зарегистрироваться'
                : 'Войти'}
          </button>
        </form>

        <button
          type="button"
          className="auth-switch"
          onClick={() => {
            setIsRegister((value) => !value);
            setError('');
          }}
        >
          {isRegister
            ? 'Уже есть аккаунт? Войти'
            : 'Нет аккаунта? Зарегистрироваться'}
        </button>

        <p>
          <Link to="/">Вернуться в ленту</Link>
        </p>
      </section>
    </main>
  );
}
