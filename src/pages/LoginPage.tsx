import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAppDispatch } from '../app/hooks';
import { loginRequest, registerRequest } from '../features/auth/authApi';
import { loginSuccess } from '../features/auth/authSlice';
import { BusyOverlay } from '../components/BusyOverlay';
import { clearGases } from '../features/gases/gasesSlice';

export function LoginPage() {
  const dispatch = useAppDispatch(); const navigate = useNavigate();
  const [username,setUsername]=useState(''); const [password,setPassword]=useState(''); const [register,setRegister]=useState(false); const [loading,setLoading]=useState(false); const [error,setError]=useState('');
  const submit = async (e:FormEvent) => { e.preventDefault(); setLoading(true); setError(''); try {
    if (register) await registerRequest(username,password);
    const user = await loginRequest(username,password);
    dispatch(loginSuccess(user)); dispatch(clearGases()); navigate('/');
  } catch (err) { setError(err instanceof Error ? err.message : 'Не удалось выполнить запрос'); }
  finally { setLoading(false); } };
  return <><BusyOverlay show={loading} /><header className="page-header"><div><div className="page-label">GREENHOUSE GASES</div><h1>{register ? 'Регистрация' : 'Вход'}</h1></div><div className="status-badge">гость</div></header>
    <main className="add-content auth-content"><div className="auth-intro">{register ? 'Создайте учётную запись, чтобы публиковать записи о парниковых газах.' : 'Войдите, чтобы ставить лайки, добавлять и удалять собственные записи.'}</div>
      {error && <p className="error-note">{error}</p>}
      <form onSubmit={submit}>
        <label className="field-label" htmlFor="username">Имя пользователя</label><input id="username" className="field-input" autoComplete="username" value={username} onChange={(e)=>setUsername(e.target.value)} minLength={register?3:1} required />
        <label className="field-label" htmlFor="password">Пароль</label><input id="password" className="field-input" type="password" autoComplete={register?'new-password':'current-password'} value={password} onChange={(e)=>setPassword(e.target.value)} minLength={register?8:1} required />
        <button className="primary-button auth-submit" type="submit" disabled={loading}>{loading ? 'Подождите…' : register ? 'Зарегистрироваться и войти' : 'Войти'}</button>
      </form>
      <button className="link-button" type="button" onClick={()=>{setRegister(!register);setError('');}}>{register ? 'Уже есть аккаунт? Войти' : 'Нет аккаунта? Зарегистрироваться'}</button>
      <p className="auth-footnote">Сессия хранится на сервере Redis, идентификатор сессии устанавливается в HttpOnly cookie <code>greenhouse_session</code>.</p>
    </main></>;
}
