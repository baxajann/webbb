import React, { useState } from 'react';
import {
  User as UserIcon, Mail, Lock, Eye, EyeOff, CheckCircle,
  Camera, Shield, Clock, Edit3, Save, X, Phone, MapPin,
  Activity, Truck, Route, ClipboardList,
} from 'lucide-react';
import { useAuthStore } from '@/store/auth.store';
import { dashboardDB, tripsDB, ordersDB } from '@/db';
import Button from '@/components/ui/Button';
import { formatDate, fromNow } from '@/utils/format';
import toast from 'react-hot-toast';

const AVATAR_COLORS = [
  { from: '#1d4ed8', to: '#7c3aed', name: 'Синий' },
  { from: '#065f46', to: '#0d9488', name: 'Зелёный' },
  { from: '#7c2d12', to: '#ea580c', name: 'Оранжевый' },
  { from: '#831843', to: '#e11d48', name: 'Розовый' },
  { from: '#1e3a5f', to: '#0284c7', name: 'Голубой' },
  { from: '#3b0764', to: '#a21caf', name: 'Фиолетовый' },
];

const AVATAR_GRADIENTS = [
  'linear-gradient(135deg, #1d4ed8, #7c3aed)',
  'linear-gradient(135deg, #065f46, #0d9488)',
  'linear-gradient(135deg, #7c2d12, #ea580c)',
  'linear-gradient(135deg, #831843, #e11d48)',
  'linear-gradient(135deg, #1e3a5f, #0284c7)',
  'linear-gradient(135deg, #3b0764, #a21caf)',
];

