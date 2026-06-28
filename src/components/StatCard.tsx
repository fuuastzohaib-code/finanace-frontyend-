import { Card, CardContent, Typography, Box, SvgIconTypeMap } from '@mui/material';
import { OverridableComponent } from '@mui/material/OverridableComponent';

interface StatCardProps {
  title: string;
  value: string | number;
  icon: OverridableComponent<SvgIconTypeMap<object, 'svg'>>;
  color?: string;
  subtitle?: string;
}

export default function StatCard({
  title,
  value,
  icon: Icon,
  color = '#2563eb',
  subtitle,
}: StatCardProps) {
  return (
    <Card sx={{ height: '100%' }}>
      <CardContent>
        <Box display="flex" justifyContent="space-between" alignItems="flex-start">
          <Box>
            <Typography variant="body2" color="text.secondary" gutterBottom>
              {title}
            </Typography>
            <Typography variant="h5" fontWeight={700}>
              {value}
            </Typography>
            {subtitle && (
              <Typography variant="caption" color="text.secondary">
                {subtitle}
              </Typography>
            )}
          </Box>
          <Box
            sx={{
              bgcolor: `${color}15`,
              color,
              p: 1.5,
              borderRadius: 2,
              display: 'flex',
            }}
          >
            <Icon />
          </Box>
        </Box>
      </CardContent>
    </Card>
  );
}
