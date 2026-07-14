import React, { useCallback, useEffect, useState } from 'react';
import { Plus, Search, Truck, Edit2, Trash2, LayoutGrid, List, Fuel, Gauge } from 'lucide-react';
import { vehiclesDB } from '@/db';
import Button from '@/components/ui/Button';
import StatusBadge from '@/components/ui/StatusBadge';
import Table from '@/components/ui/Table';
import Modal from '@/components/ui/Modal';
import Pagination from '@/components/ui/Pagination';
import VehicleForm from '@/components/forms/VehicleForm';
import type { Vehicle, VehicleFormData, VehicleQuery } from '@/types';
import toast from 'react-hot-toast';
import { cn, formatNumber } from '@/utils/format';

type StatusFilter = 'all' | 'available' | 'on_trip' | 'maintenance';
const FILTER_TABS: { label: string; value: StatusFilter }[] = [
  { label: 'Все', value: 'all' },
  { label: 'Свободны', value: 'available' },
  { label: 'В рейсе', value: 'on_trip' },
  { label: 'Ремонт', value: 'maintenance' },
];

const FUEL_LABELS: Record<string, string> = {
  diesel: '⛽ Дизель', gasoline: '⛽ Бензин', gas: '🔵 Газ', electric: '⚡ Электро', hybrid: '♻️ Гибрид',
};

