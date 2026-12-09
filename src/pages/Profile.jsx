import { useEffect, useState } from 'react';
import {
  Alert,
  Avatar,
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  IconButton,
  InputAdornment,
  Paper,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import {
  AccessTime,
  BarChart,
  CalendarTodayOutlined,
  CheckCircleOutlined,
  EditOutlined,
  EmailOutlined,
  LockOutlined,
  LogoutOutlined,
  PersonOutlined,
  VisibilityOffOutlined,
  VisibilityOutlined,
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';

const getTodayKey = () => {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
};

const isWithinLast7Days = (dateKey) => {
  if (!dateKey) return false;
  const today = new Date(`${getTodayKey()}T00:00:00`);
  const target = new Date(`${dateKey}T00:00:00`);
  const diffDays = (today - target) / (1000 * 60 * 60 * 24);
  return diffDays >= 0 && diffDays < 7;
};

export default function Profile() {
  const { user, tasks, sessions, updateProfile, changePassword, logout } = useApp();
  const navigate = useNavigate();

  const [successMsg, setSuccessMsg] = useState('');

  // إخفاء الإشعار تلقائياً بعد 10 ثواني
  useEffect(() => {
    if (!successMsg) return;

    const timeout = setTimeout(() => {
      setSuccessMsg('');
    }, 10000);

    return () => clearTimeout(timeout);
  }, [successMsg]);

  // مودال تعديل البروفايل
  const [editOpen, setEditOpen] = useState(false);
  const [profileForm, setProfileForm] = useState({
    fullName: user.fullName,
    email: user.email,
  });
  const [editError, setEditError] = useState('');

  // مودال تغيير الباسورد
  const [passOpen, setPassOpen] = useState(false);
  const [passForm, setPassForm] = useState({
    current: '',
    newPass: '',
    confirm: '',
  });
  const [showPass, setShowPass] = useState(false);
  const [passError, setPassError] = useState('');

  const todayKey = getTodayKey();

  const dailyTasksCompleted = tasks.filter(
    (t) => t.status === 'Completed' && t.completedAt === todayKey
  ).length;

  const weeklyTasksCompleted = tasks.filter(
    (t) => t.status === 'Completed' && isWithinLast7Days(t.completedAt)
  ).length;

  const dailyMinutes = sessions
    .filter((s) => s.dateKey === todayKey)
    .reduce((sum, s) => sum + Number(s.duration || 0), 0);

  const weeklyMinutes = sessions
    .filter((s) => isWithinLast7Days(s.dateKey))
    .reduce((sum, s) => sum + Number(s.duration || 0), 0);

  const formatStudyTime = (mins) => {
    if (mins < 60) return `${mins} min`;
    const hours = Math.floor(mins / 60);
    const rem = mins % 60;
    return rem === 0 ? `${hours}h` : `${hours}h ${rem}m`;
  };

  const todayLabel = new Date().toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });

  const handleOpenEdit = () => {
    setProfileForm({ fullName: user.fullName, email: user.email });
    setEditError('');
    setEditOpen(true);
  };

  const handleSaveProfile = (e) => {
    e.preventDefault();
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!profileForm.fullName.trim()) {
      setEditError('Full name is required.');
      return;
    }
    if (!emailRegex.test(profileForm.email)) {
      setEditError('Please enter a valid email address.');
      return;
    }

    const result = updateProfile({
      fullName: profileForm.fullName.trim(),
      email: profileForm.email.trim(),
    });
    if (!result.ok) {
      setEditError(result.error);
      return;
    }

    setEditOpen(false);
    setSuccessMsg('Profile information updated successfully.');
  };

  const handleOpenPassword = () => {
    setPassForm({ current: '', newPass: '', confirm: '' });
    setPassError('');
    setPassOpen(true);
  };

  const handleSavePassword = (e) => {
    e.preventDefault();
    if (!passForm.current || !passForm.newPass || !passForm.confirm) {
      setPassError('Please fill in all password fields.');
      return;
    }
    if (passForm.newPass.length < 6) {
      setPassError('New password must be at least 6 characters.');
      return;
    }
    if (passForm.newPass !== passForm.confirm) {
      setPassError('New password and confirmation do not match.');
      return;
    }

    const result = changePassword(passForm.current, passForm.newPass);
    if (!result.ok) {
      setPassError(result.error);
      return;
    }

    setPassOpen(false);
    setSuccessMsg('Password changed successfully.');
  };

  const handleLogout = () => {
    logout();
    navigate('/login', { replace: true });
  };

  const initials = user.fullName
    .split(' ')
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <Box sx={{ width: '100%', minWidth: 0 }}>
      {/* الهيدر */}
      <Box sx={{ mb: 3 }}>
        <Typography variant="h1" sx={{ fontSize: { xs: '1.35rem', md: '1.5rem' } }}>
          Profile
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mt: 0.3 }}>
          Manage your account and track your achievements.
        </Typography>
      </Box>

      {successMsg && (
        <Alert
          severity="success"
          onClose={() => setSuccessMsg('')}
          sx={{ mb: 2.5, borderRadius: '12px' }}
        >
          {successMsg}
        </Alert>
      )}

      {/* كارت بيانات الطالب */}
      <Paper sx={{ p: { xs: 2.2, sm: 3 }, mb: 3.5, borderRadius: '16px' }}>
        <Box
          sx={{
            display: 'flex',
            flexDirection: { xs: 'column', sm: 'row' },
            alignItems: { xs: 'stretch', sm: 'center' },
            justifyContent: 'space-between',
            gap: { xs: 2.2, sm: 2.5 },
          }}
        >
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              gap: { xs: 1.8, sm: 2.5 },
              minWidth: 0,
            }}
          >
            <Avatar
              sx={{
                width: { xs: 56, sm: 68 },
                height: { xs: 56, sm: 68 },
                bgcolor: 'primary.main',
                fontSize: { xs: '1.25rem', sm: '1.45rem' },
                fontWeight: 700,
                flexShrink: 0,
              }}
            >
              {initials}
            </Avatar>

            <Box sx={{ minWidth: 0 }}>
              <Typography
                variant="h1"
                noWrap
                sx={{ fontSize: { xs: '1.1rem', sm: '1.25rem' }, mb: 0.4 }}
              >
                {user.fullName}
              </Typography>
              <Box
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 0.7,
                  color: 'text.secondary',
                  mb: 0.3,
                }}
              >
                <EmailOutlined sx={{ fontSize: 15, flexShrink: 0 }} />
                <Typography variant="body2" noWrap>
                  {user.email}
                </Typography>
              </Box>
              <Box
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 0.7,
                  color: 'text.secondary',
                }}
              >
                <CalendarTodayOutlined sx={{ fontSize: 15, flexShrink: 0 }} />
                <Typography variant="body2">
                  Member since {user.memberSince}
                </Typography>
              </Box>
            </Box>
          </Box>

          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: { xs: '1fr', sm: 'auto auto' },
              gap: 1.2,
              flexShrink: 0,
            }}
          >
            <Button
              variant="contained"
              startIcon={<EditOutlined />}
              onClick={handleOpenEdit}
              sx={{ py: 1, px: 2.2, whiteSpace: 'nowrap', fontWeight: 600 }}
            >
              Edit Profile
            </Button>
            <Button
              variant="outlined"
              startIcon={<LockOutlined />}
              onClick={handleOpenPassword}
              sx={{ py: 1, px: 2.2, whiteSpace: 'nowrap', fontWeight: 600 }}
            >
              Change Password
            </Button>
          </Box>
        </Box>
      </Paper>

      {/* Daily Achievements */}
      <Box sx={{ mb: 3.5 }}>
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            mb: 1.5,
            gap: 1,
          }}
        >
          <Typography variant="h2" sx={{ fontSize: { xs: '1rem', sm: '1.125rem' } }}>
            Daily Achievements
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Today, {todayLabel}
          </Typography>
        </Box>

        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            gap: { xs: 1.5, sm: 2.5 },
          }}
        >
          <Paper
            sx={{
              p: { xs: 2, sm: 2.8 },
              borderRadius: '14px',
              display: 'flex',
              flexDirection: { xs: 'column', sm: 'row' },
              alignItems: { xs: 'flex-start', sm: 'center' },
              gap: { xs: 1.2, sm: 2.2 },
            }}
          >
            <Box
              sx={{
                width: { xs: 42, sm: 52 },
                height: { xs: 42, sm: 52 },
                borderRadius: '12px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                bgcolor: (t) =>
                  t.palette.mode === 'light'
                    ? '#EBF2FC'
                    : 'rgba(91, 141, 239, 0.16)',
                color: 'primary.main',
                flexShrink: 0,
              }}
            >
              <CheckCircleOutlined sx={{ fontSize: { xs: 22, sm: 26 } }} />
            </Box>
            <Box sx={{ minWidth: 0 }}>
              <Typography
                variant="h1"
                sx={{ fontSize: { xs: '1.35rem', sm: '1.65rem' }, fontWeight: 700, lineHeight: 1.2 }}
              >
                {dailyTasksCompleted}
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mt: 0.3 }}>
                Tasks Completed
              </Typography>
            </Box>
          </Paper>

          <Paper
            sx={{
              p: { xs: 2, sm: 2.8 },
              borderRadius: '14px',
              display: 'flex',
              flexDirection: { xs: 'column', sm: 'row' },
              alignItems: { xs: 'flex-start', sm: 'center' },
              gap: { xs: 1.2, sm: 2.2 },
            }}
          >
            <Box
              sx={{
                width: { xs: 42, sm: 52 },
                height: { xs: 42, sm: 52 },
                borderRadius: '12px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                bgcolor: (t) =>
                  t.palette.mode === 'light'
                    ? '#DCFCE7'
                    : 'rgba(74, 222, 128, 0.16)',
                color: 'success.main',
                flexShrink: 0,
              }}
            >
              <AccessTime sx={{ fontSize: { xs: 22, sm: 26 } }} />
            </Box>
            <Box sx={{ minWidth: 0 }}>
              <Typography
                variant="h1"
                sx={{ fontSize: { xs: '1.35rem', sm: '1.65rem' }, fontWeight: 700, lineHeight: 1.2 }}
              >
                {formatStudyTime(dailyMinutes)}
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mt: 0.3 }}>
                Study Time Today
              </Typography>
            </Box>
          </Paper>
        </Box>
      </Box>

      {/* Weekly Achievements */}
      <Box sx={{ mb: 3 }}>
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            mb: 1.5,
            gap: 1,
          }}
        >
          <Typography variant="h2" sx={{ fontSize: { xs: '1rem', sm: '1.125rem' } }}>
            Weekly Achievements
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Last 7 Days
          </Typography>
        </Box>

        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            gap: { xs: 1.5, sm: 2.5 },
          }}
        >
          <Paper
            sx={{
              p: { xs: 2, sm: 2.8 },
              borderRadius: '14px',
              display: 'flex',
              flexDirection: { xs: 'column', sm: 'row' },
              alignItems: { xs: 'flex-start', sm: 'center' },
              gap: { xs: 1.2, sm: 2.2 },
            }}
          >
            <Box
              sx={{
                width: { xs: 42, sm: 52 },
                height: { xs: 42, sm: 52 },
                borderRadius: '12px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                bgcolor: (t) =>
                  t.palette.mode === 'light'
                    ? '#F3E8FF'
                    : 'rgba(168, 85, 247, 0.16)',
                color: (t) =>
                  t.palette.mode === 'light' ? '#7E22CE' : '#D8B4FE',
                flexShrink: 0,
              }}
            >
              <BarChart sx={{ fontSize: { xs: 22, sm: 26 } }} />
            </Box>
            <Box sx={{ minWidth: 0 }}>
              <Typography
                variant="h1"
                sx={{ fontSize: { xs: '1.35rem', sm: '1.65rem' }, fontWeight: 700, lineHeight: 1.2 }}
              >
                {weeklyTasksCompleted}
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mt: 0.3 }}>
                Tasks Completed
              </Typography>
            </Box>
          </Paper>

          <Paper
            sx={{
              p: { xs: 2, sm: 2.8 },
              borderRadius: '14px',
              display: 'flex',
              flexDirection: { xs: 'column', sm: 'row' },
              alignItems: { xs: 'flex-start', sm: 'center' },
              gap: { xs: 1.2, sm: 2.2 },
            }}
          >
            <Box
              sx={{
                width: { xs: 42, sm: 52 },
                height: { xs: 42, sm: 52 },
                borderRadius: '12px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                bgcolor: (t) =>
                  t.palette.mode === 'light'
                    ? '#FEF3C7'
                    : 'rgba(245, 158, 11, 0.16)',
                color: (t) =>
                  t.palette.mode === 'light' ? '#B45309' : '#FCD34D',
                flexShrink: 0,
              }}
            >
              <AccessTime sx={{ fontSize: { xs: 22, sm: 26 } }} />
            </Box>
            <Box sx={{ minWidth: 0 }}>
              <Typography
                variant="h1"
                sx={{ fontSize: { xs: '1.35rem', sm: '1.65rem' }, fontWeight: 700, lineHeight: 1.2 }}
              >
                {formatStudyTime(weeklyMinutes)}
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mt: 0.3 }}>
                Total Study Time
              </Typography>
            </Box>
          </Paper>
        </Box>
      </Box>

      {/* زرار تسجيل الخروج للموبايل */}
      <Button
        fullWidth
        variant="outlined"
        color="error"
        startIcon={<LogoutOutlined />}
        onClick={handleLogout}
        sx={{
          display: { xs: 'flex', md: 'none' },
          py: 1.15,
          borderRadius: '12px',
          fontWeight: 600,
        }}
      >
        Log Out
      </Button>

      {/* مودال Edit Profile */}
      <Dialog
        open={editOpen}
        onClose={() => setEditOpen(false)}
        fullWidth
        maxWidth="xs"
      >
        <DialogTitle sx={{ fontWeight: 600 }}>Edit Profile</DialogTitle>
        <Box component="form" onSubmit={handleSaveProfile}>
          <DialogContent>
            {editError && (
              <Alert severity="error" sx={{ mb: 2, borderRadius: '8px' }}>
                {editError}
              </Alert>
            )}
            <Stack spacing={2} sx={{ mt: 0.5 }}>
              <TextField
                fullWidth
                size="small"
                label="Full Name"
                value={profileForm.fullName}
                onChange={(e) =>
                  setProfileForm((prev) => ({ ...prev, fullName: e.target.value }))
                }
                slotProps={{
                  input: {
                    startAdornment: (
                      <InputAdornment position="start">
                        <PersonOutlined fontSize="small" color="action" />
                      </InputAdornment>
                    ),
                  },
                }}
              />
              <TextField
                fullWidth
                size="small"
                type="email"
                label="Email Address"
                value={profileForm.email}
                onChange={(e) =>
                  setProfileForm((prev) => ({ ...prev, email: e.target.value }))
                }
                slotProps={{
                  input: {
                    startAdornment: (
                      <InputAdornment position="start">
                        <EmailOutlined fontSize="small" color="action" />
                      </InputAdornment>
                    ),
                  },
                }}
              />
            </Stack>
          </DialogContent>
          <DialogActions sx={{ px: 3, pb: 2.5 }}>
            <Button onClick={() => setEditOpen(false)} color="inherit">
              Cancel
            </Button>
            <Button type="submit" variant="contained">
              Save Changes
            </Button>
          </DialogActions>
        </Box>
      </Dialog>

      {/* مودال Change Password */}
      <Dialog
        open={passOpen}
        onClose={() => setPassOpen(false)}
        fullWidth
        maxWidth="xs"
      >
        <DialogTitle sx={{ fontWeight: 600 }}>Change Password</DialogTitle>
        <Box component="form" onSubmit={handleSavePassword}>
          <DialogContent>
            {passError && (
              <Alert severity="error" sx={{ mb: 2, borderRadius: '8px' }}>
                {passError}
              </Alert>
            )}
            <Stack spacing={2} sx={{ mt: 0.5 }}>
              <TextField
                fullWidth
                size="small"
                type={showPass ? 'text' : 'password'}
                label="Current Password"
                value={passForm.current}
                onChange={(e) =>
                  setPassForm((prev) => ({ ...prev, current: e.target.value }))
                }
              />
              <TextField
                fullWidth
                size="small"
                type={showPass ? 'text' : 'password'}
                label="New Password"
                value={passForm.newPass}
                onChange={(e) =>
                  setPassForm((prev) => ({ ...prev, newPass: e.target.value }))
                }
                slotProps={{
                  input: {
                    endAdornment: (
                      <InputAdornment position="end">
                        <IconButton
                          size="small"
                          onClick={() => setShowPass((prev) => !prev)}
                        >
                          {showPass ? (
                            <VisibilityOffOutlined fontSize="small" />
                          ) : (
                            <VisibilityOutlined fontSize="small" />
                          )}
                        </IconButton>
                      </InputAdornment>
                    ),
                  },
                }}
              />
              <TextField
                fullWidth
                size="small"
                type={showPass ? 'text' : 'password'}
                label="Confirm New Password"
                value={passForm.confirm}
                onChange={(e) =>
                  setPassForm((prev) => ({ ...prev, confirm: e.target.value }))
                }
              />
            </Stack>
          </DialogContent>
          <DialogActions sx={{ px: 3, pb: 2.5 }}>
            <Button onClick={() => setPassOpen(false)} color="inherit">
              Cancel
            </Button>
            <Button type="submit" variant="contained">
              Update Password
            </Button>
          </DialogActions>
        </Box>
      </Dialog>
    </Box>
  );
}