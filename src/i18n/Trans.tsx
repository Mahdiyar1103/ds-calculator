import { Fragment } from 'react';
import { useLanguage, type TranslationParams } from './LanguageContext';
import { translations, type TranslationKey } from './translations';

/**
 * Renders a translated sentence. Every {placeholder} value (expressions, tokens,
 * numbers) is wrapped in a left-to-right isolate, so math never gets reordered
 * inside right-to-left Persian text.
 */
export function Trans({ k, params }: { k: TranslationKey; params?: TranslationParams }) {
  const { language } = useLanguage();
  const parts = translations[language][k].split(/(\{\w+\})/g);
  return (
    <>
      {parts.map((part, index) => {
        const match = /^\{(\w+)\}$/.exec(part);
        if (!match) return <Fragment key={index}>{part}</Fragment>;
        const value = params?.[match[1] as string];
        return (
          <bdi
            key={index}
            dir="ltr"
            className="rounded bg-slate-100 px-1 font-mono text-[0.92em] text-slate-900"
          >
            {value === undefined ? part : String(value)}
          </bdi>
        );
      })}
    </>
  );
}
