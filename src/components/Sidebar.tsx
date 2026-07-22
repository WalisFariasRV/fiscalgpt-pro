import React from 'react';
import { MessageSquare, Plus, Search, Bot, LogOut, Settings, Trash2 } from 'lucide-react';
import { useChat } from '../context/ChatContext';
import { useAuth } from '../context/AuthContext';
import { clsx } from 'clsx';

export default function Sidebar({ onCloseMobile }: { onCloseMobile: () => void }) {
  const { sessions, activeSessionId, createNewSession, loadSession, deleteSession } = useChat();
  const { user, isFirebaseConfigured, loginWithGoogle, logout } = useAuth();
  const [searchTerm, setSearchTerm] = React.useState('');

  const filteredSessions = sessions.filter(s => s.title.toLowerCase().includes(searchTerm.toLowerCase()));

  const handleNewChat = () => {
    createNewSession();
    onCloseMobile();
  };

  const handleSelectChat = (id: string) => {
    loadSession(id);
    onCloseMobile();
  };

  return (
    <aside className="w-[280px] border-r border-gray-200 dark:border-dark-border flex flex-col bg-gray-50 dark:bg-dark-bg h-full shrink-0 transition-colors">
      {/* Header Logo */}
      <div className="p-5 flex items-center gap-3">
        <div className="p-2 bg-brand-100 dark:bg-brand-600/20 rounded-xl text-brand-600 dark:text-brand-500">
          <Bot size={24} strokeWidth={2.5} />
        </div>
        <div>
          <h1 className="text-lg font-bold text-gray-800 dark:text-gray-100 leading-tight">FiscalGPT</h1>
        </div>
      </div>

      {/* Action Button */}
      <div className="px-4 pb-4">
        <button 
          onClick={handleNewChat}
          className="w-full bg-white dark:bg-dark-panel border border-gray-200 dark:border-dark-border hover:border-brand-500 dark:hover:border-brand-500 text-gray-700 dark:text-gray-200 py-2 rounded-lg font-medium flex items-center gap-2 transition-all shadow-sm"
        >
          <Plus size={18} />
          <span>Nova conversa</span>
        </button>
      </div>

      {/* Search */}
      <div className="px-4 mb-2">
        <div className="relative">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input 
            type="text" 
            placeholder="Pesquisar..." 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-gray-200/50 dark:bg-dark-panel border-none rounded-md py-1.5 pl-8 pr-3 text-sm outline-none focus:ring-2 focus:ring-brand-500/50 text-gray-700 dark:text-gray-300 placeholder-gray-500"
          />
        </div>
      </div>

      {/* History */}
      <div className="flex-1 overflow-y-auto px-2 space-y-1 custom-scrollbar">
        {filteredSessions.length === 0 ? (
          <p className="text-center text-xs text-gray-400 mt-6">Nenhuma conversa encontrada.</p>
        ) : (
          filteredSessions.map((chat) => (
            <div 
              key={chat.id} 
              className={clsx(
                "w-full flex items-center justify-between p-2 rounded-md transition-colors group cursor-pointer",
                activeSessionId === chat.id 
                  ? "bg-gray-200 dark:bg-dark-hover text-gray-900 dark:text-gray-100" 
                  : "text-gray-600 dark:text-gray-400 hover:bg-gray-200/50 dark:hover:bg-dark-hover"
              )}
              onClick={() => handleSelectChat(chat.id)}
            >
              <div className="flex items-center gap-2 overflow-hidden">
                <MessageSquare size={16} className="shrink-0 opacity-70" />
                <span className="text-sm truncate">{chat.title}</span>
              </div>
              <button 
                onClick={(e) => { e.stopPropagation(); deleteSession(chat.id); }}
                className="opacity-0 group-hover:opacity-100 p-1 hover:text-red-500 transition-opacity"
              >
                <Trash2 size={14} />
              </button>
            </div>
          ))
        )}
      </div>

      {/* Profile Section */}
      <div className="p-3 border-t border-gray-200 dark:border-dark-border mt-auto">
        {!user ? (
          <button 
            onClick={loginWithGoogle} 
            disabled={!isFirebaseConfigured}
            className={`w-full flex items-center justify-center gap-2 p-2 rounded-md text-sm font-medium transition-colors ${isFirebaseConfigured ? 'hover:bg-gray-200 dark:hover:bg-dark-hover text-gray-700 dark:text-gray-300' : 'opacity-50 cursor-not-allowed text-gray-400 dark:text-gray-500'}`}
          >
            <svg viewBox="0 0 24 24" width="18" height="18" xmlns="http://www.w3.org/2000/svg">
              <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
              <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
              <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
              <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
            </svg>
            {isFirebaseConfigured ? 'Entrar com Google' : 'Login em breve'}
          </button>
        ) : (
          <div className="flex flex-col gap-1">
            <div className="flex items-center gap-3 p-2 hover:bg-gray-200 dark:hover:bg-dark-hover rounded-md cursor-pointer transition-colors">
              <img src={user.photoURL || ''} alt="Avatar" className="w-8 h-8 rounded-full" />
              <div className="flex-1 overflow-hidden">
                <p className="text-sm font-medium text-gray-800 dark:text-gray-200 truncate">{user.displayName}</p>
                <p className="text-xs text-gray-500 dark:text-gray-400 truncate">{user.email}</p>
              </div>
            </div>
            <div className="flex justify-between px-1 mt-1">
              <button className="p-2 text-gray-500 hover:text-gray-800 dark:hover:text-gray-200 rounded-md transition-colors" title="Configurações">
                <Settings size={16} />
              </button>
              <button onClick={logout} className="p-2 text-gray-500 hover:text-red-500 rounded-md transition-colors" title="Sair">
                <LogOut size={16} />
              </button>
            </div>
          </div>
        )}
      </div>
    </aside>
  );
}
