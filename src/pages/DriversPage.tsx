import React, { useCallback, useEffect, useState } from 'react';
import { Plus, Search, Users, Edit2, Trash2, LayoutGrid, List, Phone, Mail, Award, Calendar, Star } from 'lucide-react';
import { driversDB, vehiclesDB } from '@/db';
import Button from '@/components/ui/Button';
import StatusBadge from '@/components/ui/StatusBadge';
import Table from '@/components/ui/Table';
import Modal from '@/components/ui/Modal';
import Pagination from '@/components/ui/Pagination';
import DriverForm from '@/components/forms/DriverForm';
import type { Driver, DriverFormData, DriverQuery, Vehicle } from '@/types';
import toast from 'react-hot-toast';
import { cn, formatDate, daysUntil } from '@/utils/format';

type StatusFilter = 'all' | 'available' | 'on_trip' | 'on_leave' | 'inactive';
const FILTER_TABS: { label: string; value: StatusFilter }[] = [
  { label: 'Все', value: 'all' },
  { label: 'Свободны', value: 'available' },
  { label: 'В рейсе', value: 'on_trip' },
  { label: 'В отпуске', value: 'on_leave' },
  { label: 'Неактивные', value: 'inactive' },
];

const LicenseExpiryBadge: React.FC<{ expiry: string }> = ({ expiry }) => {
  const days = daysUntil(expiry);
  const expired = days < 0;
  const soonExpiry = days >= 0 && days <= 90;
  if (!expired && !soonExpiry) return null;
  return (
    <span style={{
      fontSize: '0.65rem', fontWeight: 700, padding: '1px 6px', borderRadius: 4,
      background: expired ? 'rgba(239,68,68,0.15)' : 'rgba(245,158,11,0.15)',
      color: expired ? '#f87171' : '#fbbf24',
      border: `1px solid ${expired ? 'rgba(239,68,68,0.3)' : 'rgba(245,158,11,0.3)'}`,
    }}>
      {expired ? '⚠️ ПРОСРОЧЕНО' : `⚠️ через ${days} дн.`}
    </span>
  );
};

