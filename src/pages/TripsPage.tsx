import React, { useCallback, useEffect, useState } from 'react';
import { Plus, Search, Route, Edit2, Trash2, ArrowRight, CheckCircle, XCircle, Navigation, Play } from 'lucide-react';
import { tripsDB, ordersDB, driversDB, vehiclesDB } from '@/db';
import { useAuthStore } from '@/store/auth.store';
import Button from '@/components/ui/Button';
import StatusBadge from '@/components/ui/StatusBadge';
import Table from '@/components/ui/Table';
import Modal from '@/components/ui/Modal';
import Pagination from '@/components/ui/Pagination';
import TripForm from '@/components/forms/TripForm';
import type { Trip, TripFormData, TripQuery, Order, Driver, Vehicle } from '@/types';
import toast from 'react-hot-toast';
import { formatDate, formatDateTime, tripDuration } from '@/utils/format';

type StatusFilter = 'all' | 'scheduled' | 'en_route' | 'arrived' | 'cancelled';
const FILTER_TABS: { label: string; value: StatusFilter }[] = [
  { label: 'Все', value: 'all' },
  { label: 'Запланированы', value: 'scheduled' },
  { label: 'В пути', value: 'en_route' },
  { label: 'Прибыли', value: 'arrived' },
  { label: 'Отменены', value: 'cancelled' },
];

