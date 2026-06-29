import { useNavigate } from 'react-router-dom';
import { i18n, type Lang } from '../i18n';
import '../index.css';

interface HomeProps {
  lang: Lang;
  setLang: (l: Lang) => void;
}

export default function Home({ lang, setLang }: HomeProps) {
  const navigate = useNavigate();
  const t = i18n[lang];

  return (
    <div style={{ height: '100vh', overflowY: 'auto', background: '#f8fafc', padding: '40px 20px', fontFamily: 'system-ui, sans-serif' }}>
      
      {/* Header with Language Switch */}
      <div style={{ display: 'flex', justifyContent: 'flex-end', maxWidth: '1000px', margin: '0 auto', marginBottom: '20px' }}>
        <select className="form-input" style={{ width: 'auto', padding: '0.5rem', border: '1px solid #cbd5e1', borderRadius: '6px' }} value={lang} onChange={(e) => setLang(e.target.value as Lang)}>
          <option value="zh">中文</option>
          <option value="ja">日本語</option>
          <option value="en">English</option>
        </select>
      </div>

      <header style={{ maxWidth: '1000px', margin: '0 auto 40px auto', textAlign: 'center' }}>
        <h1 style={{ fontSize: '3rem', fontWeight: '800', color: '#1e293b', marginBottom: '16px' }}>
          {t.home_title}
        </h1>
        <p style={{ fontSize: '1.2rem', color: '#64748b', maxWidth: '600px', margin: '0 auto' }}>
          {t.home_subtitle}
        </p>
      </header>

      <main style={{ maxWidth: '1000px', margin: '0 auto' }}>
        <h2 style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#334155', borderBottom: '2px solid #e2e8f0', paddingBottom: '12px', marginBottom: '32px' }}>
          {t.home_select_template}
        </h2>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: '24px' }}>
          
          {/* アルバイト履歴書 Card */}
          <div 
            onClick={() => navigate('/editor/part-time')}
            style={{
              background: '#fff',
              borderRadius: '12px',
              border: '1px solid #e2e8f0',
              overflow: 'hidden',
              cursor: 'pointer',
              boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)',
              transition: 'transform 0.2s, box-shadow 0.2s',
              display: 'flex',
              flexDirection: 'column'
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.transform = 'translateY(-4px)';
              e.currentTarget.style.boxShadow = '0 10px 15px -3px rgb(0 0 0 / 0.1)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = 'translateY(0)';
              e.currentTarget.style.boxShadow = '0 4px 6px -1px rgb(0 0 0 / 0.1)';
            }}
          >
            {/* Thumbnail Placeholder */}
            <div style={{ height: '160px', background: '#f1f5f9', display: 'flex', alignItems: 'center', justifyContent: 'center', borderBottom: '1px solid #e2e8f0' }}>
              <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="#94a3b8" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
                <polyline points="14 2 14 8 20 8"></polyline>
                <line x1="16" y1="13" x2="8" y2="13"></line>
                <line x1="16" y1="17" x2="8" y2="17"></line>
                <polyline points="10 9 9 9 8 9"></polyline>
              </svg>
            </div>
            
            <div style={{ padding: '24px' }}>
              <h3 style={{ fontSize: '1.25rem', fontWeight: 'bold', color: '#0f172a', marginBottom: '8px', margin: '0' }}>
                {t.home_template_pt}
              </h3>
              <p style={{ color: '#64748b', fontSize: '0.95rem', margin: '8px 0 0 0', lineHeight: '1.5' }}>
                {t.home_template_pt_desc}
              </p>
            </div>
          </div>

          {/* 転職履歴書 JIS規格 Card */}
          <div 
            onClick={() => navigate('/editor/jis')}
            style={{
              background: '#fff',
              borderRadius: '12px',
              border: '1px solid #e2e8f0',
              overflow: 'hidden',
              cursor: 'pointer',
              boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)',
              transition: 'transform 0.2s, box-shadow 0.2s',
              display: 'flex',
              flexDirection: 'column'
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.transform = 'translateY(-4px)';
              e.currentTarget.style.boxShadow = '0 10px 15px -3px rgb(0 0 0 / 0.1)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = 'translateY(0)';
              e.currentTarget.style.boxShadow = '0 4px 6px -1px rgb(0 0 0 / 0.1)';
            }}
          >
            {/* Thumbnail Placeholder */}
            <div style={{ height: '160px', background: '#f8fafc', display: 'flex', alignItems: 'center', justifyContent: 'center', borderBottom: '1px solid #e2e8f0', position: 'relative' }}>
              <div style={{ position: 'absolute', top: '16px', right: '16px', background: '#3b82f6', color: '#fff', padding: '4px 8px', borderRadius: '4px', fontSize: '12px', fontWeight: 'bold' }}>
                JIS
              </div>
              <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="#64748b" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                <rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect>
                <line x1="3" y1="9" x2="21" y2="9"></line>
                <line x1="9" y1="21" x2="9" y2="9"></line>
              </svg>
            </div>
            
            <div style={{ padding: '24px' }}>
              <h3 style={{ fontSize: '1.25rem', fontWeight: 'bold', color: '#0f172a', marginBottom: '8px', margin: '0', display: 'flex', alignItems: 'center', gap: '8px' }}>
                {t.home_template_jis}
              </h3>
              <p style={{ color: '#64748b', fontSize: '0.95rem', margin: '8px 0 0 0', lineHeight: '1.5' }}>
                {t.home_template_jis_desc}
              </p>
            </div>
          </div>

          {/* 職務経歴書 編年体式 Card */}
          <div 
            onClick={() => navigate('/editor/cv')}
            style={{
              background: '#fff',
              borderRadius: '12px',
              border: '1px solid #e2e8f0',
              overflow: 'hidden',
              cursor: 'pointer',
              boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)',
              transition: 'transform 0.2s, box-shadow 0.2s',
              display: 'flex',
              flexDirection: 'column'
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.transform = 'translateY(-4px)';
              e.currentTarget.style.boxShadow = '0 10px 15px -3px rgb(0 0 0 / 0.1)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = 'translateY(0)';
              e.currentTarget.style.boxShadow = '0 4px 6px -1px rgb(0 0 0 / 0.1)';
            }}
          >
            <div style={{ height: '160px', background: '#f8fafc', display: 'flex', alignItems: 'center', justifyContent: 'center', borderBottom: '1px solid #e2e8f0', position: 'relative' }}>
              <div style={{ position: 'absolute', top: '16px', right: '16px', background: '#475569', color: '#fff', padding: '4px 8px', borderRadius: '4px', fontSize: '12px', fontWeight: 'bold' }}>
                CV
              </div>
              <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="#64748b" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
                <polyline points="14 2 14 8 20 8"></polyline>
                <line x1="16" y1="13" x2="8" y2="13"></line>
                <line x1="16" y1="17" x2="8" y2="17"></line>
                <polyline points="10 9 9 9 8 9"></polyline>
              </svg>
            </div>
            
            <div style={{ padding: '24px' }}>
              <h3 style={{ fontSize: '1.25rem', fontWeight: 'bold', color: '#0f172a', marginBottom: '8px', margin: '0', display: 'flex', alignItems: 'center', gap: '8px' }}>
                {t.home_template_cv}
              </h3>
              <p style={{ color: '#64748b', fontSize: '0.95rem', margin: '8px 0 0 0', lineHeight: '1.5' }}>
                {t.home_template_cv_desc}
              </p>
            </div>
          </div>

        </div>
      </main>
    </div>
  );
}
