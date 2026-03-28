import { usePlanner } from '../hooks/usePlanner';
import { Clock, CheckCircle, TrendingUp, Calendar } from 'lucide-react';
import { Link } from 'react-router-dom';

export function Dashboard() {
  const { tasks, getAnalytics } = usePlanner();
  const analytics = getAnalytics();

  const pendingTasks = tasks.filter((t) => t.status === 'pending');
  const todayTasks = pendingTasks.filter((t) => {
    const deadline = new Date(t.deadline);
    const today = new Date();
    return deadline.toDateString() === today.toDateString();
  });

  const statCards = [
    {
      title: 'Study Time',
      value: `${Math.floor(analytics.totalStudyTime / 60)}h ${analytics.totalStudyTime % 60}m`,
      icon: Clock,
      color: 'from-violet-500 to-indigo-600',
    },
    {
      title: 'Tasks Completed',
      value: analytics.tasksCompleted.toString(),
      icon: CheckCircle,
      color: 'from-emerald-500 to-teal-600',
    },
    {
      title: 'Study Streak',
      value: `${analytics.weeklyStreak} days`,
      icon: TrendingUp,
      color: 'from-orange-500 to-amber-600',
    },
    {
      title: 'Sessions',
      value: analytics.sessionsCompleted.toString(),
      icon: Calendar,
      color: 'from-blue-500 to-cyan-600',
    },
  ];

  return (
    <div className="space-y-6">
      {/* Welcome Section */}
      <div className="rounded-2xl bg-gradient-to-br from-violet-500 to-indigo-600 p-6 text-white">
        <h2 className="text-2xl font-semibold">
          {new Date().getHours() < 12
            ? 'Good morning'
            : new Date().getHours() < 18
            ? 'Good afternoon'
            : 'Good evening'}
          ! 👋
        </h2>
        <p className="mt-2 text-violet-100">
          Ready to tackle your study goals today?
        </p>
        <div className="mt-4 flex flex-wrap gap-3">
          <Link
            to="/timer"
            className="inline-flex items-center rounded-lg bg-white/20 px-4 py-2 text-sm font-medium backdrop-blur-sm hover:bg-white/30 transition-colors"
          >
            Start Focus Session
          </Link>
          <Link
            to="/tasks"
            className="inline-flex items-center rounded-lg bg-white px-4 py-2 text-sm font-medium text-violet-600 hover:bg-violet-50 transition-colors"
          >
            View Tasks
          </Link>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {statCards.map((stat) => (
          <div
            key={stat.title}
            className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-500 dark:text-slate-400">
                  {stat.title}
                </p>
                <p className="mt-1 text-2xl font-semibold text-slate-900 dark:text-white">
                  {stat.value}
                </p>
              </div>
              <div
                className={`flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br ${stat.color}`}
              >
                <stat.icon className="h-6 w-6 text-white" />
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Today's Tasks */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
        <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 p-4">
          <h3 className="font-semibold text-slate-900 dark:text-white">
            Today's Tasks
          </h3>
          <Link
            to="/tasks"
            className="text-sm text-violet-600 dark:text-violet-400 hover:underline"
          >
            View all
          </Link>
        </div>
        <div className="divide-y divide-slate-200 dark:divide-slate-800">
          {todayTasks.length === 0 ? (
            <div className="p-8 text-center">
              <p className="text-slate-500 dark:text-slate-400">
                No tasks due today. Great job! 🎉
              </p>
            </div>
          ) : (
            todayTasks.slice(0, 5).map((task) => (
              <div
                key={task.id}
                className="flex items-center justify-between p-4"
              >
                <div className="flex items-center gap-3">
                  <div
                    className={`h-3 w-3 rounded-full ${
                      task.priority === 'high'
                        ? 'bg-red-500'
                        : task.priority === 'medium'
                        ? 'bg-yellow-500'
                        : 'bg-green-500'
                    }`}
                  />
                  <div>
                    <p className="font-medium text-slate-900 dark:text-white">
                      {task.title}
                    </p>
                    <p className="text-sm text-slate-500 dark:text-slate-400">
                      {task.subject} • {task.estimatedDuration} min
                    </p>
                  </div>
                </div>
                <Link
                  to={`/tasks?focus=${task.id}`}
                  className="text-sm text-violet-600 dark:text-violet-400 hover:underline"
                >
                  Start
                </Link>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Subject Distribution */}
      {analytics.subjectDistribution.length > 0 && (
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6">
          <h3 className="mb-4 font-semibold text-slate-900 dark:text-white">
            Study Distribution
          </h3>
          <div className="space-y-3">
            {analytics.subjectDistribution.map((subject) => (
              <div key={subject.subject}>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-slate-600 dark:text-slate-400">
                    {subject.subject}
                  </span>
                  <span className="text-slate-900 dark:text-white">
                    {Math.round(subject.percentage)}%
                  </span>
                </div>
                <div className="mt-1 h-2 rounded-full bg-slate-200 dark:bg-slate-800">
                  <div
                    className="h-2 rounded-full bg-gradient-to-r from-violet-500 to-indigo-600"
                    style={{ width: `${subject.percentage}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
