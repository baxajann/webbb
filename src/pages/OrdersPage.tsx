import React, { useCallback, useEffect, useState } from 'react';
import { Plus, Search, ClipboardList, Edit2, Trash2, Star, AlertTriangle, Package, Flame } from 'lucide-react';
import { ordersDB } from '@/db';
import Button from '@/components/ui/Button';
import StatusBadge from '@/components/ui/StatusBadge';
import Table from '@/components/ui/Table';
import Modal from '@/components/ui/Modal';
import Pagination from '@/components/ui/Pagination';
import OrderForm from '@/components/forms/OrderForm';
import type { Order, OrderFormData, OrderQuery } from '@/types';
import toast from 'react-hot-toast';
import { formatDate, formatDateTime, formatMoney, isOverdue, priorityLabel } from '@/utils/format';

type StatusFilter = 'all' | 'new' | 'in_progress' | 'completed' | 'cancelled';
const FILTER_TABS: { label: string; value: StatusFilter; color?: string }[] = [
  { label: 'Все', value: 'all' },
  { label: 'Новые', value: 'new' },
  { label: 'В работе', value: 'in_progress' },
  { label: 'Завершены', value: 'completed' },
  { label: 'Отменены', value: 'cancelled' },
];

const PriorityStars: React.FC<{ priority: number }> = ({ priority }) => (
  <div style={{ display: 'flex', alignItems: 'center', gap: 1 }} title={priorityLabel(priority)}>
    {Array.from({ length: 5 }).map((_, i) => (
      <Star key={i} size={10} fill={i < priority ? 'currentColor' : 'none'} className={`priority-${priority}`} />
    ))}
    <span style={{ fontSize: '0.68rem', marginLeft: 4, color: 'var(--text-muted)' }}>{priorityLabel(priority)}</span>
  </div>
);

