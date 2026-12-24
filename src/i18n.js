import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';

import hy from './locales/hy.json';
import en from './locales/en.json';
import ru from './locales/ru.json';

const savedLang = localStorage.getItem('harsaniq_lang') || 'hy';

i18n.use(initReactI18next).init({
  resources: {
    hy: { translation: hy },
    en: { translation: en },
    ru: { translation: ru },
  },
  lng: savedLang,
  fallbackLng: 'hy',
  interpolation: {
    escapeValue: false,
  },
});

i18n.on('languageChanged', (lng) => {
  localStorage.setItem('harsaniq_lang', lng);
});

export default i18n;