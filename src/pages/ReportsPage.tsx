import React from 'react';
import { dashboardDB } from '@/db';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend, RadarChart, Radar, PolarGrid, PolarAngleAxis,
  LineChart, Line,
} from 'recharts';
import { TrendingUp, Truck, Users, ClipboardList, Route, Star, CheckCircle } from 'lucide-react';

const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#a78bfa', '#06b6d4'];

const ReportsPage: React.FC = () => {
  const stats = dashboardDB.getStats();

  const vehiclePieData = [
    { name: 'Свободны', value: stats.vehicles.available, color: '#10b981' },
    { name: 'В рейсе', value: stats.vehicles.onTrip, color: '#f59e0b' },
    { name: 'На ремонте', value: stats.vehicles.maintenance, color: '#ef4444' },
  ].filter(d => d.value > 0);

  const driverPieData = [
    { name: 'Свободны', value: stats.drivers.available, color: '#10b981' },
    { name: 'В рейсе', value: stats.drivers.onTrip, color: '#f59e0b' },
    { name: 'В отпуске', value: stats.drivers.onLeave, color: '#a78bfa' },
    { name: 'Неактивны', value: stats.drivers.inactive, color: '#64748b' },
  ].filter(d => d.value > 0);

  const orderPieData = [
    { name: 'Новые', value: stats.orders.new, color: '#3b82f6' },
    { name: 'В работе', value: stats.orders.inProgress, color: '#f59e0b' },
    { name: 'Выполнены', value: stats.orders.completed, color: '#10b981' },
    { name: 'Отменены', value: stats.orders.cancelled, color: '#ef4444' },
  ].filter(d => d.value > 0);

  const radarData = [
    { subject: 'Автопарк', A: stats.vehicles.available / Math.max(stats.vehicles.total, 1) * 100 },
    { subject: 'Водители', A: stats.drivers.available / Math.max(stats.drivers.total, 1) * 100 },
    { subject: 'Заявки', A: stats.orders.completed / Math.max(stats.orders.total, 1) * 100 },
    { subject: 'Рейсы', A: stats.trips.completedThisMonth / Math.max(stats.trips.total, 1) * 100 },
    { subject: 'Просрочки', A: (1 - stats.orders.overdue / Math.max(stats.orders.total, 1)) * 100 },
  ];

  const kpiCards = [
    { label: 'Загрузка автопарка', value: `${Math.round(stats.vehicles.onTrip / Math.max(stats.vehicles.total, 1) * 100)}%`, icon: Truck, color: '#f59e0b' },
    { label: 'Загрузка водителей', value: `${Math.round(stats.drivers.onTrip / Math.max(stats.drivers.total, 1) * 100)}%`, icon: Users, color: '#a78bfa' },
    { label: 'Выполнение заявок', value: `${Math.round(stats.orders.completed / Math.max(stats.orders.total, 1) * 100)}%`, icon: ClipboardList, color: '#10b981' },
    { label: 'Рейсов в месяц', value: stats.trips.completedThisMonth, icon: Route, color: '#3b82f6' },
    { label: 'Просрочено', value: stats.orders.overdue, icon: CheckCircle, color: '#ef4444' },
    { label: 'Активных рейсов', value: stats.trips.active, icon: TrendingUp, color: '#06b6d4' },
  ];

  const tooltipStyle = { background: '#0f1f35', border: '1px solid rgba(56,97,147,0.35)', borderRadius: 10, color: '#e8f0fe', fontSize: '0.8rem' };

  return (
    <div className="space-y-6 animate-fade-in-up">
      <div>
        <h1 style={{ fontSize: '1.125rem', fontWeight: 800, color: 'var(--text-primary)' }}>Аналитика и отчёты</h1>
        <p style={{ fontSize: '0.775rem', color: 'var(--text-muted)', marginTop: 2 }}>Сводная аналитика по всем направлениям работы компании</p>
      </div>

      {/* KPI Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(6, 1fr)', gap: '0.75rem' }}>
        {kpiCards.map(kpi => (
          <div key={kpi.label} style={{ padding: '1rem', background: 'var(--bg-card)', border: '1px solid var(--border-primary)', borderRadius: 12 }}>
            <div style={{ width: 36, height: 36, borderRadius: 8, background: `${kpi.color}15`, display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '0.625rem' }}>
              <kpi.icon size={17} style={{ color: kpi.color }} />
            </div>
            <div style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--text-primary)', letterSpacing: '-0.03em' }}>{kpi.value}</div>
            <div style={{ fontSize: '0.68rem', color: 'var(--text-muted)', fontWeight: 600, marginTop: 2, textTransform: 'uppercase', letterSpacing: '0.05em' }}>{kpi.label}</div>
          </div>
        ))}
      </div>

      {/* Monthly Trends */}
      <div className="chart-card">
        <div className="chart-title">
          <TrendingUp size={15} style={{ color: '#60a5fa' }} />
          Динамика за 6 месяцев — Рейсы, Заявки, Выполнение
        </div>
        <ResponsiveContainer width="100%" height={260}>
          <BarChart data={stats.monthlyStats} margin={{ top: 5, right: 20, bottom: 5, left: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(56,97,147,0.2)" />
            <XAxis dataKey="month" tick={{ fill: '#4a6785', fontSize: 12 }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fill: '#4a6785', fontSize: 12 }} axisLine={false} tickLine={false} />
            <Tooltip contentStyle={tooltipStyle} />
            <Legend wrapperStyle={{ fontSize: '0.78rem' }} />
            <Bar dataKey="orders" name="Заявки" fill="#3b82f6" radius={[4, 4, 0, 0]} />
            <Bar dataKey="trips" name="Рейсы" fill="#a78bfa" radius={[4, 4, 0, 0]} />
            <Bar dataKey="completed" name="Завершено" fill="#10b981" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Pie Charts Row */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '1rem' }}>
        {/* Vehicles */}
        <div className="chart-card">
          <div className="chart-title"><Truck size={14} style={{ color: '#f59e0b' }} />Статус автопарка</div>
          <ResponsiveContainer width="100%" height={200}>
            <PieChart>
              <Pie data={vehiclePieData} cx="50%" cy="50%" innerRadius={50} outerRadius={80} paddingAngle={3} dataKey="value">
                {vehiclePieData.map((entry, i) => <Cell key={i} fill={entry.color} stroke="none" />)}
              </Pie>
              <Tooltip contentStyle={tooltipStyle} />
              <Legend wrapperStyle={{ fontSize: '0.72rem' }} />
            </PieChart>
          </ResponsiveContainer>
          <div style={{ textAlign: 'center', marginTop: '0.25rem', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
            Всего: <strong style={{ color: 'var(--text-primary)' }}>{stats.vehicles.total}</strong> ТС
          </div>
        </div>

        {/* Drivers */}
        <div className="chart-card">
          <div className="chart-title"><Users size={14} style={{ color: '#a78bfa' }} />Статус водителей</div>
          <ResponsiveContainer width="100%" height={200}>
            <PieChart>
              <Pie data={driverPieData} cx="50%" cy="50%" innerRadius={50} outerRadius={80} paddingAngle={3} dataKey="value">
                {driverPieData.map((entry, i) => <Cell key={i} fill={entry.color} stroke="none" />)}
              </Pie>
              <Tooltip contentStyle={tooltipStyle} />
              <Legend wrapperStyle={{ fontSize: '0.72rem' }} />
            </PieChart>
          </ResponsiveContainer>
          <div style={{ textAlign: 'center', marginTop: '0.25rem', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
            Всего: <strong style={{ color: 'var(--text-primary)' }}>{stats.drivers.total}</strong> водит.
          </div>
        </div>

        {/* Orders */}
        <div className="chart-card">
          <div className="chart-title"><ClipboardList size={14} style={{ color: '#60a5fa' }} />Статус заявок</div>
          <ResponsiveContainer width="100%" height={200}>
            <PieChart>
              <Pie data={orderPieData} cx="50%" cy="50%" innerRadius={50} outerRadius={80} paddingAngle={3} dataKey="value">
                {orderPieData.map((entry, i) => <Cell key={i} fill={entry.color} stroke="none" />)}
              </Pie>
              <Tooltip contentStyle={tooltipStyle} />
              <Legend wrapperStyle={{ fontSize: '0.72rem' }} />
            </PieChart>
          </ResponsiveContainer>
          <div style={{ textAlign: 'center', marginTop: '0.25rem', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
            Всего: <strong style={{ color: 'var(--text-primary)' }}>{stats.orders.total}</strong> заявок
          </div>
        </div>
      </div>

      {/* Radar + Top Drivers */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
        {/* Radar */}
        <div className="chart-card">
          <div className="chart-title"><Star size={14} style={{ color: '#fbbf24' }} />Сводный показатель эффективности</div>
          <ResponsiveContainer width="100%" height={260}>
            <RadarChart data={radarData}>
              <PolarGrid stroke="rgba(56,97,147,0.25)" />
              <PolarAngleAxis dataKey="subject" tick={{ fill: '#4a6785', fontSize: 11 }} />
              <Radar name="Эффективность (%)" dataKey="A" stroke="#3b82f6" fill="#3b82f6" fillOpacity={0.2} strokeWidth={2} dot={{ fill: '#3b82f6', r: 3 }} />
              <Tooltip contentStyle={tooltipStyle} formatter={(v: number) => [`${Math.round(v)}%`, 'Показатель']} />
            </RadarChart>
          </ResponsiveContainer>
        </div>

        {/* Top Drivers Table */}
        <div className="chart-card">
          <div className="chart-title"><Star size={14} style={{ color: '#fbbf24' }} />Топ водителей по завершённым рейсам</div>
          {stats.topDrivers.length === 0 ? (
            <div className="empty-state" style={{ padding: '2rem' }}>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>Нет данных о завершённых рейсах</p>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', marginTop: '0.5rem' }}>
              {stats.topDrivers.map((d, i) => (
                <div key={d.id} style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '0.625rem 0.75rem', background: 'var(--bg-secondary)', borderRadius: 9, border: '1px solid var(--border-secondary)' }}>
                  <span style={{ width: 24, height: 24, borderRadius: 6, background: i === 0 ? 'rgba(251,191,36,0.2)' : i === 1 ? 'rgba(156,163,175,0.2)' : 'rgba(180,130,100,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.75rem', fontWeight: 700, color: i === 0 ? '#fbbf24' : i === 1 ? '#9ca3af' : '#b48264', flexShrink: 0 }}>
                    {i + 1}
                  </span>
                  <span style={{ flex: 1, fontSize: '0.82rem', fontWeight: 500, color: 'var(--text-primary)' }}>{d.fullName}</span>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                    <span style={{ fontSize: '0.75rem', color: '#60a5fa', fontWeight: 700 }}>{d.trips}</span>
                    <span style={{ fontSize: '0.68rem', color: 'var(--text-muted)' }}>рейсов</span>
                  </div>
                  <span style={{ fontSize: '0.75rem', color: '#fbbf24' }}>★ {d.rating}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Summary Table */}
      <div className="chart-card">
        <div className="chart-title"><TrendingUp size={15} style={{ color: '#60a5fa' }} />Итоговая сводная таблица показателей</div>
        <table style={{ width: '100%', borderCollapse: 'separate', borderSpacing: 0 }}>
          <thead>
            <tr>
              {['Показатель', 'Всего', 'Активные / Новые', 'Завершено / Свободно', 'Проблемные'].map(h => (
                <th key={h} style={{ padding: '0.625rem 1rem', textAlign: 'left', fontSize: '0.68rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.08em', borderBottom: '1px solid var(--border-primary)' }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {[
              { name: '🚛 Автопарк', total: stats.vehicles.total, active: stats.vehicles.onTrip, done: stats.vehicles.available, problem: stats.vehicles.maintenance },
              { name: '👤 Водители', total: stats.drivers.total, active: stats.drivers.onTrip, done: stats.drivers.available, problem: `${stats.drivers.onLeave} отп. / ${stats.drivers.inactive} неакт.` },
              { name: '📋 Заявки', total: stats.orders.total, active: stats.orders.new, done: stats.orders.completed, problem: stats.orders.overdue + ' просроч.' },
              { name: '🛣️ Рейсы', total: stats.trips.total, active: stats.trips.active, done: stats.trips.completedThisMonth + ' (мес.)', problem: '—' },
            ].map((row, i) => (
              <tr key={i} style={{ borderBottom: '1px solid rgba(56,97,147,0.1)' }}>
                <td style={{ padding: '0.75rem 1rem', fontWeight: 600, color: 'var(--text-primary)', fontSize: '0.85rem' }}>{row.name}</td>
                <td style={{ padding: '0.75rem 1rem', color: 'var(--text-secondary)', fontSize: '0.85rem' }}>{row.total}</td>
                <td style={{ padding: '0.75rem 1rem', color: '#fbbf24', fontSize: '0.85rem' }}>{row.active}</td>
                <td style={{ padding: '0.75rem 1rem', color: '#34d399', fontSize: '0.85rem' }}>{row.done}</td>
                <td style={{ padding: '0.75rem 1rem', color: '#f87171', fontSize: '0.85rem' }}>{row.problem}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default ReportsPage;
