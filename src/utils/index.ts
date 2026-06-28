import dayjs from 'dayjs';

export function formatDate(date: string | Date): string {
  return dayjs(date).format('DD MMM YYYY');
}

export function formatDateTime(date: string | Date): string {
  return dayjs(date).format('DD MMM YYYY, HH:mm');
}

export function formatCurrency(value: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(value);
}

export function getStatusColor(
  status: string,
): 'success' | 'warning' | 'info' | 'default' {
  switch (status) {
    case 'active':
      return 'warning';
    case 'completed':
      return 'success';
    case 'upcoming':
      return 'info';
    default:
      return 'default';
  }
}

export const DATE_FILTER_OPTIONS = [
  { value: '', label: 'All Time' },
  { value: 'today', label: 'Today' },
  { value: 'yesterday', label: 'Yesterday' },
  { value: 'this_week', label: 'This Week' },
  { value: 'last_week', label: 'Last Week' },
  { value: 'this_month', label: 'This Month' },
  { value: 'last_month', label: 'Last Month' },
  { value: 'last_3_months', label: 'Last 3 Months' },
  { value: 'last_6_months', label: 'Last 6 Months' },
  { value: 'current_year', label: 'Current Year' },
  { value: 'previous_year', label: 'Previous Year' },
  { value: 'custom', label: 'Custom Range' },
];

export const SORT_OPTIONS = [
  { value: '', label: 'Default' },
  { value: 'highest_earnings', label: 'Highest Earnings' },
  { value: 'lowest_earnings', label: 'Lowest Earnings' },
  { value: 'highest_petrol', label: 'Highest Petrol' },
  { value: 'lowest_petrol', label: 'Lowest Petrol' },
  { value: 'newest', label: 'Newest' },
  { value: 'oldest', label: 'Oldest' },
];

export const CHART_COLORS = [
  '#2563eb',
  '#7c3aed',
  '#059669',
  '#d97706',
  '#dc2626',
  '#0891b2',
  '#4f46e5',
  '#be185d',
];
