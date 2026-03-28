import { useEffect, useState } from 'react';
import { Outlet } from 'react-router-dom';
import { Sidebar } from './Sidebar';
import { Header } from './Header';
import { usePlanner } from '../../hooks/usePlanner';

export function Layout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const {
    settings,
    notifications,
    toggleDarkMode,
    dismissNotification,
  } = usePlanner();

  useEffect(() => {
    document.documentElement.classList.toggle('dark', settings.darkMode);
    document.documentElement.style.colorScheme = settings.darkMode
      ? 'dark'
      : 'light';
  }, [settings.darkMode]);

  return (
    <div className={settings.darkMode ? 'dark min-h-screen' : 'min-h-screen'}>
      <div className="min-h-screen bg-slate-50/95 text-slate-950 dark:bg-slate-950/95 dark:text-slate-50">
        <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
        
        <div className="lg:pl-64">
          <Header
            onMenuClick={() => setSidebarOpen(true)}
            darkMode={settings.darkMode}
            onToggleDarkMode={toggleDarkMode}
            notifications={notifications}
            onDismissNotification={dismissNotification}
          />
          
          <main className="p-4 lg:p-6">
            <Outlet />
          </main>
        </div>
      </div>
    </div>
  );
}
