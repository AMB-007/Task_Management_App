import { useState, useEffect, useRef } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Play, Pause, RotateCcw, Maximize2, Minimize2, Check } from 'lucide-react';
import { usePlanner } from '../hooks/usePlanner';

export function Timer() {
  const [searchParams] = useSearchParams();
  const { tasks, addSession, settings, toggleFocusMode } = usePlanner();
  const [selectedTaskId, setSelectedTaskId] = useState(searchParams.get('task') || '');
  const [duration, setDuration] = useState(settings.defaultStudyDuration * 60);
  const [timeLeft, setTimeLeft] = useState(duration);
  const [isRunning, setIsRunning] = useState(false);
  const [isCompleted, setIsCompleted] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const timerRef = useRef(null);

  const selectedTask = tasks.find((t) => t.id === selectedTaskId);

  useEffect(() => {
    if (isRunning && timeLeft > 0) {
      timerRef.current = setInterval(() => {
        setTimeLeft((prev) => prev - 1);
      }, 1000);
    } else if (timeLeft === 0 && isRunning) {
      setIsRunning(false);
      setIsCompleted(true);
      if (selectedTaskId) {
        addSession({
          taskId: selectedTaskId,
          startTime: new Date().toISOString(),
          endTime: new Date().toISOString(),
          duration: settings.defaultStudyDuration,
          completed: true,
        });
      }
      // Play notification sound
      try {
        const audio = new Audio('data:audio/wav;base64,UklGRnoAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQAAAAA=');
        audio.play().catch(() => {});
      } catch {}
    }

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isRunning, timeLeft, selectedTaskId, addSession, settings.defaultStudyDuration]);

  useEffect(() => {
    setTimeLeft(duration);
    setIsCompleted(false);
  }, [duration]);

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const progress = ((duration - timeLeft) / duration) * 100;

  const toggleTimer = () => {
    setIsRunning(!isRunning);
  };

  const resetTimer = () => {
    setIsRunning(false);
    setTimeLeft(duration);
    setIsCompleted(false);
  };

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch(() => {});
      setIsFullscreen(true);
    } else {
      document.exitFullscreen().catch(() => {});
      setIsFullscreen(false);
    }
  };

  const presetDurations = [15, 25, 45, 60];

  if (settings.focusMode) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900">
        <div className="text-center">
          <div className="relative mb-8">
            <svg className="h-64 w-64 -rotate-90">
              <circle
                cx="128"
                cy="128"
                r="120"
                stroke="currentColor"
                strokeWidth="8"
                fill="none"
                className="text-slate-800"
              />
              <circle
                cx="128"
                cy="128"
                r="120"
                stroke="currentColor"
                strokeWidth="8"
                fill="none"
                strokeDasharray={2 * Math.PI * 120}
                strokeDashoffset={2 * Math.PI * 120 * (1 - progress / 100)}
                className="text-violet-500 transition-all duration-1000"
              />
            </svg>
            <div className="absolute inset-0 flex items-center justify-center">
              <span className="text-6xl font-bold text-white">
                {formatTime(timeLeft)}
              </span>
            </div>
          </div>
          <p className="text-slate-400">
            {selectedTask?.title || 'Focus Session'}
          </p>
          <button
            onClick={toggleFocusMode}
            className="mt-8 rounded-lg bg-white/10 px-6 py-2 text-white hover:bg-white/20"
          >
            Exit Focus Mode
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-slate-900 dark:text-white">
            Study Timer
          </h1>
          <p className="text-slate-500 dark:text-slate-400">
            Stay focused and track your study sessions
          </p>
        </div>
        <button
          onClick={toggleFullscreen}
          className="rounded-lg p-2 text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
        >
          {isFullscreen ? (
            <Minimize2 className="h-5 w-5" />
          ) : (
            <Maximize2 className="h-5 w-5" />
          )}
        </button>
      </div>

      {/* Task Selection */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
        <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
          Select Task (optional)
        </label>
        <select
          value={selectedTaskId}
          onChange={(e) => setSelectedTaskId(e.target.value)}
          className="w-full rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 px-3 py-2 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-violet-500"
        >
          <option value="">No task selected</option>
          {tasks
            .filter((t) => t.status !== 'completed')
            .map((task) => (
              <option key={task.id} value={task.id}>
                {task.title} ({task.subject})
              </option>
            ))}
        </select>
      </div>

      {/* Timer Display */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-8">
        <div className="relative mb-8 flex items-center justify-center">
          <svg className="h-64 w-64 -rotate-90">
            <circle
              cx="128"
              cy="128"
              r="120"
              stroke="currentColor"
              strokeWidth="8"
              fill="none"
              className="text-slate-200 dark:text-slate-800"
            />
            <circle
              cx="128"
              cy="128"
              r="120"
              stroke="currentColor"
              strokeWidth="8"
              fill="none"
              strokeDasharray={2 * Math.PI * 120}
              strokeDashoffset={2 * Math.PI * 120 * (1 - progress / 100)}
              className="text-violet-500 transition-all duration-1000"
              strokeLinecap="round"
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span
              className={`text-6xl font-bold ${
                isCompleted
                  ? 'text-green-500'
                  : 'text-slate-900 dark:text-white'
              }`}
            >
              {formatTime(timeLeft)}
            </span>
            {isCompleted && (
              <span className="mt-2 text-green-500 flex items-center gap-2">
                <Check className="h-5 w-5" />
                Session Complete!
              </span>
            )}
          </div>
        </div>

        {/* Controls */}
        <div className="flex items-center justify-center gap-4">
          <button
            onClick={resetTimer}
            className="rounded-full p-4 text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <RotateCcw className="h-6 w-6" />
          </button>
          <button
            onClick={toggleTimer}
            className={`rounded-full p-6 ${
              isRunning
                ? 'bg-amber-500 hover:bg-amber-600'
                : 'bg-violet-600 hover:bg-violet-700'
            } text-white transition-colors`}
          >
            {isRunning ? (
              <Pause className="h-8 w-8" />
            ) : (
              <Play className="h-8 w-8 ml-1" />
            )}
          </button>
          <button
            onClick={() => {
              toggleFocusMode();
              if (!isRunning) setIsRunning(true);
            }}
            className="rounded-full p-4 text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <Maximize2 className="h-6 w-6" />
          </button>
        </div>
      </div>

      {/* Duration Presets */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
        <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-3">
          Study Duration
        </label>
        <div className="flex flex-wrap gap-2">
          {presetDurations.map((mins) => (
            <button
              key={mins}
              onClick={() => {
                setDuration(mins * 60);
                setIsRunning(false);
                setIsCompleted(false);
              }}
              className={`rounded-lg px-4 py-2 text-sm font-medium transition-colors ${
                duration === mins * 60
                  ? 'bg-violet-600 text-white'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
              }`}
            >
              {mins} min
            </button>
          ))}
        </div>
        <div className="mt-4">
          <label className="block text-sm text-slate-500 dark:text-slate-400 mb-2">
            Custom duration: {Math.floor(duration / 60)} minutes
          </label>
          <input
            type="range"
            min="5"
            max="180"
            value={Math.floor(duration / 60)}
            onChange={(e) => {
              setDuration(parseInt(e.target.value) * 60);
              setIsRunning(false);
              setIsCompleted(false);
            }}
            className="w-full accent-violet-600"
          />
        </div>
      </div>

      {/* Tips */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-violet-50 dark:bg-violet-900/20 p-4">
        <h3 className="font-medium text-violet-900 dark:text-violet-300 mb-2">
          💡 Focus Tips
        </h3>
        <ul className="text-sm text-violet-700 dark:text-violet-400 space-y-1">
          <li>• Eliminate distractions before starting</li>
          <li>• Take short breaks between sessions</li>
          <li>• Stay hydrated and maintain good posture</li>
          <li>• Use focus mode for distraction-free sessions</li>
        </ul>
      </div>
    </div>
  );
}
