import React, { useState, useRef, useEffect } from 'react';
import { Paperclip, ArrowUp, X, FileText } from 'lucide-react';
import { useChat } from '../context/ChatContext';

export default function ChatInput({ onSend }: { onSend?: () => void }) {
  const [text, setText] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [isDragActive, setIsDragActive] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const { sendMessage, isLoading, acceptedFileType, inputPlaceholder } = useChat();

  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      const scrollHeight = textareaRef.current.scrollHeight;
      textareaRef.current.style.height = Math.min(scrollHeight, 200) + 'px';
    }
  }, [text]);

  const handleSend = () => {
    if ((text.trim() || file) && !isLoading) {
      if (onSend) onSend();
      sendMessage(text, file || undefined);
      setText('');
      setFile(null);
      if (textareaRef.current) textareaRef.current.style.height = 'auto';
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      setFile(e.target.files[0]);
    }
  };

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') setIsDragActive(true);
    else if (e.type === 'dragleave') setIsDragActive(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      setFile(e.dataTransfer.files[0]);
    }
  };

  return (
    <div 
      className={`relative w-full bg-white dark:bg-dark-panel border ${isDragActive ? 'border-brand-500 ring-2 ring-brand-500/20' : 'border-gray-300 dark:border-dark-border'} rounded-2xl shadow-sm transition-all focus-within:border-brand-500 focus-within:ring-1 focus-within:ring-brand-500`}
      onDragEnter={handleDrag}
      onDragLeave={handleDrag}
      onDragOver={handleDrag}
      onDrop={handleDrop}
    >
      {file && (
        <div className="px-3 pt-3 pb-1">
          <div className="inline-flex items-center gap-2 bg-gray-100 dark:bg-dark-hover px-3 py-1.5 rounded-lg border border-gray-200 dark:border-dark-border">
            <FileText size={16} className="text-brand-600" />
            <span className="text-sm text-gray-700 dark:text-gray-300 truncate max-w-[200px]">{file.name}</span>
            <button onClick={() => setFile(null)} className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200">
              <X size={14} />
            </button>
          </div>
        </div>
      )}

      <div className="flex items-end p-2 gap-2">
        <input type="file" ref={fileInputRef} onChange={handleFileChange} className="hidden" accept={acceptedFileType} />
        
        <button 
          onClick={() => fileInputRef.current?.click()}
          disabled={isLoading}
          title="Anexar arquivo"
          className="p-2 text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 rounded-lg transition-colors mb-0.5"
        >
          <Paperclip size={20} />
        </button>

        <textarea
          ref={textareaRef}
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={inputPlaceholder}
          className="flex-1 bg-transparent border-none outline-none resize-none max-h-[200px] min-h-[24px] py-2 text-gray-800 dark:text-gray-100 placeholder-gray-400 dark:placeholder-gray-500 text-[15px]"
          rows={1}
          disabled={isLoading}
        />

        <button 
          onClick={handleSend}
          disabled={(!text.trim() && !file) || isLoading}
          className={`p-2 rounded-lg mb-0.5 transition-colors ${
            (text.trim() || file) && !isLoading 
              ? 'bg-black dark:bg-white text-white dark:text-black hover:opacity-80' 
              : 'bg-gray-100 dark:bg-dark-hover text-gray-400 dark:text-gray-600 cursor-not-allowed'
          }`}
        >
          <ArrowUp size={20} />
        </button>
      </div>
    </div>
  );
}
