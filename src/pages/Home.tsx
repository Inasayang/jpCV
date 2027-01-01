import { useNavigate } from 'react-router-dom';
import { i18n, type Lang } from '../i18n';
import Select from '../components/Select';
import '../index.css';

const LANG_OPTIONS = [
  { value: 'zh', label: '中文' },
  { value: 'ja', label: '日本語' },
  { value: 'en', label: 'English' },
];

interface HomeProps {
  lang: Lang;
  setLang: (l: Lang) => void;
}

export default function Home({ lang, setLang }: HomeProps) {
  const navigate = useNavigate();
  const t = i18n[lang];

  return (
    <div className="home-shell">
      <div className="home-topbar">
        <div className="home-brand">
          <span className="home-brand-mark">履</span>
          <span>{t.home_title}</span>
        </div>
        <Select
          compact
          align="right"
          value={lang}
          options={LANG_OPTIONS}
          onChange={(val) => setLang(val as Lang)}
        />
      </div>

      <header className="home-header">
        <h1 className="home-title">{t.home_title}</h1>
        <p className="home-subtitle">{t.home_subtitle}</p>
      </header>

      <main className="home-main">
        <div className="home-section-label">{t.home_select_template}</div>

        <div className="template-grid">
          <button
            type="button"
            className="template-option"
            onClick={() => navigate('/editor/part-time')}
          >
            <div className="template-thumb">
              <span className="template-badge">Basic</span>
              <svg
                className="template-thumb-svg"
                width="36"
                height="36"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                <polyline points="14 2 14 8 20 8" />
                <line x1="16" y1="13" x2="8" y2="13" />
                <line x1="16" y1="17" x2="8" y2="17" />
                <polyline points="10 9 9 9 8 9" />
              </svg>
            </div>
            <div className="template-body">
              <h3 className="template-name">{t.home_template_pt}</h3>
              <p className="template-desc">{t.home_template_pt_desc}</p>
            </div>
          </button>

          <button
            type="button"
            className="template-option"
            onClick={() => navigate('/editor/jis')}
          >
            <div className="template-thumb">
              <span className="template-badge accent">JIS</span>
              <svg
                className="template-thumb-svg"
                width="36"
                height="36"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
                <line x1="3" y1="9" x2="21" y2="9" />
                <line x1="9" y1="21" x2="9" y2="9" />
              </svg>
            </div>
            <div className="template-body">
              <h3 className="template-name">{t.home_template_jis}</h3>
              <p className="template-desc">{t.home_template_jis_desc}</p>
            </div>
          </button>

          <button
            type="button"
            className="template-option"
            onClick={() => navigate('/editor/cv')}
          >
            <div className="template-thumb">
              <span className="template-badge dark">CV</span>
              <svg
                className="template-thumb-svg"
                width="36"
                height="36"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                <polyline points="14 2 14 8 20 8" />
                <line x1="16" y1="13" x2="8" y2="13" />
                <line x1="16" y1="17" x2="8" y2="17" />
                <polyline points="10 9 9 9 8 9" />
              </svg>
            </div>
            <div className="template-body">
              <h3 className="template-name">{t.home_template_cv}</h3>
              <p className="template-desc">{t.home_template_cv_desc}</p>
            </div>
          </button>
        </div>
      </main>
    </div>
  );
}
