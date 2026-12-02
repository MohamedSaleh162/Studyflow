import { useMemo, useState } from 'react';
import {
  Alert,
  Badge,
  Box,
  Button,
  Checkbox,
  Chip,
  Collapse,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  FormControl,
  IconButton,
  InputAdornment,
  InputLabel,
  Menu,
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
  Typography,
} from '@mui/material';
import {
  Add,
  CalendarTodayOutlined,
  CheckCircleOutlined,
  DeleteOutlined,
  EditOutlined,
  FilterList,
  MoreHoriz,
  RadioButtonUnchecked,
  RestartAlt,
  Search,
} from '@mui/icons-material';
import { useApp } from '../context/AppContext';

const CATEGORIES = ['Assignment', 'Project', 'Report', 'Quiz'];

const CATEGORY_COLORS = {
  Assignment: {
    lightBg: '#EEF2FF',
    lightText: '#4338CA',
    darkBg: 'rgba(99, 102, 241, 0.18)',
    darkText: '#A5B4FC',
  },
  Project: {
    lightBg: '#F3E8FF',
    lightText: '#7E22CE',
    darkBg: 'rgba(168, 85, 247, 0.18)',
    darkText: '#D8B4FE',
  },
  Report: {
    lightBg: '#FEF3C7',
    lightText: '#B45309',
    darkBg: 'rgba(245, 158, 11, 0.18)',
    darkText: '#FCD34D',
  },
  Quiz: {
    lightBg: '#CCFBF1',
    lightText: '#0F766E',
    darkBg: 'rgba(20, 184, 166, 0.18)',
    darkText: '#5EEAD4',
  },
};

const emptyForm = {
  title: '',
  category: 'Assignment',
  dueDate: '',
  status: 'Pending',
};

