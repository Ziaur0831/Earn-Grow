import React from 'react';
import { useAppData } from '../hooks/useAppData';
import { Role } from '../types';
import { LogoIcon, SunIcon, MoonIcon, ArrowRightOnRectangleIcon } from './Icons';

interface HeaderProps {
  role: Role;
  setRole: (role: Role) => void;
  theme: 'light' | 'dark';
  setTheme: (theme: 'light' | 'dark') => void;
}

const Header: React.FC<HeaderProps> = ({ role, setRole, theme, setTheme }) => {
  const { currentUser, logout } = useAppData();

  const toggleTheme = () => {
    setTheme(theme === 'dark' ? 'light' : 'dark');
  };
  
  if (!currentUser) return null;

  return (
    <header className="border-b border-gray-200 dark:border-white/10">
      <div className="container mx-auto flex items-center justify-between p-4 text-gray-800 dark:text-white">
        <div className="flex items-center gap-3">
          <LogoIcon className="h-8 w-8 text-purple-500" />
          <h1 className="text-2xl font-bold tracking-tight bg-gradient-to-r from-purple-500 to-indigo-500 text-transparent bg-clip-text">
            Earn & Grow
          </h1>
        </div>
        
        <div className="flex items-center gap-6">
           <div className="flex items-center gap-4">
            <div className="text-right">
              <div className="text-sm font-semibold">{currentUser.name}</div>
              <div className="text-lg font-bold text-green-500 dark:text-green-400">${currentUser.balance.toFixed(2)}</div>
            </div>
          </div>
          
          <div className="flex items-center gap-2">
            <button
                onClick={logout}
                className="p-2 rounded-full text-gray-500 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-700 hover:text-red-500 dark:hover:text-red-400 transition-colors"
                aria-label="Logout"
                title="Logout"
            >
                <ArrowRightOnRectangleIcon className="h-6 w-6" />
            </button>
            <button
                onClick={toggleTheme}
                className="p-2 rounded-full text-gray-500 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-700 hover:text-purple-500 dark:hover:text-purple-400 transition-colors"
                aria-label="Toggle theme"
            >
                {theme === 'dark' ? <SunIcon className="h-6 w-6" /> : <MoonIcon className="h-6 w-6" />}
            </button>
            <div className="flex items-center rounded-full bg-gray-200 dark:bg-gray-800 p-1">
              <button
                onClick={() => setRole(Role.USER)}
                className={`px-4 py-1.5 text-sm font-semibold rounded-full transition-colors duration-300 ${role === Role.USER ? 'bg-purple-600 text-white' : 'text-gray-500 dark:text-gray-400 hover:text-gray-800 dark:hover:text-white'}`}
              >
                User
              </button>
              <button
                onClick={() => setRole(Role.ADMIN)}
                className={`px-4 py-1.5 text-sm font-semibold rounded-full transition-colors duration-300 ${role === Role.ADMIN ? 'bg-purple-600 text-white' : 'text-gray-500 dark:text-gray-400 hover:text-gray-800 dark:hover:text-white'}`}
              >
                Admin
              </button>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;