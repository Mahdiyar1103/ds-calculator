import { useLanguage } from '../../i18n/LanguageContext';
import type { Notation } from '../../types/expression';
import { Input } from '../common/Input';

/** Sample INPUTS only; results are always computed by the algorithms. */
export const EXAMPLES: Record<Notation, string[]> = {
  infix: ['A + B * C', '(A + B) * C', 'A ^ B ^ C', 'A - B - C', '((A + B) * (C - D)) / E', '12 + value * 3'],
  prefix: ['+ A * B C', '* + A B C', '^ A ^ B C', '- - A B C'],
  postfix: ['A B C * +', 'A B + C *', 'A B C ^ ^', 'A B - C -'],
};

interface ExpressionInputProps {
  value: string;
  notation: Notation;
  onChange: (value: string) => void;
  onSubmit: () => void;
}

export function ExpressionInput({ value, notation, onChange, onSubmit }: ExpressionInputProps) {
  const { t } = useLanguage();
  return (
    <div>
      <Input
        label={t('expr.input.label')}
        placeholder={t('expr.input.placeholder')}
        hint={t('expr.input.hint')}
        value={value}
        spellCheck={false}
        autoComplete="off"
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Enter') onSubmit();
        }}
      />
      <div className="mt-3 flex flex-wrap items-center gap-2">
        <span className="text-xs text-slate-500">{t('expr.examples')}:</span>
        {EXAMPLES[notation].map((example) => (
          <button
            key={example}
            type="button"
            dir="ltr"
            onClick={() => onChange(example)}
            className="math rounded-full border border-slate-300 bg-white px-3 py-1 text-xs text-slate-700 hover:border-indigo-400 hover:bg-indigo-50"
          >
            {example}
          </button>
        ))}
      </div>
    </div>
  );
}
