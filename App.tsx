import React, { useState, useEffect } from 'react';
import { AppProvider, useAppData } from './hooks/useAppData';
import Header from './components/Header';
import UserDashboard from './components/UserDashboard';
import AdminDashboard from './components/AdminDashboard';
import AuthScreen from './components/AuthScreen';
import { Role } from './types';
import Sidebar from './components/Sidebar';
import Footer from './components/Footer';

const AppLayout: React.FC<{
  role: Role;
  setRole: (role: Role) => void;
  theme: 'light' | 'dark';
  setTheme: (theme: 'light' | 'dark') => void;
}> = ({ role, setRole, theme, setTheme }) => {
  return (
    <div className="min-h-screen bg-gray-100 dark:bg-gray-900 text-gray-800 dark:text-white selection:bg-purple-500 selection:text-white flex flex-col">
      <div className="flex-grow bg-gradient-to-br from-white dark:from-gray-900 to-indigo-100/50 dark:to-indigo-900/50">
        <Header role={role} setRole={setRole} theme={theme} setTheme={setTheme} />
        {role === Role.ADMIN ? (
          <main className="container mx-auto px-4 py-8">
            <AdminDashboard />
          </main>
        ) : (
          <div className="container mx-auto flex gap-8 px-4 py-8">
            <Sidebar />
            <main className="flex-grow min-w-0">
              <UserDashboard />
            </main>
          </div>
        )}
      </div>
      <Footer />
    </div>
  );
};

const AppContent: React.FC<{
  theme: 'light' | 'dark';
  setTheme: (theme: 'light' | 'dark') => void;
}> = ({ theme, setTheme }) => {
    const { currentUser } = useAppData();
    const [role, setRole] = useState<Role>(Role.USER);

    if (!currentUser) {
        return <AuthScreen />;
    }

    return <AppLayout role={role} setRole={setRole} theme={theme} setTheme={setTheme} />;
};

const App: React.FC = () => {
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    if (typeof window !== 'undefined' && window.localStorage) {
      const storedTheme = window.localStorage.getItem('theme');
      if (storedTheme === 'light' || storedTheme === 'dark') {
        return storedTheme;
      }
    }
    return 'dark';
  });

  useEffect(() => {
    const root = window.document.documentElement;
    root.classList.remove('light', 'dark');
    root.classList.add(theme);
    localStorage.setItem('theme', theme);
  }, [theme]);

  return (
    <AppProvider>
      <AppContent theme={theme} setTheme={setTheme} />
    </AppProvider>
  );
};

export default App;
