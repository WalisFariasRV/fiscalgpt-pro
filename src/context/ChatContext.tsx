import React, { createContext, useContext, useState, useEffect, ReactNode, useCallback } from 'react';
import { v4 as uuidv4 } from 'uuid';
import { Message, ChatSession } from '../types';
import { sendMessage as apiSendMessage } from '../services/api';

interface ChatContextProps {
  sessions: ChatSession[];
  activeSessionId: string | null;
  activeSession: ChatSession | null;
  isLoading: boolean;
  acceptedFileType: string;
  inputPlaceholder: string;
  setAcceptedFileType: (val: string) => void;
  setInputPlaceholder: (val: string) => void;
  sendMessage: (text: string, file?: File) => Promise<void>;
  addLocalMessage: (role: 'user' | 'assistant', content: string) => void;
  createNewSession: () => void;
  loadSession: (id: string) => void;
  deleteSession: (id: string) => void;
}

const ChatContext = createContext<ChatContextProps | undefined>(undefined);

export const ChatProvider = ({ children }: { children: ReactNode }) => {
  const [sessions, setSessions] = useState<ChatSession[]>(() => {
    const saved = localStorage.getItem('fiscalgpt_history');
    if (saved) {
      const parsed = JSON.parse(saved);
      return parsed.map((s: any) => ({
        ...s,
        updatedAt: new Date(s.updatedAt),
        messages: s.messages.map((m: any) => ({ ...m, timestamp: new Date(m.timestamp) }))
      }));
    }
    return [];
  });
  
  const [activeSessionId, setActiveSessionId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [acceptedFileType, setAcceptedFileType] = useState<string>('*');
  const [inputPlaceholder, setInputPlaceholder] = useState<string>('Envie uma mensagem ao FiscalGPT...');

  useEffect(() => {
    localStorage.setItem('fiscalgpt_history', JSON.stringify(sessions));
  }, [sessions]);

  const activeSession = sessions.find(s => s.id === activeSessionId) || null;

  const createNewSession = useCallback(() => {
    const newId = uuidv4();
    const newSession: ChatSession = {
      id: newId,
      title: 'Nova conversa',
      messages: [],
      updatedAt: new Date()
    };
    setSessions(prev => [newSession, ...prev]);
    setActiveSessionId(newId);
    setAcceptedFileType('*');
    setInputPlaceholder('Envie uma mensagem ao FiscalGPT...');
  }, []);

  const loadSession = useCallback((id: string) => {
    setActiveSessionId(id);
    setAcceptedFileType('*');
    setInputPlaceholder('Envie uma mensagem ao FiscalGPT...');
  }, []);

  const deleteSession = useCallback((id: string) => {
    setSessions(prev => {
      const filtered = prev.filter(s => s.id !== id);
      if (activeSessionId === id) {
        setActiveSessionId(filtered.length > 0 ? filtered[0].id : null);
      }
      return filtered;
    });
  }, [activeSessionId]);

  // CORREÇÃO: Parâmetro 'file' movido para o final da declaração
  const generateTitle = (text: string, existingSessions: ChatSession[], currentId: string, file?: File) => {
    let baseTitle = text.trim() ? text.trim() : (file ? `Arquivo: ${file.name}` : 'Conversa');
    if (baseTitle.length > 40) {
      baseTitle = baseTitle.substring(0, 40) + '...';
    }
    let finalTitle = baseTitle;
    let counter = 1;
    while (existingSessions.some(s => s.title === finalTitle && s.id !== currentId)) {
      finalTitle = `${baseTitle} (${counter})`;
      counter++;
    }
    return finalTitle;
  };

  const addLocalMessage = useCallback((role: 'user' | 'assistant', content: string) => {
    let currentSessionId = activeSessionId;
    if (!currentSessionId) {
      currentSessionId = uuidv4();
      const newSession: ChatSession = {
        id: currentSessionId,
        title: 'Nova conversa',
        messages: [],
        updatedAt: new Date()
      };
      setSessions(prev => [newSession, ...prev]);
      setActiveSessionId(currentSessionId);
    }

    const msg: Message = { id: uuidv4(), role, content, timestamp: new Date() };
    
    setSessions(prev => prev.map(s => {
      if (s.id === currentSessionId) {
        return { ...s, messages: [...s.messages, msg], updatedAt: new Date() };
      }
      return s;
    }));
  }, [activeSessionId]);

  const sendMessage = async (text: string, file?: File) => {
    if (!text.trim() && !file) return;

    let currentSessionId = activeSessionId;
    let isFirstMessage = false;
    
    if (!currentSessionId) {
      currentSessionId = uuidv4();
      isFirstMessage = true;
      const newSession: ChatSession = {
        id: currentSessionId,
        title: 'Nova conversa',
        messages: [],
        updatedAt: new Date()
      };
      setSessions(prev => [newSession, ...prev]);
      setActiveSessionId(currentSessionId);
    } else {
      const session = sessions.find(s => s.id === currentSessionId);
      if (session && (session.messages.length === 0 || session.title === 'Nova conversa' || session.title === 'Nova Conversa')) {
        isFirstMessage = true;
      }
    }

    const userMsg: Message = {
      id: uuidv4(),
      role: 'user',
      content: text,
      fileName: file?.name,
      timestamp: new Date(),
    };

    setSessions(prev => {
      // CORREÇÃO: Ordem de argumentos atualizada
      const newTitle = isFirstMessage ? generateTitle(text, prev, currentSessionId as string, file) : null;
      return prev.map(s => {
        if (s.id === currentSessionId) {
          return { 
            ...s, 
            title: newTitle || s.title,
            messages: [...s.messages, userMsg], 
            updatedAt: new Date() 
          };
        }
        return s;
      });
    });

    setIsLoading(true);

    let messageToSend = text;
    if (!text.trim() && file) {
      if (acceptedFileType === '.pdf') {
        messageToSend = 'Por favor, analise e extraia os dados deste documento DANFE em PDF.';
      } else if (acceptedFileType === '.xml') {
        messageToSend = 'Por favor, analise este XML de NF-e.';
      } else {
        messageToSend = 'Analise este arquivo.';
      }
    }

    try {
      const response = await apiSendMessage(messageToSend || 'Analise este arquivo', currentSessionId, file);
      const aiText = response.output || response.response || response.message || "Processamento concluído.";

      const aiMsg: Message = {
        id: uuidv4(),
        role: 'assistant',
        content: aiText,
        timestamp: new Date(),
      };
      
      setSessions(prev => prev.map(s => {
        if (s.id === currentSessionId) {
          return { ...s, messages: [...s.messages, aiMsg], updatedAt: new Date() };
        }
        return s;
      }));

    } catch (error) {
      console.error("Erro na API:", error);
      const errorMsg: Message = {
        id: uuidv4(),
        role: 'assistant',
        content: "**Erro:** Não foi possível conectar ao servidor. Verifique o webhook do n8n.",
        timestamp: new Date(),
      };
      setSessions(prev => prev.map(s => {
        if (s.id === currentSessionId) {
          return { ...s, messages: [...s.messages, errorMsg], updatedAt: new Date() };
        }
        return s;
      }));
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <ChatContext.Provider value={{ 
      sessions, activeSessionId, activeSession, isLoading, 
      acceptedFileType, inputPlaceholder, setAcceptedFileType, setInputPlaceholder,
      sendMessage, addLocalMessage, createNewSession, loadSession, deleteSession 
    }}>
      {children}
    </ChatContext.Provider>
  );
};

export const useChat = () => {
  const context = useContext(ChatContext);
  if (!context) throw new Error("useChat must be used within a ChatProvider");
  return context;
};