const ProfilePage: React.FC = () => {
  const { user, updateProfile, changePassword } = useAuthStore();
  const [activeTab, setActiveTab] = useState<'profile' | 'security' | 'activity'>('profile');
  const [editMode, setEditMode] = useState(false);
  const [savingProfile, setSavingProfile] = useState(false);
  const [savingPassword, setSavingPassword] = useState(false);

  const savedAvatarIdx = parseInt(localStorage.getItem(`dispatch_avatar_${user?.id}`) || '0');

  const [profileForm, setProfileForm] = useState({
    fullName: user?.fullName || '',
    email: user?.email || '',
    phone: user?.phone || '',
    address: user?.address || '',
    dateOfBirth: user?.dateOfBirth ? user.dateOfBirth.split('T')[0] : '',
    avatarIndex: savedAvatarIdx,
  });

  const [pwForm, setPwForm] = useState({ oldPassword: '', newPassword: '', confirmPassword: '' });
  const [showPw, setShowPw] = useState({ old: false, new: false, confirm: false });

  const setProfileField = (field: string, val: string | number) =>
    setProfileForm(p => ({ ...p, [field]: val }));

  const handleSaveProfile = async () => {
    if (!profileForm.fullName || !profileForm.email) { toast.error('Имя и Email обязательны'); return; }
    setSavingProfile(true);
    try {
      await updateProfile({
        fullName: profileForm.fullName,
        email: profileForm.email,
        phone: profileForm.phone || undefined,
        address: profileForm.address || undefined,
        dateOfBirth: profileForm.dateOfBirth || undefined,
      });
      localStorage.setItem(`dispatch_avatar_${user?.id}`, String(profileForm.avatarIndex));
      toast.success('Профиль успешно обновлён!');
      setEditMode(false);
    } catch (err) { toast.error((err as Error).message || 'Ошибка сохранения'); }
    finally { setSavingProfile(false); }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pwForm.oldPassword || !pwForm.newPassword) { toast.error('Заполните все поля'); return; }
    if (pwForm.newPassword !== pwForm.confirmPassword) { toast.error('Новые пароли не совпадают'); return; }
    setSavingPassword(true);
    try {
      await changePassword(pwForm.oldPassword, pwForm.newPassword);
      toast.success('Пароль успешно изменён!');
      setPwForm({ oldPassword: '', newPassword: '', confirmPassword: '' });
    } catch (err) { toast.error((err as Error).message || 'Ошибка смены пароля'); }
    finally { setSavingPassword(false); }
  };

  const cancelEdit = () => {
    setProfileForm({
      fullName: user?.fullName || '',
      email: user?.email || '',
      phone: user?.phone || '',
      address: user?.address || '',
      dateOfBirth: user?.dateOfBirth ? user.dateOfBirth.split('T')[0] : '',
      avatarIndex: savedAvatarIdx,
    });
    setEditMode(false);
  };

  if (!user) return null;

  const stats = dashboardDB.getStats();
  const allTrips = tripsDB.getAll({ limit: 200 }).items;
  const allOrders = ordersDB.getAll({ limit: 200 }).items;
  const userInitials = user.fullName.split(' ').map(n => n[0]).slice(0, 2).join('').toUpperCase();
  const currentAvatarGradient = AVATAR_GRADIENTS[savedAvatarIdx] || AVATAR_GRADIENTS[0];
  const previewGradient = AVATAR_GRADIENTS[profileForm.avatarIndex] || AVATAR_GRADIENTS[0];

  const pwStrength = (pw: string) => {
    if (!pw) return null;
    if (pw.length < 6) return { label: 'Слабый', color: '#ef4444', w: '25%' };
    if (pw.length < 8) return { label: 'Средний', color: '#f59e0b', w: '55%' };
    if (/[A-Z]/.test(pw) && /[0-9]/.test(pw)) return { label: 'Сильный', color: '#10b981', w: '100%' };
    return { label: 'Хороший', color: '#3b82f6', w: '75%' };
  };

  const TABS = [
    { id: 'profile' as const, label: 'Личные данные', icon: UserIcon },
    { id: 'security' as const, label: 'Безопасность', icon: Shield },
    { id: 'activity' as const, label: 'Активность', icon: Activity },
  ];

  const myTrips = allTrips.filter(t => t.dispatcherId === user.id);

  return (
    <div className="animate-fade-in-up" style={{ maxWidth: 880, margin: '0 auto' }}>

      {/* ===== HERO CARD ===== */}
      <div className="card" style={{ marginBottom: '1.25rem', overflow: 'visible' }}>
        {/* Banner */}
        <div style={{
          height: 110,
          background: editMode ? previewGradient : currentAvatarGradient,
          borderRadius: '16px 16px 0 0',
          opacity: 0.75,
          transition: 'background 0.4s ease',
        }} />

        <div style={{ padding: '0 1.5rem 1.5rem', position: 'relative' }}>
          {/* Avatar */}
          <div style={{ position: 'relative', display: 'inline-block', marginTop: -46 }}>
            <div style={{
              width: 84, height: 84, borderRadius: 20,
              background: editMode ? previewGradient : currentAvatarGradient,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: '1.85rem', fontWeight: 800, color: 'white',
              border: '4px solid var(--bg-card)',
              boxShadow: '0 8px 28px rgba(0,0,0,0.35)',
              transition: 'background 0.4s ease',
            }}>
              {userInitials}
            </div>
            {editMode && (
              <div style={{ position: 'absolute', bottom: -4, right: -4, width: 26, height: 26, borderRadius: 8, background: 'var(--accent-blue)', border: '2px solid var(--bg-card)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Camera size={12} color="white" />
              </div>
            )}
          </div>

          <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginTop: '0.625rem' }}>
            <div>
              <h1 style={{ fontSize: '1.3rem', fontWeight: 800, color: 'var(--text-primary)', letterSpacing: '-0.025em' }}>{user.fullName}</h1>
              <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '0.625rem', marginTop: 5 }}>
                <span style={{ fontSize: '0.775rem', padding: '2px 10px', borderRadius: 6, fontWeight: 700, background: user.role === 'admin' ? 'rgba(139,92,246,0.12)' : 'rgba(59,130,246,0.12)', color: user.role === 'admin' ? '#a78bfa' : '#60a5fa', border: `1px solid ${user.role === 'admin' ? 'rgba(139,92,246,0.3)' : 'rgba(59,130,246,0.3)'}` }}>
                  {user.role === 'admin' ? '👑 Администратор' : '🎯 Диспетчер'}
                </span>
                <span style={{ fontSize: '0.72rem', color: '#34d399', display: 'flex', alignItems: 'center', gap: 5 }}>
                  <span style={{ width: 7, height: 7, borderRadius: '50%', background: '#34d399', display: 'inline-block', animation: 'pulse-dot 2s infinite' }} />
                  Активен
                </span>
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1rem', marginTop: '0.625rem', fontSize: '0.775rem', color: 'var(--text-muted)' }}>
                <span style={{ display: 'flex', alignItems: 'center', gap: 5 }}><Mail size={12} />{user.email}</span>
                {user.phone && <span style={{ display: 'flex', alignItems: 'center', gap: 5 }}><Phone size={12} />{user.phone}</span>}
                <span style={{ display: 'flex', alignItems: 'center', gap: 5 }}><Clock size={12} />С {formatDate(user.createdAt)}</span>
                {user.lastLoginAt && <span>🕐 Вход: {fromNow(user.lastLoginAt)}</span>}
              </div>
            </div>
            {!editMode ? (
              <Button variant="secondary" leftIcon={<Edit3 size={14} />} onClick={() => setEditMode(true)}>Редактировать</Button>
            ) : (
              <div style={{ display: 'flex', gap: '0.5rem' }}>
                <Button variant="ghost" leftIcon={<X size={14} />} onClick={cancelEdit}>Отмена</Button>
                <Button variant="primary" leftIcon={<Save size={14} />} loading={savingProfile} onClick={handleSaveProfile}>Сохранить</Button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* ===== QUICK STATS ===== */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '0.75rem', marginBottom: '1.25rem' }}>
        {[
          { icon: Truck, label: 'Всего ТС', value: stats.vehicles.total, color: '#60a5fa', sub: `${stats.vehicles.available} своб.` },
          { icon: UserIcon, label: 'Водителей', value: stats.drivers.total, color: '#a78bfa', sub: `${stats.drivers.available} своб.` },
          { icon: ClipboardList, label: 'Заявок', value: stats.orders.total, color: '#34d399', sub: `${stats.orders.new} новых` },
          { icon: Route, label: 'Рейсов', value: stats.trips.total, color: '#fbbf24', sub: `${stats.trips.active} активных` },
        ].map(stat => (
          <div key={stat.label} className="card card-body-sm">
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.625rem', marginBottom: '0.625rem' }}>
              <div style={{ width: 34, height: 34, borderRadius: 9, background: `${stat.color}18`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <stat.icon size={16} style={{ color: stat.color }} />
              </div>
              <span style={{ fontSize: '0.68rem', color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.06em' }}>{stat.label}</span>
            </div>
            <div style={{ fontSize: '1.6rem', fontWeight: 800, color: 'var(--text-primary)', letterSpacing: '-0.03em' }}>{stat.value}</div>
            <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginTop: 2 }}>{stat.sub}</div>
          </div>
        ))}
      </div>

      {/* ===== TABS ===== */}
      <div className="filter-tabs" style={{ marginBottom: '1rem' }}>
        {TABS.map(tab => (
          <button key={tab.id} onClick={() => setActiveTab(tab.id)}
            className={`filter-tab ${activeTab === tab.id ? 'active' : ''}`}
            style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <tab.icon size={13} />{tab.label}
          </button>
        ))}
      </div>

      {/* ===== TAB: PROFILE ===== */}
      {activeTab === 'profile' && (
        <div className="card card-body">
          <h2 style={{ fontSize: '0.875rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '1.25rem', display: 'flex', alignItems: 'center', gap: 8 }}>
            <UserIcon size={16} style={{ color: '#60a5fa' }} />Личная информация
          </h2>

          {/* Avatar color picker (edit mode) */}
          {editMode && (
            <div style={{ marginBottom: '1.25rem', padding: '0.875rem', background: 'var(--bg-secondary)', borderRadius: 10, border: '1px solid var(--border-secondary)' }}>
              <label className="form-label" style={{ marginBottom: '0.625rem' }}>Цвет аватара</label>
              <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                {AVATAR_COLORS.map((col, idx) => (
                  <button key={idx} type="button"
                    onClick={() => setProfileField('avatarIndex', idx)}
                    title={col.name}
                    style={{
                      width: 38, height: 38, borderRadius: 10,
                      background: `linear-gradient(135deg, ${col.from}, ${col.to})`,
                      border: profileForm.avatarIndex === idx ? '3px solid white' : '2px solid transparent',
                      cursor: 'pointer',
                      transition: 'all 0.18s',
                      transform: profileForm.avatarIndex === idx ? 'scale(1.18)' : 'scale(1)',
                      boxShadow: profileForm.avatarIndex === idx ? `0 4px 12px ${col.to}60` : 'none',
                    }}
                  />
                ))}
              </div>
              <p style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginTop: '0.5rem' }}>
                Выберите цветовую схему аватара
              </p>
            </div>
          )}

          {/* Info fields */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            {[
              { label: 'Полное имя', field: 'fullName', icon: UserIcon, placeholder: 'Иванов Иван Иванович', type: 'text', value: editMode ? profileForm.fullName : user.fullName },
              { label: 'Email адрес', field: 'email', icon: Mail, placeholder: 'user@mail.uz', type: 'email', value: editMode ? profileForm.email : user.email },
              { label: 'Телефон', field: 'phone', icon: Phone, placeholder: '+998 90 000-00-00', type: 'tel', value: editMode ? profileForm.phone : (user.phone || '') },
              { label: 'Адрес проживания', field: 'address', icon: MapPin, placeholder: 'Тошкент, Яшнобод...', type: 'text', value: editMode ? profileForm.address : (user.address || '') },
            ].map(field => (
              <div key={field.field} className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">{field.label}</label>
                {editMode ? (
                  <div style={{ position: 'relative' }}>
                    <field.icon size={14} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)', pointerEvents: 'none' }} />
                    <input className="form-input" style={{ paddingLeft: '2.25rem' }}
                      type={field.type} placeholder={field.placeholder}
                      value={field.value}
                      onChange={e => setProfileField(field.field, e.target.value)}
                    />
                  </div>
                ) : (
                  <div style={{ padding: '0.625rem 0.875rem', background: 'var(--bg-secondary)', border: '1px solid var(--border-secondary)', borderRadius: 8, fontSize: '0.875rem', color: field.value ? 'var(--text-primary)' : 'var(--text-muted)', fontStyle: field.value ? 'normal' : 'italic' }}>
                    {field.value || '— Не указано —'}
                  </div>
                )}
              </div>
            ))}

            {/* Date of Birth — full width */}
            <div className="form-group" style={{ marginBottom: 0, gridColumn: '1 / -1' }}>
              <label className="form-label">Дата рождения</label>
              {editMode ? (
                <input className="form-input" type="date"
                  value={profileForm.dateOfBirth}
                  onChange={e => setProfileField('dateOfBirth', e.target.value)}
                  style={{ maxWidth: 240 }}
                />
              ) : (
                <div style={{ padding: '0.625rem 0.875rem', background: 'var(--bg-secondary)', border: '1px solid var(--border-secondary)', borderRadius: 8, fontSize: '0.875rem', color: user.dateOfBirth ? 'var(--text-primary)' : 'var(--text-muted)', fontStyle: user.dateOfBirth ? 'normal' : 'italic', maxWidth: 240 }}>
                  {user.dateOfBirth ? formatDate(user.dateOfBirth) : '— Не указано —'}
                </div>
              )}
            </div>
          </div>

          {/* System info */}
          <div style={{ marginTop: '1.5rem', paddingTop: '1.25rem', borderTop: '1px solid var(--border-secondary)' }}>
            <p style={{ fontSize: '0.68rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: '0.875rem' }}>
              🔒 Системная информация (только чтение)
            </p>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '0.625rem', fontSize: '0.8rem' }}>
              {[
                { label: 'Логин', value: `@${user.username}`, mono: true },
                { label: 'Роль', value: user.role === 'admin' ? '👑 Администратор' : '🎯 Диспетчер' },
                { label: 'Статус', value: user.isActive ? '✅ Активен' : '❌ Неактивен' },
                { label: 'Дата регистрации', value: formatDate(user.createdAt) },
                { label: 'Последний вход', value: user.lastLoginAt ? fromNow(user.lastLoginAt) : '—' },
                { label: 'ID аккаунта', value: `${user.id.slice(0, 8)}...`, mono: true },
              ].map(item => (
                <div key={item.label} style={{ padding: '0.75rem', background: 'var(--bg-secondary)', borderRadius: 9, border: '1px solid var(--border-secondary)' }}>
                  <div style={{ fontSize: '0.67rem', color: 'var(--text-muted)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 4 }}>{item.label}</div>
                  <div style={{ color: 'var(--text-primary)', fontWeight: 600, fontFamily: item.mono ? 'monospace' : 'inherit', fontSize: '0.82rem' }}>{item.value}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ===== TAB: SECURITY ===== */}
      {activeTab === 'security' && (
        <div className="card card-body">
          <h2 style={{ fontSize: '0.875rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '1.25rem', display: 'flex', alignItems: 'center', gap: 8 }}>
            <Shield size={16} style={{ color: '#a78bfa' }} />Безопасность аккаунта
          </h2>

          {/* Security indicators */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '0.75rem', marginBottom: '1.5rem' }}>
            {[
              { icon: '🔐', label: 'Статус аккаунта', value: 'Защищён паролем', color: '#34d399' },
              { icon: '📱', label: 'Двухфакторная', value: 'Не настроена', color: 'var(--text-muted)' },
              { icon: '📋', label: 'Последний вход', value: user.lastLoginAt ? fromNow(user.lastLoginAt) : 'Первый вход', color: '#60a5fa' },
            ].map(item => (
              <div key={item.label} style={{ padding: '0.875rem', background: 'var(--bg-secondary)', borderRadius: 10, border: '1px solid var(--border-secondary)' }}>
                <div style={{ fontSize: '1.5rem', marginBottom: '0.375rem' }}>{item.icon}</div>
                <div style={{ fontSize: '0.67rem', color: 'var(--text-muted)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 3 }}>{item.label}</div>
                <div style={{ color: item.color, fontWeight: 600, fontSize: '0.82rem' }}>{item.value}</div>
              </div>
            ))}
          </div>

          {/* Change Password */}
          <div style={{ padding: '1.25rem', background: 'var(--bg-secondary)', borderRadius: 12, border: '1px solid var(--border-secondary)' }}>
            <h3 style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: 7 }}>
              <Lock size={14} style={{ color: '#60a5fa' }} />Изменить пароль
            </h3>
            <form onSubmit={handleChangePassword} style={{ display: 'flex', flexDirection: 'column', gap: '0.875rem' }}>
              {[
                { key: 'oldPassword' as const, label: 'Текущий пароль', showKey: 'old' as const },
                { key: 'newPassword' as const, label: 'Новый пароль', showKey: 'new' as const },
                { key: 'confirmPassword' as const, label: 'Подтвердить новый пароль', showKey: 'confirm' as const },
              ].map(f => (
                <div key={f.key}>
                  <label className="form-label">{f.label}</label>
                  <div style={{ position: 'relative', maxWidth: 380 }}>
                    <Lock size={13} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)', pointerEvents: 'none' }} />
                    <input className="form-input" style={{ paddingLeft: '2.25rem', paddingRight: '2.75rem' }}
                      type={showPw[f.showKey] ? 'text' : 'password'}
                      placeholder="••••••••"
                      value={pwForm[f.key]}
                      onChange={e => setPwForm(p => ({ ...p, [f.key]: e.target.value }))}
                      required
                    />
                    <button type="button"
                      onClick={() => setShowPw(s => ({ ...s, [f.showKey]: !s[f.showKey] }))}
                      style={{ position: 'absolute', right: 10, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', padding: 4 }}>
                      {showPw[f.showKey] ? <EyeOff size={14} /> : <Eye size={14} />}
                    </button>
                  </div>
                  {f.key === 'newPassword' && pwForm.newPassword && (() => {
                    const s = pwStrength(pwForm.newPassword);
                    return s ? (
                      <div style={{ marginTop: 5, maxWidth: 380 }}>
                        <div style={{ height: 3, background: 'var(--bg-elevated)', borderRadius: 2 }}>
                          <div style={{ height: '100%', width: s.w, background: s.color, borderRadius: 2, transition: 'all 0.3s' }} />
                        </div>
                        <span style={{ fontSize: '0.68rem', color: s.color }}>{s.label}</span>
                      </div>
                    ) : null;
                  })()}
                  {f.key === 'confirmPassword' && pwForm.confirmPassword && pwForm.confirmPassword === pwForm.newPassword && (
                    <div style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: '0.7rem', color: '#34d399', marginTop: 4 }}>
                      <CheckCircle size={11} /> Пароли совпадают
                    </div>
                  )}
                </div>
              ))}

              <Button type="submit" variant="primary" loading={savingPassword} leftIcon={<Lock size={13} />} style={{ alignSelf: 'flex-start' }}>
                Изменить пароль
              </Button>
            </form>
          </div>

          <div style={{ marginTop: '1rem', padding: '0.875rem', background: 'rgba(16,185,129,0.06)', border: '1px solid rgba(16,185,129,0.15)', borderRadius: 10 }}>
            <p style={{ fontSize: '0.73rem', fontWeight: 700, color: '#34d399', marginBottom: 6 }}>💡 Советы по безопасности</p>
            <ul style={{ paddingLeft: '1.125rem', fontSize: '0.76rem', color: 'var(--text-muted)', lineHeight: 2 }}>
              <li>Используйте пароль из 8+ символов с заглавными буквами и цифрами</li>
              <li>Не используйте один пароль для нескольких аккаунтов</li>
              <li>Выходите из системы на чужих компьютерах</li>
              <li>Не сообщайте пароль коллегам</li>
            </ul>
          </div>
        </div>
      )}

      {/* ===== TAB: ACTIVITY ===== */}
      {activeTab === 'activity' && (
        <div className="card card-body">
          <h2 style={{ fontSize: '0.875rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '1.25rem', display: 'flex', alignItems: 'center', gap: 8 }}>
            <Activity size={16} style={{ color: '#34d399' }} />Активность в системе
          </h2>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '0.75rem', marginBottom: '1.5rem' }}>
            {[
              { label: 'Моих рейсов создано', value: myTrips.length, color: '#a78bfa', icon: Route },
              { label: 'Завершённых рейсов', value: myTrips.filter(t => t.status === 'arrived').length, color: '#34d399', icon: CheckCircle },
              { label: 'В системе заявок', value: allOrders.length, color: '#fbbf24', icon: ClipboardList },
            ].map(s => (
              <div key={s.label} style={{ padding: '0.875rem', background: 'var(--bg-secondary)', borderRadius: 10, border: '1px solid var(--border-secondary)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
                  <div style={{ width: 32, height: 32, borderRadius: 8, background: `${s.color}15`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <s.icon size={15} style={{ color: s.color }} />
                  </div>
                  <span style={{ fontSize: '0.68rem', color: 'var(--text-muted)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em' }}>{s.label}</span>
                </div>
                <div style={{ fontSize: '1.85rem', fontWeight: 800, color: s.color, letterSpacing: '-0.03em' }}>{s.value}</div>
              </div>
            ))}
          </div>

          <h3 style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '0.75rem', display: 'flex', alignItems: 'center', gap: 6 }}>
            <Route size={13} style={{ color: '#a78bfa' }} />Последние рейсы, созданные мной
          </h3>

          {myTrips.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '2.5rem', color: 'var(--text-muted)', fontSize: '0.85rem' }}>
              <Route size={32} style={{ opacity: 0.3, marginBottom: '0.75rem', display: 'block', margin: '0 auto 0.75rem' }} />
              <p>Вы ещё не создавали рейсов в системе</p>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              {myTrips.slice(0, 10).map(t => (
                <div key={t.id} style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '0.625rem 0.875rem', background: 'var(--bg-secondary)', borderRadius: 9, border: '1px solid var(--border-secondary)', fontSize: '0.8rem' }}>
                  <span className="mono" style={{ color: '#a78bfa', fontWeight: 700, flexShrink: 0, minWidth: 45 }}>#{t.tripNumber}</span>
                  <span style={{ color: 'var(--text-primary)', fontWeight: 500, flex: 1, minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {t.driver?.fullName || 'Нет водителя'}
                  </span>
                  <span style={{ color: 'var(--text-muted)', flexShrink: 0 }}>
                    {t.order?.originCity || '?'} → {t.order?.destinationCity || '?'}
                  </span>
                  <span style={{ padding: '2px 8px', borderRadius: 5, fontSize: '0.65rem', fontWeight: 700, background: t.status === 'arrived' ? 'rgba(16,185,129,0.12)' : t.status === 'en_route' ? 'rgba(6,182,212,0.12)' : 'rgba(59,130,246,0.12)', color: t.status === 'arrived' ? '#34d399' : t.status === 'en_route' ? '#22d3ee' : '#60a5fa', flexShrink: 0 }}>
                    {t.status === 'arrived' ? '✓ Прибыл' : t.status === 'en_route' ? '🛣 В пути' : t.status === 'scheduled' ? '📅 Запланир.' : '✗ Отменён'}
                  </span>
                  <span style={{ color: 'var(--text-muted)', fontSize: '0.7rem', flexShrink: 0 }}>{fromNow(t.createdAt)}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default ProfilePage;
