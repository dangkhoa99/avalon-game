import { Languages, LanguageSettings, LocalStorageKeys } from '@/constants';
import i18next from 'i18next';
import LanguageDetector from 'i18next-browser-languagedetector';
import { initReactI18next } from 'react-i18next';
import en from './locales/en.json';
import vi from './locales/vi.json';

i18next
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    resources: {
      [Languages.EN]: { translation: en },
      [Languages.VI]: { translation: vi },
    },
    supportedLngs: Languages.values(),
    nonExplicitSupportedLngs: true,
    fallbackLng: LanguageSettings.DEFAULT,
    interpolation: { escapeValue: false },
    // Locale files are flat ("a.b.c": "text"), so dots are part of the key, not nesting.
    keySeparator: false,
    detection: {
      order: ['localStorage', 'navigator'],
      lookupLocalStorage: LocalStorageKeys.LANGUAGE,
      caches: ['localStorage'],
    },
  })
  .catch(reportError);

i18next.on('languageChanged', (language) => {
  document.documentElement.lang = language;
});

document.documentElement.lang = i18next.resolvedLanguage ?? LanguageSettings.DEFAULT;

export { i18next as i18n };
