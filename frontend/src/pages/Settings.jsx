import { useEffect, useState } from 'react';
import {
  Moon,
  Sun,
  Bell,
  BellOff,
  Download,
  Upload,
  Clock,
  Maximize2,
  Trash2,
} from 'lucide-react';
import { usePlanner } from '../hooks/usePlanner';
import { ToggleSwitch } from '../components/ui/ToggleSwitch';

export function Settings() {
  const {
    settings,
    toggleDarkMode,
    toggleFocusMode,
    toggleNotifications,
    setDefaultStudyDuration,
    exportData,
    importData,
    resetAllData,
    tasks,
    notes,
    sessions,
  } = usePlanner();
  const [defaultDuration, setDefaultDuration] = useState(
    settings.defaultStudyDuration
  );
  const [importError, setImportError] = useState('');

  useEffect(() => {
    setDefaultDuration(settings.defaultStudyDuration);
  }, [settings.defaultStudyDuration]);

  const handleDurationChange = (e) => {
    const nextValue = Number.parseInt(e.target.value, 10);

    if (Number.isNaN(nextValue)) {
      setDefaultDuration('');
      return;
    }

    setDefaultDuration(nextValue);
  };

  const commitDefaultDuration = () => {
    const normalizedDuration = Math.min(
      180,
      Math.max(5, Number(defaultDuration) || settings.defaultStudyDuration)
    );

    setDefaultDuration(normalizedDuration);
    setDefaultStudyDuration(normalizedDuration);
  };

  const handleImport = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async (event) => {
      try {
        const content = event.target?.result;
        await importData(content);
        setImportError('');
      } catch {
        setImportError('Failed to import. Invalid file format.');
      }
    };
    reader.readAsText(file);
  };

  const clearAllData = async () => {
    if (
      window.confirm(
        'Are you sure you want to delete all data? This cannot be undone.'
      )
    ) {
      await resetAllData();
    }
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-semibold text-slate-900 dark:text-white">
          Settings
        </h1>
        <p className="text-slate-500 dark:text-slate-400">
          Customize your study planner experience
        </p>
      </div>

      {/* Appearance */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
        <div className="border-b border-slate-200 dark:border-slate-800 p-4">
          <h2 className="font-semibold text-slate-900 dark:text-white">
            Appearance
          </h2>
        </div>
        <div className="divide-y divide-slate-200 dark:divide-slate-800">
          <div className="flex items-center justify-between p-4">
            <div className="flex items-center gap-3">
              {settings.darkMode ? (
                <Moon className="h-5 w-5 text-slate-400" />
              ) : (
                <Sun className="h-5 w-5 text-slate-400" />
              )}
              <div>
                <p className="font-medium text-slate-900 dark:text-white">
                  Dark Mode
                </p>
                <p className="text-sm text-slate-500 dark:text-slate-400">
                  Switch the entire app between light and dark themes
                </p>
              </div>
            </div>
            <ToggleSwitch
              checked={settings.darkMode}
              onChange={toggleDarkMode}
              ariaLabel="Toggle dark mode"
            />
          </div>
        </div>
      </div>

      {/* Timer Settings */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
        <div className="border-b border-slate-200 dark:border-slate-800 p-4">
          <h2 className="font-semibold text-slate-900 dark:text-white">
            Timer Settings
          </h2>
        </div>
        <div className="divide-y divide-slate-200 dark:divide-slate-800">
          <div className="flex items-center justify-between p-4">
            <div className="flex items-center gap-3">
              <Clock className="h-5 w-5 text-slate-400" />
              <div>
                <p className="font-medium text-slate-900 dark:text-white">
                  Default Study Duration
                </p>
                <p className="text-sm text-slate-500 dark:text-slate-400">
                  Default timer duration in minutes
                </p>
              </div>
            </div>
            <input
              type="number"
              min="5"
              max="180"
              value={defaultDuration}
              onChange={handleDurationChange}
              onBlur={commitDefaultDuration}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.currentTarget.blur();
                }
              }}
              className="w-20 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 px-3 py-2 text-center text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-violet-500"
            />
          </div>
          <div className="flex items-center justify-between p-4">
            <div className="flex items-center gap-3">
              <Maximize2 className="h-5 w-5 text-slate-400" />
              <div>
                <p className="font-medium text-slate-900 dark:text-white">
                  Focus Mode
                </p>
                <p className="text-sm text-slate-500 dark:text-slate-400">
                  Distraction-free timer interface
                </p>
              </div>
            </div>
            <ToggleSwitch
              checked={settings.focusMode}
              onChange={toggleFocusMode}
              ariaLabel="Toggle focus mode"
            />
          </div>
        </div>
      </div>

      {/* Notifications */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
        <div className="border-b border-slate-200 dark:border-slate-800 p-4">
          <h2 className="font-semibold text-slate-900 dark:text-white">
            Notifications
          </h2>
        </div>
        <div className="divide-y divide-slate-200 dark:divide-slate-800">
          <div className="flex items-center justify-between p-4">
            <div className="flex items-center gap-3">
              {settings.notificationsEnabled ? (
                <Bell className="h-5 w-5 text-slate-400" />
              ) : (
                <BellOff className="h-5 w-5 text-slate-400" />
              )}
              <div>
                <p className="font-medium text-slate-900 dark:text-white">
                  Enable Notifications
                </p>
                <p className="text-sm text-slate-500 dark:text-slate-400">
                  Receive alerts for timers and deadlines
                </p>
              </div>
            </div>
            <ToggleSwitch
              checked={settings.notificationsEnabled}
              onChange={toggleNotifications}
              ariaLabel="Toggle notifications"
            />
          </div>
        </div>
      </div>

      {/* Data Management */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
        <div className="border-b border-slate-200 dark:border-slate-800 p-4">
          <h2 className="font-semibold text-slate-900 dark:text-white">
            Data Management
          </h2>
        </div>
        <div className="divide-y divide-slate-200 dark:divide-slate-800">
          <div className="flex items-center justify-between p-4">
            <div className="flex items-center gap-3">
              <Download className="h-5 w-5 text-slate-400" />
              <div>
                <p className="font-medium text-slate-900 dark:text-white">
                  Export Data
                </p>
                <p className="text-sm text-slate-500 dark:text-slate-400">
                  Download all your data as a JSON file
                </p>
              </div>
            </div>
            <button
              onClick={exportData}
              className="rounded-lg bg-violet-600 px-4 py-2 text-sm text-white hover:bg-violet-700"
            >
              Export
            </button>
          </div>
          <div className="flex items-center justify-between p-4">
            <div className="flex items-center gap-3">
              <Upload className="h-5 w-5 text-slate-400" />
              <div>
                <p className="font-medium text-slate-900 dark:text-white">
                  Import Data
                </p>
                <p className="text-sm text-slate-500 dark:text-slate-400">
                  Restore data from a backup file
                </p>
              </div>
            </div>
            <label className="cursor-pointer rounded-lg bg-slate-100 dark:bg-slate-800 px-4 py-2 text-sm text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700">
              Import
              <input
                type="file"
                accept=".json"
                onChange={handleImport}
                className="hidden"
              />
            </label>
          </div>
          {importError && (
            <div className="p-4 text-sm text-red-600 dark:text-red-400">
              {importError}
            </div>
          )}
          <div className="flex items-center justify-between p-4">
            <div className="flex items-center gap-3">
              <Trash2 className="h-5 w-5 text-red-400" />
              <div>
                <p className="font-medium text-slate-900 dark:text-white">
                  Clear All Data
                </p>
                <p className="text-sm text-slate-500 dark:text-slate-400">
                  Delete all tasks, notes, and sessions permanently
                </p>
              </div>
            </div>
            <button
              onClick={clearAllData}
              className="rounded-lg bg-red-600 px-4 py-2 text-sm text-white hover:bg-red-700"
            >
              Clear Data
            </button>
          </div>
        </div>
      </div>

      {/* Data Summary */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
        <h2 className="mb-4 font-semibold text-slate-900 dark:text-white">
          Data Summary
        </h2>
        <div className="grid grid-cols-3 gap-4">
          <div className="text-center">
            <p className="text-2xl font-semibold text-violet-600 dark:text-violet-400">
              {tasks.length}
            </p>
            <p className="text-sm text-slate-500 dark:text-slate-400">Tasks</p>
          </div>
          <div className="text-center">
            <p className="text-2xl font-semibold text-violet-600 dark:text-violet-400">
              {notes.length}
            </p>
            <p className="text-sm text-slate-500 dark:text-slate-400">Notes</p>
          </div>
          <div className="text-center">
            <p className="text-2xl font-semibold text-violet-600 dark:text-violet-400">
              {sessions.length}
            </p>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Sessions
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
