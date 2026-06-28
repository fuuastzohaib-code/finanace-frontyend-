import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Button, IconButton, Box } from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import { toast } from 'react-toastify';
import {
  PageHeader,
  SearchBar,
  DataTable,
  LoadingSpinner,
  ConfirmDialog,
} from '../components';
import VehicleFormDialog from '../components/VehicleFormDialog';
import { vehicleService } from '../services';
import { getErrorMessage } from '../services/api';
import { Vehicle, VehicleType } from '../types';
import { formatDate } from '../utils';

interface VehiclesPageProps {
  type: VehicleType;
}

export default function VehiclesPage({ type }: VehiclesPageProps) {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [search, setSearch] = useState('');
  const [formOpen, setFormOpen] = useState(false);
  const [editVehicle, setEditVehicle] = useState<Vehicle | undefined>();
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const title =
    type === VehicleType.SELF ? 'Self Vehicles' : 'Third Party Vehicles';

  const { data, isLoading } = useQuery({
    queryKey: ['vehicles', type, page, rowsPerPage, search],
    queryFn: () =>
      vehicleService.getAll({
        type,
        search: search || undefined,
        page: page + 1,
        limit: rowsPerPage,
      }),
  });

  const createMutation = useMutation({
    mutationFn: (payload: {
      vehicleNumber: string;
      vehicleName: string;
      companyName?: string;
    }) => vehicleService.create({ ...payload, type }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['vehicles'] });
      toast.success('Vehicle created successfully');
      setFormOpen(false);
    },
    onError: (error) => toast.error(getErrorMessage(error)),
  });

  const updateMutation = useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: string;
      payload: { vehicleNumber: string; vehicleName: string; companyName?: string };
    }) => vehicleService.update(id, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['vehicles'] });
      toast.success('Vehicle updated successfully');
      setEditVehicle(undefined);
    },
    onError: (error) => toast.error(getErrorMessage(error)),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => vehicleService.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['vehicles'] });
      toast.success('Vehicle deleted successfully');
      setDeleteId(null);
    },
    onError: (error) => toast.error(getErrorMessage(error)),
  });

  const columns = [
    { id: 'vehicleNumber', label: 'Vehicle Number' },
    { id: 'vehicleName', label: 'Vehicle Name' },
    ...(type === VehicleType.THIRD_PARTY
      ? [{ id: 'companyName', label: 'Company Name' }]
      : []),
    {
      id: 'createdAt',
      label: 'Created',
      render: (row: Vehicle) => formatDate(row.createdAt),
    },
    {
      id: 'actions',
      label: 'Actions',
      align: 'right' as const,
      render: (row: Vehicle) => (
        <Box onClick={(e) => e.stopPropagation()}>
          <IconButton
            size="small"
            onClick={() => setEditVehicle(row)}
            color="primary"
          >
            <EditIcon fontSize="small" />
          </IconButton>
          <IconButton
            size="small"
            onClick={() => setDeleteId(row.id)}
            color="error"
          >
            <DeleteIcon fontSize="small" />
          </IconButton>
        </Box>
      ),
    },
  ];

  if (isLoading) return <LoadingSpinner fullScreen />;

  return (
    <Box>
      <PageHeader
        title={title}
        subtitle={`Manage your ${title.toLowerCase()}`}
        action={
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={() => setFormOpen(true)}
          >
            Add Vehicle
          </Button>
        }
      />

      <Box mb={2}>
        <SearchBar
          value={search}
          onChange={(v) => {
            setSearch(v);
            setPage(0);
          }}
          placeholder="Search vehicles..."
        />
      </Box>

      <DataTable
        columns={columns}
        rows={data?.items || []}
        page={page}
        rowsPerPage={rowsPerPage}
        total={data?.total || 0}
        onPageChange={setPage}
        onRowsPerPageChange={(r) => {
          setRowsPerPage(r);
          setPage(0);
        }}
        onRowClick={(row) => navigate(`/vehicles/${row.id}`)}
        emptyMessage="No vehicles found. Add your first vehicle."
      />

      <VehicleFormDialog
        open={formOpen}
        onClose={() => setFormOpen(false)}
        onSubmit={async (data) => {
          await createMutation.mutateAsync(data);
        }}
        type={type}
        loading={createMutation.isPending}
      />

      {editVehicle && (
        <VehicleFormDialog
          open={!!editVehicle}
          onClose={() => setEditVehicle(undefined)}
          onSubmit={async (data) => {
            await updateMutation.mutateAsync({
              id: editVehicle.id,
              payload: data,
            });
          }}
          type={type}
          initialData={editVehicle}
          loading={updateMutation.isPending}
        />
      )}

      <ConfirmDialog
        open={!!deleteId}
        title="Delete Vehicle"
        message="Are you sure you want to delete this vehicle? All associated records will also be affected."
        onConfirm={() => deleteId && deleteMutation.mutate(deleteId)}
        onCancel={() => setDeleteId(null)}
        loading={deleteMutation.isPending}
      />
    </Box>
  );
}
