import { api } from './api';
import type {
  ApiResponse,
  AuthResponse,
  User,
  Vehicle,
  VehicleRecord,
  PaginatedResult,
  DashboardData,
  DashboardQuery,
  VehicleType,
} from '../types';

export const authService = {
  login: async (email: string, password: string) => {
    const { data } = await api.post<ApiResponse<AuthResponse>>('/auth/login', {
      email,
      password,
    });
    return data.data;
  },
};

export const profileService = {
  get: async () => {
    const { data } = await api.get<ApiResponse<User>>('/profile');
    return data.data;
  },
  update: async (payload: { name: string; email: string }) => {
    const { data } = await api.put<ApiResponse<User>>('/profile', payload);
    return data.data;
  },
  changePassword: async (payload: {
    currentPassword: string;
    newPassword: string;
  }) => {
    const { data } = await api.put<ApiResponse<{ message: string }>>(
      '/profile/change-password',
      payload,
    );
    return data.data;
  },
};

export const vehicleService = {
  getAll: async (params: {
    type?: VehicleType;
    search?: string;
    companyName?: string;
    page?: number;
    limit?: number;
    sortBy?: string;
    sortOrder?: string;
  }) => {
    const { data } = await api.get<ApiResponse<PaginatedResult<Vehicle>>>(
      '/vehicles',
      { params },
    );
    return data.data;
  },
  getById: async (id: string) => {
    const { data } = await api.get<ApiResponse<Vehicle>>(`/vehicles/${id}`);
    return data.data;
  },
  create: async (payload: {
    vehicleNumber: string;
    vehicleName: string;
    type: VehicleType;
    companyName?: string;
  }) => {
    const { data } = await api.post<ApiResponse<Vehicle>>('/vehicles', payload);
    return data.data;
  },
  update: async (
    id: string,
    payload: Partial<{
      vehicleNumber: string;
      vehicleName: string;
      companyName: string;
    }>,
  ) => {
    const { data } = await api.put<ApiResponse<Vehicle>>(
      `/vehicles/${id}`,
      payload,
    );
    return data.data;
  },
  delete: async (id: string) => {
    const { data } = await api.delete<ApiResponse<{ message: string }>>(
      `/vehicles/${id}`,
    );
    return data.data;
  },
  getCompanies: async () => {
    const { data } = await api.get<ApiResponse<string[]>>('/vehicles/companies');
    return data.data;
  },
};

export const recordService = {
  getByVehicle: async (
    vehicleId: string,
    params: {
      search?: string;
      page?: number;
      limit?: number;
      sortBy?: string;
      sortOrder?: string;
    },
  ) => {
    const { data } = await api.get<ApiResponse<PaginatedResult<VehicleRecord>>>(
      `/vehicles/${vehicleId}/records`,
      { params },
    );
    return data.data;
  },
  create: async (
    vehicleId: string,
    payload: {
      petrolUsed: number;
      price: number;
      startPoint: string;
      destinationPoint: string;
      startDate: string;
      endDate: string;
    },
  ) => {
    const { data } = await api.post<ApiResponse<VehicleRecord>>(
      `/vehicles/${vehicleId}/records`,
      payload,
    );
    return data.data;
  },
  update: async (
    id: string,
    payload: Partial<{
      petrolUsed: number;
      price: number;
      startPoint: string;
      destinationPoint: string;
      startDate: string;
      endDate: string;
    }>,
  ) => {
    const { data } = await api.put<ApiResponse<VehicleRecord>>(
      `/records/${id}`,
      payload,
    );
    return data.data;
  },
  delete: async (id: string) => {
    const { data } = await api.delete<ApiResponse<{ message: string }>>(
      `/records/${id}`,
    );
    return data.data;
  },
};

export const dashboardService = {
  get: async (params: DashboardQuery) => {
    const queryParams: Record<string, string> = {};
    if (params.vehicleType && params.vehicleType !== 'all') {
      queryParams.vehicleType = params.vehicleType;
    }
    if (params.dateFilter) queryParams.dateFilter = params.dateFilter;
    if (params.startDate) queryParams.startDate = params.startDate;
    if (params.endDate) queryParams.endDate = params.endDate;
    if (params.vehicleId) queryParams.vehicleId = params.vehicleId;
    if (params.companyName) queryParams.companyName = params.companyName;
    if (params.sortBy) queryParams.sortBy = params.sortBy;

    const { data } = await api.get<ApiResponse<DashboardData>>('/dashboard', {
      params: queryParams,
    });
    return data.data;
  },
};
