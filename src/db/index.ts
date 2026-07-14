import { v4 as uuidv4 } from 'uuid';
import type {
  Vehicle, Driver, Order, Trip, User, DashboardStats,
  VehicleFormData, DriverFormData, OrderFormData, TripFormData,
  PaginatedResult, VehicleQuery, DriverQuery, OrderQuery, TripQuery
} from '@/types';

// ===== STORAGE KEYS =====
const KEYS = {
  vehicles: 'dispatch_vehicles',
  drivers: 'dispatch_drivers',
  orders: 'dispatch_orders',
  trips: 'dispatch_trips',
  users: 'dispatch_users',
  passwords: 'dispatch_passwords',
  currentUser: 'dispatch_current_user',
  orderCounter: 'dispatch_order_counter',
  tripCounter: 'dispatch_trip_counter',
};

// ===== PASSWORD STORE =====
function getPasswords(): Record<string, string> {
  try {
    return JSON.parse(localStorage.getItem(KEYS.passwords) || '{}');
  } catch { return {}; }
}

function savePasswords(passwords: Record<string, string>): void {
  localStorage.setItem(KEYS.passwords, JSON.stringify(passwords));
}

function initPasswords(): void {
  const passwords = getPasswords();
  if (!passwords['u1']) {
    passwords['u1'] = 'admin123';
    passwords['u2'] = 'dispatcher123';
    savePasswords(passwords);
  }
}

initPasswords();

// ===== HELPERS =====
function getAll<T>(key: string): T[] {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : [];
  } catch { return []; }
}

function saveAll<T>(key: string, data: T[]): void {
  localStorage.setItem(key, JSON.stringify(data));
}

function nextCounter(key: string): number {
  const current = parseInt(localStorage.getItem(key) || '0', 10);
  const next = current + 1;
  localStorage.setItem(key, String(next));
  return next;
}

function paginate<T>(
  items: T[],
  page = 1,
  limit = 10
): PaginatedResult<T> {
  const total = items.length;
  const totalPages = Math.max(1, Math.ceil(total / limit));
  const safePage = Math.min(Math.max(1, page), totalPages);
  const skip = (safePage - 1) * limit;
  return {
    items: items.slice(skip, skip + limit),
    meta: { total, page: safePage, totalPages, limit },
  };
}

