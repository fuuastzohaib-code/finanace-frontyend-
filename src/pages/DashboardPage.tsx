import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import {
  Grid,
  Card,
  CardContent,
  Typography,
  Box,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  TextField,
} from '@mui/material';
import DirectionsCarIcon from '@mui/icons-material/DirectionsCar';
import LocalShippingIcon from '@mui/icons-material/LocalShipping';
import RouteIcon from '@mui/icons-material/Route';
import LocalGasStationIcon from '@mui/icons-material/LocalGasStation';
import AttachMoneyIcon from '@mui/icons-material/AttachMoney';
import TrendingUpIcon from '@mui/icons-material/TrendingUp';
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import { PageHeader, StatCard, LoadingSpinner, StatusChip } from '../components';
import { dashboardService, vehicleService } from '../services';
import {
  formatCurrency,
  formatDate,
  DATE_FILTER_OPTIONS,
  SORT_OPTIONS,
  CHART_COLORS,
} from '../utils';
import { DashboardQuery, DateFilter, DashboardSortBy, VehicleType } from '../types';

export default function DashboardPage() {
  const [filters, setFilters] = useState<DashboardQuery>({
    vehicleType: 'all',
    dateFilter: undefined,
    sortBy: undefined,
  });
  const [customStart, setCustomStart] = useState('');
  const [customEnd, setCustomEnd] = useState('');

  const { data, isLoading } = useQuery({
    queryKey: ['dashboard', filters, customStart, customEnd],
    queryFn: () =>
      dashboardService.get({
        ...filters,
        startDate: filters.dateFilter === DateFilter.CUSTOM ? customStart : undefined,
        endDate: filters.dateFilter === DateFilter.CUSTOM ? customEnd : undefined,
      }),
  });

  const { data: vehicles } = useQuery({
    queryKey: ['vehicles-all'],
    queryFn: () => vehicleService.getAll({ limit: 100 }),
  });

  const { data: companies } = useQuery({
    queryKey: ['companies'],
    queryFn: () => vehicleService.getCompanies(),
  });

  if (isLoading) return <LoadingSpinner fullScreen />;

  const summary = data?.summary;
  const charts = data?.charts;

  return (
    <Box>
      <PageHeader
        title="Dashboard"
        subtitle="Overview of your vehicle fleet and trips"
      />

      {/* Filters */}
      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Grid container spacing={2}>
            <Grid item xs={12} sm={6} md={2}>
              <FormControl fullWidth size="small">
                <InputLabel>Vehicle Type</InputLabel>
                <Select
                  value={filters.vehicleType || 'all'}
                  label="Vehicle Type"
                  onChange={(e) =>
                    setFilters((f) => ({
                      ...f,
                      vehicleType: e.target.value as VehicleType | 'all',
                    }))
                  }
                >
                  <MenuItem value="all">All</MenuItem>
                  <MenuItem value={VehicleType.SELF}>Self Vehicles</MenuItem>
                  <MenuItem value={VehicleType.THIRD_PARTY}>Third Party</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} sm={6} md={2}>
              <FormControl fullWidth size="small">
                <InputLabel>Date Filter</InputLabel>
                <Select
                  value={filters.dateFilter || ''}
                  label="Date Filter"
                  onChange={(e) =>
                    setFilters((f) => ({
                      ...f,
                      dateFilter: (e.target.value as DateFilter) || undefined,
                    }))
                  }
                >
                  {DATE_FILTER_OPTIONS.map((opt) => (
                    <MenuItem key={opt.value} value={opt.value}>
                      {opt.label}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            {filters.dateFilter === DateFilter.CUSTOM && (
              <>
                <Grid item xs={12} sm={6} md={2}>
                  <TextField
                    fullWidth
                    size="small"
                    type="date"
                    label="Start Date"
                    InputLabelProps={{ shrink: true }}
                    value={customStart}
                    onChange={(e) => setCustomStart(e.target.value)}
                  />
                </Grid>
                <Grid item xs={12} sm={6} md={2}>
                  <TextField
                    fullWidth
                    size="small"
                    type="date"
                    label="End Date"
                    InputLabelProps={{ shrink: true }}
                    value={customEnd}
                    onChange={(e) => setCustomEnd(e.target.value)}
                  />
                </Grid>
              </>
            )}
            <Grid item xs={12} sm={6} md={2}>
              <FormControl fullWidth size="small">
                <InputLabel>Vehicle</InputLabel>
                <Select
                  value={filters.vehicleId || ''}
                  label="Vehicle"
                  onChange={(e) =>
                    setFilters((f) => ({
                      ...f,
                      vehicleId: e.target.value || undefined,
                    }))
                  }
                >
                  <MenuItem value="">All Vehicles</MenuItem>
                  {vehicles?.items.map((v) => (
                    <MenuItem key={v.id} value={v.id}>
                      {v.vehicleName}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} sm={6} md={2}>
              <FormControl fullWidth size="small">
                <InputLabel>Company</InputLabel>
                <Select
                  value={filters.companyName || ''}
                  label="Company"
                  onChange={(e) =>
                    setFilters((f) => ({
                      ...f,
                      companyName: e.target.value || undefined,
                    }))
                  }
                >
                  <MenuItem value="">All Companies</MenuItem>
                  {companies?.map((c) => (
                    <MenuItem key={c} value={c}>
                      {c}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} sm={6} md={2}>
              <FormControl fullWidth size="small">
                <InputLabel>Sort By</InputLabel>
                <Select
                  value={filters.sortBy || ''}
                  label="Sort By"
                  onChange={(e) =>
                    setFilters((f) => ({
                      ...f,
                      sortBy: (e.target.value as DashboardSortBy) || undefined,
                    }))
                  }
                >
                  {SORT_OPTIONS.map((opt) => (
                    <MenuItem key={opt.value} value={opt.value}>
                      {opt.label}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      {/* Summary Cards */}
      <Grid container spacing={2} mb={3}>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard title="Total Vehicles" value={summary?.totalVehicles ?? 0} icon={DirectionsCarIcon} color="#2563eb" />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard title="Self Vehicles" value={summary?.selfVehicles ?? 0} icon={DirectionsCarIcon} color="#059669" />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard title="Third Party" value={summary?.thirdPartyVehicles ?? 0} icon={LocalShippingIcon} color="#7c3aed" />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard title="Total Trips" value={summary?.totalTrips ?? 0} icon={RouteIcon} color="#d97706" />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard title="Active Trips" value={summary?.activeTrips ?? 0} icon={TrendingUpIcon} color="#0891b2" />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard title="Completed Trips" value={summary?.completedTrips ?? 0} icon={RouteIcon} color="#059669" />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard title="Total Petrol Used" value={`${summary?.totalPetrolUsed ?? 0} L`} icon={LocalGasStationIcon} color="#dc2626" />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard title="Total Earnings" value={formatCurrency(summary?.totalEarnings ?? 0)} icon={AttachMoneyIcon} color="#059669" />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard title="Avg Trip Cost" value={formatCurrency(summary?.averageTripCost ?? 0)} icon={AttachMoneyIcon} color="#4f46e5" />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard title="Avg Petrol Used" value={`${summary?.averagePetrolUsed ?? 0} L`} icon={LocalGasStationIcon} color="#be185d" />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Highest Expense"
            value={summary?.highestExpenseVehicle?.vehicleName ?? 'N/A'}
            icon={LocalGasStationIcon}
            color="#dc2626"
            subtitle={summary?.highestExpenseVehicle ? formatCurrency(summary.highestExpenseVehicle.totalExpense) : undefined}
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Most Used Vehicle"
            value={summary?.mostUsedVehicle?.vehicleName ?? 'N/A'}
            icon={DirectionsCarIcon}
            color="#2563eb"
            subtitle={summary?.mostUsedVehicle ? `${summary.mostUsedVehicle.tripCount} trips` : undefined}
          />
        </Grid>
      </Grid>

      {/* Charts */}
      <Grid container spacing={3} mb={3}>
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>Monthly Earnings</Typography>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={charts?.monthlyEarnings || []}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="month" />
                  <YAxis />
                  <Tooltip formatter={(v: number) => formatCurrency(v)} />
                  <Legend />
                  <Line type="monotone" dataKey="value" stroke="#2563eb" name="Earnings" strokeWidth={2} />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>Monthly Petrol Usage</Typography>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={charts?.monthlyPetrolUsage || []}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="month" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="value" fill="#dc2626" name="Petrol (L)" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>Vehicle Wise Expenses</Typography>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={charts?.vehicleWiseExpenses || []} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis type="number" />
                  <YAxis dataKey="name" type="category" width={100} />
                  <Tooltip />
                  <Bar dataKey="value" fill="#7c3aed" radius={[0, 4, 4, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>Vehicle Wise Earnings</Typography>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={charts?.vehicleWiseEarnings || []}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip formatter={(v: number) => formatCurrency(v)} />
                  <Bar dataKey="value" fill="#059669" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>Trips Per Month</Typography>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={charts?.tripsPerMonth || []}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="month" />
                  <YAxis />
                  <Tooltip />
                  <Line type="monotone" dataKey="value" stroke="#d97706" name="Trips" strokeWidth={2} />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>Expense Breakdown</Typography>
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={charts?.vehicleWiseExpenses || []}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    outerRadius={100}
                    label
                  >
                    {(charts?.vehicleWiseExpenses || []).map((_, i) => (
                      <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Recent & Upcoming Trips */}
      <Grid container spacing={3}>
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>Recent Trips</Typography>
              {data?.recentTrips.length === 0 ? (
                <Typography color="text.secondary">No recent trips</Typography>
              ) : (
                data?.recentTrips.map((trip) => (
                  <Box key={trip.id} py={1.5} borderBottom={1} borderColor="divider">
                    <Box display="flex" justifyContent="space-between" alignItems="center">
                      <Typography fontWeight={500}>{trip.vehicleName}</Typography>
                      <StatusChip status={trip.status} />
                    </Box>
                    <Typography variant="body2" color="text.secondary">
                      {trip.startPoint} → {trip.destinationPoint}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      {formatDate(trip.startDate)} - {formatDate(trip.endDate)} | {formatCurrency(trip.price)}
                    </Typography>
                  </Box>
                ))
              )}
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>Upcoming Trips</Typography>
              {data?.upcomingTrips.length === 0 ? (
                <Typography color="text.secondary">No upcoming trips</Typography>
              ) : (
                data?.upcomingTrips.map((trip) => (
                  <Box key={trip.id} py={1.5} borderBottom={1} borderColor="divider">
                    <Box display="flex" justifyContent="space-between" alignItems="center">
                      <Typography fontWeight={500}>{trip.vehicleName}</Typography>
                      <StatusChip status={trip.status} />
                    </Box>
                    <Typography variant="body2" color="text.secondary">
                      {trip.startPoint} → {trip.destinationPoint}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      {formatDate(trip.startDate)} - {formatDate(trip.endDate)}
                    </Typography>
                  </Box>
                ))
              )}
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
}