const VehiclesPage: React.FC = () => {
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
  const [editVehicle, setEditVehicle] = useState<Vehicle | null>(null);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState<Vehicle | null>(null);

  const fetchVehicles = useCallback(() => {
    setLoading(true);
    try {
      const params: VehicleQuery = { page, limit: 10 };
      if (statusFilter !== 'all') params.status = statusFilter;
      if (search.trim()) params.search = search.trim();
      const res = vehiclesDB.getAll(params);
      setVehicles(res.items);
      setTotalPages(res.meta.totalPages);
      setTotal(res.meta.total);
    } catch { toast.error('Ошибка загрузки автопарка'); }
    finally { setLoading(false); }
  }, [page, statusFilter, search]);

  useEffect(() => { fetchVehicles(); }, [fetchVehicles]);

  const handleSubmit = async (data: VehicleFormData) => {
    setSaving(true);
    try {
      if (editVehicle) { vehiclesDB.update(editVehicle.id, data); toast.success('ТС обновлено'); }
      else { vehiclesDB.create(data); toast.success('ТС добавлено в автопарк'); }
      setShowModal(false); setEditVehicle(null); fetchVehicles();
    } catch (err) { toast.error((err as Error).message || 'Ошибка сохранения'); }
    finally { setSaving(false); }
  };

  const handleDelete = async (vehicle: Vehicle) => {
    setDeleting(vehicle.id);
    try {
      vehiclesDB.delete(vehicle.id);
      toast.success('ТС удалено из автопарка');
      setShowDeleteConfirm(null); fetchVehicles();
    } catch (err) { toast.error((err as Error).message || 'Ошибка удаления'); }
    finally { setDeleting(null); }
  };

  const columns = [
    {
      key: 'brand', header: 'Транспортное средство',
      render: (_: unknown, row: Vehicle) => (
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{ width: 36, height: 36, borderRadius: 9, background: 'rgba(59,130,246,0.08)', border: '1px solid rgba(59,130,246,0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
            <Truck size={16} style={{ color: '#60a5fa' }} />
          </div>
          <div>
            <p style={{ fontWeight: 600, color: 'var(--text-primary)', fontSize: '0.85rem' }}>{row.brand} {row.model}</p>
            <p style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>{row.yearOfManufacture ? `${row.yearOfManufacture} г.в.` : '—'}</p>
          </div>
        </div>
      ),
    },
    {
      key: 'licensePlate', header: 'Гос. номер',
      render: (_: unknown, row: Vehicle) => (
        <span className="mono" style={{ background: 'var(--bg-secondary)', border: '1px solid var(--border-primary)', padding: '2px 8px', borderRadius: 6, fontSize: '0.8rem', color: 'var(--text-primary)', letterSpacing: '0.05em' }}>
          {row.licensePlate}
        </span>
      ),
    },
    {
      key: 'payloadCapacity', header: 'Грузоп-ть',
      render: (_: unknown, row: Vehicle) => (
        <div style={{ fontSize: '0.82rem' }}>
          <span style={{ color: 'var(--text-primary)', fontWeight: 600 }}>{row.payloadCapacity} т</span>
          {row.cargoVolume && <span style={{ color: 'var(--text-muted)', marginLeft: 4 }}>/ {row.cargoVolume} м³</span>}
        </div>
      ),
    },
    {
      key: 'fuelType', header: 'Топливо',
      render: (_: unknown, row: Vehicle) => (
        <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>{row.fuelType ? FUEL_LABELS[row.fuelType] : '—'}</span>
      ),
    },
    {
      key: 'mileage', header: 'Пробег',
      render: (_: unknown, row: Vehicle) => (
        <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>{row.mileage ? `${formatNumber(row.mileage)} км` : '—'}</span>
      ),
    },
    {
      key: 'status', header: 'Статус',
      render: (_: unknown, row: Vehicle) => <StatusBadge status={row.status} />,
    },
    {
      key: 'actions', header: 'Действия',
      render: (_: unknown, row: Vehicle) => (
        <div style={{ display: 'flex', gap: 6 }}>
          <Button variant="ghost" size="sm" leftIcon={<Edit2 size={12} />} onClick={() => { setEditVehicle(row); setShowModal(true); }}>Изменить</Button>
          <Button variant="danger" size="sm" leftIcon={<Trash2 size={12} />} onClick={() => setShowDeleteConfirm(row)}>Удалить</Button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-5 animate-fade-in">
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div>
          <h1 style={{ fontSize: '1.125rem', fontWeight: 800, color: 'var(--text-primary)' }}>Управление автопарком</h1>
          <p style={{ fontSize: '0.775rem', color: 'var(--text-muted)', marginTop: 2 }}>{total} транспортных средств</p>
        </div>
        <Button variant="primary" leftIcon={<Plus size={14} />} onClick={() => { setEditVehicle(null); setShowModal(true); }}>
          Добавить ТС
        </Button>
      </div>

      {/* Filters */}
      <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '0.75rem' }}>
        <div className="filter-tabs">
          {FILTER_TABS.map(tab => (
            <button key={tab.value} onClick={() => { setStatusFilter(tab.value); setPage(1); }} className={`filter-tab ${statusFilter === tab.value ? 'active' : ''}`}>
              {tab.label}
            </button>
          ))}
        </div>
        <div className="search-wrapper">
          <Search size={13} className="search-icon" />
          <input className="search-input" placeholder="Поиск по марке, номеру, VIN..." value={search} onChange={e => { setSearch(e.target.value); setPage(1); }} />
        </div>
        <div className="view-toggle" style={{ marginLeft: 'auto' }}>
          <button onClick={() => setViewMode('table')} className={cn('view-toggle-btn', viewMode === 'table' ? 'active' : '')}><List size={14} /></button>
          <button onClick={() => setViewMode('grid')} className={cn('view-toggle-btn', viewMode === 'grid' ? 'active' : '')}><LayoutGrid size={14} /></button>
        </div>
      </div>

      {/* Content */}
      {viewMode === 'table' ? (
        <Table columns={columns} data={vehicles} loading={loading} keyExtractor={v => v.id} emptyMessage="Транспортных средств не найдено" emptyDescription="Добавьте первое транспортное средство нажав кнопку выше" />
      ) : (
        <div className="grid-auto">
          {loading
            ? Array.from({ length: 8 }).map((_, i) => <div key={i} className="skeleton" style={{ height: 180, borderRadius: 12 }} />)
            : vehicles.map(vehicle => (
              <div key={vehicle.id} className="card card-body" style={{ cursor: 'default' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.875rem' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <div style={{ width: 40, height: 40, borderRadius: 10, background: 'rgba(59,130,246,0.1)', border: '1px solid rgba(59,130,246,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <Truck size={18} style={{ color: '#60a5fa' }} />
                    </div>
                    <div>
                      <p style={{ fontWeight: 700, color: 'var(--text-primary)' }}>{vehicle.brand} {vehicle.model}</p>
                      <span className="mono" style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>{vehicle.licensePlate}</span>
                    </div>
                  </div>
                  <StatusBadge status={vehicle.status} />
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem', marginBottom: '0.875rem', fontSize: '0.78rem' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 5, color: 'var(--text-muted)' }}>
                    <Gauge size={12} /><span>{vehicle.payloadCapacity} т {vehicle.cargoVolume ? `/ ${vehicle.cargoVolume} м³` : ''}</span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 5, color: 'var(--text-muted)' }}>
                    <Fuel size={12} /><span>{vehicle.fuelType ? FUEL_LABELS[vehicle.fuelType] : '—'}</span>
                  </div>
                </div>
                {vehicle.notes && <p style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginBottom: '0.875rem', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{vehicle.notes}</p>}
                <div style={{ display: 'flex', gap: 6, borderTop: '1px solid var(--border-secondary)', paddingTop: '0.75rem' }}>
                  <Button variant="ghost" size="sm" leftIcon={<Edit2 size={12} />} onClick={() => { setEditVehicle(vehicle); setShowModal(true); }} style={{ flex: 1 }}>Изменить</Button>
                  <Button variant="danger" size="sm" leftIcon={<Trash2 size={12} />} onClick={() => setShowDeleteConfirm(vehicle)}>Удалить</Button>
                </div>
              </div>
            ))}
        </div>
      )}

      {/* Pagination */}
      <div style={{ display: 'flex', justifyContent: 'center' }}>
        <Pagination currentPage={page} totalPages={totalPages} onPageChange={setPage} />
      </div>

      {/* Form Modal */}
      <Modal isOpen={showModal} onClose={() => { setShowModal(false); setEditVehicle(null); }} title={editVehicle ? `Редактировать: ${editVehicle.brand} ${editVehicle.model}` : 'Добавить транспортное средство'} size="lg">
        <VehicleForm initial={editVehicle ?? undefined} onSubmit={handleSubmit} onCancel={() => { setShowModal(false); setEditVehicle(null); }} loading={saving} />
      </Modal>

      {/* Delete Confirm */}
      <Modal isOpen={!!showDeleteConfirm} onClose={() => setShowDeleteConfirm(null)} title="Подтверждение удаления" size="sm">
        <div style={{ textAlign: 'center' }}>
          <div style={{ width: 56, height: 56, borderRadius: 14, background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1rem' }}>
            <Trash2 size={22} style={{ color: '#f87171' }} />
          </div>
          <p style={{ fontWeight: 600, color: 'var(--text-primary)', marginBottom: 6 }}>Удалить {showDeleteConfirm?.brand} {showDeleteConfirm?.model}?</p>
          <p style={{ fontSize: '0.825rem', color: 'var(--text-muted)', marginBottom: '1.5rem' }}>Это действие нельзя отменить. Все связанные данные будут удалены.</p>
          <div style={{ display: 'flex', gap: '0.75rem' }}>
            <Button variant="secondary" style={{ flex: 1 }} onClick={() => setShowDeleteConfirm(null)}>Отмена</Button>
            <Button variant="danger" style={{ flex: 1 }} loading={deleting === showDeleteConfirm?.id} onClick={() => showDeleteConfirm && handleDelete(showDeleteConfirm)}>Удалить</Button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default VehiclesPage;
