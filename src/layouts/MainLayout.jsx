import { useState } from 'react';
import {
  AppBar,
  Avatar,
  Box,
  Divider,
  Drawer,
  IconButton,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Menu,
  MenuItem,
  Stack,
  Toolbar,
  Tooltip,
  Typography,
} from '@mui/material';
import {
  AssignmentOutlined,
  DarkModeOutlined,
  DashboardOutlined,
  KeyboardArrowDownRounded,
  LightModeOutlined,
  LogoutOutlined,
  MenuRounded,
  PersonOutlined,
  SchoolRounded,
  TimerOutlined,
} from '@mui/icons-material';
import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useThemeMode } from '../context/ThemeContext';
import { useApp } from '../context/AppContext';

const DRAWER_WIDTH = 230;

const navItems = [
  { label: 'Dashboard', path: '/dashboard', icon: <DashboardOutlined /> },
  { label: 'My Tasks', path: '/tasks', icon: <AssignmentOutlined /> },
  { label: 'Pomodoro Timer', path: '/pomodoro', icon: <TimerOutlined /> },
  { label: 'Profile', path: '/profile', icon: <PersonOutlined /> },
];

export default function MainLayout() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [anchorEl, setAnchorEl] = useState(null);
  const { mode, toggleMode } = useThemeMode();
  const { user, logout } = useApp();
  const location = useLocation();
  const navigate = useNavigate();

  const handleDrawerToggle = () => setMobileOpen((prev) => !prev);

  const handleNavigate = (path) => {
    navigate(path);
    setMobileOpen(false);
  };

  const handleLogout = () => {
    setAnchorEl(null);
    setMobileOpen(false);
    logout();
    navigate('/login', { replace: true });
  };

  const firstName = user?.fullName?.split(' ')[0] || 'Student';
  const avatarLetter = firstName.charAt(0).toUpperCase();

  const drawerContent = (
    <Box
      sx={{
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        px: 2,
        py: 2.5,
        bgcolor: 'background.paper',
      }}
    >
      <Stack
        direction="row"
        spacing={1.2}
        sx={{ alignItems: 'center', px: 1, mb: 3.5, cursor: 'pointer' }}
        onClick={() => handleNavigate('/dashboard')}
      >
        <Box
          sx={{
            width: 34,
            height: 34,
            borderRadius: '9px',
            bgcolor: (theme) =>
              theme.palette.mode === 'light'
                ? '#EBF2FC'
                : 'rgba(91, 141, 239, 0.16)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: 'primary.main',
          }}
        >
          <SchoolRounded sx={{ fontSize: 21 }} />
        </Box>
        <Typography
          variant="h2"
          color="primary.main"
          sx={{ fontWeight: 700, letterSpacing: '-0.3px' }}
        >
          StudyFlow
        </Typography>
      </Stack>

      <List sx={{ flexGrow: 1, display: 'flex', flexDirection: 'column', gap: 0.75, p: 0 }}>
        {navItems.map((item) => {
          const isActive = location.pathname === item.path;
          return (
            <ListItem key={item.path} disablePadding>
              <ListItemButton
                onClick={() => handleNavigate(item.path)}
                selected={isActive}
                sx={{
                  borderRadius: '10px',
                  py: 1.1,
                  px: 1.5,
                  color: isActive ? 'primary.main' : 'text.secondary',
                  '&.Mui-selected': {
                    bgcolor: (theme) =>
                      theme.palette.mode === 'light'
                        ? '#EBF2FC'
                        : 'rgba(91, 141, 239, 0.16)',
                    color: 'primary.main',
                    '&:hover': {
                      bgcolor: (theme) =>
                        theme.palette.mode === 'light'
                          ? '#E1ECFA'
                          : 'rgba(91, 141, 239, 0.24)',
                    },
                  },
                }}
              >
                <ListItemIcon
                  sx={{
                    minWidth: 34,
                    color: isActive ? 'primary.main' : 'text.secondary',
                    '& svg': { fontSize: 20 },
                  }}
                >
                  {item.icon}
                </ListItemIcon>
                <ListItemText
                  primary={item.label}
                  primaryTypographyProps={{
                    fontWeight: isActive ? 600 : 500,
                    fontSize: '0.85rem',
                  }}
                />
              </ListItemButton>
            </ListItem>
          );
        })}
      </List>

      <Divider sx={{ my: 1.5 }} />

      <Box sx={{ flexShrink: 0 }}>
        <ListItemButton
          onClick={handleLogout}
          sx={{
            flexGrow: 0,
            borderRadius: '10px',
            py: 1.1,
            px: 1.5,
            color: 'text.secondary',
            '&:hover': {
              color: 'error.main',
              bgcolor: 'rgba(239, 68, 68, 0.08)',
              '& .MuiListItemIcon-root': { color: 'error.main' },
            },
          }}
        >
          <ListItemIcon sx={{ minWidth: 34, color: 'inherit', '& svg': { fontSize: 20 } }}>
            <LogoutOutlined />
          </ListItemIcon>
          <ListItemText
            primary="Log Out"
            primaryTypographyProps={{ fontWeight: 500, fontSize: '0.85rem' }}
          />
        </ListItemButton>
      </Box>
    </Box>
  );

  return (
    <Box
      sx={{
        display: 'flex',
        minHeight: '100vh',
        width: '100%',
        overflowX: 'hidden',
        bgcolor: 'background.default',
      }}
    >
      {/* Topbar للموبايل والتابلت */}
      <AppBar
        position="fixed"
        elevation={0}
        sx={{
          display: { xs: 'block', md: 'none' },
          bgcolor: 'background.paper',
          color: 'text.primary',
          borderBottom: 1,
          borderColor: 'divider',
          borderRadius: 0,
        }}
      >
        <Toolbar sx={{ justifyContent: 'space-between', minHeight: '58px !important' }}>
          <IconButton edge="start" onClick={handleDrawerToggle} size="small">
            <MenuRounded />
          </IconButton>

          <Stack direction="row" spacing={0.8} sx={{ alignItems: 'center' }}>
            <SchoolRounded color="primary" fontSize="small" />
            <Typography variant="h3" color="primary.main" sx={{ fontWeight: 700 }}>
              StudyFlow
            </Typography>
          </Stack>

          <IconButton onClick={toggleMode} size="small">
            {mode === 'light' ? (
              <DarkModeOutlined fontSize="small" />
            ) : (
              <LightModeOutlined fontSize="small" />
            )}
          </IconButton>
        </Toolbar>
      </AppBar>

      {/* الـ Sidebar */}
      <Box component="nav" sx={{ width: { md: DRAWER_WIDTH }, flexShrink: { md: 0 } }}>
        <Drawer
          variant="temporary"
          open={mobileOpen}
          onClose={handleDrawerToggle}
          ModalProps={{ keepMounted: true }}
          sx={{
            display: { xs: 'block', md: 'none' },
            '& .MuiDrawer-paper': { width: DRAWER_WIDTH, borderRadius: 0 },
          }}
        >
          {drawerContent}
        </Drawer>

        <Drawer
          variant="permanent"
          open
          sx={{
            display: { xs: 'none', md: 'block' },
            '& .MuiDrawer-paper': {
              width: DRAWER_WIDTH,
              borderRadius: 0,
              borderTop: 0,
              borderBottom: 0,
              borderLeft: 0,
              boxShadow: 'none',
            },
          }}
        >
          {drawerContent}
        </Drawer>
      </Box>

      {/* العمود الرئيسي */}
      <Box
        sx={{
          flexGrow: 1,
          display: 'flex',
          flexDirection: 'column',
          width: { xs: '100%', md: `calc(100% - ${DRAWER_WIDTH}px)` },
          minWidth: 0,
        }}
      >
        {/* Topbar هادي للديسكتوب */}
        <Box
          sx={{
            display: { xs: 'none', md: 'flex' },
            alignItems: 'center',
            justifyContent: 'flex-end',
            px: 4,
            height: 64,
            bgcolor: 'background.paper',
            borderBottom: 1,
            borderColor: 'divider',
            gap: 1.5,
            boxSizing: 'border-box',
          }}
        >
          <Tooltip title={mode === 'light' ? 'Dark Mode' : 'Light Mode'}>
            <IconButton
              onClick={toggleMode}
              size="small"
              sx={{
                border: 1,
                borderColor: 'divider',
                width: 36,
                height: 36,
              }}
            >
              {mode === 'light' ? (
                <DarkModeOutlined fontSize="small" />
              ) : (
                <LightModeOutlined fontSize="small" />
              )}
            </IconButton>
          </Tooltip>

          <Box
            onClick={(e) => setAnchorEl(e.currentTarget)}
            sx={{
              display: 'flex',
              alignItems: 'center',
              gap: 1,
              cursor: 'pointer',
              py: 0.5,
              px: 1,
              borderRadius: '10px',
              '&:hover': { bgcolor: 'action.hover' },
            }}
          >
            <Avatar
              sx={{
                width: 32,
                height: 32,
                bgcolor: 'primary.main',
                fontSize: '0.85rem',
                fontWeight: 600,
              }}
            >
              {avatarLetter}
            </Avatar>
            <Typography variant="body1" sx={{ fontWeight: 500 }}>
              {firstName}
            </Typography>
            <KeyboardArrowDownRounded fontSize="small" color="action" />
          </Box>

          <Menu
            anchorEl={anchorEl}
            open={Boolean(anchorEl)}
            onClose={() => setAnchorEl(null)}
            transformOrigin={{ horizontal: 'right', vertical: 'top' }}
            anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
          >
            <MenuItem
              onClick={() => {
                setAnchorEl(null);
                navigate('/profile');
              }}
            >
              Profile
            </MenuItem>
            <MenuItem onClick={handleLogout} sx={{ color: 'error.main' }}>
              Log Out
            </MenuItem>
          </Menu>
        </Box>

        {/* محتوى الصفحة */}
        <Box
          component="main"
          sx={{
            flexGrow: 1,
            px: { xs: 2, sm: 3, md: 4 },
            pb: { xs: 2, sm: 3, md: 4 },
            pt: { xs: 9.5, sm: 10.5, md: 3.5 },
            maxWidth: 1180,
            width: '100%',
            mx: 'auto',
            boxSizing: 'border-box',
          }}
        >
          <Outlet />
        </Box>
      </Box>
    </Box>
  );
}