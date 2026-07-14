import React from 'react';
import { usersDB } from '@/db';
import { UserCog, Shield, Clock } from 'lucide-react';
import { formatDate, fromNow } from '@/utils/format';
import type { User } from '@/types';

const DEMO_ROLES: Record<string, { label: string; color: string }> = {
  admin: { label: 'Администратор', color: '#a78bfa' },
  dispatcher: { label: 'Диспетчер', color: '#60a5fa' },
};

const UsersPage: React.FC = () => {
  const users = usersDB.getAll();

  return (
    <div className="space-y-5 animate-fade-in">
      <div>
        <h1 style={{ fontSize: '1.125rem', fontWeight: 800, color: 'var(--text-primary)' }}>Пользователи системы</h1>
        <p style={{ fontSize: '0.775rem', color: 'var(--text-muted)', marginTop: 2 }}>{users.length} зарегистрированных пользователей · Управление доступом</p>
      </div>

      {/* Info Banner */}
      <div style={{ padding: '1rem 1.25rem', background: 'rgba(59,130,246,0.07)', border: '1px solid rgba(59,130,246,0.2)', borderRadius: 12, fontSize: '0.825rem', color: 'var(--text-secondary)' }}>
        <span style={{ color: '#60a5fa', fontWeight: 700 }}>ℹ️ Информация:</span>{' '}
        Система поддерживает две роли: <strong>Администратор</strong> (полный доступ) и <strong>Диспетчер</strong> (управление рейсами и заявками).
        В учебной версии управление пользователями реализовано через данные в системе.
      </div>

      {/* Users Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '1rem' }}>
        {users.map((user: User) => {
          const roleInfo = DEMO_ROLES[user.role] || { label: user.role, color: '#60a5fa' };
          const initials = user.fullName.split(' ').map(n => n[0]).slice(0, 2).join('').toUpperCase();

          return (
            <div key={user.id} className="card card-body">
              <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.875rem' }}>
                {/* Avatar */}
                <div style={{ width: 56, height: 56, borderRadius: 13, background: 'linear-gradient(135deg, #1d4ed8, #7c3aed)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: '1rem', color: 'white', flexShrink: 0, boxShadow: '0 4px 15px rgba(59,130,246,0.3)' }}>
                  {initials}
                </div>

                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                    <p style={{ fontWeight: 700, color: 'var(--text-primary)', fontSize: '0.925rem' }}>{user.fullName}</p>
                    {/* Active badge */}
                    <span style={{ fontSize: '0.62rem', fontWeight: 700, padding: '1px 7px', borderRadius: 999, background: user.isActive ? 'rgba(16,185,129,0.12)' : 'rgba(239,68,68,0.12)', color: user.isActive ? '#34d399' : '#f87171', border: `1px solid ${user.isActive ? 'rgba(16,185,129,0.3)' : 'rgba(239,68,68,0.3)'}` }}>
                      {user.isActive ? '● Активен' : '● Неактивен'}
                    </span>
                  </div>

                  {/* Role */}
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 8 }}>
                    <Shield size={12} style={{ color: roleInfo.color }} />
                    <span style={{ fontSize: '0.78rem', fontWeight: 600, color: roleInfo.color }}>{roleInfo.label}</span>
                  </div>

                  {/* Details */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 4, fontSize: '0.775rem', color: 'var(--text-muted)' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                      <UserCog size={11} />
                      <span className="mono">@{user.username}</span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                      <span>✉️</span>
                      <span>{user.email}</span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                      <Clock size={11} />
                      <span>Создан: {formatDate(user.createdAt)}</span>
                    </div>
                    {user.lastLoginAt && (
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                        <span>🕐</span>
                        <span>Последний вход: {fromNow(user.lastLoginAt)}</span>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Permissions List */}
              <div style={{ marginTop: '0.875rem', paddingTop: '0.875rem', borderTop: '1px solid var(--border-secondary)' }}>
                <p style={{ fontSize: '0.68rem', fontWeight: 700, color: 'var(--text-muted)', letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: '0.5rem' }}>Разрешения</p>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4 }}>
                  {[
                    'Просмотр дашборда',
                    'Управление заявками',
                    'Управление рейсами',
                    ...(user.role === 'admin' ? ['Управление пользователями', 'Управление ТС', 'Управление водителями', 'Аналитика'] : ['Просмотр автопарка', 'Просмотр водителей']),
                  ].map(perm => (
                    <span key={perm} style={{ fontSize: '0.65rem', padding: '2px 8px', borderRadius: 5, background: 'rgba(59,130,246,0.08)', border: '1px solid rgba(59,130,246,0.15)', color: '#60a5fa' }}>{perm}</span>
                  ))}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* System Info */}
      <div className="chart-card">
        <div className="chart-title"><Shield size={15} style={{ color: '#a78bfa' }} />Матрица прав доступа</div>
        <table style={{ width: '100%', borderCollapse: 'separate', borderSpacing: 0, fontSize: '0.8rem' }}>
          <thead>
            <tr>
              {['Функциональность', 'Администратор', 'Диспетчер'].map(h => (
                <th key={h} style={{ padding: '0.625rem 1rem', textAlign: 'left', fontSize: '0.68rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.08em', borderBottom: '1px solid var(--border-primary)' }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {[
              ['Просмотр дашборда', true, true],
              ['Управление заявками (CRUD)', true, true],
              ['Управление рейсами (CRUD)', true, true],
              ['Изменение статуса рейсов', true, true],
              ['Управление автопарком (CRUD)', true, false],
              ['Управление водителями (CRUD)', true, false],
              ['Просмотр пользователей', true, false],
              ['Аналитика и отчёты', true, false],
              ['Просмотр автопарка', true, true],
              ['Просмотр водителей', true, true],
            ].map(([label, admin, disp], i) => (
              <tr key={i} style={{ borderBottom: '1px solid rgba(56,97,147,0.1)' }}>
                <td style={{ padding: '0.6rem 1rem', color: 'var(--text-secondary)' }}>{label}</td>
                <td style={{ padding: '0.6rem 1rem' }}>
                  <span style={{ color: admin ? '#34d399' : '#f87171', fontWeight: 700 }}>{admin ? '✓ Доступно' : '✗ Запрещено'}</span>
                </td>
                <td style={{ padding: '0.6rem 1rem' }}>
                  <span style={{ color: disp ? '#34d399' : '#f87171', fontWeight: 700 }}>{disp ? '✓ Доступно' : '✗ Запрещено'}</span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default UsersPage;
