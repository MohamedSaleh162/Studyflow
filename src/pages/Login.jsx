import { useState } from 'react';
import {
  Alert,
  Box,
  Button,
  Checkbox,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControlLabel,
  IconButton,
  InputAdornment,
  Link,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import {
  EmailOutlined,
  LockOutlined,
  VisibilityOffOutlined,
  VisibilityOutlined,
} from '@mui/icons-material';
import { Link as RouterLink, useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';

export default function Login() {
  const navigate = useNavigate();
  const { login } = useApp();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');

  const [forgotOpen, setForgotOpen] = useState(false);
  const [resetEmail, setResetEmail] = useState('');
  const [resetStatus, setResetStatus] = useState({ type: '', message: '' });

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!email.trim() || !password.trim()) {
      setError('Please enter both your email and password.');
      return;
    }
    if (!emailRegex.test(email)) {
      setError('Please enter a valid email address.');
      return;
    }

    const result = login(email, password, rememberMe);
    if (!result.ok) {
      setError(result.error);
      return;
    }

    navigate('/dashboard', { replace: true });
  };

  const handleResetPassword = (e) => {
    e.preventDefault();
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(resetEmail)) {
      setResetStatus({
        type: 'error',
        message: 'Please enter a valid email address.',
      });
      return;
    }
    setResetStatus({
      type: 'success',
      message: 'A password reset link has been sent to your email.',
    });
  };

  const handleCloseForgot = () => {
    setForgotOpen(false);
    setResetEmail('');
    setResetStatus({ type: '', message: '' });
  };

  return (
    <>
      <Box sx={{ textAlign: 'center', mb: 2.5 }}>
        <Typography variant="h1" sx={{ fontSize: '1.3rem', mb: 0.3 }}>
          Welcome back
        </Typography>
        <Typography variant="body2" color="text.secondary">
          Log in to continue managing your tasks.
        </Typography>
      </Box>

      {error && (
        <Alert severity="error" sx={{ mb: 2, py: 0.3, borderRadius: '8px' }}>
          {error}
        </Alert>
      )}

      <Box component="form" onSubmit={handleSubmit} noValidate>
        <Stack spacing={1.8}>
          <Box>
            <Typography variant="body2" sx={{ fontWeight: 500, mb: 0.5 }}>
              Email
            </Typography>
            <TextField
              fullWidth
              size="small"
              type="email"
              placeholder="Enter your email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              slotProps={{
                input: {
                  startAdornment: (
                    <InputAdornment position="start">
                      <EmailOutlined sx={{ fontSize: 18 }} color="action" />
                    </InputAdornment>
                  ),
                },
              }}
            />
          </Box>

          <Box>
            <Typography variant="body2" sx={{ fontWeight: 500, mb: 0.5 }}>
              Password
            </Typography>
            <TextField
              fullWidth
              size="small"
              type={showPassword ? 'text' : 'password'}
              placeholder="Enter your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              slotProps={{
                input: {
                  startAdornment: (
                    <InputAdornment position="start">
                      <LockOutlined sx={{ fontSize: 18 }} color="action" />
                    </InputAdornment>
                  ),
                  endAdornment: (
                    <InputAdornment position="end">
                      <IconButton
                        size="small"
                        edge="end"
                        onClick={() => setShowPassword((prev) => !prev)}
                      >
                        {showPassword ? (
                          <VisibilityOffOutlined sx={{ fontSize: 18 }} />
                        ) : (
                          <VisibilityOutlined sx={{ fontSize: 18 }} />
                        )}
                      </IconButton>
                    </InputAdornment>
                  ),
                },
              }}
            />
          </Box>

          <Box
            sx={{
              width: '100%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
            }}
          >
            <FormControlLabel
              sx={{ m: 0 }}
              control={
                <Checkbox
                  size="small"
                  sx={{ p: 0.5, mr: 0.5 }}
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                />
              }
              label={<Typography variant="body2">Remember me</Typography>}
            />
            <Link
              component="button"
              type="button"
              variant="body2"
              underline="hover"
              onClick={() => setForgotOpen(true)}
              sx={{ fontWeight: 500, whiteSpace: 'nowrap' }}
            >
              Forgot Password?
            </Link>
          </Box>

          <Button
            type="submit"
            variant="contained"
            fullWidth
            sx={{ py: 1.1, mt: 0.5, fontWeight: 600 }}
          >
            Log In
          </Button>
        </Stack>
      </Box>

      {/* تلميح صغير لحساب الديمو لتسهيل العرض */}
      <Box
        sx={{
          mt: 2,
          p: 1.2,
          borderRadius: '8px',
          bgcolor: (t) =>
            t.palette.mode === 'light' ? '#F8FAFC' : 'rgba(255,255,255,0.04)',
          border: 1,
          borderColor: 'divider',
          textAlign: 'center',
        }}
      >
        <Typography variant="body2" color="text.secondary" sx={{ fontSize: '0.73rem' }}>
          Demo account: <strong>student@example.com</strong> / <strong>123456</strong>
        </Typography>
      </Box>

      <Typography
        variant="body2"
        color="text.secondary"
        sx={{ textAlign: 'center', mt: 2 }}
      >
        Don&apos;t have an account?{' '}
        <Link
          component={RouterLink}
          to="/signup"
          underline="hover"
          sx={{ fontWeight: 600 }}
        >
          Sign Up
        </Link>
      </Typography>

      <Dialog open={forgotOpen} onClose={handleCloseForgot} fullWidth maxWidth="xs">
        <DialogTitle sx={{ fontWeight: 600 }}>Reset Password</DialogTitle>
        <Box component="form" onSubmit={handleResetPassword}>
          <DialogContent>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
              Enter your registered email address and we&apos;ll send you a link to reset
              your password.
            </Typography>
            {resetStatus.message && (
              <Alert severity={resetStatus.type} sx={{ mb: 2, borderRadius: '8px' }}>
                {resetStatus.message}
              </Alert>
            )}
            <TextField
              fullWidth
              size="small"
              type="email"
              label="Email Address"
              placeholder="student@example.com"
              value={resetEmail}
              onChange={(e) => setResetEmail(e.target.value)}
            />
          </DialogContent>
          <DialogActions sx={{ px: 3, pb: 2.5 }}>
            <Button onClick={handleCloseForgot} color="inherit">
              Close
            </Button>
            <Button type="submit" variant="contained">
              Send Reset Link
            </Button>
          </DialogActions>
        </Box>
      </Dialog>
    </>
  );
}