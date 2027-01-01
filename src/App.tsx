import { useState } from 'react';
import { Routes, Route, useLocation } from 'react-router-dom';
import Home from './pages/Home';
import Editor from './pages/Editor';
import { type Lang } from './i18n';

export default function App() {
  const [lang, setLang] = useState<Lang>('zh');
  const location = useLocation();

  return (
    <div key={location.pathname} className="page-enter">
      <Routes location={location}>
        <Route path="/" element={<Home lang={lang} setLang={setLang} />} />
        <Route path="/editor/:templateId" element={<Editor lang={lang} setLang={setLang} />} />
      </Routes>
    </div>
  );
}
