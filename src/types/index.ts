export interface ApiResponse<T = unknown> {
  success: boolean;
  message: string;
  data: T;
  timestamp: string;
}

export interface PaginatedResult<T> {
  items: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface User {
  id: string;
  name: string;
  email: string;
  createdAt: string;
  updatedAt: string;
}

export interface AuthResponse {
  accessToken: string;
  user: User;
}

export enum VehicleType {
  SELF = 'self',
  THIRD_PARTY = 'third_party',
}

export interface Vehicle {
  id: string;
  vehicleNumber: string;
  vehicleName: string;
  type: VehicleType;
  companyName?: string;
  createdAt: string;
  updatedAt: string;
}

export interface VehicleRecord {
  id: string;
  vehicleId: string;
  petrolUsed: number;
  price: number;
  startPoint: string;
  destinationPoint: string;
  startDate: string;
  endDate: string;
  status: 'active' | 'completed' | 'upcoming';
  createdAt: string;
  updatedAt: string;
}

export enum DateFilter {
  TODAY = 'today',
  YESTERDAY = 'yesterday',
  THIS_WEEK = 'this_week',
  LAST_WEEK = 'last_week',
  THIS_MONTH = 'this_month',
  LAST_MONTH = 'last_month',
  LAST_3_MONTHS = 'last_3_months',
  LAST_6_MONTHS = 'last_6_months',
  CURRENT_YEAR = 'current_year',
  PREVIOUS_YEAR = 'previous_year',
  CUSTOM = 'custom',
}

export enum DashboardSortBy {
  HIGHEST_EARNINGS = 'highest_earnings',
  LOWEST_EARNINGS = 'lowest_earnings',
  HIGHEST_PETROL = 'highest_petrol',
  LOWEST_PETROL = 'lowest_petrol',
  NEWEST = 'newest',
  OLDEST = 'oldest',
}

export interface DashboardQuery {
  vehicleType?: VehicleType | 'all';
  dateFilter?: DateFilter;
  startDate?: string;
  endDate?: string;
  vehicleId?: string;
  companyName?: string;
  sortBy?: DashboardSortBy;
}

export interface DashboardData {
  summary: {
    totalVehicles: number;
    selfVehicles: number;
    thirdPartyVehicles: number;
    totalTrips: number;
    activeTrips: number;
    completedTrips: number;
    upcomingTrips: number;
    totalPetrolUsed: number;
    totalEarnings: number;
    averageTripCost: number;
    averagePetrolUsed: number;
    highestExpenseVehicle: VehicleStat | null;
    lowestExpenseVehicle: VehicleStat | null;
    mostUsedVehicle: VehicleStat | null;
  };
  charts: {
    monthlyEarnings: ChartPoint[];
    monthlyPetrolUsage: ChartPoint[];
    vehicleWiseExpenses: ChartPoint[];
    vehicleWiseEarnings: ChartPoint[];
    tripsPerMonth: ChartPoint[];
    vehicleUtilization: UtilizationPoint[];
    expenseBreakdown: ExpenseBreakdown[];
    tripCount: { month: string; count: number }[];
  };
  recentTrips: TripSummary[];
  upcomingTrips: TripSummary[];
}

export interface VehicleStat {
  vehicleId: string;
  vehicleName: string;
  vehicleNumber: string;
  totalExpense: number;
  totalEarnings: number;
  tripCount: number;
  totalPetrol: number;
}

export interface ChartPoint {
  month?: string;
  name?: string;
  value: number;
}

export interface UtilizationPoint {
  name: string;
  trips: number;
  petrol: number;
}

export interface ExpenseBreakdown {
  name: string;
  petrol: number;
  earnings: number;
}

export interface TripSummary {
  id: string;
  vehicleName: string;
  vehicleNumber: string;
  startPoint: string;
  destinationPoint: string;
  startDate: string;
  endDate: string;
  price: number;
  petrolUsed: number;
  status: string;
}