export default function MyTasks() {
  const { tasks, addTask, updateTask, deleteTasks, toggleTaskStatus } = useApp();

  const [activeTab, setActiveTab] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [dateFilter, setDateFilter] = useState('');
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const [menuAnchor, setMenuAnchor] = useState(null);
  const [menuTask, setMenuTask] = useState(null);

  const [formOpen, setFormOpen] = useState(false);
  const [editingTaskId, setEditingTaskId] = useState(null);
  const [formData, setFormData] = useState(emptyForm);
  const [formError, setFormError] = useState('');
  const [deleteConfirmId, setDeleteConfirmId] = useState(null);

  const isOverdue = (task) => {
    if (task.status === 'Completed' || !task.dueDate) return false;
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

  const filteredTasks = useMemo(() => {
    return tasks.filter((task) => {
      const matchesTab = activeTab === 'All' || task.status === activeTab;
      const matchesSearch = task.title
        .toLowerCase()
        .includes(searchQuery.trim().toLowerCase());
      const matchesCategory =
        categoryFilter === 'All' || task.category === categoryFilter;
      const matchesDate = !dateFilter || task.dueDate === dateFilter;
      return matchesTab && matchesSearch && matchesCategory && matchesDate;
    });
  }, [tasks, activeTab, searchQuery, categoryFilter, dateFilter]);

  const activeFilterCount =
    (categoryFilter !== 'All' ? 1 : 0) + (dateFilter !== '' ? 1 : 0);

  const hasAnyFilter = searchQuery.trim() !== '' || activeFilterCount > 0;

  const handleResetFilters = () => {
    setSearchQuery('');
    setCategoryFilter('All');
    setDateFilter('');
    setActiveTab('All');
  };

  // تحديد / إلغاء إكمال كل المهام الظاهرة من checkbox الهيدر
  const allVisibleCompleted =
    filteredTasks.length > 0 &&
    filteredTasks.every((t) => t.status === 'Completed');

  const someVisibleCompleted =
    filteredTasks.some((t) => t.status === 'Completed') && !allVisibleCompleted;

  const handleToggleAllCompleted = () => {
    const targetStatus = allVisibleCompleted ? 'Pending' : 'Completed';
    filteredTasks.forEach((task) => {
      if (task.status !== targetStatus) {
        updateTask(task.id, { status: targetStatus });
      }
    });
  };

  const handleOpenAdd = () => {
    setEditingTaskId(null);
    setFormData(emptyForm);
    setFormError('');
    setFormOpen(true);
  };

  const handleOpenEdit = (task) => {
    setEditingTaskId(task.id);
    setFormData({
      title: task.title,
      category: task.category,
      dueDate: task.dueDate,
      status: task.status,
    });
    setFormError('');
    setFormOpen(true);
    setMenuAnchor(null);
  };

  const handleSaveTask = (e) => {
    e.preventDefault();
    if (!formData.title.trim()) {
      setFormError('Task title is required.');
      return;
    }
    if (!formData.dueDate) {
      setFormError('Please select a due date.');
      return;
    }
    if (editingTaskId) {
      updateTask(editingTaskId, formData);
    } else {
      addTask(formData);
    }
    setFormOpen(false);
  };

  const handleConfirmDelete = () => {
    if (deleteConfirmId !== null) {
      deleteTasks(deleteConfirmId);
      setDeleteConfirmId(null);
    }
  };

  const renderCategoryChip = (category) => {
    const c = CATEGORY_COLORS[category] || CATEGORY_COLORS.Assignment;
    return (
      <Chip
        label={category}
        size="small"
        sx={{
          bgcolor: (t) => (t.palette.mode === 'light' ? c.lightBg : c.darkBg),
          color: (t) => (t.palette.mode === 'light' ? c.lightText : c.darkText),
          fontWeight: 500,
          fontSize: '0.73rem',
          height: 24,
          borderRadius: '6px',
        }}
      />
    );
  };

  // شارة الحالة بدون النقطة
  const renderStatusChip = (task) => {
    const overdue = isOverdue(task);
    const label = overdue ? 'Overdue' : task.status;

    let styles = {
      bgcolor: (t) =>
        t.palette.mode === 'light' ? '#EBF2FC' : 'rgba(91, 141, 239, 0.2)',
      color: 'primary.main',
    };

    if (task.status === 'Completed') {
      styles = {
        bgcolor: (t) =>
          t.palette.mode === 'light' ? '#DCFCE7' : 'rgba(74, 222, 128, 0.18)',
        color: 'success.main',
      };
    } else if (overdue) {
      styles = {
        bgcolor: (t) =>
          t.palette.mode === 'light' ? '#FEE2E2' : 'rgba(248, 113, 113, 0.18)',
        color: 'error.main',
      };
    }

    return (
      <Chip
        label={label}
        size="small"
        onClick={() => toggleTaskStatus(task.id)}
        sx={{
          ...styles,
          fontWeight: 600,
          fontSize: '0.74rem',
          height: 26,
          borderRadius: '20px',
          cursor: 'pointer',
          px: 0.7,
        }}
      />
    );
  };

  const tabOptions = [
    { value: 'All', label: 'All', count: tasks.length },
    {
      value: 'Pending',
      label: 'Pending',
      count: tasks.filter((t) => t.status === 'Pending').length,
    },
    {
      value: 'Completed',
      label: 'Completed',
      count: tasks.filter((t) => t.status === 'Completed').length,
    },
  ];

  return (
    <Box>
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
            My Tasks
          </Typography>
          <Typography
            variant="body2"
            color="text.secondary"
            sx={{ mt: 0.3, display: { xs: 'none', sm: 'block' } }}
          >
            Organize, filter, and track your academic deadlines.
          </Typography>
        </Box>

        <Button
          variant="contained"
          startIcon={<Add />}
          onClick={handleOpenAdd}
          sx={{
            height: 38,
            px: { xs: 1.8, sm: 2.5 },
            fontWeight: 600,
            whiteSpace: 'nowrap',
          }}
        >
          <Box component="span" sx={{ display: { xs: 'none', sm: 'inline' } }}>
            Add Task
          </Box>
          <Box component="span" sx={{ display: { xs: 'inline', sm: 'none' } }}>
            Add
          </Box>
        </Button>
      </Box>

      {/* شريط التابات والبحث والفلترة (مظبوط في سطر واحد على الشاشات الكبيرة) */}
      <Paper sx={{ p: { xs: 1.5, md: 1.8 }, mb: 2.5, borderRadius: '14px' }}>
        <Box
          sx={{
            display: 'flex',
            flexDirection: { xs: 'column', lg: 'row' },
            alignItems: { xs: 'stretch', lg: 'center' },
            justifyContent: 'space-between',
            gap: 1.5,
          }}
        >
          {/* التابات */}
          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: 'repeat(3, auto)',
              p: 0.5,
              borderRadius: '10px',
              bgcolor: (t) =>
                t.palette.mode === 'light' ? '#F1F5F9' : 'rgba(255, 255, 255, 0.05)',
              flexShrink: 0,
              width: { xs: '100%', md: 'fit-content' },
            }}
          >
            {tabOptions.map((tab) => {
              const active = activeTab === tab.value;
              return (
                <Button
                  key={tab.value}
                  size="small"
                  onClick={() => setActiveTab(tab.value)}
                  sx={{
                    px: { xs: 1, sm: 1.8 },
                    py: 0.65,
                    borderRadius: '8px',
                    fontSize: '0.8rem',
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
                  {tab.label}
                  <Box
                    component="span"
                    sx={{
                      ml: 0.6,
                      px: 0.7,
                      py: 0.05,
                      borderRadius: '10px',
                      fontSize: '0.7rem',
                      bgcolor: active
                        ? (t) =>
                            t.palette.mode === 'light'
                              ? '#EBF2FC'
                              : 'rgba(91, 141, 239, 0.2)'
                        : 'transparent',
                    }}
                  >
                    {tab.count}
                  </Box>
                </Button>
              );
            })}
          </Box>

          {/* البحث + التصنيف + التاريخ في صف واحد مستقيم */}
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              gap: 1.2,
              flexWrap: 'nowrap',
              flex: { xs: '1 1 auto', lg: '0 1 auto' },
            }}
          >
            <TextField
              size="small"
              placeholder="Search tasks..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              sx={{
                flex: { xs: 1, lg: '0 1 210px' },
                minWidth: { xs: 0, md: 170 },
              }}
              slotProps={{
                input: {
                  startAdornment: (
                    <InputAdornment position="start">
                      <Search sx={{ fontSize: 18 }} color="action" />
                    </InputAdornment>
                  ),
                },
              }}
            />

            {/* زرار الفلتر للموبايل فقط */}
            <IconButton
              onClick={() => setMobileFiltersOpen((prev) => !prev)}
              sx={{
                display: { xs: 'inline-flex', md: 'none' },
                border: 1,
                borderColor:
                  mobileFiltersOpen || activeFilterCount > 0
                    ? 'primary.main'
                    : 'divider',
                borderRadius: '8px',
                width: 40,
                height: 40,
                color:
                  mobileFiltersOpen || activeFilterCount > 0
                    ? 'primary.main'
                    : 'text.secondary',
              }}
            >
              <Badge badgeContent={activeFilterCount} color="primary">
                <FilterList fontSize="small" />
              </Badge>
            </IconButton>

            {/* فلاتر الديسكتوب جنب البحث مباشرة */}
            <FormControl
              size="small"
              sx={{ display: { xs: 'none', md: 'flex' }, width: 145, flexShrink: 0 }}
            >
              <InputLabel>Category</InputLabel>
              <Select
                label="Category"
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
              >
                <MenuItem value="All">All Categories</MenuItem>
                {CATEGORIES.map((cat) => (
                  <MenuItem key={cat} value={cat}>
                    {cat}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>

            <TextField
              size="small"
              type="date"
              label="Due Date"
              value={dateFilter}
              onChange={(e) => setDateFilter(e.target.value)}
              sx={{ display: { xs: 'none', md: 'flex' }, width: 150, flexShrink: 0 }}
              slotProps={{ inputLabel: { shrink: true } }}
            />

            {hasAnyFilter && (
              <IconButton
                size="small"
                title="Reset Filters"
                onClick={handleResetFilters}
                sx={{
                  display: { xs: 'none', md: 'inline-flex' },
                  border: 1,
                  borderColor: 'divider',
                  borderRadius: '8px',
                  width: 38,
                  height: 38,
                  flexShrink: 0,
                  '&:hover': { color: 'primary.main', borderColor: 'primary.main' },
                }}
              >
                <RestartAlt fontSize="small" />
              </IconButton>
            )}
          </Box>
        </Box>

        {/* درج الفلاتر للموبايل */}
        <Collapse in={mobileFiltersOpen} sx={{ display: { md: 'none' } }}>
          <Stack
            spacing={1.5}
            sx={{ mt: 1.5, pt: 1.5, borderTop: 1, borderColor: 'divider' }}
          >
            <FormControl size="small" fullWidth>
              <InputLabel>Category</InputLabel>
              <Select
                label="Category"
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
              >
                <MenuItem value="All">All Categories</MenuItem>
                {CATEGORIES.map((cat) => (
                  <MenuItem key={cat} value={cat}>
                    {cat}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>

            <TextField
              size="small"
              fullWidth
              type="date"
              label="Due Date"
              value={dateFilter}
              onChange={(e) => setDateFilter(e.target.value)}
              slotProps={{ inputLabel: { shrink: true } }}
            />

            {hasAnyFilter && (
              <Button
                size="small"
                variant="outlined"
                color="inherit"
                startIcon={<RestartAlt />}
                onClick={handleResetFilters}
              >
                Reset Filters
              </Button>
            )}
          </Stack>
        </Collapse>
      </Paper>

      {/* جدول الديسكتوب بهيدر ملون وواضح */}
      <TableContainer
        component={Paper}
        sx={{
          display: { xs: 'none', md: 'block' },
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
                  fontSize: '0.78rem',
                  letterSpacing: '0.4px',
                  borderBottom: (t) =>
                    t.palette.mode === 'light'
                      ? '1px solid #D6E4F7'
                      : '1px solid rgba(91, 141, 239, 0.25)',
                  py: 1.6,
                },
              }}
            >
              <TableCell padding="checkbox">
                <Checkbox
                  size="small"
                  checked={allVisibleCompleted}
                  indeterminate={someVisibleCompleted}
                  onChange={handleToggleAllCompleted}
                  sx={{
                    color: (t) =>
                      t.palette.mode === 'light' ? '#3157A4' : '#93B8F8',
                  }}
                />
              </TableCell>
              <TableCell>TASK TITLE</TableCell>
              <TableCell>CATEGORY</TableCell>
              <TableCell>DUE DATE</TableCell>
              <TableCell>STATUS</TableCell>
              <TableCell align="right">ACTIONS</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {filteredTasks.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} align="center" sx={{ py: 6 }}>
                  <Typography color="text.secondary" sx={{ mb: 1.5 }}>
                    No tasks found.
                  </Typography>
                  {hasAnyFilter && (
                    <Button size="small" variant="outlined" onClick={handleResetFilters}>
                      Clear Filters
                    </Button>
                  )}
                </TableCell>
              </TableRow>
            ) : (
              filteredTasks.map((task) => {
                const overdue = isOverdue(task);
                const isDone = task.status === 'Completed';

                return (
                  <TableRow
                    key={task.id}
                    hover
                    sx={{
                      transition: 'background-color 0.2s, opacity 0.2s',
                      bgcolor: isDone
                        ? (t) =>
                            t.palette.mode === 'light'
                              ? '#F8FAFC'
                              : 'rgba(255, 255, 255, 0.025)'
                        : 'transparent',
                      '&:last-child td': { borderBottom: 0 },
                    }}
                  >
                    <TableCell padding="checkbox">
                      <Checkbox
                        size="small"
                        checked={isDone}
                        onChange={() => toggleTaskStatus(task.id)}
                        color="primary"
                      />
                    </TableCell>
                    <TableCell>
                      <Typography
                        variant="body1"
                        sx={{
                          fontWeight: 500,
                          textDecoration: isDone ? 'line-through' : 'none',
                          color: isDone ? 'text.secondary' : 'text.primary',
                          opacity: isDone ? 0.7 : 1,
                        }}
                      >
                        {task.title}
                      </Typography>
                    </TableCell>
                    <TableCell sx={{ opacity: isDone ? 0.65 : 1 }}>
                      {renderCategoryChip(task.category)}
                    </TableCell>
                    <TableCell sx={{ opacity: isDone ? 0.65 : 1 }}>
                      <Box
                        sx={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: 0.8,
                          color: overdue ? 'error.main' : 'text.secondary',
                        }}
                      >
                        <CalendarTodayOutlined sx={{ fontSize: 15 }} />
                        <Typography
                          variant="body2"
                          sx={{ fontWeight: overdue ? 600 : 400 }}
                        >
                          {formatDate(task.dueDate)}
                        </Typography>
                      </Box>
                    </TableCell>
                    <TableCell>{renderStatusChip(task)}</TableCell>
                    <TableCell align="right">
                      <IconButton
                        size="small"
                        onClick={(e) => {
                          setMenuAnchor(e.currentTarget);
                          setMenuTask(task);
                        }}
                        sx={{
                          borderRadius: '8px',
                          '&:hover': { bgcolor: 'action.hover' },
                        }}
                      >
                        <MoreHoriz fontSize="small" />
                      </IconButton>
                    </TableCell>
                  </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>
      </TableContainer>

      {/* كروت الموبايل */}
      <Stack spacing={1.5} sx={{ display: { xs: 'flex', md: 'none' } }}>
        {filteredTasks.length === 0 ? (
          <Paper sx={{ p: 4, textAlign: 'center', borderRadius: '14px' }}>
            <Typography color="text.secondary">No tasks found.</Typography>
          </Paper>
        ) : (
          filteredTasks.map((task) => {
            const overdue = isOverdue(task);
            const isDone = task.status === 'Completed';
            const accentColor = isDone
              ? '#22C55E'
              : overdue
              ? '#EF4444'
              : '#3157A4';

            return (
              <Paper
                key={task.id}
                sx={{
                  p: 1.8,
                  borderRadius: '12px',
                  borderLeft: `4px solid ${accentColor}`,
                  bgcolor: isDone
                    ? (t) =>
                        t.palette.mode === 'light'
                          ? '#F8FAFC'
                          : 'rgba(255, 255, 255, 0.03)'
                    : 'background.paper',
                  transition: 'background-color 0.2s, opacity 0.2s',
                }}
              >
                <Box
                  sx={{
                    display: 'flex',
                    alignItems: 'flex-start',
                    justifyContent: 'space-between',
                    gap: 1,
                  }}
                >
                  <Box
                    sx={{
                      display: 'flex',
                      alignItems: 'flex-start',
                      gap: 1,
                      minWidth: 0,
                    }}
                  >
                    <Checkbox
                      size="small"
                      sx={{ p: 0.2, mt: 0.1 }}
                      checked={isDone}
                      onChange={() => toggleTaskStatus(task.id)}
                    />
                    <Box sx={{ minWidth: 0, opacity: isDone ? 0.65 : 1 }}>
                      <Typography
                        variant="body1"
                        sx={{
                          fontWeight: 600,
                          lineHeight: 1.35,
                          textDecoration: isDone ? 'line-through' : 'none',
                          color: isDone ? 'text.secondary' : 'text.primary',
                        }}
                      >
                        {task.title}
                      </Typography>
                      <Box
                        sx={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: 0.6,
                          mt: 0.5,
                          color: overdue ? 'error.main' : 'text.secondary',
                        }}
                      >
                        <CalendarTodayOutlined sx={{ fontSize: 13 }} />
                        <Typography variant="body2" sx={{ fontSize: '0.73rem' }}>
                          Due {formatDate(task.dueDate)}
                        </Typography>
                      </Box>
                    </Box>
                  </Box>

                  <IconButton
                    size="small"
                    sx={{ mt: -0.5, mr: -0.5 }}
                    onClick={(e) => {
                      setMenuAnchor(e.currentTarget);
                      setMenuTask(task);
                    }}
                  >
                    <MoreHoriz fontSize="small" />
                  </IconButton>
                </Box>

                <Box
                  sx={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    mt: 1.5,
                    pl: 3.5,
                  }}
                >
                  <Box sx={{ opacity: isDone ? 0.65 : 1 }}>
                    {renderCategoryChip(task.category)}
                  </Box>
                  {renderStatusChip(task)}
                </Box>
              </Paper>
            );
          })
        )}
      </Stack>

      {/* قائمة الـ Actions المطورة */}
      <Menu
        anchorEl={menuAnchor}
        open={Boolean(menuAnchor)}
        onClose={() => setMenuAnchor(null)}
        transformOrigin={{ horizontal: 'right', vertical: 'top' }}
        anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
        slotProps={{
          paper: {
            sx: {
              mt: 0.5,
              minWidth: 200,
              borderRadius: '12px',
              p: 0.75,
              border: 1,
              borderColor: 'divider',
              boxShadow: (t) =>
                t.palette.mode === 'light'
                  ? '0 12px 28px -6px rgba(15, 23, 42, 0.14)'
                  : '0 12px 28px -6px rgba(0, 0, 0, 0.5)',
            },
          },
        }}
      >
        <MenuItem
          onClick={() => {
            if (menuTask) toggleTaskStatus(menuTask.id);
            setMenuAnchor(null);
          }}
          sx={{ borderRadius: '8px', py: 1, px: 1.2, gap: 1.4 }}
        >
          <Box
            sx={{
              width: 28,
              height: 28,
              borderRadius: '7px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              bgcolor:
                menuTask?.status === 'Completed'
                  ? (t) =>
                      t.palette.mode === 'light'
                        ? '#FEF3C7'
                        : 'rgba(245, 158, 11, 0.18)'
                  : (t) =>
                      t.palette.mode === 'light'
                        ? '#DCFCE7'
                        : 'rgba(74, 222, 128, 0.18)',
              color:
                menuTask?.status === 'Completed' ? 'warning.dark' : 'success.main',
            }}
          >
            {menuTask?.status === 'Completed' ? (
              <RadioButtonUnchecked sx={{ fontSize: 16 }} />
            ) : (
              <CheckCircleOutlined sx={{ fontSize: 16 }} />
            )}
          </Box>
          <Typography variant="body2" sx={{ fontWeight: 500, fontSize: '0.83rem' }}>
            {menuTask?.status === 'Completed'
              ? 'Mark as Pending'
              : 'Mark as Completed'}
          </Typography>
        </MenuItem>

        <MenuItem
          onClick={() => menuTask && handleOpenEdit(menuTask)}
          sx={{ borderRadius: '8px', py: 1, px: 1.2, gap: 1.4 }}
        >
          <Box
            sx={{
              width: 28,
              height: 28,
              borderRadius: '7px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              bgcolor: (t) =>
                t.palette.mode === 'light'
                  ? '#EBF2FC'
                  : 'rgba(91, 141, 239, 0.18)',
              color: 'primary.main',
            }}
          >
            <EditOutlined sx={{ fontSize: 16 }} />
          </Box>
          <Typography variant="body2" sx={{ fontWeight: 500, fontSize: '0.83rem' }}>
            Edit Task
          </Typography>
        </MenuItem>

        <Divider sx={{ my: 0.7 }} />

        <MenuItem
          onClick={() => {
            if (menuTask) setDeleteConfirmId(menuTask.id);
            setMenuAnchor(null);
          }}
          sx={{
            borderRadius: '8px',
            py: 1,
            px: 1.2,
            gap: 1.4,
            color: 'error.main',
            '&:hover': { bgcolor: 'rgba(239, 68, 68, 0.08)' },
          }}
        >
          <Box
            sx={{
              width: 28,
              height: 28,
              borderRadius: '7px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              bgcolor: (t) =>
                t.palette.mode === 'light'
                  ? '#FEE2E2'
                  : 'rgba(248, 113, 113, 0.18)',
              color: 'error.main',
            }}
          >
            <DeleteOutlined sx={{ fontSize: 16 }} />
          </Box>
          <Typography variant="body2" sx={{ fontWeight: 500, fontSize: '0.83rem' }}>
            Delete Task
          </Typography>
        </MenuItem>
      </Menu>

      {/* مودال إضافة / تعديل مهمة */}
      <Dialog
        open={formOpen}
        onClose={() => setFormOpen(false)}
        fullWidth
        maxWidth="xs"
      >
        <DialogTitle sx={{ fontWeight: 600 }}>
          {editingTaskId ? 'Edit Task' : 'Add New Task'}
        </DialogTitle>
        <Box component="form" onSubmit={handleSaveTask}>
          <DialogContent>
            {formError && (
              <Alert severity="error" sx={{ mb: 2, borderRadius: '8px' }}>
                {formError}
              </Alert>
            )}
            <Stack spacing={2} sx={{ mt: 0.5 }}>
              <TextField
                fullWidth
                size="small"
                label="Task Title"
                placeholder="e.g. Algorithms Assignment"
                value={formData.title}
                onChange={(e) =>
                  setFormData((prev) => ({ ...prev, title: e.target.value }))
                }
              />

              <FormControl fullWidth size="small">
                <InputLabel>Category</InputLabel>
                <Select
                  label="Category"
                  value={formData.category}
                  onChange={(e) =>
                    setFormData((prev) => ({ ...prev, category: e.target.value }))
                  }
                >
                  {CATEGORIES.map((cat) => (
                    <MenuItem key={cat} value={cat}>
                      {cat}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>

              <TextField
                fullWidth
                size="small"
                type="date"
                label="Due Date"
                value={formData.dueDate}
                onChange={(e) =>
                  setFormData((prev) => ({ ...prev, dueDate: e.target.value }))
                }
                slotProps={{ inputLabel: { shrink: true } }}
              />

              <FormControl fullWidth size="small">
                <InputLabel>Status</InputLabel>
                <Select
                  label="Status"
                  value={formData.status}
                  onChange={(e) =>
                    setFormData((prev) => ({ ...prev, status: e.target.value }))
                  }
                >
                  <MenuItem value="Pending">Pending</MenuItem>
                  <MenuItem value="Completed">Completed</MenuItem>
                </Select>
              </FormControl>
            </Stack>
          </DialogContent>
          <DialogActions sx={{ px: 3, pb: 2.5 }}>
            <Button onClick={() => setFormOpen(false)} color="inherit">
              Cancel
            </Button>
            <Button type="submit" variant="contained">
              {editingTaskId ? 'Save Changes' : 'Add Task'}
            </Button>
          </DialogActions>
        </Box>
      </Dialog>

      {/* مودال تأكيد الحذف */}
      <Dialog
        open={deleteConfirmId !== null}
        onClose={() => setDeleteConfirmId(null)}
        fullWidth
        maxWidth="xs"
      >
        <DialogTitle sx={{ fontWeight: 600 }}>Confirm Deletion</DialogTitle>
        <DialogContent>
          <Typography variant="body1" color="text.secondary">
            Are you sure you want to delete this task? This action cannot be undone.
          </Typography>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2.5 }}>
          <Button onClick={() => setDeleteConfirmId(null)} color="inherit">
            Cancel
          </Button>
          <Button variant="contained" color="error" onClick={handleConfirmDelete}>
            Delete
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}