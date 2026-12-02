import { useEffect, useRef, useState } from 'react';
import {
  Alert,
  Box,
  Button,
  Chip,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControl,
  IconButton,
  InputLabel,
  MenuItem,
  Paper,
  Select,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Tooltip,
  Typography,
} from '@mui/material';
import {
  AccessTime,
  CheckCircleOutlined,
  Pause,
  PlayArrow,
  Replay,
  Settings,
  SkipNext,
  TimerOutlined,
} from '@mui/icons-material';
import { useApp } from '../context/AppContext';

const MODES = {
  focus: { label: 'Focus Time', shortLabel: 'Focus' },
  shortBreak: { label: 'Short Break', shortLabel: 'Short Break' },
  longBreak: { label: 'Long Break', shortLabel: 'Long Break' },
};

export default function Pomodoro() {
  const { tasks, sessions, addSession } = useApp();

  const pendingTasks = tasks.filter((t) => t.status === 'Pending');

  const [durations, setDurations] = useState({
    focus: 25,
    shortBreak: 5,
    longBreak: 15,
  });

  const [mode, setMode] = useState('focus');
  const [secondsLeft, setSecondsLeft] = useState(25 * 60);
  const [isRunning, setIsRunning] = useState(false);

  // الربط مع المهام: اختيار مهمة من My Tasks أو اسم مخصص
  const [selectedTask, setSelectedTask] = useState('custom');
  const [customName, setCustomName] = useState('');
  const [feedback, setFeedback] = useState('');

  // مودال الإعدادات
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [tempDurations, setTempDurations] = useState(durations);

  // Ref عشان الكتابة في الـ Input متقطعش العداد وهو شغال
  const activeSessionNameRef = useRef('');
  activeSessionNameRef.current =
    selectedTask === 'custom'
      ? customName.trim() || 'Focus Study Session'
      : selectedTask;

  const totalSeconds = durations[mode] * 60;
  const progress =
    totalSeconds > 0 ? ((totalSeconds - secondsLeft) / totalSeconds) * 100 : 0;

  useEffect(() => {
    if (!isRunning) return;

    const timer = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          setIsRunning(false);

          if (mode === 'focus') {
            addSession(activeSessionNameRef.current, durations.focus);
            setCustomName('');
            setFeedback('Focus session completed and saved to Study Sessions!');
            setMode('shortBreak');
            return durations.shortBreak * 60;
          } else {
            setFeedback('Break finished! Ready for your next focus session.');
            setMode('focus');
            return durations.focus * 60;
          }
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [isRunning, mode, durations, addSession]);

  const handleSwitchMode = (newMode) => {
    setIsRunning(false);
    setMode(newMode);
    setSecondsLeft(durations[newMode] * 60);
    setFeedback('');
  };

  const handleReset = () => {
    setIsRunning(false);
    setSecondsLeft(durations[mode] * 60);
  };

  const handleSkip = () => {
    setIsRunning(false);
    const nextMode = mode === 'focus' ? 'shortBreak' : 'focus';
    setMode(nextMode);
    setSecondsLeft(durations[nextMode] * 60);
  };

  const handleOpenSettings = () => {
    setTempDurations(durations);
    setSettingsOpen(true);
  };

  const handleSaveSettings = (e) => {
    e.preventDefault();
    const cleaned = {
      focus: Math.max(1, Math.min(120, Number(tempDurations.focus) || 25)),
      shortBreak: Math.max(1, Math.min(60, Number(tempDurations.shortBreak) || 5)),
      longBreak: Math.max(1, Math.min(60, Number(tempDurations.longBreak) || 15)),
    };
    setDurations(cleaned);
    setIsRunning(false);
    setSecondsLeft(cleaned[mode] * 60);
    setSettingsOpen(false);
  };

  const formatClock = (secs) => {
    const mins = Math.floor(secs / 60);
    const rem = secs % 60;
    return `${String(mins).padStart(2, '0')}:${String(rem).padStart(2, '0')}`;
  };

  const formatDuration = (mins) => `${String(mins).padStart(2, '0')}:00`;

  const ringColor =
    mode === 'focus'
      ? 'primary.main'
      : mode === 'shortBreak'
      ? 'success.main'
      : 'warning.main';

  return (
    <Box sx={{ width: '100%', minWidth: 0 }}>
      {/* الهيدر */}
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 2,
          mb: 3,
        }}
      >
        <Box>
          <Typography variant="h1" sx={{ fontSize: { xs: '1.35rem', md: '1.5rem' } }}>
            Pomodoro Timer
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mt: 0.3 }}>
            Stay focused and link your study sessions to your tasks.
          </Typography>
        </Box>

        <Tooltip title="Timer Settings">
          <IconButton
            onClick={handleOpenSettings}
            sx={{
              bgcolor: 'background.paper',
              border: 1,
              borderColor: 'divider',
              borderRadius: '10px',
              width: 40,
              height: 40,
            }}
          >
            <Settings fontSize="small" />
          </IconButton>
        </Tooltip>
      </Box>

      {feedback && (
        <Alert
          severity="success"
          onClose={() => setFeedback('')}
          sx={{ mb: 2.5, borderRadius: '12px' }}
        >
          {feedback}
        </Alert>
      )}

      {/* تقسيم الصفحة: التايمر على الشمال وسجل الجلسات على اليمين على الديسكتوب */}
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: { xs: '1fr', lg: '380px 1fr' },
          gap: 3,
          alignItems: 'start',
        }}
      >
        {/* العمود الشمال: كارت التايمر */}
        <Paper
          sx={{
            p: { xs: 2.5, sm: 3 },
            borderRadius: '16px',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
          }}
        >
          {/* أزرار اختيار الوضع */}
          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: 'repeat(3, 1fr)',
              p: 0.5,
              borderRadius: '10px',
              bgcolor: (t) =>
                t.palette.mode === 'light'
                  ? '#F1F5F9'
                  : 'rgba(255, 255, 255, 0.05)',
              width: '100%',
              mb: 3,
            }}
          >
            {Object.entries(MODES).map(([key, info]) => {
              const active = mode === key;
              return (
                <Button
                  key={key}
                  size="small"
                  onClick={() => handleSwitchMode(key)}
                  sx={{
                    py: 0.7,
                    px: 0.5,
                    borderRadius: '8px',
                    fontSize: '0.76rem',
                    fontWeight: active ? 600 : 500,
                    color: active ? 'primary.main' : 'text.secondary',
                    bgcolor: active ? 'background.paper' : 'transparent',
                    boxShadow: active
                      ? (t) =>
                          t.palette.mode === 'light'
                            ? '0 1px 3px rgba(15, 23, 42, 0.08)'
                            : '0 1px 3px rgba(0, 0, 0, 0.35)'
                      : 'none',
                    '&:hover': {
                      bgcolor: active ? 'background.paper' : 'action.hover',
                    },
                  }}
                >
                  {info.shortLabel}
                </Button>
              );
            })}
          </Box>

          {/* الدائرة والعداد */}
          <Box
            sx={{
              position: 'relative',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              mb: 3,
            }}
          >
            <CircularProgress
              variant="determinate"
              value={100}
              size={200}
              thickness={2.8}
              sx={{
                color: (t) =>
                  t.palette.mode === 'light'
                    ? '#EBF2FC'
                    : 'rgba(255, 255, 255, 0.08)',
              }}
            />
            <CircularProgress
              variant="determinate"
              value={progress === 0 ? 100 : 100 - progress}
              size={200}
              thickness={2.8}
              sx={{
                color: ringColor,
                position: 'absolute',
                left: 0,
                '& .MuiCircularProgress-circle': {
                  strokeLinecap: 'round',
                },
              }}
            />

            <Box
              sx={{
                position: 'absolute',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <TimerOutlined sx={{ fontSize: 24, color: ringColor, mb: 0.4 }} />
              <Typography
                sx={{
                  fontSize: '2.45rem',
                  fontWeight: 700,
                  lineHeight: 1.1,
                  letterSpacing: '0.5px',
                  fontVariantNumeric: 'tabular-nums',
                }}
              >
                {formatClock(secondsLeft)}
              </Typography>
              <Typography
                variant="body2"
                color="text.secondary"
                sx={{ mt: 0.5, fontWeight: 500 }}
              >
                {MODES[mode].label}
              </Typography>
            </Box>
          </Box>

          {/* اختيار المهمة المرتبطة بـ My Tasks */}
          {mode === 'focus' && (
            <Stack spacing={1.5} sx={{ width: '100%', mb: 2.5 }}>
              <FormControl fullWidth size="small">
                <InputLabel>Studying For</InputLabel>
                <Select
                  label="Studying For"
                  value={selectedTask}
                  onChange={(e) => setSelectedTask(e.target.value)}
                >
                  <MenuItem value="custom">Custom Session</MenuItem>
                  {pendingTasks.map((task) => (
                    <MenuItem key={task.id} value={task.title}>
                      {task.title}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>

              {selectedTask === 'custom' && (
                <TextField
                  fullWidth
                  size="small"
                  placeholder="Session name (e.g. Algorithms)"
                  value={customName}
                  onChange={(e) => setCustomName(e.target.value)}
                />
              )}
            </Stack>
          )}

          {/* أزرار التحكم */}
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, width: '100%' }}>
            <Tooltip title="Reset Timer">
              <IconButton
                onClick={handleReset}
                sx={{
                  border: 1,
                  borderColor: 'divider',
                  borderRadius: '10px',
                  width: 44,
                  height: 44,
                  flexShrink: 0,
                }}
              >
                <Replay fontSize="small" />
              </IconButton>
            </Tooltip>

            <Button
              fullWidth
              variant="contained"
              size="large"
              startIcon={isRunning ? <Pause /> : <PlayArrow />}
              onClick={() => setIsRunning((prev) => !prev)}
              sx={{
                height: 44,
                fontWeight: 600,
                fontSize: '0.92rem',
              }}
            >
              {isRunning ? 'Pause' : 'Start Focus'}
            </Button>

            <Tooltip title="Skip Session">
              <IconButton
                onClick={handleSkip}
                sx={{
                  border: 1,
                  borderColor: 'divider',
                  borderRadius: '10px',
                  width: 44,
                  height: 44,
                  flexShrink: 0,
                }}
              >
                <SkipNext fontSize="small" />
              </IconButton>
            </Tooltip>
          </Box>
        </Paper>

        {/* العمود اليمين: سجل جلسات المذاكرة */}
        <Box sx={{ minWidth: 0 }}>
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              mb: 1.8,
            }}
          >
            <Typography variant="h2">Study Sessions</Typography>
            <Chip
              size="small"
              label={`${sessions.length} Completed`}
              sx={{
                bgcolor: (t) =>
                  t.palette.mode === 'light'
                    ? '#EBF2FC'
                    : 'rgba(91, 141, 239, 0.2)',
                color: 'primary.main',
                fontWeight: 600,
                fontSize: '0.75rem',
              }}
            />
          </Box>

          {/* جدول الديسكتوب والتابلت */}
          <TableContainer
            component={Paper}
            sx={{
              display: { xs: 'none', sm: 'block' },
              borderRadius: '14px',
              overflow: 'hidden',
            }}
          >
            <Table>
              <TableHead>
                <TableRow
                  sx={{
                    bgcolor: (t) =>
                      t.palette.mode === 'light'
                        ? '#EBF2FC'
                        : 'rgba(91, 141, 239, 0.14)',
                    '& .MuiTableCell-root': {
                      color: (t) =>
                        t.palette.mode === 'light' ? '#26448A' : '#93B8F8',
                      fontWeight: 600,
                      fontSize: '0.76rem',
                      letterSpacing: '0.4px',
                      borderBottom: (t) =>
                        t.palette.mode === 'light'
                          ? '1px solid #D6E4F7'
                          : '1px solid rgba(91, 141, 239, 0.25)',
                      py: 1.5,
                    },
                  }}
                >
                  <TableCell width={48}>#</TableCell>
                  <TableCell>SESSION NAME</TableCell>
                  <TableCell>DURATION</TableCell>
                  <TableCell align="right">COMPLETED AT</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {sessions.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={4} align="center" sx={{ py: 6 }}>
                      <Typography color="text.secondary">
                        No completed study sessions yet. Start your first timer!
                      </Typography>
                    </TableCell>
                  </TableRow>
                ) : (
                  sessions.map((session, idx) => (
                    <TableRow
                      key={session.id}
                      hover
                      sx={{ '&:last-child td': { borderBottom: 0 } }}
                    >
                      <TableCell sx={{ color: 'text.secondary', fontWeight: 500 }}>
                        {idx + 1}
                      </TableCell>
                      <TableCell>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                          <CheckCircleOutlined
                            sx={{ fontSize: 18, color: 'success.main', flexShrink: 0 }}
                          />
                          <Typography variant="body1" sx={{ fontWeight: 500 }}>
                            {session.name}
                          </Typography>
                        </Box>
                      </TableCell>
                      <TableCell>
                        <Chip
                          icon={<AccessTime sx={{ fontSize: '14px !important' }} />}
                          label={formatDuration(session.duration)}
                          size="small"
                          sx={{
                            bgcolor: (t) =>
                              t.palette.mode === 'light'
                                ? '#F1F5F9'
                                : 'rgba(255, 255, 255, 0.07)',
                            fontWeight: 600,
                            fontSize: '0.74rem',
                            borderRadius: '8px',
                          }}
                        />
                      </TableCell>
                      <TableCell align="right" sx={{ whiteSpace: 'nowrap' }}>
                        <Typography variant="body2" color="text.secondary">
                          {session.completedAt}
                        </Typography>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </TableContainer>

          {/* كروت الموبايل */}
          <Stack spacing={1.2} sx={{ display: { xs: 'flex', sm: 'none' } }}>
            {sessions.map((session) => (
              <Paper
                key={session.id}
                sx={{
                  p: 1.8,
                  borderRadius: '12px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 1.5,
                }}
              >
                <Box
                  sx={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 1.2,
                    minWidth: 0,
                  }}
                >
                  <CheckCircleOutlined
                    sx={{ fontSize: 20, color: 'success.main', flexShrink: 0 }}
                  />
                  <Box sx={{ minWidth: 0 }}>
                    <Typography variant="body1" noWrap sx={{ fontWeight: 600 }}>
                      {session.name}
                    </Typography>
                    <Typography
                      variant="body2"
                      color="text.secondary"
                      sx={{ fontSize: '0.72rem' }}
                    >
                      {session.completedAt}
                    </Typography>
                  </Box>
                </Box>
                <Chip
                  label={formatDuration(session.duration)}
                  size="small"
                  sx={{
                    fontWeight: 600,
                    fontSize: '0.74rem',
                    borderRadius: '8px',
                    flexShrink: 0,
                  }}
                />
              </Paper>
            ))}
          </Stack>
        </Box>
      </Box>

      {/* مودال إعدادات التايمر */}
      <Dialog
        open={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        fullWidth
        maxWidth="xs"
      >
        <DialogTitle sx={{ fontWeight: 600 }}>Timer Settings</DialogTitle>
        <Box component="form" onSubmit={handleSaveSettings}>
          <DialogContent>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
              Customize your focus and break durations (in minutes).
            </Typography>
            <Stack spacing={2}>
              <TextField
                fullWidth
                size="small"
                type="number"
                label="Focus Duration (minutes)"
                value={tempDurations.focus}
                onChange={(e) =>
                  setTempDurations((prev) => ({ ...prev, focus: e.target.value }))
                }
                slotProps={{ htmlInput: { min: 1, max: 120 } }}
              />
              <TextField
                fullWidth
                size="small"
                type="number"
                label="Short Break (minutes)"
                value={tempDurations.shortBreak}
                onChange={(e) =>
                  setTempDurations((prev) => ({
                    ...prev,
                    shortBreak: e.target.value,
                  }))
                }
                slotProps={{ htmlInput: { min: 1, max: 60 } }}
              />
              <TextField
                fullWidth
                size="small"
                type="number"
                label="Long Break (minutes)"
                value={tempDurations.longBreak}
                onChange={(e) =>
                  setTempDurations((prev) => ({
                    ...prev,
                    longBreak: e.target.value,
                  }))
                }
                slotProps={{ htmlInput: { min: 1, max: 60 } }}
              />
            </Stack>
          </DialogContent>
          <DialogActions sx={{ px: 3, pb: 2.5 }}>
            <Button onClick={() => setSettingsOpen(false)} color="inherit">
              Cancel
            </Button>
            <Button type="submit" variant="contained">
              Save Settings
            </Button>
          </DialogActions>
        </Box>
      </Dialog>
    </Box>
  );
}