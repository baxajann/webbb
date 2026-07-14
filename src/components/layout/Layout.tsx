import React from 'react';
import { Outlet, NavLink, useLocation, Link } from 'react-router-dom';
import {
  LayoutDashboard, Truck, Users, ClipboardList, Route,
  BarChart3, UserCog, LogOut, Sun, Moon, UserCircle,
} from 'lucide-react';
import { useAuthStore } from '@/store/auth.store';
import { useThemeStore } from '@/store/theme.store';

const NAV_ITEMS = [
  { to: '/', icon: LayoutDashboard, label: 'Дашборд', end: true },
  { to: '/vehicles', icon: Truck, label: 'Автопарк' },
  { to: '/drivers', icon: Users, label: 'Водители' },
  { to: '/orders', icon: ClipboardList, label: 'Заявки' },
  { to: '/trips', icon: Route, label: 'Рейсы' },
  { to: '/reports', icon: BarChart3, label: 'Аналитика' },
  { to: '/users', icon: UserCog, label: 'Пользователи' },
];

const ClockWidget: React.FC = () => {
  const [time, setTime] = React.useState(new Date());
  React.useEffect(() => {
    const t = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(t);
  }, []);
  return (
    <span className="header-time">
      {time.toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
    </span>
  );
};

const PAGE_TITLES: Record<string, string> = {
  '/': 'Главный дашборд',
  '/vehicles': 'Управление автопарком',
  '/drivers': 'Водительский состав',
  '/orders': 'Заявки на перевозку',
  '/trips': 'Управление рейсами',
  '/reports': 'Аналитика и отчёты',
  '/users': 'Пользователи системы',
  '/profile': 'Профиль пользователя',
};

const Layout: React.FC = () => {
  const { user, logout } = useAuthStore();
  const { theme, toggleTheme } = useThemeStore();
  const location = useLocation();
  const pageTitle = PAGE_TITLES[location.pathname] || 'Диспетчерский пункт';

  const savedAvatarIdx = parseInt(localStorage.getItem(`dispatch_avatar_${user?.id}`) || '0');
  const AVATAR_GRADIENTS = [
    'linear-gradient(135deg, #1d4ed8, #7c3aed)',
    'linear-gradient(135deg, #065f46, #0d9488)',
    'linear-gradient(135deg, #7c2d12, #ea580c)',
    'linear-gradient(135deg, #831843, #e11d48)',
    'linear-gradient(135deg, #1e3a5f, #0284c7)',
    'linear-gradient(135deg, #3b0764, #a21caf)',
  ];
  const avatarGradient = AVATAR_GRADIENTS[savedAvatarIdx] || AVATAR_GRADIENTS[0];

  const userInitials = user?.fullName
    .split(' ')
    .map(n => n[0])
    .slice(0, 2)
    .join('')
    .toUpperCase() || 'U';

  return (
    <div className="app-layout">
      {/* Sidebar */}
      <aside className="app-sidebar">
        {/* Logo */}
        <div className="sidebar-logo">
          <div className="sidebar-logo-icon">
            <Truck size={20} color="white" />
          </div>
          <div className="sidebar-logo-text">
            <div className="sidebar-logo-title">ДиспетчерЦентр</div>
            <div className="sidebar-logo-sub">Transport Management</div>
          </div>
        </div>

        {/* Navigation */}
        <nav className="sidebar-nav">
          <div className="sidebar-section-label">Навигация</div>

          {NAV_ITEMS.map(({ to, icon: Icon, label, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
            >
              <Icon size={17} className="sidebar-link-icon" />
              {label}
            </NavLink>
          ))}
        </nav>

        {/* Footer: User */}
        <div className="sidebar-footer">
          {/* Theme toggle */}
          <button
            onClick={toggleTheme}
            style={{
              display: 'flex', alignItems: 'center', gap: '0.625rem',
              width: '100%', padding: '0.5rem 0.625rem',
              background: 'transparent', border: '1px solid var(--border-secondary)',
              borderRadius: 8, cursor: 'pointer', color: 'var(--text-muted)',
              fontSize: '0.78rem', fontWeight: 500, marginBottom: '0.5rem',
              transition: 'all 0.2s',
            }}
            onMouseEnter={e => { e.currentTarget.style.background = 'rgba(59,130,246,0.08)'; e.currentTarget.style.color = 'var(--text-secondary)'; }}
            onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = 'var(--text-muted)'; }}
          >
            {theme === 'dark' ? <Sun size={14} style={{ color: '#fbbf24' }} /> : <Moon size={14} style={{ color: '#a78bfa' }} />}
            {theme === 'dark' ? 'Светлая тема' : 'Тёмная тема'}
          </button>

          {/* User info */}
          <Link
            to="/profile"
            style={{ display: 'flex', alignItems: 'center', gap: '0.625rem', padding: '0.625rem', borderRadius: 8, cursor: 'pointer', border: '1px solid transparent', textDecoration: 'none', transition: 'all 0.2s' }}
            onMouseEnter={e => { e.currentTarget.style.background = 'rgba(59,130,246,0.08)'; e.currentTarget.style.borderColor = 'var(--border-secondary)'; }}
            onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.borderColor = 'transparent'; }}
          >
            <div style={{ width: 32, height: 32, borderRadius: 8, background: avatarGradient, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.75rem', fontWeight: 700, color: 'white', flexShrink: 0 }}>
              {userInitials}
            </div>
            <div style={{ minWidth: 0, flex: 1 }}>
              <div style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-primary)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{user?.fullName}</div>
              <div style={{ fontSize: '0.65rem', color: 'var(--text-muted)', fontWeight: 500 }}>{user?.role === 'admin' ? 'Администратор' : 'Диспетчер'}</div>
            </div>
            <UserCircle size={14} style={{ color: 'var(--text-muted)', flexShrink: 0 }} />
          </Link>

          {/* Logout */}
          <button
            onClick={logout}
            style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', width: '100%', marginTop: '0.375rem', padding: '0.5rem 0.625rem', background: 'transparent', border: '1px solid rgba(239,68,68,0.15)', borderRadius: 8, cursor: 'pointer', color: 'var(--text-muted)', fontSize: '0.78rem', fontWeight: 500, transition: 'all 0.2s' }}
            onMouseEnter={e => { e.currentTarget.style.background = 'rgba(239,68,68,0.08)'; e.currentTarget.style.color = '#f87171'; e.currentTarget.style.borderColor = 'rgba(239,68,68,0.3)'; }}
            onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = 'var(--text-muted)'; e.currentTarget.style.borderColor = 'rgba(239,68,68,0.15)'; }}
          >
            <LogOut size={13} />
            Выйти из системы
          </button>
        </div>
      </aside>

      {/* Main Area */}
      <div className="app-main">
        {/* Header */}
        <header className="app-header">
          <div className="header-breadcrumb">
            <Route size={16} style={{ color: 'var(--text-muted)' }} />
            <span style={{ color: 'var(--text-muted)' }}>/</span>
            <span>{pageTitle}</span>
          </div>

          <div style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <ClockWidget />

            {/* Theme toggle in header */}
            <button
              onClick={toggleTheme}
              style={{ width: 34, height: 34, borderRadius: 9, background: 'var(--bg-card)', border: '1px solid var(--border-secondary)', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', fontSize: '0.9rem', transition: 'all 0.2s' }}
              title={theme === 'dark' ? 'Светлая тема' : 'Тёмная тема'}
            >
              {theme === 'dark' ? '☀️' : '🌙'}
            </button>

            {/* Avatar link to profile */}
            <Link
              to="/profile"
              style={{ width: 34, height: 34, borderRadius: 9, background: avatarGradient, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.7rem', fontWeight: 700, color: 'white', cursor: 'pointer', border: '1px solid rgba(59,130,246,0.3)', textDecoration: 'none', transition: 'all 0.2s', boxShadow: '0 2px 8px rgba(59,130,246,0.2)' }}
              title={`Профиль: ${user?.fullName}`}
              onMouseEnter={e => { (e.currentTarget as HTMLElement).style.transform = 'scale(1.08)'; }}
              onMouseLeave={e => { (e.currentTarget as HTMLElement).style.transform = 'scale(1)'; }}
            >
              {userInitials}
            </Link>
          </div>
        </header>

        {/* Page Content */}
        <main className="app-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default Layout;
