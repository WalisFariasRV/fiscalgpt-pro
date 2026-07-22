import React from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { vscDarkPlus } from 'react-syntax-highlighter/dist/esm/styles/prism';
import { FileText, User, Bot } from 'lucide-react';
import { Message } from '../types';
import { useAuth } from '../context/AuthContext';
import { clsx } from 'clsx';

export default function MessageBubble({ message }: { message: Message }) {
  const isUser = message.role === 'user';
  const { user } = useAuth();

  return (
    <div className={clsx("flex w-full mb-6", isUser ? "justify-end" : "justify-start")}>
      <div className={clsx("flex gap-3 max-w-[85%] md:max-w-[75%]", isUser ? "flex-row-reverse" : "flex-row")}>
        
        {/* Avatar */}
        <div className="shrink-0 mt-1">
          {isUser ? (
            user?.photoURL ? (
              <img src={user.photoURL} alt="User" className="w-8 h-8 rounded-full" />
            ) : (
              <div className="w-8 h-8 rounded-full bg-brand-600 flex items-center justify-center text-white">
                <User size={16} />
              </div>
            )
          ) : (
            <div className="w-8 h-8 rounded-full bg-emerald-600 flex items-center justify-center text-white">
              <Bot size={18} />
            </div>
          )}
        </div>

        {/* Content Container */}
        <div className={clsx("flex flex-col min-w-0", isUser ? "items-end" : "items-start")}>
          <span className="text-xs text-gray-500 dark:text-gray-400 mb-1 px-1">
            {isUser ? (user?.displayName || 'Você') : 'FiscalGPT'}
          </span>

          {/* Bubble Box */}
          <div className={clsx(
            "px-4 py-3 shadow-sm text-[15px] leading-relaxed break-words",
            isUser 
              ? "bg-brand-600 text-white rounded-2xl rounded-tr-sm" 
              : "bg-white dark:bg-dark-panel border border-gray-200 dark:border-dark-border text-gray-800 dark:text-gray-200 rounded-2xl rounded-tl-sm"
          )}>
            
            {message.fileName && (
              <div className={clsx(
                "flex items-center gap-2 p-2.5 rounded-lg border w-fit mb-3",
                isUser ? "bg-white/20 border-white/20 text-white" : "border-gray-200 dark:border-dark-border bg-gray-50 dark:bg-dark-hover text-gray-700 dark:text-gray-300"
              )}>
                <FileText size={16} className={isUser ? "text-white" : "text-gray-500"} />
                <span className="font-medium text-sm truncate">{message.fileName}</span>
              </div>
            )}

            <div className={clsx("prose prose-sm md:prose-base max-w-none", isUser ? "prose-invert text-white" : "dark:prose-invert")}>
              <ReactMarkdown
                remarkPlugins={[remarkGfm]}
                components={{
                  code({ node, inline, className, children, ...props }: any) {
                    const match = /language-(\w+)/.exec(className || '');
                    return !inline && match ? (
                      <div className="rounded-md overflow-hidden my-4 border border-gray-200 dark:border-gray-700">
                        <div className="bg-gray-800 text-gray-300 text-xs px-4 py-1.5 flex justify-between items-center">
                          <span>{match[1]}</span>
                        </div>
                        <SyntaxHighlighter
                          style={vscDarkPlus}
                          language={match[1]}
                          PreTag="div"
                          customStyle={{ margin: 0, borderRadius: 0 }}
                          {...props}
                        >
                          {String(children).replace(/\n$/, '')}
                        </SyntaxHighlighter>
                      </div>
                    ) : (
                      <code className={clsx("px-1.5 py-0.5 rounded-md text-sm font-mono", isUser ? "bg-white/20 text-white" : "bg-gray-100 dark:bg-gray-800 text-brand-600 dark:text-brand-400")} {...props}>
                        {children}
                      </code>
                    );
                  },
                  table({ children }) {
                    return <div className="overflow-x-auto my-4"><table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700 border border-gray-200 dark:border-gray-700 rounded-lg">{children}</table></div>;
                  },
                  th({ children }) {
                    return <th className="bg-gray-50 dark:bg-gray-800/50 px-4 py-2 text-left text-sm font-semibold">{children}</th>;
                  },
                  td({ children }) {
                    return <td className="px-4 py-2 text-sm border-t border-gray-200 dark:border-gray-700">{children}</td>;
                  },
                  p({ children }) {
                    return <p className={isUser ? "text-white" : ""}>{children}</p>;
                  }
                }}
              >
                {message.content}
              </ReactMarkdown>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
