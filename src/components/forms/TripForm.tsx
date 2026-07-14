import React, { useState } from 'react';
import type { Trip, TripFormData, Order, Driver, Vehicle } from '@/types';
import Button from '@/components/ui/Button';
import { toInputDateTime } from '@/utils/format';
import { ArrowRight, AlertCircle } from 'lucide-react';

interface Props {
  initial?: Trip;
  orders: Order[];
  drivers: Driver[];
  vehicles: Vehicle[];
  onSubmit: (data: TripFormData) => void;
  onCancel: () => void;
  loading?: boolean;
}

const TripForm: React.FC<Props> = ({ initial, orders, drivers, vehicles, onSubmit, onCancel, loading }) => {
  const [form, setForm] = useState<TripFormData>({
    orderId: initial?.orderId || '',
    driverId: initial?.driverId || '',
    vehicleId: initial?.vehicleId || '',
    scheduledDeparture: initial?.scheduledDeparture ? toInputDateTime(initial.scheduledDeparture) : '',
    scheduledArrival: initial?.scheduledArrival ? toInputDateTime(initial.scheduledArrival) : '',
    distanceKm: initial?.distanceKm,
    notes: initial?.notes || '',
  });

  const set = (field: keyof TripFormData, value: unknown) => {
    setForm(prev => ({ ...prev, [field]: value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.orderId || !form.driverId || !form.vehicleId || !form.scheduledDeparture) return;
    onSubmit({
      ...form,
      scheduledDeparture: new Date(form.scheduledDeparture).toISOString(),
      scheduledArrival: form.scheduledArrival ? new Date(form.scheduledArrival).toISOString() : undefined,
    });
  };

  const selectedOrder = orders.find(o => o.id === form.orderId);
  const selectedDriver = drivers.find(d => d.id === form.driverId);
  const selectedVehicle = vehicles.find(v => v.id === form.vehicleId);

  const hasAvailableOrders = orders.length > 0;
  const hasAvailableDrivers = drivers.length > 0;
  const hasAvailableVehicles = vehicles.length > 0;

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {/* Availability Warnings */}
      {(!hasAvailableOrders || !hasAvailableDrivers || !hasAvailableVehicles) && (
        <div style={{ padding: '0.875rem', background: 'rgba(245,158,11,0.08)', border: '1px solid rgba(245,158,11,0.25)', borderRadius: 10 }}>
          <div style={{ display: 'flex', gap: 8, color: '#fbbf24', fontSize: '0.82rem', fontWeight: 600, marginBottom: 4 }}>
            <AlertCircle size={15} /> Предупреждение о доступности ресурсов:
          </div>
          <ul style={{ paddingLeft: '1.25rem', color: 'var(--text-muted)', fontSize: '0.8rem', lineHeight: 1.8 }}>
            {!hasAvailableOrders && <li>Нет новых заявок. Создайте заявку в разделе «Заявки»</li>}
            {!hasAvailableDrivers && <li>Нет свободных водителей</li>}
            {!hasAvailableVehicles && <li>Нет свободных транспортных средств</li>}
          </ul>
        </div>
      )}

      {/* Order Selection */}
      <div className="form-group">
        <label className="form-label">Заявка (только новые) *</label>
        <select className="form-select" value={form.orderId} onChange={e => set('orderId', e.target.value)} required>
          <option value="">— Выберите заявку —</option>
          {orders.map(o => (
            <option key={o.id} value={o.id}>
              #{o.orderNumber} · {o.clientName} · {o.originCity} → {o.destinationCity} {o.cargoWeight ? `(${o.cargoWeight} т)` : ''}
            </option>
          ))}
        </select>
      </div>

      {/* Selected Order Info */}
      {selectedOrder && (
        <div style={{ padding: '0.75rem', background: 'rgba(59,130,246,0.07)', border: '1px solid rgba(59,130,246,0.2)', borderRadius: 9, fontSize: '0.8rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: 'var(--text-primary)', fontWeight: 600 }}>
            <span>{selectedOrder.originCity}</span>
            <ArrowRight size={12} style={{ color: 'var(--text-muted)' }} />
            <span>{selectedOrder.destinationCity}</span>
          </div>
          <div style={{ color: 'var(--text-muted)', marginTop: 4 }}>
            Клиент: {selectedOrder.clientName}
            {selectedOrder.cargoWeight && ` · Вес: ${selectedOrder.cargoWeight} т`}
            {selectedOrder.isFragile && ' · 📦 Хрупкий'}
            {selectedOrder.isHazardous && ' · ⚠️ Опасный'}
          </div>
        </div>
      )}

      {/* Driver & Vehicle */}
      <div className="form-row">
        <div className="form-group">
          <label className="form-label">Водитель (только свободные) *</label>
          <select className="form-select" value={form.driverId} onChange={e => set('driverId', e.target.value)} required>
            <option value="">— Выберите водителя —</option>
            {drivers.map(d => (
              <option key={d.id} value={d.id}>
                {d.fullName} · [{d.licenseCategories.join(', ')}] {d.experience ? `· ${d.experience} лет` : ''}
              </option>
            ))}
          </select>
          {selectedDriver && (
            <div style={{ marginTop: 4, fontSize: '0.72rem', color: '#34d399' }}>
              ✓ {selectedDriver.phone} · Рейтинг: ★{selectedDriver.rating || '—'}
            </div>
          )}
        </div>
        <div className="form-group">
          <label className="form-label">Транспортное средство (свободные) *</label>
          <select className="form-select" value={form.vehicleId} onChange={e => set('vehicleId', e.target.value)} required>
            <option value="">— Выберите ТС —</option>
            {vehicles.map(v => (
              <option key={v.id} value={v.id}>
                {v.brand} {v.model} · {v.licensePlate} · {v.payloadCapacity} т
              </option>
            ))}
          </select>
          {selectedVehicle && selectedOrder?.cargoWeight && selectedVehicle.payloadCapacity < selectedOrder.cargoWeight && (
            <div style={{ marginTop: 4, fontSize: '0.72rem', color: '#f87171' }}>
              ⚠️ Грузоподъёмность ({selectedVehicle.payloadCapacity} т) меньше веса груза ({selectedOrder.cargoWeight} т)!
            </div>
          )}
        </div>
      </div>

      {/* Schedule */}
      <div className="form-row">
        <div className="form-group">
          <label className="form-label">Дата и время отправления *</label>
          <input className="form-input" type="datetime-local" value={form.scheduledDeparture} onChange={e => set('scheduledDeparture', e.target.value)} required />
        </div>
        <div className="form-group">
          <label className="form-label">Ожидаемое прибытие</label>
          <input className="form-input" type="datetime-local" value={form.scheduledArrival || ''} onChange={e => set('scheduledArrival', e.target.value)} min={form.scheduledDeparture} />
        </div>
      </div>

      <div className="form-group">
        <label className="form-label">Расстояние маршрута (км)</label>
        <input className="form-input" type="number" min={1} step={1} placeholder="350" value={form.distanceKm || ''} onChange={e => set('distanceKm', parseInt(e.target.value) || undefined)} />
      </div>

      <div className="form-group">
        <label className="form-label">Инструкции для водителя / Примечания</label>
        <textarea className="form-input" rows={2} placeholder="Особые инструкции, контакты на объектах..." value={form.notes} onChange={e => set('notes', e.target.value)} style={{ resize: 'vertical', minHeight: 70 }} />
      </div>

      {!initial && (
        <div style={{ padding: '0.75rem', background: 'rgba(16,185,129,0.07)', border: '1px solid rgba(16,185,129,0.2)', borderRadius: 9, fontSize: '0.78rem', color: '#34d399' }}>
          ✓ При создании рейса: водитель и ТС будут переведены в статус «В рейсе», заявка — в «В обработке»
        </div>
      )}

      <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end', paddingTop: '0.5rem' }}>
        <Button type="button" variant="secondary" onClick={onCancel}>Отмена</Button>
        <Button type="submit" variant="primary" loading={loading} disabled={!hasAvailableOrders || !hasAvailableDrivers || !hasAvailableVehicles}>
          {initial ? 'Сохранить изменения' : 'Создать рейс'}
        </Button>
      </div>
    </form>
  );
};

export default TripForm;
