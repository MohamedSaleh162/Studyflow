import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { initialSessions, initialTasks, initialUser } from '../data/mockData';

const AppContext = createContext();

export const useApp = () => useContext(AppContext);

const getTodayKey = () => {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
};

const DEMO_ACCOUNT = {
  id: 'demo-user-1',
  fullName: initialUser.fullName,
  email: initialUser.email,
  password: '123456',
  memberSince: initialUser.memberSince,
};

const prepareInitialTasks = () => {
  const today = getTodayKey();
  return initialTasks.map((t) =>
    t.status === 'Completed' && !t.completedAt ? { ...t, completedAt: today } : t
  );
};

export function AppProvider({ children }) {
  // قائمة الحسابات المسجلة (فيها حساب الديمو جاهز للتجربة)
  const [accounts, setAccounts] = useState(() => {
    const saved = localStorage.getItem('sf_accounts');
    if (saved) {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
    return [DEMO_ACCOUNT];
  });

  // معرف المستخدم اللي مسجل دخول حالياً
  const [currentUserId, setCurrentUserId] = useState(() => {
    return (
      localStorage.getItem('sf_active_user_id') ||
      sessionStorage.getItem('sf_active_user_id') ||
      null
    );
  });

  // المهام معزولة لكل طالب بالـ id بتاعه
  const [tasksByUser, setTasksByUser] = useState(() => {
    const saved = localStorage.getItem('sf_tasks_map');
    if (saved) return JSON.parse(saved);
    return { [DEMO_ACCOUNT.id]: prepareInitialTasks() };
  });

  // جلسات البومودورو معزولة لكل طالب بالـ id بتاعه
  const [sessionsByUser, setSessionsByUser] = useState(() => {
    const saved = localStorage.getItem('sf_sessions_map');
    if (saved) return JSON.parse(saved);
    return { [DEMO_ACCOUNT.id]: initialSessions };
  });

  useEffect(() => {
    localStorage.setItem('sf_accounts', JSON.stringify(accounts));
  }, [accounts]);

  useEffect(() => {
    localStorage.setItem('sf_tasks_map', JSON.stringify(tasksByUser));
  }, [tasksByUser]);

  useEffect(() => {
    localStorage.setItem('sf_sessions_map', JSON.stringify(sessionsByUser));
  }, [sessionsByUser]);

  const currentAccount = accounts.find((acc) => acc.id === currentUserId) || null;
  const isAuthenticated = Boolean(currentAccount);

  // بيانات الطالب المعروضة بدون الباسورد
  const user = currentAccount
    ? {
        id: currentAccount.id,
        fullName: currentAccount.fullName,
        email: currentAccount.email,
        memberSince: currentAccount.memberSince,
      }
    : initialUser;

  const tasks = currentAccount ? tasksByUser[currentAccount.id] || [] : [];
  const sessions = currentAccount ? sessionsByUser[currentAccount.id] || [] : [];

  // تسجيل الدخول
  const login = (email, password, rememberMe = false) => {
    const normalizedEmail = email.trim().toLowerCase();
    const found = accounts.find(
      (acc) => acc.email.toLowerCase() === normalizedEmail
    );

    if (!found || found.password !== password) {
      return { ok: false, error: 'Invalid email or password.' };
    }

    if (rememberMe) {
      localStorage.setItem('sf_active_user_id', found.id);
      sessionStorage.removeItem('sf_active_user_id');
    } else {
      sessionStorage.setItem('sf_active_user_id', found.id);
      localStorage.removeItem('sf_active_user_id');
    }

    setCurrentUserId(found.id);
    return { ok: true };
  };

  // إنشاء حساب جديد
  const signup = ({ fullName, email, password }) => {
    const normalizedEmail = email.trim().toLowerCase();
    const exists = accounts.some(
      (acc) => acc.email.toLowerCase() === normalizedEmail
    );

    if (exists) {
      return { ok: false, error: 'An account with this email already exists.' };
    }

    const newId = `user-${Date.now()}`;
    const memberSince = new Date().toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });

    const newAccount = {
      id: newId,
      fullName: fullName.trim(),
      email: normalizedEmail,
      password,
      memberSince,
    };

    setAccounts((prev) => [...prev, newAccount]);
    setTasksByUser((prev) => ({ ...prev, [newId]: [] }));
    setSessionsByUser((prev) => ({ ...prev, [newId]: [] }));

    localStorage.setItem('sf_active_user_id', newId);
    sessionStorage.removeItem('sf_active_user_id');
    setCurrentUserId(newId);

    return { ok: true };
  };

  // تسجيل الخروج
  const logout = () => {
    localStorage.removeItem('sf_active_user_id');
    sessionStorage.removeItem('sf_active_user_id');
    setCurrentUserId(null);
  };

  // عمليات المهام
  const addTask = useCallback(
    (newTask) => {
      if (!currentUserId) return;
      const task = {
        ...newTask,
        id: Date.now(),
        completedAt: newTask.status === 'Completed' ? getTodayKey() : null,
      };
      setTasksByUser((prev) => ({
        ...prev,
        [currentUserId]: [task, ...(prev[currentUserId] || [])],
      }));
    },
    [currentUserId]
  );

  const updateTask = useCallback(
    (id, updatedFields) => {
      if (!currentUserId) return;
      setTasksByUser((prev) => ({
        ...prev,
        [currentUserId]: (prev[currentUserId] || []).map((task) => {
          if (task.id !== id) return task;
          const nextStatus = updatedFields.status ?? task.status;
          let nextCompletedAt = task.completedAt ?? null;
          if (nextStatus === 'Completed' && !nextCompletedAt) {
            nextCompletedAt = getTodayKey();
          } else if (nextStatus !== 'Completed') {
            nextCompletedAt = null;
          }
          return { ...task, ...updatedFields, completedAt: nextCompletedAt };
        }),
      }));
    },
    [currentUserId]
  );

  const deleteTasks = useCallback(
    (ids) => {
      if (!currentUserId) return;
      const idSet = new Set(Array.isArray(ids) ? ids : [ids]);
      setTasksByUser((prev) => ({
        ...prev,
        [currentUserId]: (prev[currentUserId] || []).filter(
          (task) => !idSet.has(task.id)
        ),
      }));
    },
    [currentUserId]
  );

  const toggleTaskStatus = useCallback(
    (id) => {
      if (!currentUserId) return;
      setTasksByUser((prev) => ({
        ...prev,
        [currentUserId]: (prev[currentUserId] || []).map((task) => {
          if (task.id !== id) return task;
          const becomingCompleted = task.status !== 'Completed';
          return {
            ...task,
            status: becomingCompleted ? 'Completed' : 'Pending',
            completedAt: becomingCompleted ? getTodayKey() : null,
          };
        }),
      }));
    },
    [currentUserId]
  );

  // عمليات البومودورو
  const addSession = useCallback(
    (name, durationMinutes) => {
      if (!currentUserId) return;
      const now = new Date();
      const formatted =
        now.toLocaleDateString('en-US', {
          month: 'short',
          day: 'numeric',
          year: 'numeric',
        }) +
        ' ' +
        now.toLocaleTimeString('en-US', {
          hour: '2-digit',
          minute: '2-digit',
        });

      const session = {
        id: Date.now(),
        name: name || 'Focus Session',
        duration: durationMinutes,
        completedAt: formatted,
        dateKey: getTodayKey(),
      };
      setSessionsByUser((prev) => ({
        ...prev,
        [currentUserId]: [session, ...(prev[currentUserId] || [])],
      }));
    },
    [currentUserId]
  );

  // تعديل بيانات البروفايل
  const updateProfile = ({ fullName, email }) => {
    if (!currentUserId) return { ok: false, error: 'Not logged in.' };
    const normalizedEmail = email.trim().toLowerCase();
    const takenByOther = accounts.some(
      (acc) =>
        acc.id !== currentUserId && acc.email.toLowerCase() === normalizedEmail
    );

    if (takenByOther) {
      return { ok: false, error: 'This email is already used by another account.' };
    }

    setAccounts((prev) =>
      prev.map((acc) =>
        acc.id === currentUserId
          ? { ...acc, fullName: fullName.trim(), email: normalizedEmail }
          : acc
      )
    );
    return { ok: true };
  };

  // تغيير كلمة المرور
  const changePassword = (currentPassword, newPassword) => {
    if (!currentAccount) return { ok: false, error: 'Not logged in.' };
    if (currentAccount.password !== currentPassword) {
      return { ok: false, error: 'Current password is incorrect.' };
    }

    setAccounts((prev) =>
      prev.map((acc) =>
        acc.id === currentUserId ? { ...acc, password: newPassword } : acc
      )
    );
    return { ok: true };
  };

  return (
    <AppContext.Provider
      value={{
        user,
        isAuthenticated,
        tasks,
        sessions,
        login,
        signup,
        logout,
        addTask,
        updateTask,
        deleteTasks,
        toggleTaskStatus,
        addSession,
        updateProfile,
        changePassword,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}