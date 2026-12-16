import { Languages } from 'lucide-react';
import { useLanguage } from '../../i18n/LanguageContext';
import type { Language } from '../../i18n/translations';

const OPTIONS: Array<{ value: Language; label: string }> = [
  { value: 'fa', label: 'فارسی' },
  { value: 'en', label: 'English' },
];

export function LanguageSwitcher() {
  const { language, setLanguage, t } = useLanguage();
  return (
    <div className="flex items-center gap-2" role="group" aria-label={t('lang.label')}>
      <Languages className="h-4 w-4 text-slate-500" aria-hidden="true" />
      <div className="inline-flex overflow-hidden rounded-lg border border-slate-300">
        {OPTIONS.map((option) => (
          <button
            key={option.value}
            type="button"
            lang={option.value}
            aria-pressed={language === option.value}
            onClick={() => setLanguage(option.value)}
            className={`px-3 py-1 text-sm transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-indigo-500 ${
              language === option.value
                ? 'bg-indigo-600 text-white'
                : 'bg-white text-slate-700 hover:bg-slate-100'
            }`}
          >
            {option.label}
          </button>
        ))}
      </div>
    </div>
  );
}
