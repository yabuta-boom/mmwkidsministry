import React from 'react';
import { Globe } from 'lucide-react';
import { useLanguage } from '../LanguageContext';

export default function FloatingLanguageButton() {
  const { language, toggleLanguage } = useLanguage();

  return (
    <button
      onClick={toggleLanguage}
      className="fixed bottom-5 right-5 z-50 btn rounded-full bg-slate-900 text-white hover:bg-slate-800 border border-slate-700 shadow-pop"
      title={language === 'en' ? 'Switch to Amharic (ወደ አማርኛ ቀይር)' : 'Switch to English'}
      aria-label={language === 'en' ? 'Switch language to Amharic' : 'Switch language to English'}
    >
      <Globe className="w-4 h-4 text-amber-400" aria-hidden="true" />
      <span className="font-bold">{language === 'en' ? 'አማርኛ' : 'English'}</span>
    </button>
  );
}