const OrdersPage: React.FC = () => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [showModal, setShowModal] = useState(false);
  const [editOrder, setEditOrder] = useState<Order | null>(null);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState<Order | null>(null);
  const [viewOrder, setViewOrder] = useState<Order | null>(null);

  const fetchOrders = useCallback(() => {
    setLoading(true);
    try {
      const params: OrderQuery = { page, limit: 12 };
      if (statusFilter !== 'all') params.status = statusFilter;
      if (search.trim()) params.search = search.trim();
      const res = ordersDB.getAll(params);
      setOrders(res.items);
      setTotalPages(res.meta.totalPages);
      setTotal(res.meta.total);
    } catch { toast.error('Ошибка загрузки заявок'); }
    finally { setLoading(false); }
  }, [page, statusFilter, search]);

  useEffect(() => { fetchOrders(); }, [fetchOrders]);

  const handleSubmit = async (data: OrderFormData) => {
    setSaving(true);
    try {
      if (editOrder) { ordersDB.update(editOrder.id, data); toast.success('Заявка обновлена'); }
      else { ordersDB.create(data); toast.success('Заявка создана'); }
      setShowModal(false); setEditOrder(null); fetchOrders();
    } catch (err) { toast.error((err as Error).message || 'Ошибка сохранения'); }
    finally { setSaving(false); }
  };

  const handleDelete = async (order: Order) => {
    setDeleting(order.id);
    try {
      ordersDB.delete(order.id);
      toast.success('Заявка удалена');
      setShowDeleteConfirm(null); fetchOrders();
    } catch (err) { toast.error((err as Error).message || 'Ошибка удаления'); }
    finally { setDeleting(null); }
  };

  const columns = [
    {
      key: 'orderNumber', header: '№',
      render: (_: unknown, row: Order) => <span className="mono" style={{ color: '#60a5fa', fontWeight: 700 }}>#{row.orderNumber}</span>,
      width: '60px',
    },
    {
      key: 'clientName', header: 'Клиент',
      render: (_: unknown, row: Order) => (
        <div>
          <p style={{ fontWeight: 600, color: 'var(--text-primary)', fontSize: '0.85rem' }}>{row.clientName}</p>
          {row.clientCompany && <p style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>{row.clientCompany}</p>}
        </div>
      ),
    },
    {
      key: 'route', header: 'Маршрут',
      render: (_: unknown, row: Order) => (
        <div style={{ fontSize: '0.8rem' }}>
          <p style={{ color: 'var(--text-primary)', fontWeight: 500 }}>{row.originCity} → {row.destinationCity}</p>
          {row.originAddress && <p style={{ color: 'var(--text-muted)', fontSize: '0.7rem' }}>{row.originAddress}</p>}
        </div>
      ),
    },
    {
      key: 'cargo', header: 'Груз',
      render: (_: unknown, row: Order) => (
        <div style={{ fontSize: '0.78rem' }}>
          <p style={{ color: 'var(--text-secondary)' }}>{row.cargoDescription || '—'}</p>
          <div style={{ display: 'flex', gap: 4, marginTop: 2 }}>
            {row.cargoWeight && <span style={{ color: 'var(--text-muted)' }}>{row.cargoWeight} т</span>}
            {row.cargoVolume && <span style={{ color: 'var(--text-muted)' }}>/ {row.cargoVolume} м³</span>}
            {row.isFragile && <span title="Хрупкий груз">📦</span>}
            {row.isHazardous && <span title="Опасный груз">⚠️</span>}
          </div>
        </div>
      ),
    },
    {
      key: 'priority', header: 'Приоритет',
      render: (_: unknown, row: Order) => <PriorityStars priority={row.priority} />,
      width: '120px',
    },
    {
      key: 'deadline', header: 'Срок',
      render: (_: unknown, row: Order) => {
        if (!row.deadline) return <span style={{ color: 'var(--text-muted)', fontSize: '0.78rem' }}>—</span>;
        const overdue = isOverdue(row.deadline) && !['completed', 'cancelled'].includes(row.status);
        return <span style={{ color: overdue ? '#f87171' : 'var(--text-muted)', fontSize: '0.78rem', fontWeight: overdue ? 600 : 400 }}>{overdue ? '⚠️ ' : ''}{formatDate(row.deadline)}</span>;
      },
    },
    {
      key: 'status', header: 'Статус',
      render: (_: unknown, row: Order) => {
        const overdue = row.deadline && isOverdue(row.deadline) && !['completed', 'cancelled'].includes(row.status);
        return <StatusBadge status={overdue ? 'overdue' : row.status} />;
      },
    },
    {
      key: 'actions', header: '',
      render: (_: unknown, row: Order) => (
        <div style={{ display: 'flex', gap: 4 }}>
          <Button variant="ghost" size="sm" onClick={() => setViewOrder(row)}>Просмотр</Button>
          <Button variant="ghost" size="sm" leftIcon={<Edit2 size={11} />} onClick={() => { setEditOrder(row); setShowModal(true); }} />
          <Button variant="danger" size="sm" leftIcon={<Trash2 size={11} />} onClick={() => setShowDeleteConfirm(row)} />
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-5 animate-fade-in">
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div>
          <h1 style={{ fontSize: '1.125rem', fontWeight: 800, color: 'var(--text-primary)' }}>Заявки на перевозку</h1>
          <p style={{ fontSize: '0.775rem', color: 'var(--text-muted)', marginTop: 2 }}>{total} заявок · отсортировано по приоритету</p>
        </div>
        <Button variant="primary" leftIcon={<Plus size={14} />} onClick={() => { setEditOrder(null); setShowModal(true); }}>Создать заявку</Button>
      </div>

      <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '0.75rem' }}>
        <div className="filter-tabs">
          {FILTER_TABS.map(tab => (
            <button key={tab.value} onClick={() => { setStatusFilter(tab.value); setPage(1); }} className={`filter-tab ${statusFilter === tab.value ? 'active' : ''}`}>{tab.label}</button>
          ))}
        </div>
        <div className="search-wrapper">
          <Search size={13} className="search-icon" />
          <input className="search-input" placeholder="Поиск по клиенту, городу, номеру..." value={search} onChange={e => { setSearch(e.target.value); setPage(1); }} />
        </div>
      </div>

      <Table columns={columns} data={orders} loading={loading} keyExtractor={o => o.id} emptyMessage="Заявки не найдены" emptyDescription="Создайте первую заявку нажав кнопку выше" />

      <div style={{ display: 'flex', justifyContent: 'center' }}>
        <Pagination currentPage={page} totalPages={totalPages} onPageChange={setPage} />
      </div>

      {/* Create/Edit Modal */}
      <Modal isOpen={showModal} onClose={() => { setShowModal(false); setEditOrder(null); }} title={editOrder ? `Редактировать заявку #${editOrder.orderNumber}` : 'Создать новую заявку'} size="xl">
        <OrderForm initial={editOrder ?? undefined} onSubmit={handleSubmit} onCancel={() => { setShowModal(false); setEditOrder(null); }} loading={saving} />
      </Modal>

      {/* View Order Modal */}
      {viewOrder && (
        <Modal isOpen={!!viewOrder} onClose={() => setViewOrder(null)} title={`Заявка #${viewOrder.orderNumber}`} size="lg">
          <div className="space-y-4">
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
              <div style={{ padding: '1rem', background: 'var(--bg-secondary)', borderRadius: 10, border: '1px solid var(--border-secondary)' }}>
                <p style={{ fontSize: '0.68rem', fontWeight: 700, color: 'var(--text-muted)', letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: '0.625rem' }}>Клиент</p>
                <p style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{viewOrder.clientName}</p>
                {viewOrder.clientCompany && <p style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>{viewOrder.clientCompany}</p>}
                {viewOrder.clientPhone && <p style={{ color: 'var(--text-secondary)', fontSize: '0.8rem', marginTop: 4 }}>📞 {viewOrder.clientPhone}</p>}
                {viewOrder.clientEmail && <p style={{ color: 'var(--text-secondary)', fontSize: '0.8rem' }}>✉️ {viewOrder.clientEmail}</p>}
              </div>
              <div style={{ padding: '1rem', background: 'var(--bg-secondary)', borderRadius: 10, border: '1px solid var(--border-secondary)' }}>
                <p style={{ fontSize: '0.68rem', fontWeight: 700, color: 'var(--text-muted)', letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: '0.625rem' }}>Маршрут</p>
                <p style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{viewOrder.originCity} → {viewOrder.destinationCity}</p>
                {viewOrder.originAddress && <p style={{ color: 'var(--text-muted)', fontSize: '0.78rem', marginTop: 4 }}>Откуда: {viewOrder.originAddress}</p>}
                {viewOrder.destinationAddress && <p style={{ color: 'var(--text-muted)', fontSize: '0.78rem' }}>Куда: {viewOrder.destinationAddress}</p>}
              </div>
            </div>
            <div style={{ padding: '1rem', background: 'var(--bg-secondary)', borderRadius: 10, border: '1px solid var(--border-secondary)' }}>
              <p style={{ fontSize: '0.68rem', fontWeight: 700, color: 'var(--text-muted)', letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: '0.625rem' }}>Груз</p>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '0.75rem', fontSize: '0.82rem' }}>
                <div><span style={{ color: 'var(--text-muted)' }}>Описание:</span><br /><strong style={{ color: 'var(--text-primary)' }}>{viewOrder.cargoDescription || '—'}</strong></div>
                <div><span style={{ color: 'var(--text-muted)' }}>Вес:</span><br /><strong style={{ color: 'var(--text-primary)' }}>{viewOrder.cargoWeight ? `${viewOrder.cargoWeight} т` : '—'}</strong></div>
                <div><span style={{ color: 'var(--text-muted)' }}>Объём:</span><br /><strong style={{ color: 'var(--text-primary)' }}>{viewOrder.cargoVolume ? `${viewOrder.cargoVolume} м³` : '—'}</strong></div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                  {viewOrder.isFragile && <span style={{ color: '#60a5fa', fontSize: '0.75rem' }}><Package size={12} /> Хрупкий</span>}
                  {viewOrder.isHazardous && <span style={{ color: '#f87171', fontSize: '0.75rem' }}><Flame size={12} /> Опасный</span>}
                </div>
              </div>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '0.75rem', fontSize: '0.82rem' }}>
              <div style={{ padding: '0.75rem', background: 'var(--bg-secondary)', borderRadius: 9, border: '1px solid var(--border-secondary)' }}>
                <p style={{ color: 'var(--text-muted)', fontSize: '0.7rem', marginBottom: 4 }}>Статус</p>
                <StatusBadge status={isOverdue(viewOrder.deadline) && !['completed','cancelled'].includes(viewOrder.status) ? 'overdue' : viewOrder.status} />
              </div>
              <div style={{ padding: '0.75rem', background: 'var(--bg-secondary)', borderRadius: 9, border: '1px solid var(--border-secondary)' }}>
                <p style={{ color: 'var(--text-muted)', fontSize: '0.7rem', marginBottom: 4 }}>Приоритет</p>
                <PriorityStars priority={viewOrder.priority} />
              </div>
              <div style={{ padding: '0.75rem', background: 'var(--bg-secondary)', borderRadius: 9, border: '1px solid var(--border-secondary)' }}>
                <p style={{ color: 'var(--text-muted)', fontSize: '0.7rem', marginBottom: 4 }}>Срок</p>
                <p style={{ color: viewOrder.deadline && isOverdue(viewOrder.deadline) ? '#f87171' : 'var(--text-primary)' }}>{formatDate(viewOrder.deadline) || '—'}</p>
              </div>
              <div style={{ padding: '0.75rem', background: 'var(--bg-secondary)', borderRadius: 9, border: '1px solid var(--border-secondary)' }}>
                <p style={{ color: 'var(--text-muted)', fontSize: '0.7rem', marginBottom: 4 }}>Стоимость</p>
                <p style={{ color: 'var(--text-primary)' }}>{formatMoney(viewOrder.estimatedCost) || '—'}</p>
              </div>
            </div>
            {viewOrder.notes && (
              <div style={{ padding: '0.875rem', background: 'rgba(245,158,11,0.06)', border: '1px solid rgba(245,158,11,0.2)', borderRadius: 10, fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                <span style={{ color: '#fbbf24', fontWeight: 600 }}>📝 Примечание: </span>{viewOrder.notes}
              </div>
            )}
            <p style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>Создана: {formatDateTime(viewOrder.createdAt)}</p>
          </div>
        </Modal>
      )}

      {/* Delete Confirm */}
      <Modal isOpen={!!showDeleteConfirm} onClose={() => setShowDeleteConfirm(null)} title="Подтверждение удаления" size="sm">
        <div style={{ textAlign: 'center' }}>
          <div style={{ width: 56, height: 56, borderRadius: 14, background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1rem' }}>
            <Trash2 size={22} style={{ color: '#f87171' }} />
          </div>
          <p style={{ fontWeight: 600, color: 'var(--text-primary)', marginBottom: 6 }}>Удалить заявку #{showDeleteConfirm?.orderNumber}?</p>
          <p style={{ fontSize: '0.825rem', color: 'var(--text-muted)', marginBottom: '1.5rem' }}>Клиент: {showDeleteConfirm?.clientName}. Это действие нельзя отменить.</p>
          <div style={{ display: 'flex', gap: '0.75rem' }}>
            <Button variant="secondary" style={{ flex: 1 }} onClick={() => setShowDeleteConfirm(null)}>Отмена</Button>
            <Button variant="danger" style={{ flex: 1 }} loading={deleting === showDeleteConfirm?.id} onClick={() => showDeleteConfirm && handleDelete(showDeleteConfirm)}>Удалить</Button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default OrdersPage;
