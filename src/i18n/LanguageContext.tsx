import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { DEFAULT_LANGUAGE, translations, type Language, type TranslationKey } from './translations';

export type TranslationParams = Record<string, string | number>;
type Direction = 'rtl' | 'ltr';

interface LanguageContextValue {
  language: Language;
  dir: Direction;
  setLanguage: (language: Language) => void;
  /** Plain-text translation with {placeholder} substitution. */
  t: (key: TranslationKey, params?: TranslationParams) => string;
}

const STORAGE_KEY = 'ds-calculator-language';
const LanguageContext = createContext<LanguageContextValue | null>(null);

function loadInitialLanguage(): Language {
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (saved === 'fa' || saved === 'en') return saved;
  } catch {
    /* storage may be unavailable (private mode); fall back to the default */
  }
  return DEFAULT_LANGUAGE; // Persian on the first visit
}

export function fillTemplate(template: string, params?: TranslationParams): string {
  if (!params) return template;
  return template.replace(/\{(\w+)\}/g, (match, name: string) =>
    name in params ? String(params[name]) : match,
  );
}

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguageState] = useState<Language>(loadInitialLanguage);
  const dir: Direction = language === 'fa' ? 'rtl' : 'ltr';

  // Keep <html lang dir> in sync so the whole page flips without a reload.
  useEffect(() => {
    document.documentElement.lang = language;
    document.documentElement.dir = dir;
    document.title = translations[language]['app.title'];
  }, [language, dir]);

  const setLanguage = useCallback((next: Language) => {
    setLanguageState(next);
    try {
      window.localStorage.setItem(STORAGE_KEY, next);
    } catch {
      /* ignore */
    }
  }, []);

  const t = useCallback(
    (key: TranslationKey, params?: TranslationParams) =>
      fillTemplate(translations[language][key], params),
    [language],
  );

  const value = useMemo(() => ({ language, dir, setLanguage, t }), [language, dir, setLanguage, t]);
  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useLanguage(): LanguageContextValue {
  const context = useContext(LanguageContext);
  if (!context) throw new Error('useLanguage must be used inside <LanguageProvider>');
  return context;
}