// ===== SEED DATA =====
function seedIfEmpty(): void {
  // Seed Users
  if (getAll<User>(KEYS.users).length === 0) {
    const users: User[] = [
      {
        id: 'u1',
        username: 'admin',
        email: 'admin@dispatch.uz',
        fullName: 'Администратор Системы',
        role: 'admin',
        isActive: true,
        createdAt: new Date(Date.now() - 90 * 86400000).toISOString(),
      },
      {
        id: 'u2',
        username: 'dispatcher1',
        email: 'komiljon@dispatch.uz',
        fullName: 'Комилжон Умаров',
        role: 'dispatcher',
        isActive: true,
        createdAt: new Date(Date.now() - 60 * 86400000).toISOString(),
      },
    ];
    saveAll(KEYS.users, users);
  }

  // Seed Vehicles
  if (getAll<Vehicle>(KEYS.vehicles).length === 0) {
    const vehicles: Vehicle[] = [
      { id: 'v1', brand: 'MAN', model: 'TGX 26.480', licensePlate: '01 A 123 BC', yearOfManufacture: 2021, payloadCapacity: 25, cargoVolume: 92, status: 'available', fuelType: 'diesel', mileage: 145000, vinNumber: 'WMA06XZZ5MM123001', createdAt: d(-30), updatedAt: d(-5) },
      { id: 'v2', brand: 'Scania', model: 'R 450', licensePlate: '01 B 456 DE', yearOfManufacture: 2020, payloadCapacity: 24, cargoVolume: 88, status: 'on_trip', fuelType: 'diesel', mileage: 210000, createdAt: d(-60), updatedAt: d(-1) },
      { id: 'v3', brand: 'Volvo', model: 'FH 500', licensePlate: '30 C 789 FG', yearOfManufacture: 2022, payloadCapacity: 26, cargoVolume: 96, status: 'available', fuelType: 'diesel', mileage: 89000, vinNumber: 'YV2RT40A8KB123456', createdAt: d(-45), updatedAt: d(-3) },
      { id: 'v4', brand: 'Mercedes', model: 'Actros 1851', licensePlate: '30 D 321 HI', yearOfManufacture: 2019, payloadCapacity: 22, cargoVolume: 84, status: 'maintenance', fuelType: 'diesel', mileage: 340000, notes: 'Плановое ТО, замена масла и фильтров', createdAt: d(-90), updatedAt: d(0) },
      { id: 'v5', brand: 'DAF', model: 'XF 480', licensePlate: '10 E 654 JK', yearOfManufacture: 2021, payloadCapacity: 24, cargoVolume: 90, status: 'available', fuelType: 'diesel', mileage: 125000, createdAt: d(-50), updatedAt: d(-7) },
      { id: 'v6', brand: 'Iveco', model: 'S-Way 490', licensePlate: '10 F 987 LM', yearOfManufacture: 2023, payloadCapacity: 25, cargoVolume: 94, status: 'available', fuelType: 'diesel', mileage: 45000, createdAt: d(-20), updatedAt: d(-2) },
      { id: 'v7', brand: 'Renault', model: 'T 480', licensePlate: '25 G 111 NO', yearOfManufacture: 2020, payloadCapacity: 23, cargoVolume: 86, status: 'on_trip', fuelType: 'diesel', mileage: 178000, createdAt: d(-70), updatedAt: d(-1) },
      { id: 'v8', brand: 'Kamaz', model: '5490-S5', licensePlate: '25 H 222 PQ', yearOfManufacture: 2018, payloadCapacity: 20, cargoVolume: 76, status: 'available', fuelType: 'diesel', mileage: 420000, notes: 'Требует замены передних тормозных колодок в течение 2 месяцев', createdAt: d(-120), updatedAt: d(-10) },
    ];
    saveAll(KEYS.vehicles, vehicles);
  }

  // Seed Drivers
  if (getAll<Driver>(KEYS.drivers).length === 0) {
    const drivers: Driver[] = [
      { id: 'd1', fullName: 'Алишер Мирзаев', phone: '+998 90 123-45-67', email: 'alisher@mail.uz', licenseNumber: 'UZ1234567', licenseCategories: ['C', 'E'], licenseExpiry: future(18), status: 'available', vehicleId: 'v1', experience: 8, salary: 4200000, rating: 4.8, address: 'Тошкент, Яшнобод тумани', createdAt: d(-80), updatedAt: d(-3) },
      { id: 'd2', fullName: 'Бахтиёр Хасанов', phone: '+998 91 234-56-78', email: 'baxtiyor@mail.uz', licenseNumber: 'UZ2345678', licenseCategories: ['C', 'E', 'CE'], licenseExpiry: future(6), status: 'on_trip', vehicleId: 'v2', experience: 12, salary: 5500000, rating: 4.9, address: 'Самарқанд шаҳри', createdAt: d(-110), updatedAt: d(-1) },
      { id: 'd3', fullName: 'Дилшод Рахимов', phone: '+998 93 345-67-89', licenseNumber: 'UZ3456789', licenseCategories: ['B', 'C'], licenseExpiry: future(24), status: 'available', vehicleId: 'v3', experience: 5, salary: 3800000, rating: 4.6, createdAt: d(-40), updatedAt: d(-5) },
      { id: 'd4', fullName: 'Жасур Турсунов', phone: '+998 94 456-78-90', licenseNumber: 'UZ4567890', licenseCategories: ['C', 'CE'], licenseExpiry: future(3), status: 'available', vehicleId: 'v5', experience: 15, salary: 6000000, rating: 4.7, address: 'Фарғона шаҳри', createdAt: d(-150), updatedAt: d(-2) },
      { id: 'd5', fullName: 'Комил Юлдашев', phone: '+998 95 567-89-01', licenseNumber: 'UZ5678901', licenseCategories: ['C', 'E', 'CE'], licenseExpiry: future(1), status: 'on_trip', vehicleId: 'v7', experience: 9, salary: 4800000, rating: 4.5, address: 'Тошкент, Мирзо Улуғбек тумани', createdAt: d(-100), updatedAt: d(-1) },
      { id: 'd6', fullName: 'Лочин Каримов', phone: '+998 97 678-90-12', licenseNumber: 'UZ6789012', licenseCategories: ['C'], licenseExpiry: future(30), status: 'on_leave', experience: 3, salary: 3200000, rating: 4.3, createdAt: d(-30), updatedAt: d(-15) },
      { id: 'd7', fullName: 'Мансур Нурматов', phone: '+998 98 789-01-23', email: 'mansur@mail.uz', licenseNumber: 'UZ7890123', licenseCategories: ['B', 'C', 'D'], licenseExpiry: future(12), status: 'available', vehicleId: 'v6', experience: 7, salary: 4100000, rating: 4.4, createdAt: d(-55), updatedAt: d(-4) },
      { id: 'd8', fullName: 'Нодир Исмоилов', phone: '+998 99 890-12-34', licenseNumber: 'UZ8901234', licenseCategories: ['C', 'CE'], licenseExpiry: past(2), status: 'inactive', experience: 20, salary: 5200000, rating: 4.2, address: 'Бухоро шаҳри', notes: 'Водительское удостоверение просрочено, на переоформлении', createdAt: d(-200), updatedAt: d(-20) },
    ];
    saveAll(KEYS.drivers, drivers);
  }

  // Seed Orders
  if (getAll<Order>(KEYS.orders).length === 0) {
    localStorage.setItem(KEYS.orderCounter, '10');
    const orders: Order[] = [
      { id: 'o1', orderNumber: 1, clientName: 'ООО "Агроторг"', clientPhone: '+998 71 234-56-78', clientEmail: 'info@agrotorg.uz', clientCompany: 'ООО "Агроторг"', originCity: 'Тошкент', originAddress: 'Чилонзор тумани, 12-квартал', destinationCity: 'Самарқанд', destinationAddress: 'Сиёб бозори, 5-склад', cargoDescription: 'Пшеничная мука, мешки по 50 кг', cargoWeight: 20, cargoVolume: 72, isFragile: false, isHazardous: false, status: 'completed', priority: 2, estimatedCost: 1800000, actualCost: 1750000, createdAt: d(-25), updatedAt: d(-20) },
      { id: 'o2', orderNumber: 2, clientName: 'ИП Тошматов', clientPhone: '+998 90 111-22-33', clientCompany: 'ИП Тошматов', originCity: 'Фарғона', destinationCity: 'Тошкент', cargoDescription: 'Электронное оборудование (компьютеры, мониторы)', cargoWeight: 8, cargoVolume: 30, isFragile: true, isHazardous: false, deadline: future(5), status: 'in_progress', priority: 4, estimatedCost: 2200000, createdAt: d(-3), updatedAt: d(-1) },
      { id: 'o3', orderNumber: 3, clientName: 'АО "Узбекуголь"', clientPhone: '+998 71 345-67-89', clientEmail: 'logistics@uzbekugol.uz', clientCompany: 'АО "Узбекуголь"', originCity: 'Ангрен', destinationCity: 'Тошкент', cargoDescription: 'Уголь технический, насыпной', cargoWeight: 25, isFragile: false, isHazardous: false, deadline: future(2), status: 'in_progress', priority: 3, estimatedCost: 1500000, createdAt: d(-5), updatedAt: d(-2) },
      { id: 'o4', orderNumber: 4, clientName: 'ООО "ФармМед"', clientPhone: '+998 71 456-78-90', clientEmail: 'supply@farmmed.uz', clientCompany: 'ООО "ФармМед"', originCity: 'Тошкент', destinationCity: 'Наманган', cargoDescription: 'Медикаменты, хладагенты', cargoWeight: 3, cargoVolume: 12, isFragile: true, isHazardous: false, deadline: future(1), status: 'new', priority: 5, estimatedCost: 3500000, notes: 'Требует рефрижератора! Температура +2..+8°C', createdAt: d(-1), updatedAt: d(-1) },
      { id: 'o5', orderNumber: 5, clientName: 'Строймаркет "Кирпич"', clientPhone: '+998 93 567-89-01', clientCompany: 'Строймаркет "Кирпич"', originCity: 'Бухоро', destinationCity: 'Тошкент', cargoDescription: 'Кирпич красный, поддоны 500 шт', cargoWeight: 24, isFragile: false, isHazardous: false, status: 'completed', priority: 2, estimatedCost: 2800000, actualCost: 2800000, createdAt: d(-40), updatedAt: d(-35) },
      { id: 'o6', orderNumber: 6, clientName: 'АО "Химпром"', clientPhone: '+998 71 678-90-12', clientEmail: 'safety@himprom.uz', clientCompany: 'АО "Химпром"', originCity: 'Чирчиқ', destinationCity: 'Самарқанд', cargoDescription: 'Химические удобрения (аммиачная селитра)', cargoWeight: 22, isFragile: false, isHazardous: true, deadline: future(7), status: 'new', priority: 3, estimatedCost: 2100000, notes: 'ОПАСНЫЙ ГРУЗ! Класс 5.1. Требует специального допуска водителя', createdAt: d(-2), updatedAt: d(-2) },
      { id: 'o7', orderNumber: 7, clientName: 'ООО "Кириш"', clientPhone: '+998 94 789-01-23', clientCompany: 'ООО "Кириш"', originCity: 'Тошкент', destinationCity: 'Андижон', cargoDescription: 'Мебель в разборе (диваны, кресла)', cargoWeight: 12, cargoVolume: 65, isFragile: true, isHazardous: false, status: 'cancelled', priority: 2, estimatedCost: 1900000, notes: 'Отменено заказчиком', createdAt: d(-15), updatedAt: d(-14) },
      { id: 'o8', orderNumber: 8, clientName: 'АО "УзДэу"', clientPhone: '+998 71 890-12-34', clientEmail: 'logistics@uzdaewoo.uz', clientCompany: 'АО "УзДэу"', originCity: 'Асака', destinationCity: 'Тошкент', cargoDescription: 'Автозапчасти, коробки 20 шт', cargoWeight: 5, cargoVolume: 25, isFragile: false, isHazardous: false, deadline: future(10), status: 'new', priority: 2, estimatedCost: 800000, createdAt: d(-1), updatedAt: d(-1) },
      { id: 'o9', orderNumber: 9, clientName: 'ООО "Текстиль Плюс"', clientPhone: '+998 95 901-23-45', clientCompany: 'ООО "Текстиль Плюс"', originCity: 'Наманган', destinationCity: 'Тошкент', cargoDescription: 'Хлопковая ткань, рулоны 200 шт', cargoWeight: 18, cargoVolume: 55, isFragile: false, isHazardous: false, deadline: past(1), status: 'new', priority: 4, estimatedCost: 2400000, notes: 'ПРОСРОЧЕННАЯ ЗАЯВКА — требует немедленного внимания!', createdAt: d(-10), updatedAt: d(-8) },
      { id: 'o10', orderNumber: 10, clientName: 'ИП Каримов А.', clientPhone: '+998 97 012-34-56', clientCompany: 'ИП Каримов А.', originCity: 'Тошкент', destinationCity: 'Қарши', cargoDescription: 'Продукты питания (консервы)', cargoWeight: 16, cargoVolume: 48, isFragile: false, isHazardous: false, deadline: future(14), status: 'new', priority: 1, estimatedCost: 1600000, createdAt: d(0), updatedAt: d(0) },
    ];
    saveAll(KEYS.orders, orders);
  }

  // Seed Trips
  if (getAll<Trip>(KEYS.trips).length === 0) {
    localStorage.setItem(KEYS.tripCounter, '5');
    const vehicles = getAll<Vehicle>(KEYS.vehicles);
    const drivers = getAll<Driver>(KEYS.drivers);
    const orders = getAll<Order>(KEYS.orders);
    const users = getAll<User>(KEYS.users);

    const trips: Trip[] = [
      {
        id: 't1', tripNumber: 1,
        orderId: 'o1', order: orders.find(o => o.id === 'o1')!,
        driverId: 'd1', driver: drivers.find(d => d.id === 'd1')!,
        vehicleId: 'v1', vehicle: vehicles.find(v => v.id === 'v1')!,
        dispatcherId: 'u2', dispatcher: users.find(u => u.id === 'u2'),
        scheduledDeparture: d(-25), scheduledArrival: d(-24),
        actualDeparture: d(-25), actualArrival: d(-24),
        status: 'arrived', distanceKm: 350, fuelConsumed: 115,
        createdAt: d(-25), updatedAt: d(-24),
      },
      {
        id: 't2', tripNumber: 2,
        orderId: 'o5', order: orders.find(o => o.id === 'o5')!,
        driverId: 'd3', driver: drivers.find(d => d.id === 'd3')!,
        vehicleId: 'v3', vehicle: vehicles.find(v => v.id === 'v3')!,
        dispatcherId: 'u2', dispatcher: users.find(u => u.id === 'u2'),
        scheduledDeparture: d(-40), scheduledArrival: d(-38),
        actualDeparture: d(-40), actualArrival: d(-38),
        status: 'arrived', distanceKm: 600, fuelConsumed: 195,
        createdAt: d(-40), updatedAt: d(-38),
      },
      {
        id: 't3', tripNumber: 3,
        orderId: 'o2', order: orders.find(o => o.id === 'o2')!,
        driverId: 'd2', driver: drivers.find(d => d.id === 'd2')!,
        vehicleId: 'v2', vehicle: vehicles.find(v => v.id === 'v2')!,
        dispatcherId: 'u2', dispatcher: users.find(u => u.id === 'u2'),
        scheduledDeparture: d(-3), scheduledArrival: future(2),
        actualDeparture: d(-3),
        status: 'en_route', distanceKm: 420,
        createdAt: d(-3), updatedAt: d(-1),
      },
      {
        id: 't4', tripNumber: 4,
        orderId: 'o3', order: orders.find(o => o.id === 'o3')!,
        driverId: 'd5', driver: drivers.find(d => d.id === 'd5')!,
        vehicleId: 'v7', vehicle: vehicles.find(v => v.id === 'v7')!,
        dispatcherId: 'u1', dispatcher: users.find(u => u.id === 'u1'),
        scheduledDeparture: d(-2), scheduledArrival: future(0),
        status: 'scheduled', distanceKm: 65,
        createdAt: d(-2), updatedAt: d(-2),
      },
      {
        id: 't5', tripNumber: 5,
        orderId: 'o7', order: orders.find(o => o.id === 'o7')!,
        driverId: 'd4', driver: drivers.find(d => d.id === 'd4')!,
        vehicleId: 'v5', vehicle: vehicles.find(v => v.id === 'v5')!,
        dispatcherId: 'u2', dispatcher: users.find(u => u.id === 'u2'),
        scheduledDeparture: d(-15), scheduledArrival: d(-13),
        status: 'cancelled', notes: 'Отменено в связи с отменой заказа',
        createdAt: d(-15), updatedAt: d(-14),
      },
    ];
    saveAll(KEYS.trips, trips);
  }
}

