import React, { useState, useRef, useEffect } from 'react';
import { Menu, Moon, Sun, Monitor } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';
import { useChat } from '../context/ChatContext';

export default function Header({ onOpenSidebar }: { onOpenSidebar: () => void }) {
  const { theme, setTheme } = useTheme();
  const { user, isFirebaseConfigured, loginWithGoogle } = useAuth();
  const { activeSession } = useChat();
  
  const [themeMenuOpen, setThemeMenuOpen] = useState(false);
  const themeMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (themeMenuRef.current && !themeMenuRef.current.contains(event.target as Node)) {
        setThemeMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const getThemeIcon = () => {
    if (theme === 'light') return <Sun size={18} />;
    if (theme === 'dark') return <Moon size={18} />;
    return <Monitor size={18} />;
  };

  return (
    <header className="h-14 border-b border-gray-200 dark:border-dark-border bg-white dark:bg-dark-panel flex items-center justify-between px-4 shrink-0 transition-colors z-20">
      <div className="flex items-center gap-3">
        <button onClick={onOpenSidebar} className="p-2 -ml-2 rounded-md hover:bg-gray-100 dark:hover:bg-dark-hover md:hidden text-gray-600 dark:text-gray-300">
          <Menu size={20} />
        </button>
        <span className="font-semibold text-gray-800 dark:text-gray-200 truncate max-w-[200px] md:max-w-md">
          {activeSession ? activeSession.title : 'Nova Conversa'}
        </span>
      </div>

      <div className="flex items-center gap-3">
        {/* TEMA DROPDOWN */}
        <div className="relative" ref={themeMenuRef}>
          <button 
            onClick={() => setThemeMenuOpen(!themeMenuOpen)}
            title="Alterar Tema"
            className="p-2 rounded-full text-gray-500 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-dark-hover transition-colors"
          >
            {getThemeIcon()}
          </button>
          
          {themeMenuOpen && (
            <div className="absolute right-0 mt-2 w-40 bg-white dark:bg-dark-panel border border-gray-200 dark:border-dark-border shadow-lg rounded-xl overflow-hidden py-1 z-50">
              <button onClick={() => { setTheme('light'); setThemeMenuOpen(false); }} className={`w-full text-left px-4 py-2.5 text-sm flex items-center gap-3 hover:bg-gray-50 dark:hover:bg-dark-hover transition-colors ${theme === 'light' ? 'text-brand-600 font-medium' : 'text-gray-700 dark:text-gray-300'}`}>
                <Sun size={16} /> Claro
              </button>
              <button onClick={() => { setTheme('dark'); setThemeMenuOpen(false); }} className={`w-full text-left px-4 py-2.5 text-sm flex items-center gap-3 hover:bg-gray-50 dark:hover:bg-dark-hover transition-colors ${theme === 'dark' ? 'text-brand-600 font-medium' : 'text-gray-700 dark:text-gray-300'}`}>
                <Moon size={16} /> Escuro
              </button>
              <button onClick={() => { setTheme('system'); setThemeMenuOpen(false); }} className={`w-full text-left px-4 py-2.5 text-sm flex items-center gap-3 hover:bg-gray-50 dark:hover:bg-dark-hover transition-colors ${theme === 'system' ? 'text-brand-600 font-medium' : 'text-gray-700 dark:text-gray-300'}`}>
                <Monitor size={16} /> Sistema
              </button>
            </div>
          )}
        </div>

        {/* LOGIN */}
        {!user ? (
          <button 
            onClick={loginWithGoogle}
            disabled={!isFirebaseConfigured}
            className={`text-sm font-medium px-4 py-1.5 rounded-full transition-colors ${isFirebaseConfigured ? 'bg-brand-600 hover:bg-brand-700 text-white' : 'bg-gray-100 dark:bg-dark-hover text-gray-400 cursor-not-allowed'}`}
          >
            {isFirebaseConfigured ? 'Entrar' : 'Em breve'}
          </button>
        ) : (
          <img src={user.photoURL || ''} alt="User" className="w-8 h-8 rounded-full ring-2 ring-gray-100 dark:ring-dark-border" />
        )}
      </div>
    </header>
  );
}
