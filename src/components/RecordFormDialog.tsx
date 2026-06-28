import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Button,
  Grid,
} from '@mui/material';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import dayjs, { Dayjs } from 'dayjs';
import { VehicleRecord } from '../types';

const schema = yup.object({
  petrolUsed: yup.number().min(0, 'Must be positive').required('Required'),
  price: yup.number().min(0, 'Must be positive').required('Required'),
  startPoint: yup.string().required('Required'),
  destinationPoint: yup.string().required('Required'),
});

interface RecordFormData {
  petrolUsed: number;
  price: number;
  startPoint: string;
  destinationPoint: string;
}

interface RecordFormDialogProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (data: RecordFormData & { startDate: string; endDate: string }) => Promise<void>;
  initialData?: VehicleRecord;
  loading?: boolean;
}

export default function RecordFormDialog({
  open,
  onClose,
  onSubmit,
  initialData,
  loading = false,
}: RecordFormDialogProps) {
  const [startDate, setStartDate] = useState<Dayjs | null>(
    initialData ? dayjs(initialData.startDate) : dayjs(),
  );
  const [endDate, setEndDate] = useState<Dayjs | null>(
    initialData ? dayjs(initialData.endDate) : dayjs().add(1, 'day'),
  );

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<RecordFormData>({
    resolver: yupResolver(schema),
    defaultValues: initialData
      ? {
          petrolUsed: initialData.petrolUsed,
          price: initialData.price,
          startPoint: initialData.startPoint,
          destinationPoint: initialData.destinationPoint,
        }
      : undefined,
  });

  const handleClose = () => {
    reset();
    onClose();
  };

  const handleFormSubmit = async (data: RecordFormData) => {
    if (!startDate || !endDate) return;
    await onSubmit({
      ...data,
      petrolUsed: Number(data.petrolUsed),
      price: Number(data.price),
      startDate: startDate.toISOString(),
      endDate: endDate.toISOString(),
    });
    reset();
  };

  return (
    <Dialog open={open} onClose={handleClose} maxWidth="sm" fullWidth>
      <DialogTitle>{initialData ? 'Edit Record' : 'Add Record'}</DialogTitle>
      <form onSubmit={handleSubmit(handleFormSubmit)}>
        <DialogContent>
          <Grid container spacing={2}>
            <Grid item xs={6}>
              <TextField
                fullWidth
                label="Petrol Used (L)"
                type="number"
                inputProps={{ step: '0.01', min: 0 }}
                {...register('petrolUsed')}
                error={!!errors.petrolUsed}
                helperText={errors.petrolUsed?.message}
              />
            </Grid>
            <Grid item xs={6}>
              <TextField
                fullWidth
                label="Price"
                type="number"
                inputProps={{ step: '0.01', min: 0 }}
                {...register('price')}
                error={!!errors.price}
                helperText={errors.price?.message}
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Start Point"
                {...register('startPoint')}
                error={!!errors.startPoint}
                helperText={errors.startPoint?.message}
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Destination Point"
                {...register('destinationPoint')}
                error={!!errors.destinationPoint}
                helperText={errors.destinationPoint?.message}
              />
            </Grid>
            <Grid item xs={6}>
              <LocalizationProvider dateAdapter={AdapterDayjs}>
                <DatePicker
                  label="Start Date"
                  value={startDate}
                  onChange={setStartDate}
                  slotProps={{ textField: { fullWidth: true } }}
                />
              </LocalizationProvider>
            </Grid>
            <Grid item xs={6}>
              <LocalizationProvider dateAdapter={AdapterDayjs}>
                <DatePicker
                  label="End Date"
                  value={endDate}
                  onChange={setEndDate}
                  minDate={startDate || undefined}
                  slotProps={{ textField: { fullWidth: true } }}
                />
              </LocalizationProvider>
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={handleClose} disabled={loading}>
            Cancel
          </Button>
          <Button type="submit" variant="contained" disabled={loading}>
            {loading ? 'Saving...' : initialData ? 'Update' : 'Create'}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
}
