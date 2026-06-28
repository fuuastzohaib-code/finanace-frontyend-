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
import { Vehicle, VehicleType } from '../types';

const baseSchema = yup.object({
  vehicleNumber: yup.string().required('Vehicle number is required'),
  vehicleName: yup.string().required('Vehicle name is required'),
});

interface VehicleFormDialogProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (data: {
    vehicleNumber: string;
    vehicleName: string;
    companyName?: string;
  }) => Promise<void>;
  type: VehicleType;
  initialData?: Vehicle;
  loading?: boolean;
}

export default function VehicleFormDialog({
  open,
  onClose,
  onSubmit,
  type,
  initialData,
  loading = false,
}: VehicleFormDialogProps) {
  const schema =
    type === VehicleType.THIRD_PARTY
      ? baseSchema.shape({
          companyName: yup.string().required('Company name is required'),
        })
      : baseSchema;

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    resolver: yupResolver(schema),
    defaultValues: initialData
      ? {
          vehicleNumber: initialData.vehicleNumber,
          vehicleName: initialData.vehicleName,
          companyName: initialData.companyName || '',
        }
      : undefined,
  });

  const handleClose = () => {
    reset();
    onClose();
  };

  const handleFormSubmit = async (data: {
    vehicleNumber: string;
    vehicleName: string;
    companyName?: string;
  }) => {
    await onSubmit(data);
    reset();
  };

  return (
    <Dialog open={open} onClose={handleClose} maxWidth="sm" fullWidth>
      <DialogTitle>{initialData ? 'Edit Vehicle' : 'Add Vehicle'}</DialogTitle>
      <form onSubmit={handleSubmit(handleFormSubmit)}>
        <DialogContent>
          <Grid container spacing={2}>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Vehicle Number"
                {...register('vehicleNumber')}
                error={!!errors.vehicleNumber}
                helperText={errors.vehicleNumber?.message as string}
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Vehicle Name"
                {...register('vehicleName')}
                error={!!errors.vehicleName}
                helperText={errors.vehicleName?.message as string}
              />
            </Grid>
            {type === VehicleType.THIRD_PARTY && (
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Company Name"
                  {...register('companyName')}
                  error={!!errors.companyName}
                  helperText={errors.companyName?.message as string}
                />
              </Grid>
            )}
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
