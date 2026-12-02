import { Box, Paper, Stack, Typography } from '@mui/material';
import { SchoolRounded } from '@mui/icons-material';
import { Outlet } from 'react-router-dom';

export default function AuthLayout() {
  return (
    <Box
      sx={{
        minHeight: '100dvh',
        bgcolor: { xs: 'background.paper', sm: 'background.default' },
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        p: { xs: 2.5, sm: 2 },
      }}
    >
      <Paper
        elevation={0}
        sx={{
          width: '100%',
          maxWidth: 410,
          p: { xs: 1, sm: 3.5 },
          borderRadius: { xs: 0, sm: '16px' },
          border: (theme) => ({
            xs: 'none',
            sm:
              theme.palette.mode === 'light'
                ? '1px solid rgba(15, 23, 42, 0.07)'
                : '1px solid rgba(255, 255, 255, 0.08)',
          }),
          boxShadow: {
            xs: 'none',
            sm: (theme) =>
              theme.palette.mode === 'light'
                ? '0 10px 30px -10px rgba(15, 23, 42, 0.08)'
                : '0 10px 30px -10px rgba(0, 0, 0, 0.4)',
          },
        }}
      >
        {/* اللوجو بشكل صغير ومتناسق */}
        <Stack
          direction="row"
          alignItems="center"
          justifyContent="center"
          spacing={1}
          sx={{ mb: 2 }}
        >
          <Box
            sx={{
              width: 32,
              height: 32,
              borderRadius: '8px',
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
            <SchoolRounded sx={{ fontSize: 20 }} />
          </Box>
          <Typography
            variant="h2"
            color="primary.main"
            sx={{ fontWeight: 700, fontSize: '1.2rem', letterSpacing: '-0.3px' }}
          >
            StudyFlow
          </Typography>
        </Stack>

        <Outlet />
      </Paper>
    </Box>
  );
}