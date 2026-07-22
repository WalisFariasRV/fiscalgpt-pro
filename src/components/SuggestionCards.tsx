import React from 'react';
import { motion } from 'framer-motion';
import { FileText, FileSpreadsheet, HelpCircle, AlertTriangle, Search, Calculator } from 'lucide-react';
import { useChat } from '../context/ChatContext';

export default function SuggestionCards() {
  const { sendMessage, setAcceptedFileType, setInputPlaceholder, addLocalMessage } = useChat();

  const cards = [
    { icon: <FileText size={20} />, title: 'Analisar XML', action: 'xml', prompt: 'Gostaria de analisar um XML de NF-e.' },
    { icon: <FileSpreadsheet size={20} />, title: 'Analisar DANFE', action: 'danfe', prompt: 'Gostaria de analisar um documento DANFE.' },
    { icon: <HelpCircle size={20} />, title: 'Dúvida Fiscal', action: 'chat', prompt: 'Tenho uma dúvida fiscal genérica.' },
    { icon: <AlertTriangle size={20} />, title: 'Rejeições SEFAZ', action: 'chat', prompt: 'Como resolvo uma rejeição da SEFAZ?' },
    { icon: <Search size={20} />, title: 'Legislação', action: 'chat', prompt: 'Gostaria de consultar uma legislação fiscal.' },
    { icon: <Calculator size={20} />, title: 'Cálculos', action: 'chat', prompt: 'Ajuda com um cálculo tributário.' }
  ];

  const handleCardClick = (card: any) => {
    if (card.action === 'xml') {
      setAcceptedFileType('.xml');
      setInputPlaceholder('Anexe o XML da NF-e...');
      addLocalMessage('assistant', 'Por favor, faça o upload do arquivo XML da NF-e para que eu possa analisar.');
    } else if (card.action === 'danfe') {
      setAcceptedFileType('.pdf');
      setInputPlaceholder('Anexe o PDF da DANFE...');
      addLocalMessage('assistant', 'Por favor, faça o upload do arquivo PDF da DANFE para que eu possa analisar.');
    } else {
      setAcceptedFileType('*');
      setInputPlaceholder('Envie uma mensagem ao FiscalGPT...');
      sendMessage(card.prompt);
    }
  };

  const container = {
    hidden: { opacity: 0 },
    show: { opacity: 1, transition: { staggerChildren: 0.1 } }
  };

  const item = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0, transition: { type: "spring", stiffness: 300, damping: 24 } }
  };

  return (
    <motion.div 
      variants={container}
      initial="hidden"
      animate="show"
      className="grid grid-cols-2 lg:grid-cols-3 gap-3 w-full max-w-3xl mx-auto mt-8"
    >
      {cards.map((card, idx) => (
        <motion.button
          key={idx}
          variants={item}
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={() => handleCardClick(card)}
          className="flex flex-col items-start p-4 bg-white dark:bg-dark-panel border border-gray-200 dark:border-dark-border rounded-xl hover:border-brand-500 dark:hover:border-brand-500 transition-colors text-left group shadow-sm"
        >
          <div className="text-gray-500 dark:text-gray-400 group-hover:text-brand-600 dark:group-hover:text-brand-500 mb-2 transition-colors">
            {card.icon}
          </div>
          <span className="text-sm font-medium text-gray-700 dark:text-gray-300">{card.title}</span>
        </motion.button>
      ))}
    </motion.div>
  );
}
