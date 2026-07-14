import React, { useState } from 'react';
import type { Vehicle, VehicleFormData, VehicleStatus } from '@/types';
import Button from '@/components/ui/Button';

interface Props {
  initial?: Vehicle;
  onSubmit: (data: VehicleFormData) => void;
  onCancel: () => void;
  loading?: boolean;
}

const VehicleForm: React.FC<Props> = ({ initial, onSubmit, onCancel, loading }) => {
  const [form, setForm] = useState<VehicleFormData>({
    brand: initial?.brand || '',
    model: initial?.model || '',
    licensePlate: initial?.licensePlate || '',
    yearOfManufacture: initial?.yearOfManufacture,
    payloadCapacity: initial?.payloadCapacity || 0,
    cargoVolume: initial?.cargoVolume,
    status: initial?.status || 'available',
    vinNumber: initial?.vinNumber || '',
    mileage: initial?.mileage,
    fuelType: initial?.fuelType,
    notes: initial?.notes || '',
  });

  const set = (field: keyof VehicleFormData, value: unknown) => {
    setForm(prev => ({ ...prev, [field]: value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.brand || !form.model || !form.licensePlate) return;
    onSubmit(form);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="form-row">
        <div className="form-group">
          <label className="form-label">Марка *</label>
          <input className="form-input" placeholder="MAN, Scania, Volvo..." value={form.brand} onChange={e => set('brand', e.target.value)} required />
        </div>
        <div className="form-group">
          <label className="form-label">Модель *</label>
          <input className="form-input" placeholder="TGX 26.480" value={form.model} onChange={e => set('model', e.target.value)} required />
        </div>
      </div>

      <div className="form-row">
        <div className="form-group">
          <label className="form-label">Гос. номер *</label>
          <input className="form-input mono" placeholder="01 A 123 BC" value={form.licensePlate} onChange={e => set('licensePlate', e.target.value.toUpperCase())} required />
        </div>
        <div className="form-group">
          <label className="form-label">VIN номер</label>
          <input className="form-input mono" placeholder="WMA06XZZ5MM123001" value={form.vinNumber} onChange={e => set('vinNumber', e.target.value.toUpperCase())} />
        </div>
      </div>

      <div className="form-row">
        <div className="form-group">
          <label className="form-label">Грузоподъёмность (т) *</label>
          <input className="form-input" type="number" min={0} step={0.1} placeholder="20" value={form.payloadCapacity || ''} onChange={e => set('payloadCapacity', parseFloat(e.target.value) || 0)} required />
        </div>
        <div className="form-group">
          <label className="form-label">Объём кузова (м³)</label>
          <input className="form-input" type="number" min={0} step={1} placeholder="80" value={form.cargoVolume || ''} onChange={e => set('cargoVolume', parseFloat(e.target.value) || undefined)} />
        </div>
      </div>

      <div className="form-row">
        <div className="form-group">
          <label className="form-label">Год выпуска</label>
          <input className="form-input" type="number" min={1990} max={new Date().getFullYear()} placeholder="2021" value={form.yearOfManufacture || ''} onChange={e => set('yearOfManufacture', parseInt(e.target.value) || undefined)} />
        </div>
        <div className="form-group">
          <label className="form-label">Пробег (км)</label>
          <input className="form-input" type="number" min={0} step={100} placeholder="150000" value={form.mileage || ''} onChange={e => set('mileage', parseInt(e.target.value) || undefined)} />
        </div>
      </div>

      <div className="form-row">
        <div className="form-group">
          <label className="form-label">Тип топлива</label>
          <select className="form-select" value={form.fuelType || ''} onChange={e => set('fuelType', e.target.value || undefined)}>
            <option value="">— Не указано —</option>
            <option value="diesel">Дизель</option>
            <option value="gasoline">Бензин</option>
            <option value="gas">Газ (ГБО)</option>
            <option value="electric">Электро</option>
            <option value="hybrid">Гибрид</option>
          </select>
        </div>
        <div className="form-group">
          <label className="form-label">Статус</label>
          <select className="form-select" value={form.status} onChange={e => set('status', e.target.value as VehicleStatus)}>
            <option value="available">Свободен</option>
            <option value="on_trip">В рейсе</option>
            <option value="maintenance">На техобслуживании</option>
          </select>
        </div>
      </div>

      <div className="form-group">
        <label className="form-label">Примечания</label>
        <textarea className="form-input" rows={3} placeholder="Дополнительная информация о ТС..." value={form.notes} onChange={e => set('notes', e.target.value)} style={{ resize: 'vertical', minHeight: 80 }} />
      </div>

      <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end', paddingTop: '0.5rem' }}>
        <Button type="button" variant="secondary" onClick={onCancel}>Отмена</Button>
        <Button type="submit" variant="primary" loading={loading}>{initial ? 'Сохранить изменения' : 'Добавить ТС'}</Button>
      </div>
    </form>
  );
};

export default VehicleForm;
