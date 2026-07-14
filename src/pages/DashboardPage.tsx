import React, { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import {
  Truck, Users, ClipboardList, Route, AlertTriangle,
  RefreshCw, ArrowRight, TrendingUp, CheckCircle, Clock,
  Star, Fuel,
} from 'lucide-react';
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, BarChart, Bar, Legend,
} from 'recharts';
import { dashboardDB } from '@/db';
import StatCard from '@/components/ui/StatCard';
import StatusBadge from '@/components/ui/StatusBadge';
import Table from '@/components/ui/Table';
import type { DashboardStats, Order, Trip } from '@/types';
import { formatDate, formatDateTime, isOverdue, fromNow, priorityLabel } from '@/utils/format';
import toast from 'react-hot-toast';

const DashboardPage: React.FC = () => {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [lastRefresh, setLastRefresh] = useState(new Date());

  const fetchStats = useCallback((showRefreshing = false) => {
    if (showRefreshing) setRefreshing(true);
    try {
      const data = dashboardDB.getStats();
      setStats(data);
      setLastRefresh(new Date());
    } catch {
      toast.error('Ошибка загрузки данных');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchStats();
    const interval = setInterval(() => fetchStats(), 30000);
    return () => clearInterval(interval);
  }, [fetchStats]);

  const orderColumns = [
    {
      key: 'orderNumber', header: '№',
      render: (_: unknown, row: Order) => <span className="mono" style={{ color: '#60a5fa' }}>#{row.orderNumber}</span>,
      width: '60px',
    },
    {
      key: 'clientName', header: 'Клиент',
      render: (_: unknown, row: Order) => (
        <div>
          <p style={{ fontWeight: 600, color: 'var(--text-primary)', fontSize: '0.825rem' }}>{row.clientName}</p>
          {row.clientCompany && <p style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>{row.clientCompany}</p>}
        </div>
      ),
    },
    {
      key: 'route', header: 'Маршрут',
      render: (_: unknown, row: Order) => (
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.8rem' }}>
          <span style={{ color: 'var(--text-secondary)' }}>{row.originCity}</span>
          <ArrowRight size={11} style={{ color: 'var(--text-muted)', flexShrink: 0 }} />
          <span style={{ color: 'var(--text-secondary)' }}>{row.destinationCity}</span>
        </div>
      ),
    },
    {
      key: 'priority', header: 'Приор.',
      render: (_: unknown, row: Order) => (
        <div style={{ display: 'flex', gap: 1 }}>
          {Array.from({ length: row.priority }).map((_, i) => (
            <Star key={i} size={10} fill="currentColor" className={`priority-${row.priority}`} />
          ))}
        </div>
      ),
      width: '80px',
    },
    {
      key: 'status', header: 'Статус',
      render: (_: unknown, row: Order) => {
        const overdue = row.deadline && isOverdue(row.deadline) && !['completed', 'cancelled'].includes(row.status);
        return <StatusBadge status={overdue ? 'overdue' : row.status} />;
      },
    },
    {
      key: 'createdAt', header: 'Создана',
      render: (_: unknown, row: Order) => <span style={{ color: 'var(--text-muted)', fontSize: '0.72rem' }}>{fromNow(row.createdAt)}</span>,
    },
  ];

  const tripColumns = [
    {
      key: 'tripNumber', header: '№',
      render: (_: unknown, row: Trip) => <span className="mono" style={{ color: '#a78bfa' }}>#{row.tripNumber}</span>,
      width: '60px',
    },
    {
      key: 'driver', header: 'Водитель',
      render: (_: unknown, row: Trip) => (
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <div style={{ width: 28, height: 28, borderRadius: 7, background: 'rgba(59,130,246,0.12)', border: '1px solid rgba(59,130,246,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.65rem', fontWeight: 700, color: '#60a5fa', flexShrink: 0 }}>
            {row.driver?.fullName?.split(' ').map(n => n[0]).slice(0, 2).join('').toUpperCase()}
          </div>
          <span style={{ fontWeight: 500, color: 'var(--text-primary)', fontSize: '0.825rem' }}>{row.driver?.fullName}</span>
        </div>
      ),
    },
    {
      key: 'vehicle', header: 'Авто',
      render: (_: unknown, row: Trip) => (
        <span style={{ color: 'var(--text-secondary)', fontSize: '0.8rem' }}>
          {row.vehicle?.brand} {row.vehicle?.model}{' '}
          <span className="mono" style={{ color: 'var(--text-muted)', fontSize: '0.7rem' }}>({row.vehicle?.licensePlate})</span>
        </span>
      ),
    },
    {
      key: 'route', header: 'Маршрут',
      render: (_: unknown, row: Trip) => (
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.8rem' }}>
          <span style={{ color: 'var(--text-secondary)' }}>{row.order?.originCity}</span>
          <ArrowRight size={11} style={{ color: 'var(--text-muted)' }} />
          <span style={{ color: 'var(--text-secondary)' }}>{row.order?.destinationCity}</span>
        </div>
      ),
    },
    {
      key: 'scheduledDeparture', header: 'Отправление',
      render: (_: unknown, row: Trip) => <span style={{ color: 'var(--text-muted)', fontSize: '0.72rem' }}>{formatDateTime(row.scheduledDeparture)}</span>,
    },
    {
      key: 'status', header: 'Статус',
      render: (_: unknown, row: Trip) => <StatusBadge status={row.status} />,
    },
  ];

  if (loading) {
    return (
      <div className="space-y-6 animate-fade-in">
        <div className="grid-4">
          {Array.from({ length: 4 }).map((_, i) => <div key={i} className="skeleton" style={{ height: 110, borderRadius: 12 }} />)}
        </div>
        <div className="grid-4">
          {Array.from({ length: 4 }).map((_, i) => <div key={i} className="skeleton" style={{ height: 110, borderRadius: 12 }} />)}
        </div>
      </div>
    );
  }

  const s = stats!;

  return (
    <div className="space-y-6 animate-fade-in-up">
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div>
          <h1 style={{ fontSize: '1.25rem', fontWeight: 800, letterSpacing: '-0.02em', color: 'var(--text-primary)' }}>
            Главный дашборд
          </h1>
          <p style={{ fontSize: '0.775rem', color: 'var(--text-muted)', marginTop: 2 }}>
            Обновлено: {lastRefresh.toLocaleTimeString('ru-RU')} · Авто-обновление каждые 30 сек
          </p>
        </div>
        <button
          onClick={() => fetchStats(true)}
          disabled={refreshing}
          className="btn btn-ghost btn-sm"
        >
          <RefreshCw size={13} className={refreshing ? 'animate-spin' : ''} />
          Обновить
        </button>
      </div>

      {/* Stats Row 1: Vehicles */}
      <div>
        <p style={{ fontSize: '0.68rem', fontWeight: 700, color: 'var(--text-muted)', letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: '0.75rem', display: 'flex', alignItems: 'center', gap: 6 }}>
          <Truck size={12} /> Автопарк
        </p>
        <div className="grid-4 stagger">
          <StatCard title="Свободных ТС" value={s.vehicles.available} icon={Truck} iconColor="#34d399" iconBg="rgba(16,185,129,0.12)" accentColor="#10b981" subtitle={`Всего: ${s.vehicles.total}`} />
          <StatCard title="ТС в рейсе" value={s.vehicles.onTrip} icon={Route} iconColor="#fbbf24" iconBg="rgba(245,158,11,0.12)" accentColor="#f59e0b" subtitle="Активны прямо сейчас" />
          <StatCard title="На ремонте" value={s.vehicles.maintenance} icon={AlertTriangle} iconColor="#f87171" iconBg="rgba(239,68,68,0.12)" accentColor="#ef4444" subtitle="Требуют внимания" />
          <StatCard title="Рейсов сегодня" value={s.trips.completedToday} icon={CheckCircle} iconColor="#60a5fa" iconBg="rgba(59,130,246,0.12)" accentColor="#3b82f6" subtitle={`В этом месяце: ${s.trips.completedThisMonth}`} />
        </div>
      </div>

      {/* Stats Row 2: Drivers + Orders */}
      <div>
        <p style={{ fontSize: '0.68rem', fontWeight: 700, color: 'var(--text-muted)', letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: '0.75rem', display: 'flex', alignItems: 'center', gap: 6 }}>
          <Users size={12} /> Водители & Заявки
        </p>
        <div className="grid-4 stagger">
          <StatCard title="Свободных водителей" value={s.drivers.available} icon={Users} iconColor="#a78bfa" iconBg="rgba(139,92,246,0.12)" accentColor="#8b5cf6" subtitle={`В рейсе: ${s.drivers.onTrip} · В отп: ${s.drivers.onLeave}`} />
          <StatCard title="Новых заявок" value={s.orders.new} icon={ClipboardList} iconColor="#60a5fa" iconBg="rgba(59,130,246,0.12)" accentColor="#3b82f6" subtitle={`В работе: ${s.orders.inProgress}`} />
          <StatCard title="Просроченных" value={s.orders.overdue} icon={AlertTriangle} iconColor="#f87171" iconBg="rgba(239,68,68,0.12)" accentColor="#ef4444" subtitle="Требуют немедл. внимания" />
          <StatCard title="Активных рейсов" value={s.trips.active} icon={Route} iconColor="#22d3ee" iconBg="rgba(6,182,212,0.12)" accentColor="#06b6d4" subtitle="В пути сейчас" />
        </div>
      </div>

      {/* Charts Row */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
        {/* Activity Chart */}
        <div className="chart-card">
          <div className="chart-title">
            <TrendingUp size={15} style={{ color: '#60a5fa' }} />
            Активность за 6 месяцев
          </div>
          <ResponsiveContainer width="100%" height={200}>
            <AreaChart data={s.monthlyStats}>
              <defs>
                <linearGradient id="colorTrips" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="colorOrders" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#a78bfa" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#a78bfa" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(56,97,147,0.2)" />
              <XAxis dataKey="month" tick={{ fill: '#4a6785', fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: '#4a6785', fontSize: 11 }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{ background: '#0f1f35', border: '1px solid rgba(56,97,147,0.35)', borderRadius: 10, color: '#e8f0fe', fontSize: '0.8rem' }} />
              <Legend wrapperStyle={{ fontSize: '0.75rem', paddingTop: '0.5rem' }} />
              <Area type="monotone" dataKey="trips" name="Рейсы" stroke="#3b82f6" fill="url(#colorTrips)" strokeWidth={2} dot={{ fill: '#3b82f6', strokeWidth: 0, r: 3 }} />
              <Area type="monotone" dataKey="orders" name="Заявки" stroke="#a78bfa" fill="url(#colorOrders)" strokeWidth={2} dot={{ fill: '#a78bfa', strokeWidth: 0, r: 3 }} />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Top Drivers */}
        <div className="chart-card">
          <div className="chart-title">
            <Star size={15} style={{ color: '#fbbf24' }} />
            Топ водителей по рейсам
          </div>
          {s.topDrivers.length > 0 ? (
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={s.topDrivers} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(56,97,147,0.2)" horizontal={false} />
                <XAxis type="number" tick={{ fill: '#4a6785', fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis type="category" dataKey="fullName" width={100} tick={{ fill: '#8fafd4', fontSize: 11 }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={{ background: '#0f1f35', border: '1px solid rgba(56,97,147,0.35)', borderRadius: 10, color: '#e8f0fe', fontSize: '0.8rem' }} />
                <Bar dataKey="trips" name="Рейсов" fill="#3b82f6" radius={[0, 6, 6, 0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="empty-state" style={{ padding: '2rem' }}>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>Нет данных</p>
            </div>
          )}
        </div>
      </div>

      {/* Status Overview */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '0.75rem' }}>
        {[
          { label: 'Выполнено заказов', value: s.orders.completed, color: '#34d399', bg: 'rgba(16,185,129,0.1)' },
          { label: 'Отменено заказов', value: s.orders.cancelled, color: '#f87171', bg: 'rgba(239,68,68,0.1)' },
          { label: 'Неактивных водит.', value: s.drivers.inactive, color: '#64748b', bg: 'rgba(100,116,139,0.1)' },
          { label: 'Всего заявок', value: s.orders.total, color: '#60a5fa', bg: 'rgba(59,130,246,0.1)' },
        ].map(item => (
          <div key={item.label} style={{ padding: '0.875rem 1rem', background: item.bg, border: `1px solid ${item.color}30`, borderRadius: 10, display: 'flex', flexDirection: 'column', gap: 4 }}>
            <span style={{ fontSize: '1.5rem', fontWeight: 800, color: item.color, letterSpacing: '-0.03em' }}>{item.value}</span>
            <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em' }}>{item.label}</span>
          </div>
        ))}
      </div>

      {/* Tables */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.25rem' }}>
        {/* Active Trips */}
        <div>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.75rem' }}>
            <h2 style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: 6 }}>
              <Route size={15} style={{ color: '#fbbf24' }} />
              Активные рейсы ({s.trips.active})
            </h2>
            <Link to="/trips" style={{ fontSize: '0.72rem', color: '#60a5fa', display: 'flex', alignItems: 'center', gap: 4 }}>
              Все рейсы <ArrowRight size={11} />
            </Link>
          </div>
          <Table columns={tripColumns} data={s.activeTrips} keyExtractor={t => t.id} emptyMessage="Нет активных рейсов" emptyDescription="Создайте рейс в разделе «Рейсы»" />
        </div>

        {/* Recent Orders */}
        <div>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.75rem' }}>
            <h2 style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: 6 }}>
              <ClipboardList size={15} style={{ color: '#60a5fa' }} />
              Последние заявки
            </h2>
            <Link to="/orders" style={{ fontSize: '0.72rem', color: '#60a5fa', display: 'flex', alignItems: 'center', gap: 4 }}>
              Все заявки <ArrowRight size={11} />
            </Link>
          </div>
          <Table columns={orderColumns} data={s.recentOrders} keyExtractor={o => o.id} emptyMessage="Нет заявок" emptyDescription="Создайте заявку в разделе «Заявки»" />
        </div>
      </div>
    </div>
  );
};

export default DashboardPage;
