import React, { useState } from 'react';
import type { Driver, DriverFormData, DriverStatus, LicenseCategory, Vehicle } from '@/types';
import Button from '@/components/ui/Button';
import { toInputDate } from '@/utils/format';

const ALL_CATEGORIES: LicenseCategory[] = ['B', 'C', 'C1', 'D', 'E', 'CE', 'BC'];

interface Props {
  initial?: Driver;
  vehicles: Vehicle[];
  onSubmit: (data: DriverFormData) => void;
  onCancel: () => void;
  loading?: boolean;
}

const DriverForm: React.FC<Props> = ({ initial, vehicles, onSubmit, onCancel, loading }) => {
  const [form, setForm] = useState<DriverFormData>({
    fullName: initial?.fullName || '',
    phone: initial?.phone || '',
    email: initial?.email || '',
    licenseNumber: initial?.licenseNumber || '',
    licenseCategories: initial?.licenseCategories || [],
    licenseExpiry: initial?.licenseExpiry ? toInputDate(initial.licenseExpiry) : '',
    status: initial?.status || 'available',
    vehicleId: initial?.vehicleId || '',
    dateOfBirth: initial?.dateOfBirth ? toInputDate(initial.dateOfBirth) : '',
    address: initial?.address || '',
    experience: initial?.experience,
    salary: initial?.salary,
    notes: initial?.notes || '',
  });

  const set = (field: keyof DriverFormData, value: unknown) => {
    setForm(prev => ({ ...prev, [field]: value }));
  };

  const toggleCategory = (cat: LicenseCategory) => {
    setForm(prev => ({
      ...prev,
      licenseCategories: prev.licenseCategories.includes(cat)
        ? prev.licenseCategories.filter(c => c !== cat)
        : [...prev.licenseCategories, cat],
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.fullName || !form.phone || !form.licenseNumber || !form.licenseExpiry) return;
    if (form.licenseCategories.length === 0) { alert('Выберите хотя бы одну категорию ВУ'); return; }
    onSubmit({
      ...form,
      vehicleId: form.vehicleId || null,
      licenseExpiry: new Date(form.licenseExpiry).toISOString(),
      dateOfBirth: form.dateOfBirth ? new Date(form.dateOfBirth).toISOString() : undefined,
    });
  };

  const availableVehicles = vehicles.filter(v => v.status === 'available' || v.id === initial?.vehicleId);

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="form-row">
        <div className="form-group">
          <label className="form-label">ФИО водителя *</label>
          <input className="form-input" placeholder="Иванов Иван Иванович" value={form.fullName} onChange={e => set('fullName', e.target.value)} required />
        </div>
        <div className="form-group">
          <label className="form-label">Телефон *</label>
          <input className="form-input" placeholder="+998 90 123-45-67" value={form.phone} onChange={e => set('phone', e.target.value)} required />
        </div>
      </div>

      <div className="form-row">
        <div className="form-group">
          <label className="form-label">Email</label>
          <input className="form-input" type="email" placeholder="driver@mail.uz" value={form.email} onChange={e => set('email', e.target.value)} />
        </div>
        <div className="form-group">
          <label className="form-label">Дата рождения</label>
          <input className="form-input" type="date" value={form.dateOfBirth} onChange={e => set('dateOfBirth', e.target.value)} />
        </div>
      </div>

      <div className="form-row">
        <div className="form-group">
          <label className="form-label">Номер ВУ *</label>
          <input className="form-input mono" placeholder="UZ1234567" value={form.licenseNumber} onChange={e => set('licenseNumber', e.target.value)} required />
        </div>
        <div className="form-group">
          <label className="form-label">Срок действия ВУ *</label>
          <input className="form-input" type="date" value={form.licenseExpiry} onChange={e => set('licenseExpiry', e.target.value)} required />
        </div>
      </div>

      {/* License Categories */}
      <div className="form-group">
        <label className="form-label">Категории ВУ * (выберите все)</label>
        <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginTop: 4 }}>
          {ALL_CATEGORIES.map(cat => (
            <button
              key={cat}
              type="button"
              onClick={() => toggleCategory(cat)}
              style={{
                padding: '0.25rem 0.875rem',
                borderRadius: 7,
                fontSize: '0.8rem',
                fontWeight: 700,
                cursor: 'pointer',
                transition: 'all 0.15s',
                background: form.licenseCategories.includes(cat) ? 'rgba(59,130,246,0.15)' : 'var(--bg-secondary)',
                color: form.licenseCategories.includes(cat) ? '#60a5fa' : 'var(--text-muted)',
                border: `1px solid ${form.licenseCategories.includes(cat) ? 'rgba(59,130,246,0.4)' : 'var(--border-primary)'}`,
              }}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      <div className="form-row">
        <div className="form-group">
          <label className="form-label">Статус</label>
          <select className="form-select" value={form.status} onChange={e => set('status', e.target.value as DriverStatus)}>
            <option value="available">Свободен</option>
            <option value="on_trip">В рейсе</option>
            <option value="on_leave">В отпуске</option>
            <option value="inactive">Неактивен</option>
          </select>
        </div>
        <div className="form-group">
          <label className="form-label">Закреплённое ТС</label>
          <select className="form-select" value={form.vehicleId || ''} onChange={e => set('vehicleId', e.target.value)}>
            <option value="">— Не закреплено —</option>
            {availableVehicles.map(v => (
              <option key={v.id} value={v.id}>{v.brand} {v.model} ({v.licensePlate})</option>
            ))}
          </select>
        </div>
      </div>

      <div className="form-row">
        <div className="form-group">
          <label className="form-label">Опыт (лет)</label>
          <input className="form-input" type="number" min={0} max={50} placeholder="5" value={form.experience || ''} onChange={e => set('experience', parseInt(e.target.value) || undefined)} />
        </div>
        <div className="form-group">
          <label className="form-label">Оклад (UZS)</label>
          <input className="form-input" type="number" min={0} step={100000} placeholder="4000000" value={form.salary || ''} onChange={e => set('salary', parseInt(e.target.value) || undefined)} />
        </div>
      </div>

      <div className="form-group">
        <label className="form-label">Адрес проживания</label>
        <input className="form-input" placeholder="Тошкент, Яшнобод тумани..." value={form.address} onChange={e => set('address', e.target.value)} />
      </div>

      <div className="form-group">
        <label className="form-label">Примечания</label>
        <textarea className="form-input" rows={2} placeholder="Дополнительная информация..." value={form.notes} onChange={e => set('notes', e.target.value)} style={{ resize: 'vertical', minHeight: 70 }} />
      </div>

      <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end', paddingTop: '0.5rem' }}>
        <Button type="button" variant="secondary" onClick={onCancel}>Отмена</Button>
        <Button type="submit" variant="primary" loading={loading}>{initial ? 'Сохранить изменения' : 'Добавить водителя'}</Button>
      </div>
    </form>
  );
};

export default DriverForm;
