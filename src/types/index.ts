// ===== TYPES & INTERFACES =====

export type UserRole = 'admin' | 'dispatcher';
export type VehicleStatus = 'available' | 'on_trip' | 'maintenance';
export type DriverStatus = 'available' | 'on_trip' | 'on_leave' | 'inactive';
export type OrderStatus = 'new' | 'in_progress' | 'completed' | 'cancelled';
export type TripStatus = 'scheduled' | 'en_route' | 'arrived' | 'cancelled';
export type LicenseCategory = 'B' | 'C' | 'C1' | 'D' | 'E' | 'CE' | 'BC';

// ===== USER =====
export interface User {
  id: string;
  username: string;
  email: string;
  fullName: string;
  role: UserRole;
  isActive: boolean;
  phone?: string;
  address?: string;
  dateOfBirth?: string;
  lastLoginAt?: string;
  createdAt: string;
}


// ===== VEHICLE =====
export interface Vehicle {
  id: string;
  brand: string;
  model: string;
  licensePlate: string;
  yearOfManufacture?: number;
  payloadCapacity: number;
  cargoVolume?: number;
  status: VehicleStatus;
  vinNumber?: string;
  mileage?: number;
  fuelType?: 'diesel' | 'gasoline' | 'gas' | 'electric' | 'hybrid';
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

// ===== DRIVER =====
export interface Driver {
  id: string;
  fullName: string;
  phone: string;
  email?: string;
  licenseNumber: string;
  licenseCategories: LicenseCategory[];
  licenseExpiry: string;
  status: DriverStatus;
  vehicleId?: string;
  vehicle?: Vehicle;
  dateOfBirth?: string;
  address?: string;
  experience?: number; // years
  salary?: number;
  rating?: number;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

// ===== CLIENT =====
export interface Client {
  id: string;
  name: string;
  company?: string;
  phone: string;
  email?: string;
  address?: string;
  inn?: string;
  notes?: string;
  createdAt: string;
}

// ===== ORDER =====
export interface Order {
  id: string;
  orderNumber: number;
  clientId?: string;
  client?: Client;
  clientName: string;
  clientPhone?: string;
  clientEmail?: string;
  clientCompany?: string;
  originCity: string;
  originAddress?: string;
  destinationCity: string;
  destinationAddress?: string;
  cargoDescription?: string;
  cargoWeight?: number;
  cargoVolume?: number;
  isFragile: boolean;
  isHazardous: boolean;
  desiredPickupDate?: string;
  deadline?: string;
  status: OrderStatus;
  priority: 1 | 2 | 3 | 4 | 5;
  estimatedCost?: number;
  actualCost?: number;
  notes?: string;
  createdById?: string;
  createdAt: string;
  updatedAt: string;
}

// ===== TRIP =====
export interface Trip {
  id: string;
  tripNumber: number;
  orderId: string;
  order: Order;
  driverId: string;
  driver: Driver;
  vehicleId: string;
  vehicle: Vehicle;
  dispatcherId?: string;
  dispatcher?: User;
  scheduledDeparture: string;
  scheduledArrival?: string;
  actualDeparture?: string;
  actualArrival?: string;
  status: TripStatus;
  distanceKm?: number;
  fuelConsumed?: number;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

// ===== AUDIT LOG =====
export interface AuditLog {
  id: number;
  tableName: string;
  recordId: string;
  action: 'INSERT' | 'UPDATE' | 'DELETE';
  oldData?: object;
  newData?: object;
  changedBy?: string;
  changedByUser?: User;
  changedAt: string;
}

// ===== DASHBOARD =====
export interface DashboardStats {
  vehicles: {
    total: number;
    available: number;
    onTrip: number;
    maintenance: number;
  };
  drivers: {
    total: number;
    available: number;
    onTrip: number;
    onLeave: number;
    inactive: number;
  };
  orders: {
    total: number;
    new: number;
    inProgress: number;
    completed: number;
    cancelled: number;
    overdue: number;
  };
  trips: {
    total: number;
    active: number;
    completedThisMonth: number;
    completedToday: number;
  };
  recentOrders: Order[];
  activeTrips: Trip[];
  monthlyStats: MonthlyDataPoint[];
  topDrivers: DriverStat[];
}

export interface MonthlyDataPoint {
  month: string;
  trips: number;
  orders: number;
  completed: number;
}

export interface DriverStat {
  id: string;
  fullName: string;
  trips: number;
  rating: number;
}

// ===== FORM DATA =====
export interface VehicleFormData {
  brand: string;
  model: string;
  licensePlate: string;
  yearOfManufacture?: number;
  payloadCapacity: number;
  cargoVolume?: number;
  status: VehicleStatus;
  vinNumber?: string;
  mileage?: number;
  fuelType?: 'diesel' | 'gasoline' | 'gas' | 'electric' | 'hybrid';
  notes?: string;
}

export interface DriverFormData {
  fullName: string;
  phone: string;
  email?: string;
  licenseNumber: string;
  licenseCategories: LicenseCategory[];
  licenseExpiry: string;
  status: DriverStatus;
  vehicleId?: string | null;
  dateOfBirth?: string;
  address?: string;
  experience?: number;
  salary?: number;
  notes?: string;
}

export interface OrderFormData {
  clientName: string;
  clientPhone?: string;
  clientEmail?: string;
  clientCompany?: string;
  originCity: string;
  originAddress?: string;
  destinationCity: string;
  destinationAddress?: string;
  cargoDescription?: string;
  cargoWeight?: number;
  cargoVolume?: number;
  isFragile?: boolean;
  isHazardous?: boolean;
  desiredPickupDate?: string;
  deadline?: string;
  priority: 1 | 2 | 3 | 4 | 5;
  estimatedCost?: number;
  notes?: string;
}

export interface TripFormData {
  orderId: string;
  driverId: string;
  vehicleId: string;
  scheduledDeparture: string;
  scheduledArrival?: string;
  distanceKm?: number;
  notes?: string;
}

// ===== QUERY PARAMS =====
export interface VehicleQuery {
  status?: VehicleStatus | 'all';
  search?: string;
  page?: number;
  limit?: number;
}

export interface DriverQuery {
  status?: DriverStatus | 'all';
  search?: string;
  page?: number;
  limit?: number;
}

export interface OrderQuery {
  status?: OrderStatus | 'all';
  priority?: number;
  search?: string;
  page?: number;
  limit?: number;
}

export interface TripQuery {
  status?: TripStatus | 'all';
  driverId?: string;
  vehicleId?: string;
  page?: number;
  limit?: number;
}

// ===== PAGINATION =====
export interface PaginationMeta {
  total: number;
  page: number;
  totalPages: number;
  limit: number;
}

export interface PaginatedResult<T> {
  items: T[];
  meta: PaginationMeta;
}
