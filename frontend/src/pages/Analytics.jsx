import {
  BarChart3,
  BookOpen,
  CalendarDays,
  CheckCircle2,
  Clock3,
  Flame,
} from 'lucide-react';
import { usePlanner } from '../hooks/usePlanner';

export function Analytics() {
  const { getAnalytics } = usePlanner();
  const analytics = getAnalytics();

  const statCards = [
    {
      label: 'Study Time',
      value: `${Math.floor(analytics.totalStudyTime / 60)}h ${
        analytics.totalStudyTime % 60
      }m`,
      icon: Clock3,
      accent: 'from-violet-500 to-indigo-500',
    },
    {
      label: 'Sessions',
      value: analytics.sessionsCompleted,
      icon: CalendarDays,
      accent: 'from-sky-500 to-cyan-500',
    },
    {
      label: 'Tasks Done',
      value: analytics.tasksCompleted,
      icon: CheckCircle2,
      accent: 'from-emerald-500 to-teal-500',
    },
    {
      label: 'Current Streak',
      value: `${analytics.weeklyStreak} days`,
      icon: Flame,
      accent: 'from-amber-500 to-orange-500',
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-slate-900 dark:text-white">
          Analytics
        </h1>
        <p className="text-slate-500 dark:text-slate-400">
          Review your study progress and recent momentum.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {statCards.map((stat) => (
          <div
            key={stat.label}
            className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-sm text-slate-500 dark:text-slate-400">
                  {stat.label}
                </p>
                <p className="mt-2 text-2xl font-semibold text-slate-900 dark:text-white">
                  {stat.value}
                </p>
              </div>
              <div
                className={`flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br ${stat.accent}`}
              >
                <stat.icon className="h-6 w-6 text-white" />
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.2fr_0.8fr]">
        <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-100 text-violet-600 dark:bg-violet-900/30 dark:text-violet-300">
              <BarChart3 className="h-5 w-5" />
            </div>
            <div>
              <h2 className="font-semibold text-slate-900 dark:text-white">
                Last 7 Days
              </h2>
              <p className="text-sm text-slate-500 dark:text-slate-400">
                Daily time and completed work.
              </p>
            </div>
          </div>

          <div className="mt-6 space-y-4">
            {analytics.dailyStats.map((day) => (
              <div key={day.date} className="space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <span className="font-medium text-slate-700 dark:text-slate-200">
                    {new Date(day.date).toLocaleDateString(undefined, {
                      weekday: 'short',
                      month: 'short',
                      day: 'numeric',
                    })}
                  </span>
                  <span className="text-slate-500 dark:text-slate-400">
                    {day.studyTime} min, {day.tasksCompleted} tasks
                  </span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-violet-500 to-indigo-500"
                    style={{
                      width: `${Math.min(
                        100,
                        day.studyTime === 0
                          ? 8
                          : (day.studyTime /
                              Math.max(
                                ...analytics.dailyStats.map((item) => item.studyTime),
                                1
                              )) *
                              100
                      )}%`,
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-100 text-emerald-600 dark:bg-emerald-900/30 dark:text-emerald-300">
              <BookOpen className="h-5 w-5" />
            </div>
            <div>
              <h2 className="font-semibold text-slate-900 dark:text-white">
                Subject Distribution
              </h2>
              <p className="text-sm text-slate-500 dark:text-slate-400">
                Where your focus time is going.
              </p>
            </div>
          </div>

          {analytics.subjectDistribution.length === 0 ? (
            <div className="mt-6 rounded-xl border border-dashed border-slate-200 px-4 py-6 text-sm text-slate-500 dark:border-slate-700 dark:text-slate-400">
              Complete a few study sessions to unlock subject insights.
            </div>
          ) : (
            <div className="mt-6 space-y-4">
              {analytics.subjectDistribution.map((subject) => (
                <div key={subject.subject} className="space-y-2">
                  <div className="flex items-center justify-between text-sm">
                    <span className="font-medium text-slate-700 dark:text-slate-200">
                      {subject.subject}
                    </span>
                    <span className="text-slate-500 dark:text-slate-400">
                      {Math.round(subject.percentage)}%
                    </span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-teal-500"
                      style={{ width: `${Math.max(subject.percentage, 10)}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