const TripsPage: React.FC = () => {
  const { user } = useAuthStore();
  const [trips, setTrips] = useState<Trip[]>([]);
  const [availableOrders, setAvailableOrders] = useState<Order[]>([]);
  const [availableDrivers, setAvailableDrivers] = useState<Driver[]>([]);
  const [availableVehicles, setAvailableVehicles] = useState<Vehicle[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [showModal, setShowModal] = useState(false);
  const [editTrip, setEditTrip] = useState<Trip | null>(null);
  const [statusUpdateTrip, setStatusUpdateTrip] = useState<Trip | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<Trip | null>(null);
  const [deleting, setDeleting] = useState<string | null>(null);
  const [newStatus, setNewStatus] = useState<Trip['status']>('en_route');

  const fetchTrips = useCallback(() => {
    setLoading(true);
    try {
      const params: TripQuery = { page, limit: 10 };
      if (statusFilter !== 'all') params.status = statusFilter;
      const res = tripsDB.getAll(params);
      setTrips(res.items);
      setTotalPages(res.meta.totalPages);
      setTotal(res.meta.total);
    } catch { toast.error('Ошибка загрузки рейсов'); }
    finally { setLoading(false); }
  }, [page, statusFilter]);

  const fetchFormData = useCallback(() => {
    const orders = ordersDB.getAll({ status: 'new', limit: 100 }).items;
    const drivers = driversDB.getAll({ status: 'available', limit: 100 }).items;
    const vehicles = vehiclesDB.getAll({ status: 'available', limit: 100 }).items;
    setAvailableOrders(orders);
    setAvailableDrivers(drivers);
    setAvailableVehicles(vehicles);
  }, []);

  useEffect(() => { fetchTrips(); }, [fetchTrips]);
  useEffect(() => { if (showModal) fetchFormData(); }, [showModal, fetchFormData]);

  const handleSubmit = async (data: TripFormData) => {
    setSaving(true);
    try {
      if (editTrip) { tripsDB.update(editTrip.id, data); toast.success('Рейс обновлён'); }
      else { tripsDB.create(data, user!.id); toast.success('Рейс создан! Водитель и авто переведены в рейс.'); }
      setShowModal(false); setEditTrip(null); fetchTrips();
    } catch (err) { toast.error((err as Error).message || 'Ошибка сохранения'); }
    finally { setSaving(false); }
  };

  const handleStatusUpdate = (status: Trip['status']) => {
    if (!statusUpdateTrip) return;
    try {
      tripsDB.updateStatus(statusUpdateTrip.id, status);
      const labels: Record<string, string> = { en_route: 'В пути!', arrived: 'Прибыл! Водитель и авто освобождены.', cancelled: 'Рейс отменён. Ресурсы освобождены.' };
      toast.success(labels[status] || 'Статус обновлён');
      setStatusUpdateTrip(null); fetchTrips();
    } catch (err) { toast.error((err as Error).message || 'Ошибка обновления статуса'); }
  };

  const handleDelete = async (trip: Trip) => {
    setDeleting(trip.id);
    try {
      tripsDB.delete(trip.id);
      toast.success('Рейс удалён. Ресурсы освобождены.');
      setConfirmDelete(null); fetchTrips();
    } catch (err) { toast.error((err as Error).message || 'Ошибка удаления'); }
    finally { setDeleting(null); }
  };

  const NEXT_STATUSES: Record<string, { status: Trip['status']; label: string; variant: 'primary' | 'success' | 'danger' }[]> = {
    scheduled: [
      { status: 'en_route', label: 'Отправить в рейс', variant: 'primary' },
      { status: 'cancelled', label: 'Отменить', variant: 'danger' },
    ],
    en_route: [
      { status: 'arrived', label: 'Отметить прибытие', variant: 'success' },
      { status: 'cancelled', label: 'Отменить', variant: 'danger' },
    ],
  };

  const columns = [
    {
      key: 'tripNumber', header: '№',
      render: (_: unknown, row: Trip) => <span className="mono" style={{ color: '#a78bfa', fontWeight: 700 }}>#{row.tripNumber}</span>,
      width: '60px',
    },
    {
      key: 'driver', header: 'Водитель & Авто',
      render: (_: unknown, row: Trip) => (
        <div>
          <p style={{ fontWeight: 600, color: 'var(--text-primary)', fontSize: '0.85rem' }}>{row.driver?.fullName}</p>
          <p style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginTop: 2 }}>
            {row.vehicle?.brand} {row.vehicle?.model}{' '}
            <span className="mono">({row.vehicle?.licensePlate})</span>
          </p>
        </div>
      ),
    },
    {
      key: 'route', header: 'Маршрут',
      render: (_: unknown, row: Trip) => (
        <div style={{ fontSize: '0.8rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
            <span style={{ color: 'var(--text-primary)', fontWeight: 500 }}>{row.order?.originCity}</span>
            <ArrowRight size={11} style={{ color: 'var(--text-muted)' }} />
            <span style={{ color: 'var(--text-primary)', fontWeight: 500 }}>{row.order?.destinationCity}</span>
          </div>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.7rem' }}>Клиент: {row.order?.clientName}</p>
          {row.distanceKm && <p style={{ color: 'var(--text-muted)', fontSize: '0.7rem' }}>🛣️ {row.distanceKm} км</p>}
        </div>
      ),
    },
    {
      key: 'scheduledDeparture', header: 'Расписание',
      render: (_: unknown, row: Trip) => (
        <div style={{ fontSize: '0.78rem' }}>
          <p style={{ color: 'var(--text-secondary)' }}>▶ {formatDateTime(row.scheduledDeparture)}</p>
          {row.scheduledArrival && <p style={{ color: 'var(--text-muted)' }}>⏹ {formatDateTime(row.scheduledArrival)}</p>}
          {row.actualDeparture && <p style={{ color: '#34d399', fontSize: '0.7rem' }}>Факт: {formatDateTime(row.actualDeparture)}</p>}
        </div>
      ),
    },
    {
      key: 'duration', header: 'Время в пути',
      render: (_: unknown, row: Trip) => (
        <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
          {tripDuration(row.actualDeparture || row.scheduledDeparture, row.actualArrival || row.scheduledArrival)}
        </span>
      ),
    },
    { key: 'status', header: 'Статус', render: (_: unknown, row: Trip) => <StatusBadge status={row.status} /> },
    {
      key: 'actions', header: 'Действия',
      render: (_: unknown, row: Trip) => (
        <div style={{ display: 'flex', gap: 4 }}>
          {NEXT_STATUSES[row.status]?.length > 0 && (
            <Button variant="ghost" size="sm" leftIcon={<Navigation size={11} />} onClick={() => setStatusUpdateTrip(row)}>Статус</Button>
          )}
          {row.status === 'scheduled' && (
            <Button variant="ghost" size="sm" leftIcon={<Edit2 size={11} />} onClick={() => { setEditTrip(row); setShowModal(true); }} />
          )}
          {row.status === 'scheduled' && (
            <Button variant="danger" size="sm" leftIcon={<Trash2 size={11} />} onClick={() => setConfirmDelete(row)} />
          )}
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-5 animate-fade-in">
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div>
          <h1 style={{ fontSize: '1.125rem', fontWeight: 800, color: 'var(--text-primary)' }}>Управление рейсами</h1>
          <p style={{ fontSize: '0.775rem', color: 'var(--text-muted)', marginTop: 2 }}>{total} рейсов в системе</p>
        </div>
        <Button variant="primary" leftIcon={<Plus size={14} />} onClick={() => { setEditTrip(null); setShowModal(true); }}>Создать рейс</Button>
      </div>

      <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '0.75rem' }}>
        <div className="filter-tabs">
          {FILTER_TABS.map(tab => (
            <button key={tab.value} onClick={() => { setStatusFilter(tab.value); setPage(1); }} className={`filter-tab ${statusFilter === tab.value ? 'active' : ''}`}>{tab.label}</button>
          ))}
        </div>
      </div>

      <Table columns={columns} data={trips} loading={loading} keyExtractor={t => t.id} emptyMessage="Рейсы не найдены" emptyDescription="Создайте рейс, назначив водителя и ТС на заявку" />

      <div style={{ display: 'flex', justifyContent: 'center' }}>
        <Pagination currentPage={page} totalPages={totalPages} onPageChange={setPage} />
      </div>

      {/* Create/Edit Trip Modal */}
      <Modal isOpen={showModal} onClose={() => { setShowModal(false); setEditTrip(null); }} title={editTrip ? `Редактировать рейс #${editTrip.tripNumber}` : 'Создать новый рейс'} size="lg">
        <TripForm
          initial={editTrip ?? undefined}
          orders={availableOrders}
          drivers={availableDrivers}
          vehicles={availableVehicles}
          onSubmit={handleSubmit}
          onCancel={() => { setShowModal(false); setEditTrip(null); }}
          loading={saving}
        />
      </Modal>

      {/* Status Update Modal */}
      {statusUpdateTrip && (
        <Modal isOpen={!!statusUpdateTrip} onClose={() => setStatusUpdateTrip(null)} title={`Изменить статус рейса #${statusUpdateTrip.tripNumber}`} size="sm">
          <div style={{ textAlign: 'center' }}>
            <p style={{ color: 'var(--text-secondary)', marginBottom: '0.5rem', fontSize: '0.85rem' }}>
              {statusUpdateTrip.driver?.fullName} · {statusUpdateTrip.order?.originCity} → {statusUpdateTrip.order?.destinationCity}
            </p>
            <div style={{ marginBottom: '1rem' }}>
              <StatusBadge status={statusUpdateTrip.status} />
            </div>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.8rem', marginBottom: '1.25rem' }}>Выберите новый статус рейса:</p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.625rem' }}>
              {NEXT_STATUSES[statusUpdateTrip.status]?.map(ns => (
                <Button key={ns.status} variant={ns.variant} size="lg" style={{ width: '100%', justifyContent: 'center' }}
                  leftIcon={ns.status === 'en_route' ? <Play size={14} /> : ns.status === 'arrived' ? <CheckCircle size={14} /> : <XCircle size={14} />}
                  onClick={() => handleStatusUpdate(ns.status)}>
                  {ns.label}
                </Button>
              ))}
            </div>
            <Button variant="ghost" style={{ marginTop: '0.75rem', width: '100%', justifyContent: 'center' }} onClick={() => setStatusUpdateTrip(null)}>Отмена</Button>
          </div>
        </Modal>
      )}

      {/* Delete Confirm */}
      <Modal isOpen={!!confirmDelete} onClose={() => setConfirmDelete(null)} title="Удалить рейс?" size="sm">
        <div style={{ textAlign: 'center' }}>
          <div style={{ width: 56, height: 56, borderRadius: 14, background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1rem' }}>
            <Trash2 size={22} style={{ color: '#f87171' }} />
          </div>
          <p style={{ fontWeight: 600, color: 'var(--text-primary)', marginBottom: 6 }}>Удалить рейс #{confirmDelete?.tripNumber}?</p>
          <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '1.5rem' }}>Водитель и ТС будут освобождены, заказ вернётся в статус «Новый».</p>
          <div style={{ display: 'flex', gap: '0.75rem' }}>
            <Button variant="secondary" style={{ flex: 1 }} onClick={() => setConfirmDelete(null)}>Отмена</Button>
            <Button variant="danger" style={{ flex: 1 }} loading={deleting === confirmDelete?.id} onClick={() => confirmDelete && handleDelete(confirmDelete)}>Удалить</Button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default TripsPage;
