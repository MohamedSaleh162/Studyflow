import { createContext, useContext, useMemo, useState } from 'react';
import { createTheme, ThemeProvider, CssBaseline } from '@mui/material';

const ThemeModeContext = createContext();

export const useThemeMode = () => useContext(ThemeModeContext);

export function ThemeModeProvider({ children }) {
  const [mode, setMode] = useState(() => localStorage.getItem('themeMode') || 'light');

  const toggleMode = () => {
    setMode((prev) => {
      const next = prev === 'light' ? 'dark' : 'light';
      localStorage.setItem('themeMode', next);
      return next;
    });
  };

  const theme = useMemo(
    () =>
      createTheme({
        palette: {
          mode,
          ...(mode === 'light'
            ? {
                primary: { main: '#3157A4', dark: '#26448A', light: '#A8C7F0' },
                secondary: { main: '#A8C7F0' },
                warning: { main: '#F2C66D' },
                success: { main: '#22C55E' },
                error: { main: '#EF4444' },
                background: { default: '#F5F8FD', paper: '#FFFFFF' },
                text: { primary: '#1E293B', secondary: '#64748B' },
                divider: '#E8EEF5',
              }
            : {
                primary: { main: '#5B8DEF', dark: '#3B71E8', light: '#93B8F8' },
                secondary: { main: '#60A5FA' },
                warning: { main: '#FBBF24' },
                success: { main: '#4ADE80' },
                error: { main: '#F87171' },
                background: { default: '#0F172A', paper: '#1E293B' },
                text: { primary: '#F8FAFC', secondary: '#94A3B8' },
                divider: 'rgba(148, 163, 184, 0.15)',
              }),
        },
        typography: {
          fontFamily: '"Poppins", sans-serif',
          h1: { fontSize: '1.5rem', fontWeight: 600 },
          h2: { fontSize: '1.125rem', fontWeight: 600 },
          h3: { fontSize: '1rem', fontWeight: 500 },
          body1: { fontSize: '0.875rem' },
          body2: { fontSize: '0.75rem' },
        },
        shape: { borderRadius: 8 },
        components: {
          MuiButton: {
            styleOverrides: {
              root: {
                textTransform: 'none',
                fontWeight: 500,
                borderRadius: 10,
                boxShadow: 'none',
                '&:hover': { boxShadow: 'none' },
              },
            },
          },
          MuiPaper: {
            styleOverrides: {
              root: ({ theme }) => ({
                backgroundImage: 'none',
                border: `1px solid ${theme.palette.divider}`,
                boxShadow:
                  theme.palette.mode === 'light'
                    ? '0 2px 8px rgba(15, 23, 42, 0.03)'
                    : '0 2px 8px rgba(0, 0, 0, 0.2)',
              }),
            },
          },
        },
      }),
    [mode]
  );

  return (
    <ThemeModeContext.Provider value={{ mode, toggleMode }}>
      <ThemeProvider theme={theme}>
        <CssBaseline />
        {children}
      </ThemeProvider>
    </ThemeModeContext.Provider>
  );
}