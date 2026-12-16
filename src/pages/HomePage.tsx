import { ArrowLeft, ArrowRight, ArrowLeftRight, Binary, Layers } from 'lucide-react';
import type { ComponentType } from 'react';
import { Link } from 'react-router-dom';
import { useLanguage } from '../i18n/LanguageContext';
import type { TranslationKey } from '../i18n/translations';

interface ModuleCard {
  to: string;
  icon: ComponentType<{ className?: string }>;
  title: TranslationKey;
  description: TranslationKey;
  purpose: TranslationKey;
}

const MODULES: ModuleCard[] = [
  { to: '/array', icon: Layers, title: 'nav.array', description: 'home.arrayDesc', purpose: 'home.arrayPurpose' },
  {
    to: '/expression',
    icon: ArrowLeftRight,
    title: 'nav.expression',
    description: 'home.exprDesc',
    purpose: 'home.exprPurpose',
  },
];

export function HomePage() {
  const { t, dir } = useLanguage();
  const Arrow = dir === 'rtl' ? ArrowLeft : ArrowRight;

  return (
    <div>
      <div className="mb-8 text-center sm:mb-10">
        <span className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-600 text-white">
          <Binary className="h-8 w-8" aria-hidden="true" />
        </span>
        <h1 className="text-2xl font-bold sm:text-3xl">{t('app.title')}</h1>
        <p className="mx-auto mt-3 max-w-2xl leading-8 text-slate-600">{t('home.description')}</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        {MODULES.map(({ to, icon: Icon, title, description, purpose }) => (
          <Link
            key={to}
            to={to}
            className="group flex flex-col rounded-xl border border-slate-200 bg-white p-6 shadow-sm transition hover:border-indigo-300 hover:shadow-md focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
          >
            <span className="mb-4 flex h-11 w-11 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
              <Icon className="h-6 w-6" />
            </span>
            <h2 className="text-lg font-semibold">{t(title)}</h2>
            <p className="mt-2 leading-7 text-slate-600">{t(description)}</p>
            <p className="mt-2 text-sm leading-7 text-slate-500">{t(purpose)}</p>
            <span className="mt-4 inline-flex items-center gap-1 text-sm font-medium text-indigo-600">
              {t('common.open')}
              <Arrow className="h-4 w-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
            </span>
          </Link>
        ))}
      </div>
    </div>
  );
}
