import { Box, CircularProgress } from '@mui/material';

interface LoadingSpinnerProps {
  fullScreen?: boolean;
  size?: number;
}

export default function LoadingSpinner({
  fullScreen = false,
  size = 40,
}: LoadingSpinnerProps) {
  if (fullScreen) {
    return (
      <Box
        display="flex"
        justifyContent="center"
        alignItems="center"
        minHeight="60vh"
      >
        <CircularProgress size={size} />
      </Box>
    );
  }

  return (
    <Box display="flex" justifyContent="center" py={4}>
      <CircularProgress size={size} />
    </Box>
  );
}
