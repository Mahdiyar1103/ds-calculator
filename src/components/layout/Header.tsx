import { Binary } from 'lucide-react';
import { NavLink } from 'react-router-dom';
import { useLanguage } from '../../i18n/LanguageContext';
import type { TranslationKey } from '../../i18n/translations';
import { LanguageSwitcher } from '../common/LanguageSwitcher';

const LINKS: Array<{ to: string; label: TranslationKey; end?: boolean }> = [
  { to: '/', label: 'nav.home', end: true },
  { to: '/array', label: 'nav.array' },
  { to: '/expression', label: 'nav.expression' },
];

export function Header() {
  const { t } = useLanguage();
  return (
    <header className="border-b border-slate-200 bg-white">
      <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-x-6 gap-y-3 px-4 py-3">
        <NavLink to="/" className="flex items-center gap-2 font-bold text-slate-900">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-600 text-white">
            <Binary className="h-5 w-5" aria-hidden="true" />
          </span>
          <span className="text-sm sm:text-base">{t('app.title')}</span>
        </NavLink>
        <LanguageSwitcher />
        <nav className="flex w-full gap-1 overflow-x-auto sm:w-auto" aria-label="Main">
          {LINKS.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.end}
              className={({ isActive }) =>
                `whitespace-nowrap rounded-lg px-3 py-1.5 text-sm font-medium transition-colors ${
                  isActive ? 'bg-indigo-50 text-indigo-700' : 'text-slate-600 hover:bg-slate-100'
                }`
              }
            >
              {t(link.label)}
            </NavLink>
          ))}
        </nav>
      </div>
    </header>
  );
}
