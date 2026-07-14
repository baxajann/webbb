import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Truck, Lock, User, Eye, EyeOff, AlertCircle, Mail, CheckCircle, ArrowLeft } from 'lucide-react';
import { useAuthStore } from '@/store/auth.store';
import { useThemeStore } from '@/store/theme.store';
import toast from 'react-hot-toast';

type Mode = 'login' | 'register';

const LoginPage: React.FC = () => {
  const [mode, setMode] = useState<Mode>('login');
  const [showPass, setShowPass] = useState(false);
  const [showConfirmPass, setShowConfirmPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Login fields
  const [loginUsername, setLoginUsername] = useState('');
  const [loginPassword, setLoginPassword] = useState('');

  // Register fields
  const [regFullName, setRegFullName] = useState('');
  const [regUsername, setRegUsername] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [regConfirmPassword, setRegConfirmPassword] = useState('');

  const { login, register } = useAuthStore();
  const { theme, toggleTheme } = useThemeStore();
  const navigate = useNavigate();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!loginUsername || !loginPassword) { setError('Заполните все поля'); return; }
    setLoading(true); setError('');
    try {
      await login(loginUsername, loginPassword);
      toast.success('Добро пожаловать!');
      navigate('/');
    } catch (err) {
      setError((err as Error).message || 'Ошибка авторизации');
    } finally { setLoading(false); }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!regFullName || !regUsername || !regEmail || !regPassword) { setError('Заполните все поля'); return; }
    if (regPassword !== regConfirmPassword) { setError('Пароли не совпадают'); return; }
    if (regPassword.length < 6) { setError('Пароль должен быть не менее 6 символов'); return; }
    setLoading(true); setError('');
    try {
      await register({ fullName: regFullName, username: regUsername, email: regEmail, password: regPassword, role: 'dispatcher' });
      toast.success('Аккаунт создан! Добро пожаловать!');
      navigate('/');
    } catch (err) {
      setError((err as Error).message || 'Ошибка регистрации');
    } finally { setLoading(false); }
  };

  const switchMode = (newMode: Mode) => {
    setMode(newMode);
    setError('');
    setShowPass(false);
    setShowConfirmPass(false);
  };

  const passwordStrength = (pw: string) => {
    if (!pw) return null;
    if (pw.length < 6) return { label: 'Слабый', color: '#ef4444', width: '25%' };
    if (pw.length < 8) return { label: 'Средний', color: '#f59e0b', width: '55%' };
    if (/[A-Z]/.test(pw) && /[0-9]/.test(pw)) return { label: 'Сильный', color: '#10b981', width: '100%' };
    return { label: 'Хороший', color: '#3b82f6', width: '75%' };
  };

  const pwStrength = passwordStrength(regPassword);

  return (
    <div className="login-page">
      {/* Background grid */}
      <div style={{ position: 'fixed', inset: 0, backgroundImage: 'linear-gradient(rgba(59,130,246,0.04) 1px, transparent 1px), linear-gradient(90deg, rgba(59,130,246,0.04) 1px, transparent 1px)', backgroundSize: '40px 40px', pointerEvents: 'none' }} />

      {/* Theme toggle top right */}
      <button
        onClick={toggleTheme}
        style={{
          position: 'fixed', top: 16, right: 16, zIndex: 100,
          width: 44, height: 44, borderRadius: 12,
          background: 'var(--bg-card)', border: '1px solid var(--border-primary)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          cursor: 'pointer', fontSize: '1.1rem', transition: 'all 0.2s',
          boxShadow: 'var(--shadow-card)',
        }}
        title={theme === 'dark' ? 'Включить светлую тему' : 'Включить тёмную тему'}
      >
        {theme === 'dark' ? '☀️' : '🌙'}
      </button>

      <div className="login-card" style={{ maxWidth: mode === 'register' ? 480 : 420 }}>
        {/* Logo */}
        <div style={{ textAlign: 'center', marginBottom: '1.75rem' }}>
          <div style={{ width: 60, height: 60, borderRadius: 16, background: 'linear-gradient(135deg, #1d4ed8, #7c3aed)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 0.875rem', boxShadow: '0 8px 32px rgba(59,130,246,0.4)' }}>
            <Truck size={26} color="white" />
          </div>
          <h1 style={{ fontSize: '1.375rem', fontWeight: 800, letterSpacing: '-0.03em', marginBottom: '0.25rem' }}>
            ДиспетчерЦентр
          </h1>
          <p style={{ fontSize: '0.775rem', color: 'var(--text-muted)' }}>
            {mode === 'login' ? 'Войдите в свой аккаунт' : 'Создайте новый аккаунт диспетчера'}
          </p>
        </div>

        {/* Mode Tabs */}
        <div style={{ display: 'flex', background: 'var(--bg-secondary)', borderRadius: 10, padding: 4, marginBottom: '1.25rem', border: '1px solid var(--border-secondary)' }}>
          {(['login', 'register'] as Mode[]).map(m => (
            <button
              key={m}
              type="button"
              onClick={() => switchMode(m)}
              style={{
                flex: 1, padding: '0.5rem', borderRadius: 7, border: 'none', cursor: 'pointer',
                fontSize: '0.825rem', fontWeight: 600, transition: 'all 0.2s',
                background: mode === m ? 'var(--bg-card)' : 'transparent',
                color: mode === m ? 'var(--text-primary)' : 'var(--text-muted)',
                boxShadow: mode === m ? 'var(--shadow-card)' : 'none',
              }}
            >
              {m === 'login' ? '🔑 Вход' : '✨ Регистрация'}
            </button>
          ))}
        </div>

        {/* LOGIN FORM */}
        {mode === 'login' && (
          <form onSubmit={handleLogin} style={{ display: 'flex', flexDirection: 'column', gap: '0.875rem' }}>
            <div>
              <label className="form-label">Логин</label>
              <div style={{ position: 'relative' }}>
                <User size={14} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)', pointerEvents: 'none' }} />
                <input className="form-input" style={{ paddingLeft: '2.25rem' }} type="text" placeholder="admin / dispatcher1" value={loginUsername} onChange={e => { setLoginUsername(e.target.value); setError(''); }} autoFocus autoComplete="username" />
              </div>
            </div>
            <div>
              <label className="form-label">Пароль</label>
              <div style={{ position: 'relative' }}>
                <Lock size={14} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)', pointerEvents: 'none' }} />
                <input className="form-input" style={{ paddingLeft: '2.25rem', paddingRight: '2.5rem' }} type={showPass ? 'text' : 'password'} placeholder="Введите пароль" value={loginPassword} onChange={e => { setLoginPassword(e.target.value); setError(''); }} autoComplete="current-password" />
                <button type="button" onClick={() => setShowPass(s => !s)} style={{ position: 'absolute', right: 10, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', padding: 4 }}>
                  {showPass ? <EyeOff size={14} /> : <Eye size={14} />}
                </button>
              </div>
            </div>

            {error && (
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '0.625rem', background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.3)', borderRadius: 8, color: '#f87171', fontSize: '0.8rem' }}>
                <AlertCircle size={14} />{error}
              </div>
            )}

            <button type="submit" className="btn btn-primary btn-lg" style={{ width: '100%', justifyContent: 'center', marginTop: 4 }} disabled={loading}>
              {loading ? <span className="spinner" style={{ marginRight: 6 }} /> : null}
              {loading ? 'Выполняется вход...' : 'Войти в систему'}
            </button>

            {/* Demo Credentials */}
            <div style={{ padding: '0.875rem', background: 'rgba(59,130,246,0.06)', border: '1px solid rgba(59,130,246,0.15)', borderRadius: 10, fontSize: '0.74rem' }}>
              <p style={{ color: 'var(--text-muted)', marginBottom: '0.5rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', fontSize: '0.65rem' }}>🔑 Тестовые аккаунты</p>
              {[
                { icon: '👑', user: 'admin', pw: 'admin123', label: 'Администратор' },
                { icon: '🎯', user: 'dispatcher1', pw: 'dispatcher123', label: 'Диспетчер' },
              ].map(acc => (
                <div key={acc.user} onClick={() => { setLoginUsername(acc.user); setLoginPassword(acc.pw); }} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', color: 'var(--text-secondary)', marginBottom: 4, cursor: 'pointer', padding: '4px 6px', borderRadius: 6, transition: 'background 0.15s' }}
                  onMouseEnter={e => (e.currentTarget.style.background = 'rgba(59,130,246,0.08)')}
                  onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}
                >
                  <span>{acc.icon} <strong style={{ fontFamily: 'monospace' }}>{acc.user}</strong> <span style={{ color: 'var(--text-muted)', fontSize: '0.65rem' }}>({acc.label})</span></span>
                  <span style={{ fontFamily: 'monospace', color: 'var(--text-muted)', fontSize: '0.7rem' }}>{acc.pw}</span>
                </div>
              ))}
              <p style={{ color: 'var(--text-muted)', fontSize: '0.65rem', marginTop: 4, textAlign: 'center' }}>Нажмите на строку чтобы заполнить</p>
            </div>
          </form>
        )}

        {/* REGISTER FORM */}
        {mode === 'register' && (
          <form onSubmit={handleRegister} style={{ display: 'flex', flexDirection: 'column', gap: '0.875rem' }}>
            <div>
              <label className="form-label">Полное имя *</label>
              <div style={{ position: 'relative' }}>
                <User size={14} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)', pointerEvents: 'none' }} />
                <input className="form-input" style={{ paddingLeft: '2.25rem' }} type="text" placeholder="Иванов Иван Иванович" value={regFullName} onChange={e => { setRegFullName(e.target.value); setError(''); }} autoFocus autoComplete="name" required />
              </div>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
              <div>
                <label className="form-label">Логин *</label>
                <input className="form-input mono" type="text" placeholder="ivan_ivanov" value={regUsername} onChange={e => { setRegUsername(e.target.value.toLowerCase().replace(/\s/g, '')); setError(''); }} autoComplete="username" required />
              </div>
              <div>
                <label className="form-label">Email *</label>
                <div style={{ position: 'relative' }}>
                  <Mail size={14} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)', pointerEvents: 'none' }} />
                  <input className="form-input" style={{ paddingLeft: '2.25rem' }} type="email" placeholder="ivan@mail.uz" value={regEmail} onChange={e => { setRegEmail(e.target.value); setError(''); }} autoComplete="email" required />
                </div>
              </div>
            </div>
            <div>
              <label className="form-label">Пароль *</label>
              <div style={{ position: 'relative' }}>
                <Lock size={14} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)', pointerEvents: 'none' }} />
                <input className="form-input" style={{ paddingLeft: '2.25rem', paddingRight: '2.5rem' }} type={showPass ? 'text' : 'password'} placeholder="Минимум 6 символов" value={regPassword} onChange={e => { setRegPassword(e.target.value); setError(''); }} required />
                <button type="button" onClick={() => setShowPass(s => !s)} style={{ position: 'absolute', right: 10, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', padding: 4 }}>
                  {showPass ? <EyeOff size={14} /> : <Eye size={14} />}
                </button>
              </div>
              {/* Password strength */}
              {pwStrength && (
                <div style={{ marginTop: 6 }}>
                  <div style={{ height: 3, background: 'var(--bg-elevated)', borderRadius: 2, overflow: 'hidden' }}>
                    <div style={{ height: '100%', width: pwStrength.width, background: pwStrength.color, borderRadius: 2, transition: 'all 0.3s' }} />
                  </div>
                  <span style={{ fontSize: '0.68rem', color: pwStrength.color, marginTop: 2, display: 'block' }}>{pwStrength.label}</span>
                </div>
              )}
            </div>
            <div>
              <label className="form-label">Подтвердите пароль *</label>
              <div style={{ position: 'relative' }}>
                <Lock size={14} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)', pointerEvents: 'none' }} />
                <input className="form-input" style={{ paddingLeft: '2.25rem', paddingRight: '2.5rem', borderColor: regConfirmPassword && regConfirmPassword !== regPassword ? 'rgba(239,68,68,0.5)' : '' }} type={showConfirmPass ? 'text' : 'password'} placeholder="Повторите пароль" value={regConfirmPassword} onChange={e => { setRegConfirmPassword(e.target.value); setError(''); }} required />
                <button type="button" onClick={() => setShowConfirmPass(s => !s)} style={{ position: 'absolute', right: 10, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', padding: 4 }}>
                  {showConfirmPass ? <EyeOff size={14} /> : <Eye size={14} />}
                </button>
              </div>
              {regConfirmPassword && regConfirmPassword === regPassword && (
                <div style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: '0.7rem', color: '#34d399', marginTop: 4 }}>
                  <CheckCircle size={11} /> Пароли совпадают
                </div>
              )}
            </div>

            {/* Role note */}
            <div style={{ padding: '0.625rem 0.875rem', background: 'rgba(139,92,246,0.08)', border: '1px solid rgba(139,92,246,0.2)', borderRadius: 8, fontSize: '0.775rem', color: 'var(--text-secondary)' }}>
              <span style={{ color: '#a78bfa', fontWeight: 600 }}>ℹ️ Роль:</span> Новые пользователи регистрируются как <strong>Диспетчеры</strong>. Права Администратора назначаются вручную.
            </div>

            {error && (
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '0.625rem', background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.3)', borderRadius: 8, color: '#f87171', fontSize: '0.8rem' }}>
                <AlertCircle size={14} />{error}
              </div>
            )}

            <button type="submit" className="btn btn-primary btn-lg" style={{ width: '100%', justifyContent: 'center', marginTop: 4 }} disabled={loading}>
              {loading ? <span className="spinner" style={{ marginRight: 6 }} /> : null}
              {loading ? 'Создание аккаунта...' : '✨ Создать аккаунт'}
            </button>
          </form>
        )}

        <p style={{ textAlign: 'center', fontSize: '0.7rem', color: 'var(--text-muted)', marginTop: '1.25rem' }}>
          © 2025 ДиспетчерЦентр · BMI Loyiha · v2.0
        </p>
      </div>
    </div>
  );
};

export default LoginPage;
