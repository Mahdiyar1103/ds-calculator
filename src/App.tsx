import { BrowserRouter, Link, Route, Routes } from 'react-router-dom';
import { MainLayout } from './components/layout/MainLayout';
import { LanguageProvider, useLanguage } from './i18n/LanguageContext';
import { ArrayCalculatorPage } from './pages/ArrayCalculatorPage';
import { ExpressionConverterPage } from './pages/ExpressionConverterPage';
import { HomePage } from './pages/HomePage';

function NotFound() {
  const { t } = useLanguage();
  return (
    <div className="py-16 text-center">
      <h1 className="text-xl font-bold">{t('common.notFound')}</h1>
      <Link to="/" className="mt-4 inline-block text-indigo-600 hover:underline">
        {t('common.backHome')}
      </Link>
    </div>
  );
}

export default function App() {
  return (
    <LanguageProvider>
      <BrowserRouter>
        <Routes>
          <Route element={<MainLayout />}>
            <Route index element={<HomePage />} />
            <Route path="array" element={<ArrayCalculatorPage />} />
            <Route path="expression" element={<ExpressionConverterPage />} />
            <Route path="*" element={<NotFound />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </LanguageProvider>
  );
}