const DriversPage: React.FC = () => {
  const [drivers, setDrivers] = useState<Driver[]>([]);
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [viewMode, setViewMode] = useState<'table' | 'grid'>('table');
  const [showModal, setShowModal] = useState(false);
  const [editDriver, setEditDriver] = useState<Driver | null>(null);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState<Driver | null>(null);

  const fetchDrivers = useCallback(() => {
    setLoading(true);
    try {
      const params: DriverQuery = { page, limit: 10 };
      if (statusFilter !== 'all') params.status = statusFilter;
      if (search.trim()) params.search = search.trim();
      const res = driversDB.getAll(params);
      setDrivers(res.items);
      setTotalPages(res.meta.totalPages);
      setTotal(res.meta.total);
    } catch { toast.error('Ошибка загрузки водителей'); }
    finally { setLoading(false); }
  }, [page, statusFilter, search]);

  const fetchVehicles = useCallback(() => {
    const res = vehiclesDB.getAll({ limit: 100 });
    setVehicles(res.items);
  }, []);

  useEffect(() => { fetchDrivers(); }, [fetchDrivers]);
  useEffect(() => { if (showModal) fetchVehicles(); }, [showModal, fetchVehicles]);

  const handleSubmit = async (data: DriverFormData) => {
    setSaving(true);
    try {
      if (editDriver) { driversDB.update(editDriver.id, data); toast.success('Данные водителя обновлены'); }
      else { driversDB.create(data); toast.success('Водитель добавлен в систему'); }
      setShowModal(false); setEditDriver(null); fetchDrivers();
    } catch (err) { toast.error((err as Error).message || 'Ошибка сохранения'); }
    finally { setSaving(false); }
  };

  const handleDelete = async (driver: Driver) => {
    setDeleting(driver.id);
    try {
      driversDB.delete(driver.id);
      toast.success('Водитель удалён из системы');
      setShowDeleteConfirm(null); fetchDrivers();
    } catch (err) { toast.error((err as Error).message || 'Ошибка удаления'); }
    finally { setDeleting(null); }
  };

  const columns = [
    {
      key: 'fullName', header: 'Водитель',
      render: (_: unknown, row: Driver) => (
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{ width: 36, height: 36, borderRadius: 9, background: 'rgba(139,92,246,0.12)', border: '1px solid rgba(139,92,246,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: '0.7rem', color: '#a78bfa', flexShrink: 0 }}>
            {row.fullName.split(' ').map(n => n[0]).slice(0, 2).join('').toUpperCase()}
          </div>
          <div>
            <p style={{ fontWeight: 600, color: 'var(--text-primary)', fontSize: '0.85rem' }}>{row.fullName}</p>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.7rem', color: 'var(--text-muted)', marginTop: 1 }}>
              <Phone size={10} />{row.phone}
              {row.email && <><Mail size={10} />{row.email}</>}
            </div>
          </div>
        </div>
      ),
    },
    {
      key: 'licenseNumber', header: 'Водительское удостоверение',
      render: (_: unknown, row: Driver) => (
        <div>
          <p className="mono" style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>{row.licenseNumber}</p>
          <div style={{ display: 'flex', alignItems: 'center', gap: 4, marginTop: 3 }}>
            <span style={{ fontSize: '0.68rem', color: 'var(--text-muted)' }}>до {formatDate(row.licenseExpiry)}</span>
            <LicenseExpiryBadge expiry={row.licenseExpiry} />
          </div>
        </div>
      ),
    },
    {
      key: 'licenseCategories', header: 'Категории',
      render: (_: unknown, row: Driver) => (
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 3 }}>
          {row.licenseCategories.map(cat => (
            <span key={cat} style={{ background: 'rgba(59,130,246,0.12)', border: '1px solid rgba(59,130,246,0.25)', color: '#60a5fa', fontSize: '0.65rem', fontWeight: 700, padding: '1px 6px', borderRadius: 4 }}>{cat}</span>
          ))}
        </div>
      ),
    },
    {
      key: 'experience', header: 'Опыт / Рейтинг',
      render: (_: unknown, row: Driver) => (
        <div style={{ fontSize: '0.78rem' }}>
          <span style={{ color: 'var(--text-secondary)' }}>{row.experience ? `${row.experience} лет` : '—'}</span>
          {row.rating && <span style={{ color: '#fbbf24', marginLeft: 6 }}>★ {row.rating}</span>}
        </div>
      ),
    },
    {
      key: 'vehicle', header: 'Закреплённое авто',
      render: (_: unknown, row: Driver) => (
        row.vehicle ? (
          <div style={{ fontSize: '0.78rem' }}>
            <p style={{ color: 'var(--text-primary)', fontWeight: 500 }}>{row.vehicle.brand} {row.vehicle.model}</p>
            <p className="mono" style={{ color: 'var(--text-muted)', fontSize: '0.7rem' }}>{row.vehicle.licensePlate}</p>
          </div>
        ) : <span style={{ color: 'var(--text-muted)', fontSize: '0.78rem', fontStyle: 'italic' }}>Не закреплено</span>
      ),
    },
    { key: 'status', header: 'Статус', render: (_: unknown, row: Driver) => <StatusBadge status={row.status} /> },
    {
      key: 'actions', header: 'Действия',
      render: (_: unknown, row: Driver) => (
        <div style={{ display: 'flex', gap: 6 }}>
          <Button variant="ghost" size="sm" leftIcon={<Edit2 size={12} />} onClick={() => { setEditDriver(row); setShowModal(true); }}>Изм.</Button>
          <Button variant="danger" size="sm" leftIcon={<Trash2 size={12} />} onClick={() => setShowDeleteConfirm(row)}>Удал.</Button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-5 animate-fade-in">
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div>
          <h1 style={{ fontSize: '1.125rem', fontWeight: 800, color: 'var(--text-primary)' }}>Водительский состав</h1>
          <p style={{ fontSize: '0.775rem', color: 'var(--text-muted)', marginTop: 2 }}>{total} водителей в штате</p>
        </div>
        <Button variant="primary" leftIcon={<Plus size={14} />} onClick={() => { setEditDriver(null); setShowModal(true); }}>Добавить водителя</Button>
      </div>

      <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '0.75rem' }}>
        <div className="filter-tabs">
          {FILTER_TABS.map(tab => (
            <button key={tab.value} onClick={() => { setStatusFilter(tab.value); setPage(1); }} className={`filter-tab ${statusFilter === tab.value ? 'active' : ''}`}>{tab.label}</button>
          ))}
        </div>
        <div className="search-wrapper">
          <Search size={13} className="search-icon" />
          <input className="search-input" placeholder="Поиск по ФИО, телефону, ВУ..." value={search} onChange={e => { setSearch(e.target.value); setPage(1); }} />
        </div>
        <div className="view-toggle" style={{ marginLeft: 'auto' }}>
          <button onClick={() => setViewMode('table')} className={cn('view-toggle-btn', viewMode === 'table' ? 'active' : '')}><List size={14} /></button>
          <button onClick={() => setViewMode('grid')} className={cn('view-toggle-btn', viewMode === 'grid' ? 'active' : '')}><LayoutGrid size={14} /></button>
        </div>
      </div>

      {viewMode === 'table' ? (
        <Table columns={columns} data={drivers} loading={loading} keyExtractor={d => d.id} emptyMessage="Водители не найдены" emptyDescription="Добавьте первого водителя нажав кнопку выше" />
      ) : (
        <div className="grid-auto">
          {loading
            ? Array.from({ length: 8 }).map((_, i) => <div key={i} className="skeleton" style={{ height: 220, borderRadius: 12 }} />)
            : drivers.map(driver => (
              <div key={driver.id} className="card card-body">
                <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: '0.75rem' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <div style={{ width: 44, height: 44, borderRadius: 11, background: 'rgba(139,92,246,0.12)', border: '1px solid rgba(139,92,246,0.25)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: '0.85rem', color: '#a78bfa' }}>
                      {driver.fullName.split(' ').map(n => n[0]).slice(0, 2).join('').toUpperCase()}
                    </div>
                    <div>
                      <p style={{ fontWeight: 700, color: 'var(--text-primary)', fontSize: '0.875rem' }}>{driver.fullName}</p>
                      <StatusBadge status={driver.status} />
                    </div>
                  </div>
                  {driver.rating && <span style={{ color: '#fbbf24', fontSize: '0.8rem', fontWeight: 700 }}>★ {driver.rating}</span>}
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 5, fontSize: '0.78rem', color: 'var(--text-muted)', marginBottom: '0.75rem' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <Award size={12} />
                    <span className="mono">{driver.licenseNumber}</span>
                    <div style={{ display: 'flex', gap: 2, marginLeft: 4 }}>
                      {driver.licenseCategories.map(c => (
                        <span key={c} style={{ background: 'rgba(59,130,246,0.12)', color: '#60a5fa', fontSize: '0.6rem', fontWeight: 700, padding: '0 4px', borderRadius: 3 }}>{c}</span>
                      ))}
                    </div>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <Calendar size={12} />
                    <span>до {formatDate(driver.licenseExpiry)}</span>
                    <LicenseExpiryBadge expiry={driver.licenseExpiry} />
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <Phone size={12} />{driver.phone}
                  </div>
                  {driver.experience && <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <Star size={12} />Опыт: {driver.experience} лет
                  </div>}
                </div>
                {driver.vehicle && (
                  <div style={{ padding: '0.5rem 0.625rem', background: 'rgba(59,130,246,0.06)', border: '1px solid rgba(59,130,246,0.12)', borderRadius: 7, fontSize: '0.75rem', marginBottom: '0.75rem', color: 'var(--text-secondary)' }}>
                    🚛 {driver.vehicle.brand} {driver.vehicle.model} <span className="mono" style={{ color: 'var(--text-muted)' }}>({driver.vehicle.licensePlate})</span>
                  </div>
                )}
                <div style={{ display: 'flex', gap: 6, borderTop: '1px solid var(--border-secondary)', paddingTop: '0.625rem' }}>
                  <Button variant="ghost" size="sm" leftIcon={<Edit2 size={12} />} onClick={() => { setEditDriver(driver); setShowModal(true); }} style={{ flex: 1 }}>Изменить</Button>
                  <Button variant="danger" size="sm" leftIcon={<Trash2 size={12} />} onClick={() => setShowDeleteConfirm(driver)}>Удалить</Button>
                </div>
              </div>
            ))}
        </div>
      )}

      <div style={{ display: 'flex', justifyContent: 'center' }}>
        <Pagination currentPage={page} totalPages={totalPages} onPageChange={setPage} />
      </div>

      <Modal isOpen={showModal} onClose={() => { setShowModal(false); setEditDriver(null); }} title={editDriver ? `Редактировать: ${editDriver.fullName}` : 'Добавить нового водителя'} size="lg">
        <DriverForm initial={editDriver ?? undefined} vehicles={vehicles} onSubmit={handleSubmit} onCancel={() => { setShowModal(false); setEditDriver(null); }} loading={saving} />
      </Modal>

      <Modal isOpen={!!showDeleteConfirm} onClose={() => setShowDeleteConfirm(null)} title="Подтверждение удаления" size="sm">
        <div style={{ textAlign: 'center' }}>
          <div style={{ width: 56, height: 56, borderRadius: 14, background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1rem' }}>
            <Trash2 size={22} style={{ color: '#f87171' }} />
          </div>
          <p style={{ fontWeight: 600, color: 'var(--text-primary)', marginBottom: 6 }}>Удалить водителя {showDeleteConfirm?.fullName}?</p>
          <p style={{ fontSize: '0.825rem', color: 'var(--text-muted)', marginBottom: '1.5rem' }}>Это действие нельзя отменить.</p>
          <div style={{ display: 'flex', gap: '0.75rem' }}>
            <Button variant="secondary" style={{ flex: 1 }} onClick={() => setShowDeleteConfirm(null)}>Отмена</Button>
            <Button variant="danger" style={{ flex: 1 }} loading={deleting === showDeleteConfirm?.id} onClick={() => showDeleteConfirm && handleDelete(showDeleteConfirm)}>Удалить</Button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default DriversPage;
