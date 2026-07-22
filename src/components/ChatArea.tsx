import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { useChat } from '../context/ChatContext';
import SuggestionCards from './SuggestionCards';
import ChatInput from './ChatInput';
import MessageBubble from './MessageBubble';
import { Bot, ArrowDown } from 'lucide-react';

export default function ChatArea() {
  const { activeSession, isLoading } = useChat();
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const endOfMessagesRef = useRef<HTMLDivElement>(null);
  
  const [isAutoScroll, setIsAutoScroll] = useState(true);
  const [showScrollButton, setShowScrollButton] = useState(false);
  
  const messages = activeSession?.messages || [];

  const handleScroll = () => {
    if (!scrollContainerRef.current) return;
    const { scrollTop, scrollHeight, clientHeight } = scrollContainerRef.current;
    const distanceToBottom = scrollHeight - scrollTop - clientHeight;
    
    // Se o usuário subir a tela (mais de 120px de distância do fundo), desativa o autoscroll
    if (distanceToBottom < 120) {
      setIsAutoScroll(true);
      setShowScrollButton(false);
    } else {
      setIsAutoScroll(false);
      setShowScrollButton(true);
    }
  };

  const scrollToBottom = () => {
    setIsAutoScroll(true);
    setShowScrollButton(false);
    endOfMessagesRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  // --- CORREÇÃO DO SCROLL DO CHAT ---
  useEffect(() => {
    const lastMessage = messages[messages.length - 1];
    
    // 1. Se a última mensagem for do usuário, desce para mostrar o que ele digitou
    if (lastMessage?.role === 'user') {
      setIsAutoScroll(true);
      setShowScrollButton(false);
      endOfMessagesRef.current?.scrollIntoView({ behavior: 'smooth' });
    } 
    // 2. Se a IA está carregando a resposta, acompanha o indicador de digitação (se estiver no fundo)
    else if (isLoading && isAutoScroll) {
      endOfMessagesRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
    // 3. Quando a mensagem da IA CHEGA, não forçamos o scroll para o final!
    // A tela vai ficar exatamente onde o usuário está lendo (no topo da resposta da IA).
  }, [messages.length, isLoading]);

  useEffect(() => {
    // Ao trocar de conversa na sidebar, garante que o chat carregue no fundo
    setIsAutoScroll(true);
    setShowScrollButton(false);
    endOfMessagesRef.current?.scrollIntoView({ behavior: 'auto' });
  }, [activeSession?.id]);

  return (
    <div className="flex flex-col h-full bg-white dark:bg-dark-bg relative transition-colors">
      
      {/* Messages Area */}
      <div 
        className="flex-1 overflow-y-auto px-4 md:px-0 scroll-smooth" 
        ref={scrollContainerRef} 
        onScroll={handleScroll}
      >
        {messages.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full max-w-3xl mx-auto px-4">
            <motion.div 
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: "spring", bounce: 0.5 }}
              className="w-16 h-16 bg-gray-100 dark:bg-dark-panel rounded-2xl flex items-center justify-center mb-6 text-gray-800 dark:text-gray-200"
            >
              <Bot size={32} />
            </motion.div>
            <motion.h2 
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-2xl font-medium text-gray-800 dark:text-gray-100 mb-8"
            >
              Como posso te ajudar hoje?
            </motion.h2>
            
            <SuggestionCards />
          </div>
        ) : (
          <div className="max-w-4xl mx-auto pb-32 pt-8 relative">
            {messages.map((msg) => (
              <MessageBubble key={msg.id} message={msg} />
            ))}
            
            {isLoading && (
              <div className="flex w-full mb-6 justify-start">
                <div className="flex gap-3 max-w-[85%] md:max-w-[75%] flex-row">
                  <div className="shrink-0 mt-1">
                    <div className="w-8 h-8 rounded-full bg-emerald-600 flex items-center justify-center text-white">
                      <Bot size={18} />
                    </div>
                  </div>
                  <div className="flex flex-col min-w-0 items-start">
                    <span className="text-xs text-gray-500 dark:text-gray-400 mb-1 px-1">FiscalGPT</span>
                    <div className="px-4 py-4 shadow-sm bg-white dark:bg-dark-panel border border-gray-200 dark:border-dark-border rounded-2xl rounded-tl-sm flex items-center space-x-1.5 h-11">
                      <motion.div animate={{ y: [0, -4, 0] }} transition={{ repeat: Infinity, duration: 0.6, delay: 0 }} className="w-2 h-2 bg-gray-400 rounded-full" />
                      <motion.div animate={{ y: [0, -4, 0] }} transition={{ repeat: Infinity, duration: 0.6, delay: 0.2 }} className="w-2 h-2 bg-gray-400 rounded-full" />
                      <motion.div animate={{ y: [0, -4, 0] }} transition={{ repeat: Infinity, duration: 0.6, delay: 0.4 }} className="w-2 h-2 bg-gray-400 rounded-full" />
                    </div>
                  </div>
                </div>
              </div>
            )}
            <div ref={endOfMessagesRef} />
          </div>
        )}
      </div>

      {showScrollButton && messages.length > 0 && (
        <button 
          onClick={scrollToBottom}
          className="absolute bottom-28 left-1/2 -translate-x-1/2 bg-white dark:bg-dark-panel border border-gray-200 dark:border-dark-border shadow-lg p-2 rounded-full text-gray-500 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200 transition-colors z-20 flex items-center justify-center gap-1 text-xs font-medium pr-3"
        >
          <div className="w-7 h-7 rounded-full bg-gray-100 dark:bg-dark-hover flex items-center justify-center mr-1">
            <ArrowDown size={14} />
          </div>
          <span>Ir para última mensagem</span>
        </button>
      )}

      {/* Input Area */}
      <div className="absolute bottom-0 w-full bg-gradient-to-t from-white via-white to-transparent dark:from-dark-bg dark:via-dark-bg px-4 md:px-0 pb-6 pt-10 z-10">
        <div className="max-w-3xl mx-auto">
          <ChatInput />
          <p className="text-center text-xs text-gray-400 dark:text-gray-500 mt-2">
            FiscalGPT pode cometer erros. Sempre valide as informações fiscais geradas.
          </p>
        </div>
      </div>
    </div>
  );
}
