import { createContext, useContext, useEffect, useRef, useState } from 'react';
import { useApp } from './AppContext';

const PomodoroContext = createContext();

export const usePomodoro = () => useContext(PomodoroContext);

export const DEFAULT_DURATIONS = {
  focus: 25,
  shortBreak: 5,
  longBreak: 15,
};

const readSavedDurations = (storageKey) => {
  try {
    const saved = localStorage.getItem(storageKey);
    if (saved) {
      const parsed = JSON.parse(saved);
      return {
        focus: Number(parsed.focus) || DEFAULT_DURATIONS.focus,
        shortBreak: Number(parsed.shortBreak) || DEFAULT_DURATIONS.shortBreak,
        longBreak: Number(parsed.longBreak) || DEFAULT_DURATIONS.longBreak,
      };
    }
  } catch {
    // الرجوع للقيم الافتراضية لو البيانات تالفة
  }
  return DEFAULT_DURATIONS;
};

export function PomodoroProvider({ children }) {
  const { user, isAuthenticated, addSession } = useApp();
  const settingsStorageKey = `sf_pomodoro_settings_${user?.id || 'default'}`;

  const [durations, setDurations] = useState(() =>
    readSavedDurations(settingsStorageKey)
  );
  const [mode, setMode] = useState('focus');
  const [secondsLeft, setSecondsLeft] = useState(() => durations.focus * 60);
  const [isRunning, setIsRunning] = useState(false);

  const [selectedTask, setSelectedTask] = useState('custom');
  const [customName, setCustomName] = useState('');
  const [feedback, setFeedback] = useState('');

  const endTimeRef = useRef(null);
  const activeSessionNameRef = useRef('');

  activeSessionNameRef.current =
    selectedTask === 'custom'
      ? customName.trim() || 'Focus Study Session'
      : selectedTask;

  // إعادة ضبط التايمر وتحميل إعدادات الحساب عند تسجيل الخروج أو تبديل الحساب
  useEffect(() => {
    setIsRunning(false);
    endTimeRef.current = null;

    if (!isAuthenticated) {
      setMode('focus');
      setSelectedTask('custom');
      setCustomName('');
      setFeedback('');
      return;
    }

    const loaded = readSavedDurations(settingsStorageKey);
    setDurations(loaded);
    setMode('focus');
    setSecondsLeft(loaded.focus * 60);
    setSelectedTask('custom');
    setCustomName('');
  }, [isAuthenticated, settingsStorageKey]);

  // 1. العد التنازلي المعتمد على الساعة الفعلية (يفضل شغال بين الصفحات وبدون تأخير في الخلفية)
  useEffect(() => {
    if (!isRunning) return;

    if (!endTimeRef.current) {
      endTimeRef.current = Date.now() + secondsLeft * 1000;
    }

    const timer = setInterval(() => {
      const remaining = Math.max(
        0,
        Math.ceil((endTimeRef.current - Date.now()) / 1000)
      );
      setSecondsLeft(remaining);
    }, 500);

    return () => clearInterval(timer);
  }, [isRunning]);

  // 2. حفظ الجلسة والتبديل للوضع التالي مرة واحدة بس عند الصفر
  useEffect(() => {
    if (!isRunning || secondsLeft > 0) return;

    setIsRunning(false);
    endTimeRef.current = null;

    if (mode === 'focus') {
      addSession(activeSessionNameRef.current, durations.focus);
      setCustomName('');
      setFeedback('Focus session completed and saved to Study Sessions!');
      setMode('shortBreak');
      setSecondsLeft(durations.shortBreak * 60);
    } else {
      setFeedback('Break finished! Ready for your next focus session.');
      setMode('focus');
      setSecondsLeft(durations.focus * 60);
    }
  }, [secondsLeft, isRunning, mode, durations, addSession]);

  // 3. إخفاء الإشعار الأخضر تلقائياً بعد 5 ثواني
  useEffect(() => {
    if (!feedback) return;

    const timeout = setTimeout(() => {
      setFeedback('');
    }, 5000);

    return () => clearTimeout(timeout);
  }, [feedback]);

  const toggleRunning = () => {
    if (isRunning) {
      endTimeRef.current = null;
      setIsRunning(false);
    } else {
      endTimeRef.current = Date.now() + secondsLeft * 1000;
      setIsRunning(true);
    }
  };

  const switchMode = (newMode) => {
    setIsRunning(false);
    endTimeRef.current = null;
    setMode(newMode);
    setSecondsLeft(durations[newMode] * 60);
    setFeedback('');
  };

  const resetTimer = () => {
    setIsRunning(false);
    endTimeRef.current = null;
    setSecondsLeft(durations[mode] * 60);
  };

  const skipSession = () => {
    setIsRunning(false);
    endTimeRef.current = null;
    const nextMode = mode === 'focus' ? 'shortBreak' : 'focus';
    setMode(nextMode);
    setSecondsLeft(durations[nextMode] * 60);
  };

  const saveSettings = (nextDurations) => {
    const cleaned = {
      focus: Math.max(1, Math.min(120, Number(nextDurations.focus) || 25)),
      shortBreak: Math.max(1, Math.min(60, Number(nextDurations.shortBreak) || 5)),
      longBreak: Math.max(1, Math.min(60, Number(nextDurations.longBreak) || 15)),
    };
    setDurations(cleaned);
    localStorage.setItem(settingsStorageKey, JSON.stringify(cleaned));
    setIsRunning(false);
    endTimeRef.current = null;
    setSecondsLeft(cleaned[mode] * 60);
  };

  const clearFeedback = () => setFeedback('');

  return (
    <PomodoroContext.Provider
      value={{
        durations,
        mode,
        secondsLeft,
        isRunning,
        selectedTask,
        customName,
        feedback,
        setSelectedTask,
        setCustomName,
        toggleRunning,
        switchMode,
        resetTimer,
        skipSession,
        saveSettings,
        clearFeedback,
      }}
    >
      {children}
    </PomodoroContext.Provider>
  );
}