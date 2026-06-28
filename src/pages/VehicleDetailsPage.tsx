import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  Box,
  Button,
  IconButton,
  Typography,
  Card,
  CardContent,
  Grid,
  Chip,
} from '@mui/material';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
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
  StatusChip,
} from '../components';
import RecordFormDialog from '../components/RecordFormDialog';
import { vehicleService, recordService } from '../services';
import { getErrorMessage } from '../services/api';
import { VehicleRecord } from '../types';
import { formatDate, formatCurrency } from '../utils';

export default function VehicleDetailsPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [search, setSearch] = useState('');
  const [formOpen, setFormOpen] = useState(false);
  const [editRecord, setEditRecord] = useState<VehicleRecord | undefined>();
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const { data: vehicle, isLoading: vehicleLoading } = useQuery({
    queryKey: ['vehicle', id],
    queryFn: () => vehicleService.getById(id!),
    enabled: !!id,
  });

  const { data: records, isLoading: recordsLoading } = useQuery({
    queryKey: ['records', id, page, rowsPerPage, search],
    queryFn: () =>
      recordService.getByVehicle(id!, {
        search: search || undefined,
        page: page + 1,
        limit: rowsPerPage,
        sortBy: 'startDate',
        sortOrder: 'desc',
      }),
    enabled: !!id,
  });

  const createMutation = useMutation({
    mutationFn: (payload: {
      petrolUsed: number;
      price: number;
      startPoint: string;
      destinationPoint: string;
      startDate: string;
      endDate: string;
    }) => recordService.create(id!, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['records', id] });
      queryClient.invalidateQueries({ queryKey: ['dashboard'] });
      toast.success('Record created successfully');
      setFormOpen(false);
    },
    onError: (error) => toast.error(getErrorMessage(error)),
  });

  const updateMutation = useMutation({
    mutationFn: ({
      recordId,
      payload,
    }: {
      recordId: string;
      payload: Partial<{
        petrolUsed: number;
        price: number;
        startPoint: string;
        destinationPoint: string;
        startDate: string;
        endDate: string;
      }>;
    }) => recordService.update(recordId, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['records', id] });
      queryClient.invalidateQueries({ queryKey: ['dashboard'] });
      toast.success('Record updated successfully');
      setEditRecord(undefined);
    },
    onError: (error) => toast.error(getErrorMessage(error)),
  });

  const deleteMutation = useMutation({
    mutationFn: (recordId: string) => recordService.delete(recordId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['records', id] });
      queryClient.invalidateQueries({ queryKey: ['dashboard'] });
      toast.success('Record deleted successfully');
      setDeleteId(null);
    },
    onError: (error) => toast.error(getErrorMessage(error)),
  });

  const columns = [
    {
      id: 'startPoint',
      label: 'Route',
      render: (row: VehicleRecord) => `${row.startPoint} → ${row.destinationPoint}`,
    },
    {
      id: 'startDate',
      label: 'Start Date',
      render: (row: VehicleRecord) => formatDate(row.startDate),
    },
    {
      id: 'endDate',
      label: 'End Date',
      render: (row: VehicleRecord) => formatDate(row.endDate),
    },
    {
      id: 'petrolUsed',
      label: 'Petrol (L)',
      render: (row: VehicleRecord) => row.petrolUsed,
    },
    {
      id: 'price',
      label: 'Price',
      render: (row: VehicleRecord) => formatCurrency(row.price),
    },
    {
      id: 'status',
      label: 'Status',
      render: (row: VehicleRecord) => <StatusChip status={row.status} />,
    },
    {
      id: 'actions',
      label: 'Actions',
      align: 'right' as const,
      render: (row: VehicleRecord) => (
        <Box>
          <IconButton
            size="small"
            onClick={() => setEditRecord(row)}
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

  if (vehicleLoading || recordsLoading) return <LoadingSpinner fullScreen />;
  if (!vehicle) return <Typography>Vehicle not found</Typography>;

  return (
    <Box>
      <Button
        startIcon={<ArrowBackIcon />}
        onClick={() => navigate(-1)}
        sx={{ mb: 2 }}
      >
        Back
      </Button>

      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Grid container spacing={2} alignItems="center">
            <Grid item xs={12} md={8}>
              <Typography variant="h5" fontWeight={700}>
                {vehicle.vehicleName}
              </Typography>
              <Typography color="text.secondary">
                {vehicle.vehicleNumber}
                {vehicle.companyName && ` | ${vehicle.companyName}`}
              </Typography>
            </Grid>
            <Grid item xs={12} md={4} textAlign={{ md: 'right' }}>
              <Chip
                label={vehicle.type === 'self' ? 'Self Vehicle' : 'Third Party'}
                color="primary"
                variant="outlined"
              />
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      <PageHeader
        title="Trip Records"
        subtitle="All records for this vehicle"
        action={
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={() => setFormOpen(true)}
          >
            Add Record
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
          placeholder="Search records..."
        />
      </Box>

      <DataTable
        columns={columns}
        rows={records?.items || []}
        page={page}
        rowsPerPage={rowsPerPage}
        total={records?.total || 0}
        onPageChange={setPage}
        onRowsPerPageChange={(r) => {
          setRowsPerPage(r);
          setPage(0);
        }}
        emptyMessage="No records found. Add the first trip record."
      />

      <RecordFormDialog
        open={formOpen}
        onClose={() => setFormOpen(false)}
        onSubmit={async (data) => {
          await createMutation.mutateAsync(data);
        }}
        loading={createMutation.isPending}
      />

      {editRecord && (
        <RecordFormDialog
          open={!!editRecord}
          onClose={() => setEditRecord(undefined)}
          onSubmit={async (data) => {
            await updateMutation.mutateAsync({
              recordId: editRecord.id,
              payload: data,
            });
          }}
          initialData={editRecord}
          loading={updateMutation.isPending}
        />
      )}

      <ConfirmDialog
        open={!!deleteId}
        title="Delete Record"
        message="Are you sure you want to delete this record?"
        onConfirm={() => deleteId && deleteMutation.mutate(deleteId)}
        onCancel={() => setDeleteId(null)}
        loading={deleteMutation.isPending}
      />
    </Box>
  );
}
