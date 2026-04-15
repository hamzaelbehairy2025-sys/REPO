import { getRequestConfig } from 'next-intl/server';
import { notFound } from 'next/navigation';

export const locales = [
  'en', 'es', 'fr', 'de', 'pt', 'it', 'ru', 'zh', 'ja', 'ko',
  'ar', 'hi', 'tr', 'pl', 'nl', 'sv', 'da', 'no', 'fi', 'cs',
  'ro', 'hu', 'el', 'uk', 'id', 'ms', 'th', 'vi', 'fa', 'he',
];

export const localeNames: Record<string, string> = {
  en: 'English',      es: 'Español',      fr: 'Français',
  de: 'Deutsch',      pt: 'Português',    it: 'Italiano',
  ru: 'Русский',      zh: '中文',          ja: '日本語',
  ko: '한국어',        ar: 'العربية',      hi: 'हिन्दी',
  tr: 'Türkçe',       pl: 'Polski',       nl: 'Nederlands',
  sv: 'Svenska',      da: 'Dansk',        no: 'Norsk',
  fi: 'Suomi',        cs: 'Čeština',      ro: 'Română',
  hu: 'Magyar',       el: 'Ελληνικά',     uk: 'Українська',
  id: 'Bahasa Indonesia', ms: 'Bahasa Melayu', th: 'ภาษาไทย',
  vi: 'Tiếng Việt',   fa: 'فارسی',        he: 'עברית',
};

export const rtlLocales = ['ar', 'fa', 'he'];

export const defaultLocale = 'en';

export default getRequestConfig(async ({ locale }) => {
  if (!locales.includes(locale as string)) notFound();

  let messages: Record<string, any>;
  try {
    messages = (await import(`./locales/${locale}.json`)).default;
  } catch {
    messages = (await import('./locales/en.json')).default;
  }

  return { messages };
});
