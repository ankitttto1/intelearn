import { useState, useEffect } from 'react';

export type Language = 'english' | 'hinglish' | 'hindi';

export interface LanguageOption {
  value: Language;
  label: string;
  description: string;
}

export const languageOptions: LanguageOption[] = [
  {
    value: 'english',
    label: 'English',
    description: 'AI will communicate in English'
  },
  {
    value: 'hinglish',
    label: 'Hindi + English Mix',
    description: 'AI will mix Hindi and English naturally'
  },
  {
    value: 'hindi',
    label: 'Hindi',
    description: 'AI will communicate in Hindi'
  }
];

export function useLanguage() {
  const [language, setLanguage] = useState<Language>(() => {
    const stored = localStorage.getItem('learning-language') as Language;
    return stored || 'english';
  });

  useEffect(() => {
    localStorage.setItem('learning-language', language);
  }, [language]);

  const getLanguageOption = () => {
    return languageOptions.find(option => option.value === language) || languageOptions[0];
  };

  return { 
    language, 
    setLanguage, 
    getLanguageOption,
    languageOptions 
  };
}
