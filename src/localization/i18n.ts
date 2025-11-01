import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import { getLocales } from 'expo-localization';
import AsyncStorage from '@react-native-async-storage/async-storage';

import { en } from './en';
import { es } from './es';
import { hi } from './hi';
import { ta } from './ta';
import { te } from './te';

const LANGUAGE_STORAGE_KEY = 'selected_language';

const resources = {
  en: { translation: en },
  es: { translation: es },
  hi: { translation: hi },
  ta: { translation: ta },
  te: { translation: te },
};

const initI18n = async () => {
  let savedLanguage = await AsyncStorage.getItem(LANGUAGE_STORAGE_KEY);
  
  if (!savedLanguage) {
    // Get device locale
    const locales = getLocales();
    const deviceLocale = locales[0]?.languageCode || 'en';
    
    // Map device locale to supported languages
   if (deviceLocale.startsWith('hi')) {
      savedLanguage = 'hi';
    } else if (deviceLocale.startsWith('ta')) {
      savedLanguage = 'ta';
    } else if (deviceLocale.startsWith('te')) {
      savedLanguage = 'te';
    } else {
      savedLanguage = 'en';
    }
  }

  i18n.use(initReactI18next).init({
    resources,
    lng: savedLanguage,
    fallbackLng: 'en',
    debug: false,
    interpolation: {
      escapeValue: false,
    },
  });
};

export const changeLanguage = async (languageCode: string) => {
  await AsyncStorage.setItem(LANGUAGE_STORAGE_KEY, languageCode);
  i18n.changeLanguage(languageCode);
};

export const getCurrentLanguage = () => i18n.language;

export const getSupportedLanguages = () => Object.keys(resources);

export const getLanguageDisplayName = (code: string) => {
  const displayNames: { [key: string]: string } = {
    en: 'English',
    hi: 'हिन्दी',
    ta: 'தமிழ்',
    te: 'తెలుగు',
  };
  return displayNames[code] || code;
};

initI18n();

export default i18n;
