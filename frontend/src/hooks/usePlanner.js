import {
  createElement,
  createContext,
  useContext,
  useEffect,
  useState,
} from 'react';
import { apiRequest } from '../lib/api';

const PlannerContext = createContext(null);
const DEFAULT_SETTINGS = {
  darkMode: false,
  focusMode: false,
  notificationsEnabled: true,
  defaultStudyDuration: 25,
};

const createNotificationId = () =>
  globalThis.crypto?.randomUUID?.() ||
  Math.random().toString(36).slice(2, 10);

function normalizeBootstrapData(data = {}) {
  return {
    tasks: Array.isArray(data.tasks) ? data.tasks : [],
    notes: Array.isArray(data.notes) ? data.notes : [],
    sessions: Array.isArray(data.sessions) ? data.sessions : [],
    settings: {
      ...DEFAULT_SETTINGS,
      ...(data.settings || {}),
    },
    notifications: Array.isArray(data.notifications) ? data.notifications : [],
  };
}

export function PlannerProvider({ children }) {
  const [tasks, setTasks] = useState([]);
  const [notes, setNotes] = useState([]);
  const [sessions, setSessions] = useState([]);
  const [settings, setSettings] = useState(DEFAULT_SETTINGS);
  const [notifications, setNotifications] = useState([]);

  const applyBootstrapData = (data) => {
    const normalized = normalizeBootstrapData(data);
    setTasks(normalized.tasks);
    setNotes(normalized.notes);
    setSessions(normalized.sessions);
    setSettings(normalized.settings);
  };

  useEffect(() => {
    let isMounted = true;

    async function loadBootstrap() {
      try {
        const bootstrap = await apiRequest('/bootstrap');

        if (isMounted) {
          applyBootstrapData(bootstrap);
        }
      } catch (error) {
        console.error('Failed to load planner data:', error);

        if (isMounted) {
          setNotifications([
            {
              id: createNotificationId(),
              type: 'error',
              message: error.message || 'Failed to load planner data.',
              timestamp: new Date().toISOString(),
            },
          ]);
        }
      }
    }

    loadBootstrap();

    return () => {
      isMounted = false;
    };
  }, []);

  const addNotification = (type, message) => {
    if (!settings.notificationsEnabled) {
      return;
    }

    const notification = {
      id: createNotificationId(),
      type,
      message,
      timestamp: new Date().toISOString(),
    };

    setNotifications((prev) => [notification, ...prev.slice(0, 9)]);
    setTimeout(() => {
      setNotifications((prev) => prev.filter((item) => item.id !== notification.id));
    }, 5000);
  };

  const dismissNotification = (id) => {
    setNotifications((prev) => prev.filter((notification) => notification.id !== id));
  };

  const addTask = async (task) => {
    const createdTask = await apiRequest('/tasks', {
      method: 'POST',
      body: JSON.stringify(task),
    });

    setTasks((prev) => [createdTask, ...prev]);
    addNotification('success', `Task "${task.title}" created successfully`);
    return createdTask;
  };

  const updateTask = async (id, updates) => {
    const updatedTask = await apiRequest(`/tasks/${id}`, {
      method: 'PUT',
      body: JSON.stringify(updates),
    });

    setTasks((prev) =>
      prev.map((task) => (task.id === id ? updatedTask : task))
    );
    return updatedTask;
  };

  const deleteTask = async (id) => {
    await apiRequest(`/tasks/${id}`, {
      method: 'DELETE',
    });

    setTasks((prev) => prev.filter((task) => task.id !== id));
    setNotes((prev) =>
      prev.map((note) =>
        note.linkedTaskId === id ? { ...note, linkedTaskId: undefined } : note
      )
    );
    setSessions((prev) =>
      prev.map((session) =>
        session.taskId === id ? { ...session, taskId: undefined } : session
      )
    );
    addNotification('info', 'Task deleted');
  };

  const completeTask = async (id, duration) => {
    const currentTask = tasks.find((task) => task.id === id);

    if (!currentTask) {
      return null;
    }

    return updateTask(id, {
      status: 'completed',
      completedAt: new Date().toISOString(),
      actualDuration: duration ?? currentTask.actualDuration,
    });
  };

  const addNote = async (note) => {
    const createdNote = await apiRequest('/notes', {
      method: 'POST',
      body: JSON.stringify(note),
    });

    setNotes((prev) => [createdNote, ...prev]);
    addNotification('success', 'Note created successfully');
    return createdNote;
  };

  const updateNote = async (id, updates) => {
    const updatedNote = await apiRequest(`/notes/${id}`, {
      method: 'PUT',
      body: JSON.stringify(updates),
    });

    setNotes((prev) =>
      prev.map((note) => (note.id === id ? updatedNote : note))
    );
    return updatedNote;
  };

  const deleteNote = async (id) => {
    await apiRequest(`/notes/${id}`, {
      method: 'DELETE',
    });

    setNotes((prev) => prev.filter((note) => note.id !== id));
  };

  const addSession = async (session) => {
    const createdSession = await apiRequest('/sessions', {
      method: 'POST',
      body: JSON.stringify(session),
    });

    setSessions((prev) => [createdSession, ...prev]);

    if (session.taskId) {
      setTasks((prev) =>
        prev.map((task) =>
          task.id === session.taskId
            ? {
                ...task,
                status: 'completed',
                actualDuration: (task.actualDuration || 0) + session.duration,
                completedAt: createdSession.endTime || new Date().toISOString(),
              }
            : task
        )
      );
    }

    return createdSession;
  };

  const getAnalytics = () => {
    const now = new Date();
    const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);

    const completedTasks = tasks.filter((task) => task.status === 'completed');
    const completedSessions = sessions.filter((session) => session.completed);
    const recentSessions = sessions.filter(
      (session) => new Date(session.startTime) >= weekAgo
    );

    const totalStudyTime = recentSessions.reduce(
      (total, session) => total + session.duration,
      0
    );

    const dailyStats = [];
    for (let index = 6; index >= 0; index -= 1) {
      const date = new Date(now.getTime() - index * 24 * 60 * 60 * 1000);
      const dateKey = date.toISOString().split('T')[0];
      const daySessions = sessions.filter(
        (session) =>
          session.completed && session.startTime.split('T')[0] === dateKey
      );
      const dayTasks = completedTasks.filter(
        (task) => task.completedAt?.split('T')[0] === dateKey
      );

      dailyStats.push({
        date: dateKey,
        studyTime: daySessions.reduce(
          (total, session) => total + session.duration,
          0
        ),
        tasksCompleted: dayTasks.length,
        sessionsCompleted: daySessions.length,
      });
    }

    const subjectTime = {};
    recentSessions.forEach((session) => {
      const task = tasks.find((item) => item.id === session.taskId);

      if (task) {
        subjectTime[task.subject] =
          (subjectTime[task.subject] || 0) + session.duration;
      }
    });

    const subjectDistribution = Object.entries(subjectTime).map(
      ([subject, time]) => ({
        subject,
        time,
        percentage: totalStudyTime > 0 ? (time / totalStudyTime) * 100 : 0,
      })
    );

    let streak = 0;
    for (let index = 0; index < 365; index += 1) {
      const date = new Date(now.getTime() - index * 24 * 60 * 60 * 1000);
      const dateKey = date.toISOString().split('T')[0];
      const hasSession = sessions.some(
        (session) =>
          session.completed && session.startTime.split('T')[0] === dateKey
      );

      if (hasSession) {
        streak += 1;
      } else if (index > 0) {
        break;
      }
    }

    return {
      totalStudyTime,
      sessionsCompleted: completedSessions.length,
      tasksCompleted: completedTasks.length,
      dailyStats,
      subjectDistribution,
      weeklyStreak: streak,
    };
  };

  const updateSettings = async (updates) => {
    const payload =
      typeof updates === 'function' ? updates(settings) : updates;
    const nextSettings = await apiRequest('/settings', {
      method: 'PUT',
      body: JSON.stringify(payload),
    });

    setSettings(nextSettings);
    return nextSettings;
  };

  const toggleDarkMode = () =>
    updateSettings({ darkMode: !settings.darkMode });

  const toggleFocusMode = () =>
    updateSettings({ focusMode: !settings.focusMode });

  const toggleNotifications = () =>
    updateSettings({
      notificationsEnabled: !settings.notificationsEnabled,
    });

  const setDefaultStudyDuration = (minutes) =>
    updateSettings({ defaultStudyDuration: minutes });

  const exportData = () => {
    const payload = {
      tasks,
      notes,
      sessions,
      settings,
      exportDate: new Date().toISOString(),
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = `study-planner-backup-${
      new Date().toISOString().split('T')[0]
    }.json`;
    anchor.click();
    URL.revokeObjectURL(url);
    addNotification('success', 'Data exported successfully');
  };

  const importData = async (data) => {
    const payload = typeof data === 'string' ? JSON.parse(data) : data;
    const bootstrap = await apiRequest('/import', {
      method: 'POST',
      body: JSON.stringify(payload),
    });

    applyBootstrapData(bootstrap);
    addNotification('success', 'Data imported successfully');
  };

  const resetAllData = async () => {
    const bootstrap = await apiRequest('/data', {
      method: 'DELETE',
    });

    applyBootstrapData(bootstrap);
    setNotifications([]);
  };

  return createElement(
    PlannerContext.Provider,
    {
      value: {
        tasks,
        notes,
        sessions,
        settings,
        notifications,
        addTask,
        updateTask,
        deleteTask,
        completeTask,
        addNote,
        updateNote,
        deleteNote,
        addSession,
        getAnalytics,
        addNotification,
        dismissNotification,
        updateSettings,
        toggleDarkMode,
        toggleFocusMode,
        toggleNotifications,
        setDefaultStudyDuration,
        exportData,
        importData,
        resetAllData,
      },
    },
    children
  );
}

export function usePlanner() {
  const context = useContext(PlannerContext);

  if (!context) {
    throw new Error('usePlanner must be used inside a PlannerProvider.');
  }

  return context;
}
