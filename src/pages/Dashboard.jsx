import {
  Box,
  Button,
  Chip,
  Link,
  Paper,
  Stack,
  Typography,
} from '@mui/material';
import {
  AssignmentOutlined,
  CalendarTodayOutlined,
  CheckCircleOutlined,
  ChevronRight,
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';

export default function Dashboard() {
  const navigate = useNavigate();
  const { tasks, user } = useApp();

  const pendingTasks = tasks.filter((t) => t.status === 'Pending');
  const completedTasks = tasks.filter((t) => t.status === 'Completed');

  const isOverdue = (task) => {
    if (!task.dueDate) return false;
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return new Date(`${task.dueDate}T00:00:00`) < today;
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return '—';
    const date = new Date(`${dateStr}T00:00:00`);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  return (
    <Box>
      {/* الترحيب */}
      <Box sx={{ mb: 3 }}>
        <Typography variant="h1" sx={{ mb: 0.4 }}>
          Welcome back, {user.fullName.split(' ')[0]}! 👋
        </Typography>
        <Typography variant="body1" color="text.secondary">
          Here&apos;s what&apos;s happening with your tasks.
        </Typography>
      </Box>

      {/* كروت الإحصائيات */}
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' },
          gap: 2.5,
          mb: 3.5,
        }}
      >
        <Paper sx={{ p: 2.5, borderRadius: '14px', display: 'flex', alignItems: 'center', gap: 2.5 }}>
          <Box
            sx={{
              width: 52,
              height: 52,
              borderRadius: '12px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              bgcolor: (theme) =>
                theme.palette.mode === 'light'
                  ? '#EBF2FC'
                  : 'rgba(91, 141, 239, 0.16)',
              color: 'primary.main',
            }}
          >
            <AssignmentOutlined sx={{ fontSize: 28 }} />
          </Box>
          <Box>
            <Typography variant="body1" color="text.secondary" sx={{ fontWeight: 500 }}>
              Pending Tasks
            </Typography>
            <Typography variant="h1" sx={{ fontSize: '1.75rem', fontWeight: 700, mt: 0.2 }}>
              {pendingTasks.length}
            </Typography>
          </Box>
        </Paper>

        <Paper sx={{ p: 2.5, borderRadius: '14px', display: 'flex', alignItems: 'center', gap: 2.5 }}>
          <Box
            sx={{
              width: 52,
              height: 52,
              borderRadius: '12px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              bgcolor: (theme) =>
                theme.palette.mode === 'light'
                  ? '#DCFCE7'
                  : 'rgba(74, 222, 128, 0.16)',
              color: 'success.main',
            }}
          >
            <CheckCircleOutlined sx={{ fontSize: 28 }} />
          </Box>
          <Box>
            <Typography variant="body1" color="text.secondary" sx={{ fontWeight: 500 }}>
              Completed Tasks
            </Typography>
            <Typography variant="h1" sx={{ fontSize: '1.75rem', fontWeight: 700, mt: 0.2 }}>
              {completedTasks.length}
            </Typography>
          </Box>
        </Paper>
      </Box>

      {/* قسم Upcoming Tasks */}
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          mb: 2,
        }}
      >
        <Typography variant="h2">Upcoming Tasks</Typography>
        <Link
          component="button"
          underline="hover"
          onClick={() => navigate('/tasks')}
          sx={{ fontSize: '0.85rem', fontWeight: 600, color: 'primary.main' }}
        >
          View All
        </Link>
      </Box>

      <Stack spacing={1.5} sx={{ mb: 2.5 }}>
        {pendingTasks.length === 0 ? (
          <Paper sx={{ p: 3, textAlign: 'center', borderRadius: '14px' }}>
            <Typography color="text.secondary">
              You have no pending tasks. Great job! 🎉
            </Typography>
          </Paper>
        ) : (
          pendingTasks.slice(0, 4).map((task) => {
            const overdue = isOverdue(task);
            return (
              <Paper
                key={task.id}
                onClick={() => navigate('/tasks')}
                sx={{
                  p: 2,
                  borderRadius: '12px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  cursor: 'pointer',
                  transition: 'border-color 0.2s, transform 0.15s',
                  '&:hover': {
                    borderColor: 'primary.main',
                    transform: 'translateY(-1px)',
                  },
                }}
              >
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                  <Box
                    sx={{
                      width: 40,
                      height: 40,
                      borderRadius: '10px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      bgcolor: (theme) =>
                        overdue
                          ? theme.palette.mode === 'light'
                            ? '#FEE2E2'
                            : 'rgba(248, 113, 113, 0.18)'
                          : theme.palette.mode === 'light'
                          ? '#EBF2FC'
                          : 'rgba(91, 141, 239, 0.16)',
                      color: overdue ? 'error.main' : 'primary.main',
                    }}
                  >
                    <CalendarTodayOutlined fontSize="small" />
                  </Box>
                  <Box>
                    <Typography variant="h3" sx={{ fontWeight: 600 }}>
                      {task.title}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Due: {formatDate(task.dueDate)}
                    </Typography>
                  </Box>
                </Box>

                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <Chip
                    label={overdue ? 'Overdue' : task.status}
                    size="small"
                    sx={{
                      bgcolor: (theme) =>
                        overdue
                          ? theme.palette.mode === 'light'
                            ? '#FEE2E2'
                            : 'rgba(248, 113, 113, 0.18)'
                          : theme.palette.mode === 'light'
                          ? '#EBF2FC'
                          : 'rgba(91, 141, 239, 0.2)',
                      color: overdue ? 'error.main' : 'primary.main',
                      fontWeight: 600,
                      fontSize: '0.73rem',
                      borderRadius: '20px',
                    }}
                  />
                  <ChevronRight color="action" fontSize="small" />
                </Box>
              </Paper>
            );
          })
        )}
      </Stack>

      <Button
        fullWidth
        onClick={() => navigate('/tasks')}
        endIcon={<ChevronRight />}
        sx={{
          py: 1.3,
          bgcolor: (theme) =>
            theme.palette.mode === 'light' ? '#EBF2FC' : 'rgba(91, 141, 239, 0.16)',
          color: 'primary.main',
          fontWeight: 600,
          '&:hover': {
            bgcolor: (theme) =>
              theme.palette.mode === 'light' ? '#DCE8FA' : 'rgba(91, 141, 239, 0.25)',
          },
        }}
      >
        View My Tasks
      </Button>
    </Box>
  );
}