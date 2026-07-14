import React, { useState } from 'react';
import type { Order, OrderFormData } from '@/types';
import Button from '@/components/ui/Button';
import { toInputDate, toInputDateTime } from '@/utils/format';
import { Package, Flame } from 'lucide-react';

interface Props {
  initial?: Order;
  onSubmit: (data: OrderFormData) => void;
  onCancel: () => void;
  loading?: boolean;
}

const OrderForm: React.FC<Props> = ({ initial, onSubmit, onCancel, loading }) => {
  const [form, setForm] = useState<OrderFormData>({
    clientName: initial?.clientName || '',
    clientPhone: initial?.clientPhone || '',
    clientEmail: initial?.clientEmail || '',
    clientCompany: initial?.clientCompany || '',
    originCity: initial?.originCity || '',
    originAddress: initial?.originAddress || '',
    destinationCity: initial?.destinationCity || '',
    destinationAddress: initial?.destinationAddress || '',
    cargoDescription: initial?.cargoDescription || '',
    cargoWeight: initial?.cargoWeight,
    cargoVolume: initial?.cargoVolume,
    isFragile: initial?.isFragile ?? false,
    isHazardous: initial?.isHazardous ?? false,
    desiredPickupDate: initial?.desiredPickupDate ? toInputDateTime(initial.desiredPickupDate) : '',
    deadline: initial?.deadline ? toInputDateTime(initial.deadline) : '',
    priority: initial?.priority || 2,
    estimatedCost: initial?.estimatedCost,
    notes: initial?.notes || '',
  });

  const set = (field: keyof OrderFormData, value: unknown) => {
    setForm(prev => ({ ...prev, [field]: value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.clientName || !form.originCity || !form.destinationCity) return;
    onSubmit({
      ...form,
      desiredPickupDate: form.desiredPickupDate ? new Date(form.desiredPickupDate as string).toISOString() : undefined,
      deadline: form.deadline ? new Date(form.deadline as string).toISOString() : undefined,
    });
  };

  const PRIORITIES = [
    { value: 1, label: '★ Низкий', color: '#475569' },
    { value: 2, label: '★★ Обычный', color: '#64748b' },
    { value: 3, label: '★★★ Средний', color: '#fbbf24' },
    { value: 4, label: '★★★★ Высокий', color: '#f97316' },
    { value: 5, label: '★★★★★ Критический', color: '#ef4444' },
  ];

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {/* Client Section */}
      <div style={{ padding: '0.875rem', background: 'var(--bg-secondary)', borderRadius: 10, border: '1px solid var(--border-secondary)' }}>
        <p style={{ fontSize: '0.7rem', fontWeight: 700, color: 'var(--text-muted)', letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: '0.75rem' }}>👤 Информация о клиенте</p>
        <div className="form-row">
          <div className="form-group">
            <label className="form-label">ФИО / Контактное лицо *</label>
            <input className="form-input" placeholder="Алишер Каримов" value={form.clientName} onChange={e => set('clientName', e.target.value)} required />
          </div>
          <div className="form-group">
            <label className="form-label">Компания</label>
            <input className="form-input" placeholder='ООО "Агроторг"' value={form.clientCompany} onChange={e => set('clientCompany', e.target.value)} />
          </div>
        </div>
        <div className="form-row">
          <div className="form-group">
            <label className="form-label">Телефон</label>
            <input className="form-input" placeholder="+998 90 123-45-67" value={form.clientPhone} onChange={e => set('clientPhone', e.target.value)} />
          </div>
          <div className="form-group">
            <label className="form-label">Email</label>
            <input className="form-input" type="email" placeholder="info@company.uz" value={form.clientEmail} onChange={e => set('clientEmail', e.target.value)} />
          </div>
        </div>
      </div>

      {/* Route Section */}
      <div style={{ padding: '0.875rem', background: 'var(--bg-secondary)', borderRadius: 10, border: '1px solid var(--border-secondary)' }}>
        <p style={{ fontSize: '0.7rem', fontWeight: 700, color: 'var(--text-muted)', letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: '0.75rem' }}>🗺️ Маршрут</p>
        <div className="form-row">
          <div className="form-group">
            <label className="form-label">Город отправления *</label>
            <input className="form-input" placeholder="Тошкент" value={form.originCity} onChange={e => set('originCity', e.target.value)} required />
          </div>
          <div className="form-group">
            <label className="form-label">Город назначения *</label>
            <input className="form-input" placeholder="Самарқанд" value={form.destinationCity} onChange={e => set('destinationCity', e.target.value)} required />
          </div>
        </div>
        <div className="form-row">
          <div className="form-group">
            <label className="form-label">Адрес забора</label>
            <input className="form-input" placeholder="ул. Навои, 5, склад № 3" value={form.originAddress} onChange={e => set('originAddress', e.target.value)} />
          </div>
          <div className="form-group">
            <label className="form-label">Адрес доставки</label>
            <input className="form-input" placeholder="ул. Регистан, 12" value={form.destinationAddress} onChange={e => set('destinationAddress', e.target.value)} />
          </div>
        </div>
      </div>

      {/* Cargo Section */}
      <div style={{ padding: '0.875rem', background: 'var(--bg-secondary)', borderRadius: 10, border: '1px solid var(--border-secondary)' }}>
        <p style={{ fontSize: '0.7rem', fontWeight: 700, color: 'var(--text-muted)', letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: '0.75rem' }}>📦 Сведения о грузе</p>
        <div className="form-group">
          <label className="form-label">Описание груза</label>
          <input className="form-input" placeholder="Пшеничная мука, мешки по 50 кг" value={form.cargoDescription} onChange={e => set('cargoDescription', e.target.value)} />
        </div>
        <div className="form-row">
          <div className="form-group">
            <label className="form-label">Вес груза (тонн)</label>
            <input className="form-input" type="number" min={0} step={0.1} placeholder="20" value={form.cargoWeight || ''} onChange={e => set('cargoWeight', parseFloat(e.target.value) || undefined)} />
          </div>
          <div className="form-group">
            <label className="form-label">Объём груза (м³)</label>
            <input className="form-input" type="number" min={0} step={1} placeholder="75" value={form.cargoVolume || ''} onChange={e => set('cargoVolume', parseFloat(e.target.value) || undefined)} />
          </div>
        </div>
        <div style={{ display: 'flex', gap: '0.75rem' }}>
          <label className="form-checkbox-wrapper" style={{ flex: 1 }}>
            <input type="checkbox" checked={form.isFragile} onChange={e => set('isFragile', e.target.checked)} />
            <div className="form-checkbox-custom">
              {form.isFragile && <span style={{ fontSize: '0.6rem', color: 'white' }}>✓</span>}
            </div>
            <Package size={14} style={{ color: '#60a5fa' }} />
            <span style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>Хрупкий груз</span>
          </label>
          <label className="form-checkbox-wrapper" style={{ flex: 1 }}>
            <input type="checkbox" checked={form.isHazardous} onChange={e => set('isHazardous', e.target.checked)} />
            <div className="form-checkbox-custom">
              {form.isHazardous && <span style={{ fontSize: '0.6rem', color: 'white' }}>✓</span>}
            </div>
            <Flame size={14} style={{ color: '#f97316' }} />
            <span style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>Опасный груз (ADR)</span>
          </label>
        </div>
      </div>

      {/* Priority & Dates */}
      <div className="form-row">
        <div className="form-group">
          <label className="form-label">Приоритет</label>
          <select className="form-select" value={form.priority} onChange={e => set('priority', parseInt(e.target.value) as 1 | 2 | 3 | 4 | 5)}>
            {PRIORITIES.map(p => <option key={p.value} value={p.value}>{p.label}</option>)}
          </select>
        </div>
        <div className="form-group">
          <label className="form-label">Ориентировочная стоимость (UZS)</label>
          <input className="form-input" type="number" min={0} step={10000} placeholder="2000000" value={form.estimatedCost || ''} onChange={e => set('estimatedCost', parseInt(e.target.value) || undefined)} />
        </div>
      </div>

      <div className="form-row">
        <div className="form-group">
          <label className="form-label">Желаемая дата погрузки</label>
          <input className="form-input" type="datetime-local" value={form.desiredPickupDate as string || ''} onChange={e => set('desiredPickupDate', e.target.value)} />
        </div>
        <div className="form-group">
          <label className="form-label">Крайний срок доставки</label>
          <input className="form-input" type="datetime-local" value={form.deadline as string || ''} onChange={e => set('deadline', e.target.value)} />
        </div>
      </div>

      <div className="form-group">
        <label className="form-label">Примечания</label>
        <textarea className="form-input" rows={2} placeholder="Особые требования к перевозке..." value={form.notes} onChange={e => set('notes', e.target.value)} style={{ resize: 'vertical', minHeight: 70 }} />
      </div>

      <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end', paddingTop: '0.5rem' }}>
        <Button type="button" variant="secondary" onClick={onCancel}>Отмена</Button>
        <Button type="submit" variant="primary" loading={loading}>{initial ? 'Сохранить изменения' : 'Создать заявку'}</Button>
      </div>
    </form>
  );
};

export default OrderForm;
