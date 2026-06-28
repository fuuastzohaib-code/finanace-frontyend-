import { Chip } from '@mui/material';
import { getStatusColor } from '../utils';

interface StatusChipProps {
  status: string;
}

export default function StatusChip({ status }: StatusChipProps) {
  return (
    <Chip
      label={status.charAt(0).toUpperCase() + status.slice(1)}
      color={getStatusColor(status)}
      size="small"
      variant="outlined"
    />
  );
}