// ===== DATE HELPERS =====
function d(daysOffset: number): string {
  const date = new Date();
  date.setDate(date.getDate() + daysOffset);
  return date.toISOString();
}

function future(months: number): string {
  const date = new Date();
  date.setMonth(date.getMonth() + months);
  return date.toISOString();
}

function past(months: number): string {
  const date = new Date();
  date.setMonth(date.getMonth() - months);
  return date.toISOString();
}

// Initialize seed data
seedIfEmpty();

// ===== UUID =====
function uid(): string {
  return uuidv4();
}

// ===== VEHICLES API =====
export const vehiclesDB = {
  getAll(query: VehicleQuery = {}): PaginatedResult<Vehicle> {
    let items = getAll<Vehicle>(KEYS.vehicles);

    if (query.status && query.status !== 'all') {
      items = items.filter(v => v.status === query.status);
    }

    if (query.search) {
      const s = query.search.toLowerCase();
      items = items.filter(v =>
        v.brand.toLowerCase().includes(s) ||
        v.model.toLowerCase().includes(s) ||
        v.licensePlate.toLowerCase().includes(s) ||
        (v.vinNumber?.toLowerCase().includes(s))
      );
    }

    items = items.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    return paginate(items, query.page, query.limit);
  },

  getById(id: string): Vehicle | undefined {
    return getAll<Vehicle>(KEYS.vehicles).find(v => v.id === id);
  },

  create(data: VehicleFormData): Vehicle {
    const vehicles = getAll<Vehicle>(KEYS.vehicles);
    if (vehicles.find(v => v.licensePlate === data.licensePlate)) {
      throw new Error(`Транспортное средство с номером "${data.licensePlate}" уже существует`);
    }
    const vehicle: Vehicle = {
      id: uid(),
      ...data,
      payloadCapacity: Number(data.payloadCapacity),
      cargoVolume: data.cargoVolume ? Number(data.cargoVolume) : undefined,
      yearOfManufacture: data.yearOfManufacture ? Number(data.yearOfManufacture) : undefined,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    vehicles.push(vehicle);
    saveAll(KEYS.vehicles, vehicles);
    return vehicle;
  },

  update(id: string, data: Partial<VehicleFormData>): Vehicle {
    const vehicles = getAll<Vehicle>(KEYS.vehicles);
    const idx = vehicles.findIndex(v => v.id === id);
    if (idx === -1) throw new Error('Транспортное средство не найдено');

    if (data.licensePlate) {
      const dup = vehicles.find(v => v.licensePlate === data.licensePlate && v.id !== id);
      if (dup) throw new Error(`Транспортное средство с номером "${data.licensePlate}" уже существует`);
    }

    vehicles[idx] = { ...vehicles[idx], ...data, updatedAt: new Date().toISOString() };
    saveAll(KEYS.vehicles, vehicles);
    return vehicles[idx];
  },

  delete(id: string): void {
    const trips = getAll<Trip>(KEYS.trips);
    const active = trips.filter(t => t.vehicleId === id && ['scheduled', 'en_route'].includes(t.status));
    if (active.length > 0) throw new Error('Нельзя удалить транспортное средство: есть активные рейсы');
    const vehicles = getAll<Vehicle>(KEYS.vehicles).filter(v => v.id !== id);
    saveAll(KEYS.vehicles, vehicles);
  },
};

// ===== DRIVERS API =====
export const driversDB = {
  getAll(query: DriverQuery = {}): PaginatedResult<Driver> {
    const vehicles = getAll<Vehicle>(KEYS.vehicles);
    let items = getAll<Driver>(KEYS.drivers).map(d => ({
      ...d,
      vehicle: d.vehicleId ? vehicles.find(v => v.id === d.vehicleId) : undefined,
    }));

    if (query.status && query.status !== 'all') {
      items = items.filter(d => d.status === query.status);
    }

    if (query.search) {
      const s = query.search.toLowerCase();
      items = items.filter(d =>
        d.fullName.toLowerCase().includes(s) ||
        d.phone.includes(s) ||
        d.licenseNumber.toLowerCase().includes(s) ||
        (d.email?.toLowerCase().includes(s))
      );
    }

    items = items.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    return paginate(items, query.page, query.limit);
  },

  getById(id: string): Driver | undefined {
    const drivers = getAll<Driver>(KEYS.drivers);
    const d = drivers.find(d => d.id === id);
    if (!d) return undefined;
    const vehicles = getAll<Vehicle>(KEYS.vehicles);
    return { ...d, vehicle: d.vehicleId ? vehicles.find(v => v.id === d.vehicleId) : undefined };
  },

  create(data: DriverFormData): Driver {
    const drivers = getAll<Driver>(KEYS.drivers);
    if (drivers.find(d => d.phone === data.phone)) throw new Error('Водитель с таким телефоном уже существует');
    if (data.licenseNumber && drivers.find(d => d.licenseNumber === data.licenseNumber))
      throw new Error('Водитель с таким номером ВУ уже существует');

    const driver: Driver = {
      id: uid(),
      ...data,
      vehicleId: data.vehicleId || undefined,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    drivers.push(driver);
    saveAll(KEYS.drivers, drivers);
    return driver;
  },

  update(id: string, data: Partial<DriverFormData>): Driver {
    const drivers = getAll<Driver>(KEYS.drivers);
    const idx = drivers.findIndex(d => d.id === id);
    if (idx === -1) throw new Error('Водитель не найден');
    drivers[idx] = { ...drivers[idx], ...data, vehicleId: data.vehicleId || undefined, updatedAt: new Date().toISOString() };
    saveAll(KEYS.drivers, drivers);
    const vehicles = getAll<Vehicle>(KEYS.vehicles);
    return { ...drivers[idx], vehicle: drivers[idx].vehicleId ? vehicles.find(v => v.id === drivers[idx].vehicleId) : undefined };
  },

  delete(id: string): void {
    const trips = getAll<Trip>(KEYS.trips);
    const active = trips.filter(t => t.driverId === id && ['scheduled', 'en_route'].includes(t.status));
    if (active.length > 0) throw new Error('Нельзя удалить водителя: он участвует в активном рейсе');
    const drivers = getAll<Driver>(KEYS.drivers).filter(d => d.id !== id);
    saveAll(KEYS.drivers, drivers);
  },
};

// ===== ORDERS API =====
export const ordersDB = {
  getAll(query: OrderQuery = {}): PaginatedResult<Order> {
    let items = getAll<Order>(KEYS.orders);

    if (query.status && query.status !== 'all') {
      items = items.filter(o => o.status === query.status);
    }

    if (query.priority) {
      items = items.filter(o => o.priority === query.priority);
    }

    if (query.search) {
      const s = query.search.toLowerCase();
      items = items.filter(o =>
        o.clientName.toLowerCase().includes(s) ||
        o.originCity.toLowerCase().includes(s) ||
        o.destinationCity.toLowerCase().includes(s) ||
        String(o.orderNumber).includes(s) ||
        (o.cargoDescription?.toLowerCase().includes(s)) ||
        (o.clientCompany?.toLowerCase().includes(s))
      );
    }

    items = items.sort((a, b) => {
      if (b.priority !== a.priority) return b.priority - a.priority;
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });

    return paginate(items, query.page, query.limit);
  },

  getById(id: string): Order | undefined {
    return getAll<Order>(KEYS.orders).find(o => o.id === id);
  },

  create(data: OrderFormData): Order {
    const orders = getAll<Order>(KEYS.orders);
    const order: Order = {
      id: uid(),
      orderNumber: nextCounter(KEYS.orderCounter),
      ...data,
      isFragile: data.isFragile ?? false,
      isHazardous: data.isHazardous ?? false,
      status: 'new',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    orders.push(order);
    saveAll(KEYS.orders, orders);
    return order;
  },

  update(id: string, data: Partial<OrderFormData & { status?: OrderStatus }>): Order {
    const orders = getAll<Order>(KEYS.orders);
    const idx = orders.findIndex(o => o.id === id);
    if (idx === -1) throw new Error('Заказ не найден');
    orders[idx] = { ...orders[idx], ...data, updatedAt: new Date().toISOString() };
    saveAll(KEYS.orders, orders);
    return orders[idx];
  },

  delete(id: string): void {
    const trips = getAll<Trip>(KEYS.trips);
    const active = trips.filter(t => t.orderId === id && ['scheduled', 'en_route'].includes(t.status));
    if (active.length > 0) throw new Error('Нельзя удалить заказ: по нему есть активный рейс');
    const orders = getAll<Order>(KEYS.orders).filter(o => o.id !== id);
    saveAll(KEYS.orders, orders);
  },
};

// ===== TRIPS API =====
export const tripsDB = {
  getAll(query: TripQuery = {}): PaginatedResult<Trip> {
    const vehicles = getAll<Vehicle>(KEYS.vehicles);
    const drivers = getAll<Driver>(KEYS.drivers);
    const orders = getAll<Order>(KEYS.orders);
    const users = getAll<User>(KEYS.users);

    let items = getAll<Trip>(KEYS.trips).map(t => ({
      ...t,
      vehicle: vehicles.find(v => v.id === t.vehicleId)!,
      driver: drivers.find(d => d.id === t.driverId)!,
      order: orders.find(o => o.id === t.orderId)!,
      dispatcher: t.dispatcherId ? users.find(u => u.id === t.dispatcherId) : undefined,
    }));

    if (query.status && query.status !== 'all') {
      items = items.filter(t => t.status === query.status);
    }

    if (query.driverId) items = items.filter(t => t.driverId === query.driverId);
    if (query.vehicleId) items = items.filter(t => t.vehicleId === query.vehicleId);

    items = items.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    return paginate(items, query.page, query.limit);
  },

  getById(id: string): Trip | undefined {
    const vehicles = getAll<Vehicle>(KEYS.vehicles);
    const drivers = getAll<Driver>(KEYS.drivers);
    const orders = getAll<Order>(KEYS.orders);
    const users = getAll<User>(KEYS.users);
    const t = getAll<Trip>(KEYS.trips).find(t => t.id === id);
    if (!t) return undefined;
    return {
      ...t,
      vehicle: vehicles.find(v => v.id === t.vehicleId)!,
      driver: drivers.find(d => d.id === t.driverId)!,
      order: orders.find(o => o.id === t.orderId)!,
      dispatcher: t.dispatcherId ? users.find(u => u.id === t.dispatcherId) : undefined,
    };
  },

  create(data: TripFormData, dispatcherId: string): Trip {
    const trips = getAll<Trip>(KEYS.trips);
    const vehicles = getAll<Vehicle>(KEYS.vehicles);
    const drivers = getAll<Driver>(KEYS.drivers);
    const orders = getAll<Order>(KEYS.orders);
    const users = getAll<User>(KEYS.users);

    const order = orders.find(o => o.id === data.orderId);
    if (!order) throw new Error('Заказ не найден');
    if (order.status !== 'new') throw new Error(`Нельзя создать рейс для заказа со статусом "${order.status}"`);

    const driver = drivers.find(d => d.id === data.driverId);
    if (!driver) throw new Error('Водитель не найден');
    if (driver.status !== 'available') throw new Error('Водитель недоступен или уже в рейсе');

    const vehicle = vehicles.find(v => v.id === data.vehicleId);
    if (!vehicle) throw new Error('Транспортное средство не найдено');
    if (vehicle.status !== 'available') throw new Error('Транспортное средство недоступно');

    const existActive = trips.find(t => t.orderId === data.orderId && ['scheduled', 'en_route'].includes(t.status));
    if (existActive) throw new Error('Для данного заказа уже существует активный рейс');

    // Update statuses
    const vehiclesUp = vehicles.map(v => v.id === data.vehicleId ? { ...v, status: 'on_trip' as const, updatedAt: new Date().toISOString() } : v);
    const driversUp = drivers.map(d => d.id === data.driverId ? { ...d, status: 'on_trip' as const, updatedAt: new Date().toISOString() } : d);
    const ordersUp = orders.map(o => o.id === data.orderId ? { ...o, status: 'in_progress' as const, updatedAt: new Date().toISOString() } : o);

    saveAll(KEYS.vehicles, vehiclesUp);
    saveAll(KEYS.drivers, driversUp);
    saveAll(KEYS.orders, ordersUp);

    const trip: Trip = {
      id: uid(),
      tripNumber: nextCounter(KEYS.tripCounter),
      orderId: data.orderId,
      driverId: data.driverId,
      vehicleId: data.vehicleId,
      dispatcherId,
      scheduledDeparture: data.scheduledDeparture,
      scheduledArrival: data.scheduledArrival,
      distanceKm: data.distanceKm,
      notes: data.notes,
      status: 'scheduled',
      order: ordersUp.find(o => o.id === data.orderId)!,
      driver: { ...driversUp.find(d => d.id === data.driverId)!, vehicle: vehiclesUp.find(v => v.id === driversUp.find(d => d.id === data.driverId)?.vehicleId) },
      vehicle: vehiclesUp.find(v => v.id === data.vehicleId)!,
      dispatcher: users.find(u => u.id === dispatcherId),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    trips.push(trip);
    saveAll(KEYS.trips, trips);
    return trip;
  },

  updateStatus(id: string, status: Trip['status'], extra?: { actualDeparture?: string; actualArrival?: string; fuelConsumed?: number }): Trip {
    const allTrips = getAll<Trip>(KEYS.trips);
    const idx = allTrips.findIndex(t => t.id === id);
    if (idx === -1) throw new Error('Рейс не найден');
    const trip = allTrips[idx];

    const updateData: Partial<Trip> = { status, updatedAt: new Date().toISOString() };
    if (extra?.actualDeparture) updateData.actualDeparture = extra.actualDeparture;
    if (extra?.actualArrival) updateData.actualArrival = extra.actualArrival;
    if (extra?.fuelConsumed !== undefined) updateData.fuelConsumed = extra.fuelConsumed;

    if (status === 'en_route' && !trip.actualDeparture) {
      updateData.actualDeparture = extra?.actualDeparture || new Date().toISOString();
    }

    if (status === 'arrived') {
      updateData.actualArrival = extra?.actualArrival || new Date().toISOString();
      // Free driver and vehicle
      const drivers = getAll<Driver>(KEYS.drivers).map(d => d.id === trip.driverId ? { ...d, status: 'available' as const, updatedAt: new Date().toISOString() } : d);
      const vehicles = getAll<Vehicle>(KEYS.vehicles).map(v => v.id === trip.vehicleId ? { ...v, status: 'available' as const, updatedAt: new Date().toISOString() } : v);
      const orders = getAll<Order>(KEYS.orders).map(o => o.id === trip.orderId ? { ...o, status: 'completed' as const, updatedAt: new Date().toISOString() } : o);
      saveAll(KEYS.drivers, drivers);
      saveAll(KEYS.vehicles, vehicles);
      saveAll(KEYS.orders, orders);
    }

    if (status === 'cancelled') {
      const drivers = getAll<Driver>(KEYS.drivers).map(d => d.id === trip.driverId ? { ...d, status: 'available' as const, updatedAt: new Date().toISOString() } : d);
      const vehicles = getAll<Vehicle>(KEYS.vehicles).map(v => v.id === trip.vehicleId ? { ...v, status: 'available' as const, updatedAt: new Date().toISOString() } : v);
      const orders = getAll<Order>(KEYS.orders).map(o => o.id === trip.orderId ? { ...o, status: 'new' as const, updatedAt: new Date().toISOString() } : o);
      saveAll(KEYS.drivers, drivers);
      saveAll(KEYS.vehicles, vehicles);
      saveAll(KEYS.orders, orders);
    }

    allTrips[idx] = { ...allTrips[idx], ...updateData };
    saveAll(KEYS.trips, allTrips);
    return tripsDB.getById(id)!;
  },

  update(id: string, data: Partial<TripFormData>): Trip {
    const trips = getAll<Trip>(KEYS.trips);
    const idx = trips.findIndex(t => t.id === id);
    if (idx === -1) throw new Error('Рейс не найден');
    if (trips[idx].status !== 'scheduled') throw new Error('Редактирование доступно только для запланированных рейсов');
    trips[idx] = { ...trips[idx], ...data, updatedAt: new Date().toISOString() };
    saveAll(KEYS.trips, trips);
    return tripsDB.getById(id)!;
  },

  delete(id: string): void {
    const trips = getAll<Trip>(KEYS.trips);
    const trip = trips.find(t => t.id === id);
    if (!trip) throw new Error('Рейс не найден');
    if (trip.status !== 'scheduled') throw new Error('Удалить можно только запланированный рейс');

    const drivers = getAll<Driver>(KEYS.drivers).map(d => d.id === trip.driverId ? { ...d, status: 'available' as const, updatedAt: new Date().toISOString() } : d);
    const vehicles = getAll<Vehicle>(KEYS.vehicles).map(v => v.id === trip.vehicleId ? { ...v, status: 'available' as const, updatedAt: new Date().toISOString() } : v);
    const orders = getAll<Order>(KEYS.orders).map(o => o.id === trip.orderId ? { ...o, status: 'new' as const, updatedAt: new Date().toISOString() } : o);
    saveAll(KEYS.drivers, drivers);
    saveAll(KEYS.vehicles, vehicles);
    saveAll(KEYS.orders, orders);
    saveAll(KEYS.trips, trips.filter(t => t.id !== id));
  },
};

// ===== USERS API =====
export const usersDB = {
  getAll(): User[] {
    return getAll<User>(KEYS.users);
  },

  getById(id: string): User | undefined {
    return getAll<User>(KEYS.users).find(u => u.id === id);
  },

  findByUsername(username: string): (User & { password?: string }) | undefined {
    return getAll<User>(KEYS.users).find(u => u.username === username);
  },
};

// ===== AUTH API =====
export const authDB = {
  login(username: string, password: string): User {
    const users = getAll<User>(KEYS.users);
    const user = users.find(u => u.username === username);
    if (!user) throw new Error('Пользователь не найден');
    if (!user.isActive) throw new Error('Аккаунт деактивирован');

    // Check password against passwords store
    const passwords = getPasswords();
    const storedPassword = passwords[user.id];
    if (!storedPassword || storedPassword !== password) {
      throw new Error('Неверный логин или пароль');
    }

    const updatedUsers = users.map(u => u.id === user.id ? { ...u, lastLoginAt: new Date().toISOString() } : u);
    saveAll(KEYS.users, updatedUsers);
    const updatedUser = updatedUsers.find(u => u.id === user.id)!;
    localStorage.setItem(KEYS.currentUser, JSON.stringify(updatedUser));
    return updatedUser;
  },

  register(data: { username: string; fullName: string; email: string; password: string; role: 'dispatcher' }): User {
    const users = getAll<User>(KEYS.users);
    if (users.find(u => u.username === data.username)) {
      throw new Error(`Логин "${data.username}" уже занят`);
    }
    if (users.find(u => u.email === data.email)) {
      throw new Error(`Email "${data.email}" уже используется`);
    }
    if (data.password.length < 6) {
      throw new Error('Пароль должен содержать не менее 6 символов');
    }

    const newUser: User = {
      id: uuidv4(),
      username: data.username,
      fullName: data.fullName,
      email: data.email,
      role: data.role,
      isActive: true,
      createdAt: new Date().toISOString(),
    };

    users.push(newUser);
    saveAll(KEYS.users, users);

    // Save password
    const passwords = getPasswords();
    passwords[newUser.id] = data.password;
    savePasswords(passwords);

    // Auto login
    localStorage.setItem(KEYS.currentUser, JSON.stringify(newUser));
    return newUser;
  },

  updateProfile(userId: string, data: { fullName: string; email: string; phone?: string; dateOfBirth?: string; address?: string }): User {
    const users = getAll<User>(KEYS.users);
    const idx = users.findIndex(u => u.id === userId);
    if (idx === -1) throw new Error('Пользователь не найден');

    // Check email uniqueness
    if (data.email && users.find(u => u.email === data.email && u.id !== userId)) {
      throw new Error(`Email "${data.email}" уже используется`);
    }

    const updated: User = {
      ...users[idx],
      ...data,
    } as unknown as User;
    users[idx] = updated;
    saveAll(KEYS.users, users);
    localStorage.setItem(KEYS.currentUser, JSON.stringify(updated));
    return updated;
  },

  changePassword(userId: string, oldPassword: string, newPassword: string): void {
    const passwords = getPasswords();
    if (passwords[userId] !== oldPassword) {
      throw new Error('Текущий пароль неверен');
    }
    if (newPassword.length < 6) {
      throw new Error('Новый пароль должен содержать не менее 6 символов');
    }
    passwords[userId] = newPassword;
    savePasswords(passwords);
  },

  logout(): void {
    localStorage.removeItem(KEYS.currentUser);
  },

  getCurrentUser(): User | null {
    try {
      const raw = localStorage.getItem(KEYS.currentUser);
      return raw ? JSON.parse(raw) : null;
    } catch { return null; }
  },
};

// ===== DASHBOARD API =====
export const dashboardDB = {
  getStats(): DashboardStats {
    const vehicles = getAll<Vehicle>(KEYS.vehicles);
    const drivers = getAll<Driver>(KEYS.drivers);
    const allOrders = getAll<Order>(KEYS.orders);
    const allTrips = getAll<Trip>(KEYS.trips);
    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());

    const vehicleMap = vehicles.reduce<Record<string, number>>((acc, v) => {
      acc[v.status] = (acc[v.status] || 0) + 1;
      return acc;
    }, {});

    const driverMap = drivers.reduce<Record<string, number>>((acc, d) => {
      acc[d.status] = (acc[d.status] || 0) + 1;
      return acc;
    }, {});

    const orderMap = allOrders.reduce<Record<string, number>>((acc, o) => {
      acc[o.status] = (acc[o.status] || 0) + 1;
      return acc;
    }, {});

    const overdueOrders = allOrders.filter(o =>
      o.deadline && new Date(o.deadline) < now && !['completed', 'cancelled'].includes(o.status)
    ).length;

    const completedThisMonth = allTrips.filter(t =>
      t.status === 'arrived' && t.actualArrival && new Date(t.actualArrival) >= startOfMonth
    ).length;

    const completedToday = allTrips.filter(t =>
      t.status === 'arrived' && t.actualArrival && new Date(t.actualArrival) >= startOfToday
    ).length;

    const recentOrders = [...allOrders]
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
      .slice(0, 6);

    const driversMap2 = drivers.reduce<Record<string, Driver>>((acc, d) => { acc[d.id] = d; return acc; }, {});
    const vehiclesMap2 = vehicles.reduce<Record<string, Vehicle>>((acc, v) => { acc[v.id] = v; return acc; }, {});
    const ordersMap2 = allOrders.reduce<Record<string, Order>>((acc, o) => { acc[o.id] = o; return acc; }, {});

    const activeTrips = allTrips
      .filter(t => ['scheduled', 'en_route'].includes(t.status))
      .sort((a, b) => new Date(a.scheduledDeparture).getTime() - new Date(b.scheduledDeparture).getTime())
      .slice(0, 6)
      .map(t => ({
        ...t,
        driver: driversMap2[t.driverId],
        vehicle: vehiclesMap2[t.vehicleId],
        order: ordersMap2[t.orderId],
      }));

    // Monthly stats (last 6 months)
    const monthlyStats: DashboardStats['monthlyStats'] = [];
    for (let i = 5; i >= 0; i--) {
      const mDate = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const mEnd = new Date(now.getFullYear(), now.getMonth() - i + 1, 1);
      const label = mDate.toLocaleDateString('ru-RU', { month: 'short' });
      const mOrders = allOrders.filter(o => {
        const t = new Date(o.createdAt);
        return t >= mDate && t < mEnd;
      }).length;
      const mTrips = allTrips.filter(o => {
        const t = new Date(o.createdAt);
        return t >= mDate && t < mEnd;
      }).length;
      const mCompleted = allTrips.filter(o => {
        const t = o.actualArrival ? new Date(o.actualArrival) : null;
        return t && t >= mDate && t < mEnd && o.status === 'arrived';
      }).length;
      monthlyStats.push({ month: label, trips: mTrips, orders: mOrders, completed: mCompleted });
    }

    // Top drivers by trip count
    const driverTripCounts = allTrips.reduce<Record<string, number>>((acc, t) => {
      if (t.status === 'arrived') acc[t.driverId] = (acc[t.driverId] || 0) + 1;
      return acc;
    }, {});

    const topDrivers = Object.entries(driverTripCounts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([id, trips]) => {
        const d = drivers.find(d => d.id === id);
        return { id, fullName: d?.fullName || 'Неизвестно', trips, rating: d?.rating || 4.0 };
      });

    return {
      vehicles: { total: vehicles.length, available: vehicleMap['available'] || 0, onTrip: vehicleMap['on_trip'] || 0, maintenance: vehicleMap['maintenance'] || 0 },
      drivers: { total: drivers.length, available: driverMap['available'] || 0, onTrip: driverMap['on_trip'] || 0, onLeave: driverMap['on_leave'] || 0, inactive: driverMap['inactive'] || 0 },
      orders: { total: allOrders.length, new: orderMap['new'] || 0, inProgress: orderMap['in_progress'] || 0, completed: orderMap['completed'] || 0, cancelled: orderMap['cancelled'] || 0, overdue: overdueOrders },
      trips: { total: allTrips.length, active: allTrips.filter(t => ['scheduled', 'en_route'].includes(t.status)).length, completedThisMonth, completedToday },
      recentOrders,
      activeTrips: activeTrips as Trip[],
      monthlyStats,
      topDrivers,
    };
  },
};
