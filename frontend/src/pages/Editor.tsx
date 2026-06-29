import { useState, useRef } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { i18n, type Lang } from '../i18n';
import '../index.css';

// types
type HistoryItem = { year: string; month: string; text: string };
type LicenseItem = {
  id: string;
  yearMonth: string;
  name: string;
  isExpanded: boolean;
};
type EducationItem = {
  id: string;
  startYearMonth: string; // YYYY-MM
  endYearMonth: string; // YYYY-MM
  status: string; // '卒業' | '卒業見込み' | '中退' | ''
  school: string;
  faculty: string;
  department: string;
  isExpanded: boolean;
};
type WorkHistoryItem = {
  id: string;
  startYearMonth: string;
  endYearMonth: string;
  isCurrent: boolean;
  company: string;
  position: string;
  leaveReason: string;
  additionalInfo: string;
  isExpanded: boolean;
};

interface ResumeData {
  date: string;
  photoBase64: string;
  nameKanji: string;
  nameFurigana: string;
  birthYear: string;
  birthMonth: string;
  birthDay: string;
  age: string;
  gender: string;
  nationality: string;
  postalCode: string;
  address: string;
  addressFuri: string;
  phone: string;
  email: string;
  educations: EducationItem[];
  workHistories: WorkHistoryItem[];
  licenses: LicenseItem[];
  motivation: string;
  commuteTime: string;
  dependents: string;
  spouse: boolean;
  spouseSupport: boolean;
  requests: string;
  cvSummary: string;
  cvSkills: string;
  cvHistory: string;
}

const defaultData: ResumeData = {
  date: '2026年6月26日',
  photoBase64: '',
  nameKanji: '佐藤 健',
  nameFurigana: 'さとう けん',
  birthYear: '1985',
  birthMonth: '10',
  birthDay: '4',
  age: '40',
  gender: '男',
  nationality: '日本',
  postalCode: '060-0042',
  address: '北海道札幌市中央区大通西5丁目7-1',
  addressFuri: 'ほっかいどうさっぽろしちゅうおうくおおどおりにし',
  phone: '090-1234-5678',
  email: 'rei.sato@example.jp',
  educations: [{ 
    id: crypto.randomUUID(), 
    startYearMonth: '2007-04', 
    endYearMonth: '2011-03', 
    status: '卒業', 
    school: '東京大学', 
    faculty: '経済学部', 
    department: '国際経済学科',
    isExpanded: true 
  }],
  workHistories: [{
    id: crypto.randomUUID(),
    startYearMonth: '',
    endYearMonth: '',
    isCurrent: false,
    company: '',
    position: '',
    leaveReason: '',
    additionalInfo: '',
    isExpanded: true
  }],
  licenses: [{
    id: crypto.randomUUID(),
    yearMonth: '',
    name: '',
    isExpanded: true
  }],
  motivation: '',
  commuteTime: '約  時間  分',
  dependents: '0',
  spouse: false,
  spouseSupport: false,
  requests: '特になし',
  cvSummary: '',
  cvSkills: '',
  cvHistory: '',
};

interface EditorProps {
  lang: Lang;
  setLang: (l: Lang) => void;
}

export default function Editor({ lang, setLang }: EditorProps) {
  const navigate = useNavigate();
  const { templateId } = useParams<{ templateId: string }>();
  const t = i18n[lang];

  const STEPS = templateId === 'cv' 
    ? [
        t.step_basic,
        t.step_cv_summary,
        t.step_cv_skills,
        t.step_cv_history
      ]
    : [
        t.step_basic,
        t.step_edu,
        t.step_work,
        t.step_license,
        t.step_motivation,
        t.step_requests
      ];

  const [currentStep, setCurrentStep] = useState(0);
  const [isGeneratingPdf, setIsGeneratingPdf] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const pdfInputRef = useRef<HTMLInputElement>(null);

  // Helper component for Year/Month selection
  const YearMonthSelector = ({ value, onChange, disabled }: { value: string, onChange: (v: string) => void, disabled?: boolean }) => {
    const currentYear = new Date().getFullYear();
    const years = Array.from({length: 100}, (_, i) => currentYear + 10 - i);
    const months = Array.from({length: 12}, (_, i) => i + 1);
    
    const [year, month] = value ? value.split('-') : ['', ''];

    const handleYearChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
      const newYear = e.target.value;
      if (newYear && month) onChange(`${newYear}-${month.padStart(2, '0')}`);
      else if (newYear) onChange(`${newYear}-01`);
      else onChange('');
    };

    const handleMonthChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
      const newMonth = e.target.value;
      if (year && newMonth) onChange(`${year}-${newMonth.padStart(2, '0')}`);
      else if (newMonth) onChange(`${currentYear}-${newMonth.padStart(2, '0')}`);
      else if (!newMonth && !year) onChange('');
    };

    return (
      <div style={{ display: 'flex', gap: '0.5rem' }}>
        <select className="card-input" style={{ flex: 1 }} value={year} onChange={handleYearChange} disabled={disabled}>
          <option value="">{t.select_year}</option>
          {years.map(y => <option key={y} value={y}>{y}{t.basic_y}</option>)}
        </select>
        <select className="card-input" style={{ flex: 1 }} value={month ? parseInt(month).toString() : ''} onChange={handleMonthChange} disabled={disabled}>
          <option value="">{t.select_month}</option>
          {months.map(m => <option key={m} value={m}>{m}{t.basic_m}</option>)}
        </select>
      </div>
    );
  };

  const [data, setData] = useState<ResumeData>(defaultData);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    const checked = (e.target as HTMLInputElement).checked;
    setData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
  };

  const handleListChange = (listName: 'workHistories' | 'licenses' | 'educations', index: number, field: string, value: string | boolean) => {
    setData((prev) => {
      const newList = [...prev[listName]] as any;
      newList[index] = { ...newList[index], [field]: value };
      return { ...prev, [listName]: newList };
    });
  };

  const addLicenseItem = () => {
    setData((prev) => ({
      ...prev,
      licenses: [...prev.licenses, {
        id: crypto.randomUUID(),
        yearMonth: '',
        name: '',
        isExpanded: true
      }],
    }));
  };

  const addEducationItem = () => {
    setData((prev) => ({
      ...prev,
      educations: [...prev.educations, { 
        id: crypto.randomUUID(), 
        startYearMonth: '', 
        endYearMonth: '', 
        status: '', 
        school: '', 
        faculty: '', 
        department: '',
        isExpanded: true 
      }],
    }));
  };

  const addWorkHistoryItem = () => {
    setData((prev) => ({
      ...prev,
      workHistories: [...prev.workHistories, {
        id: crypto.randomUUID(),
        startYearMonth: '',
        endYearMonth: '',
        isCurrent: false,
        company: '',
        position: '',
        leaveReason: '',
        additionalInfo: '',
        isExpanded: true
      }],
    }));
  };

  const removeListItem = (listName: 'educations' | 'workHistories' | 'licenses', index: number) => {
    setData((prev) => {
      const newList = [...prev[listName]];
      newList.splice(index, 1);
      return { ...prev, [listName]: newList };
    });
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    
    const reader = new FileReader();
    reader.onload = (event) => {
      setData(prev => ({ ...prev, photoBase64: event.target?.result as string }));
    };
    reader.readAsDataURL(file);
  };

  const parseYearMonth = (str: string) => {
    if (!str) return { year: '', month: '' };
    const match = str.match(/(\d{4})[年\-\/]\s*(\d{1,2})(月)?/);
    if (match) {
      return { year: match[1], month: match[2] };
    }
    return { year: '', month: '' };
  };

  const handlePdfUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const formData = new FormData();
    formData.append('pdf', file);

    try {
      const response = await fetch('/api/resume/parse', {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        throw new Error(await response.text());
      }

      let parsedData = await response.json();
      if (parsedData.rawData) {
        parsedData = parsedData.rawData;
      }
      
      // Ensure all lists exist
      parsedData.educations = parsedData.educations || [];
      parsedData.workHistories = parsedData.workHistories || [];
      parsedData.licenses = parsedData.licenses || [];
      
      setData(parsedData);
      alert('PDF解析成功！(PDF parsing successful)');
    } catch (err) {
      alert('解析失败 (Parse failed): ' + err);
    } finally {
      e.target.value = '';
    }
  };

  const handleDownload = async (type: 'pdf') => {
    setIsGeneratingPdf(true);

    try {
      const parsedEducations = data.educations
        .filter(e => e.startYearMonth || e.school)
        .flatMap(e => {
          const startYM = parseYearMonth(e.startYearMonth);
          const endYM = parseYearMonth(e.endYearMonth);
          const items = [];
          
          if (startYM.year && e.school) {
            items.push({ 
              year: startYM.year, 
              month: startYM.month, 
              text: `${e.school}${e.faculty ? '　' + e.faculty : ''}${e.department ? '　' + e.department : ''}　入学` 
            });
          }
          if (endYM.year && e.status) {
            items.push({ 
              year: endYM.year, 
              month: endYM.month, 
              text: `${e.school}${e.faculty ? '　' + e.faculty : ''}${e.department ? '　' + e.department : ''}　${e.status}` 
            });
          }
          return items;
        });

      const parsedWorkHistories = data.workHistories
        .filter(w => w.startYearMonth || w.company)
        .flatMap(w => {
          const startYM = parseYearMonth(w.startYearMonth);
          const endYM = parseYearMonth(w.endYearMonth);
          const items = [];
          
          if (startYM.year && w.company) {
            items.push({ 
              year: startYM.year, 
              month: startYM.month, 
              text: `${w.company}` + (w.position ? `　${w.position}` : '') + `　入社`
            });
          }
          if (w.additionalInfo) {
            items.push({ year: '', month: '', text: w.additionalInfo });
          }
          if (w.isCurrent) {
            items.push({ year: '', month: '', text: '現在に至る' });
          } else if (endYM.year) {
            items.push({ 
              year: endYM.year, 
              month: endYM.month, 
              text: `${w.company}` + (w.leaveReason ? `　${w.leaveReason}` : '') + `　退社`
            });
          }
          return items;
        });

      const combinedHistories = [
        ...(parsedEducations.length > 0 ? [{ year: '', month: '', text: '学歴' }] : []),
        ...parsedEducations,
        ...(parsedWorkHistories.length > 0 ? [{ year: '', month: '', text: '職歴' }] : []),
        ...parsedWorkHistories
      ].filter(h => h.year || h.month || h.text);

      const parsedLicenses = data.licenses
        .filter(l => l.yearMonth && l.name)
        .map(l => {
          const [y, m] = l.yearMonth.split('-');
          return { year: y, month: parseInt(m).toString(), text: l.name };
        });

      const payload = {
        ...data,
        templateId: templateId,
        rawData: data,
        histories: combinedHistories,
        licenses: parsedLicenses
      };

      const response = await fetch(`/api/resume/${type}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (!response.ok) throw new Error(`Server returned ${response.status}`);

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `resume.${type}`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      alert(`Error generating ${type}: ` + err);
    } finally {
      setIsGeneratingPdf(false);
    }
  };

  const renderStepContent = () => {
    if (templateId === 'cv') {
      switch (currentStep) {
        case 0:
          return (
            <>
              <h2 className="form-title">{t.step_basic}</h2>
              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">{t.basic_date}</label>
                  <input className="form-input" name="date" value={data.date} onChange={handleInputChange} />
                </div>
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">{t.basic_name}</label>
                  <input className="form-input" name="nameKanji" value={data.nameKanji} onChange={handleInputChange} />
                </div>
              </div>
            </>
          );
        case 1:
          return (
            <>
              <h2 className="form-title">{t.step_cv_summary}</h2>
              <div className="form-group">
                <textarea className="form-input" name="cvSummary" value={data.cvSummary} onChange={handleInputChange} rows={10} style={{ resize: 'vertical' }} />
              </div>
            </>
          );
        case 2:
          return (
            <>
              <h2 className="form-title">{t.step_cv_skills}</h2>
              <div className="form-group">
                <textarea className="form-input" name="cvSkills" value={data.cvSkills} onChange={handleInputChange} rows={10} style={{ resize: 'vertical' }} />
              </div>
            </>
          );
        case 3:
          return (
            <>
              <h2 className="form-title">{t.step_cv_history}</h2>
              <div className="form-group">
                <textarea className="form-input" name="cvHistory" value={data.cvHistory} onChange={handleInputChange} rows={15} style={{ resize: 'vertical' }} />
              </div>
            </>
          );
        default: return null;
      }
    }

    switch (currentStep) {
      case 0:
        return (
          <>
            <h2 className="form-title">{t.step_basic}</h2>
            <p className="form-description">{t.basic_desc}</p>
            
            <div className="form-row">
              <div className="form-group">
                <label className="form-label">{t.basic_name}</label>
                <input className="form-input" name="nameKanji" value={data.nameKanji} onChange={handleInputChange} />
              </div>
              <div className="form-group">
                <label className="form-label">{t.basic_furi}</label>
                <input className="form-input" name="nameFurigana" value={data.nameFurigana} onChange={handleInputChange} />
              </div>
            </div>

            <div className="form-row">
              <div className="form-group" style={{ display: 'flex', gap: '0.5rem' }}>
                <div style={{ flex: 1 }}>
                  <label className="form-label">{t.basic_y}</label>
                  <input className="form-input" name="birthYear" value={data.birthYear} onChange={handleInputChange} />
                </div>
                <div style={{ flex: 1 }}>
                  <label className="form-label">{t.basic_m}</label>
                  <input className="form-input" name="birthMonth" value={data.birthMonth} onChange={handleInputChange} />
                </div>
                <div style={{ flex: 1 }}>
                  <label className="form-label">{t.basic_d}</label>
                  <input className="form-input" name="birthDay" value={data.birthDay} onChange={handleInputChange} />
                </div>
              </div>
              <div className="form-group" style={{ display: 'flex', gap: '0.5rem' }}>
                <div style={{ flex: 1 }}>
                  <label className="form-label">{t.basic_age}</label>
                  <input className="form-input" name="age" value={data.age} onChange={handleInputChange} />
                </div>
                <div style={{ flex: 1 }}>
                  <label className="form-label">{t.basic_gender}</label>
                  <select className="form-input" name="gender" value={data.gender} onChange={handleInputChange}>
                    <option value="男">{t.gender_m}</option>
                    <option value="女">{t.gender_f}</option>
                    <option value="その他">{t.gender_o}</option>
                  </select>
                </div>
                <div style={{ flex: 1 }}>
                  <label className="form-label">{t.basic_nat}</label>
                  <input className="form-input" name="nationality" value={data.nationality} onChange={handleInputChange} />
                </div>
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label className="form-label">{t.basic_phone}</label>
                <input className="form-input" name="phone" value={data.phone} onChange={handleInputChange} />
              </div>
              <div className="form-group">
                <label className="form-label">{t.basic_email}</label>
                <input className="form-input" name="email" value={data.email} onChange={handleInputChange} />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">{t.basic_zip}</label>
              <input className="form-input" name="postalCode" value={data.postalCode} onChange={handleInputChange} />
            </div>

            <div className="form-group">
              <label className="form-label">{t.basic_addr_furi}</label>
              <input className="form-input" name="addressFuri" value={data.addressFuri} onChange={handleInputChange} />
            </div>

            <div className="form-group">
              <label className="form-label">{t.basic_addr}</label>
              <input className="form-input" name="address" value={data.address} onChange={handleInputChange} />
            </div>

            <div className="form-row">
              <div className="form-group">
                <label className="form-label">{t.basic_date}</label>
                <input className="form-input" name="date" value={data.date} onChange={handleInputChange} />
              </div>
              <div className="form-group">
                <label className="form-label">{t.basic_photo}</label>
                <input type="file" ref={fileInputRef} onChange={handlePhotoUpload} accept="image/*" style={{display: 'none'}} />
                <button type="button" className="btn btn-secondary" style={{width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem'}} onClick={() => fileInputRef.current?.click()}>
                  {t.basic_photo_btn}
                </button>
              </div>
            </div>
          </>
        );
      case 1:
        return (
          <>
            <h2 className="form-title">{t.step_edu}</h2>
            <p className="form-description">{t.edu_desc}</p>
            {data.educations.map((item, index) => (
              <div key={item.id} className="education-card">
                <div className="education-header" onClick={() => handleListChange('educations', index, 'isExpanded', !item.isExpanded)}>
                  <div className="education-summary">
                    <div className="education-school">{item.school || t.edu_school_empty} {item.faculty}</div>
                    <div className="education-dates">
                      {item.startYearMonth ? item.startYearMonth.replace('-', t.basic_y) + t.basic_m : ''} ～ {item.endYearMonth ? item.endYearMonth.replace('-', t.basic_y) + t.basic_m : ''}
                    </div>
                  </div>
                  <div className="education-actions">
                    <button type="button" className="icon-btn" onClick={(e) => { e.stopPropagation(); handleListChange('educations', index, 'isExpanded', !item.isExpanded); }}>
                      {item.isExpanded ? '▲' : '▼'}
                    </button>
                    <button type="button" className="icon-btn delete" onClick={(e) => { e.stopPropagation(); removeListItem('educations', index); }}>
                      🗑️
                    </button>
                  </div>
                </div>

                {item.isExpanded && (
                  <div className="education-body">
                    <div className="form-row">
                      <div className="form-group">
                        <label className="form-label">{t.edu_start}</label>
                        <YearMonthSelector value={item.startYearMonth} onChange={(v) => handleListChange('educations', index, 'startYearMonth', v)} />
                      </div>
                      <div className="form-group">
                        <label className="form-label">{t.edu_end}</label>
                        <YearMonthSelector value={item.endYearMonth} onChange={(v) => handleListChange('educations', index, 'endYearMonth', v)} />
                      </div>
                      <div className="form-group">
                        <label className="form-label">{t.edu_status}</label>
                        <select className="card-input" value={item.status} onChange={(e) => handleListChange('educations', index, 'status', e.target.value)}>
                          <option value="">{t.edu_status_select}</option>
                          <option value="卒業">{t.edu_status_grad}</option>
                          <option value="卒業見込み">{t.edu_status_exp}</option>
                          <option value="中退">{t.edu_status_drop}</option>
                          <option value="修了">{t.edu_status_comp}</option>
                        </select>
                      </div>
                    </div>
                    <div className="form-group">
                      <label className="form-label">{t.edu_school}</label>
                      <input className="card-input" placeholder={t.edu_school_ph} value={item.school} onChange={(e) => handleListChange('educations', index, 'school', e.target.value)} />
                    </div>
                    <div className="form-row">
                      <div className="form-group">
                        <label className="form-label">{t.edu_faculty}</label>
                        <input className="card-input" placeholder={t.edu_faculty_ph} value={item.faculty} onChange={(e) => handleListChange('educations', index, 'faculty', e.target.value)} />
                      </div>
                      <div className="form-group">
                        <label className="form-label">{t.edu_dept}</label>
                        <input className="card-input" placeholder={t.edu_dept_ph} value={item.department} onChange={(e) => handleListChange('educations', index, 'department', e.target.value)} />
                      </div>
                    </div>
                  </div>
                )}
              </div>
            ))}
            <button type="button" className="add-link-btn" onClick={addEducationItem}>{t.edu_add}</button>
          </>
        );
      case 2:
        return (
          <>
            <h2 className="form-title">{t.step_work}</h2>
            <p className="form-description">{t.work_desc}</p>
            {data.workHistories.map((item, index) => (
              <div key={item.id} className="education-card">
                <div className="education-header" onClick={() => handleListChange('workHistories', index, 'isExpanded', !item.isExpanded)}>
                  <div className="education-summary">
                    <div className="education-school">{item.company || t.work_company_empty} {item.position}</div>
                    <div className="education-dates">
                      {item.startYearMonth ? item.startYearMonth.replace('-', t.basic_y) + t.basic_m : ''} ～ {item.isCurrent ? '現在' : (item.endYearMonth ? item.endYearMonth.replace('-', t.basic_y) + t.basic_m : '')}
                    </div>
                  </div>
                  <div className="education-actions">
                    <button type="button" className="icon-btn" onClick={(e) => { e.stopPropagation(); handleListChange('workHistories', index, 'isExpanded', !item.isExpanded); }}>
                      {item.isExpanded ? '▲' : '▼'}
                    </button>
                    <button type="button" className="icon-btn delete" onClick={(e) => { e.stopPropagation(); removeListItem('workHistories', index); }}>
                      🗑️
                    </button>
                  </div>
                </div>

                {item.isExpanded && (
                  <div className="education-body">
                    <div className="form-row">
                      <div className="form-group">
                        <label className="form-label">{t.work_start}</label>
                        <YearMonthSelector value={item.startYearMonth} onChange={(v) => handleListChange('workHistories', index, 'startYearMonth', v)} />
                      </div>
                      <div className="form-group">
                        <label className="form-label">{t.work_end}</label>
                        <YearMonthSelector value={item.endYearMonth} disabled={item.isCurrent} onChange={(v) => handleListChange('workHistories', index, 'endYearMonth', v)} />
                        <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginTop: '0.5rem', fontSize: '0.9rem' }}>
                          <input type="checkbox" checked={item.isCurrent} onChange={(e) => handleListChange('workHistories', index, 'isCurrent', e.target.checked)} />
                          {t.work_current}
                        </label>
                      </div>
                    </div>
                    <div className="form-group">
                      <label className="form-label">{t.work_company}</label>
                      <input className="card-input" placeholder={t.work_company_ph} value={item.company} onChange={(e) => handleListChange('workHistories', index, 'company', e.target.value)} />
                    </div>
                    <div className="form-row">
                      <div className="form-group">
                        <label className="form-label">{t.work_position}</label>
                        <input className="card-input" placeholder={t.work_position_ph} value={item.position} onChange={(e) => handleListChange('workHistories', index, 'position', e.target.value)} />
                      </div>
                      <div className="form-group">
                        <label className="form-label">{t.work_leave}</label>
                        <select className="card-input" value={item.leaveReason} disabled={item.isCurrent} onChange={(e) => handleListChange('workHistories', index, 'leaveReason', e.target.value)}>
                          <option value="">{t.work_leave_select}</option>
                          <option value="一身上の都合により退社">{t.work_leave_1}</option>
                          <option value="会社都合により退社">{t.work_leave_2}</option>
                          <option value="契約期間満了につき退社">{t.work_leave_3}</option>
                        </select>
                      </div>
                    </div>
                    <div className="form-group">
                      <label className="form-label">{t.work_add_info}</label>
                      <textarea className="card-input" style={{ minHeight: '100px' }} value={item.additionalInfo} onChange={(e) => handleListChange('workHistories', index, 'additionalInfo', e.target.value)} />
                    </div>
                  </div>
                )}
              </div>
            ))}
            <button type="button" className="add-link-btn" onClick={addWorkHistoryItem}>{t.work_add}</button>
          </>
        );
      case 3:
        return (
          <>
            <h2 className="form-title">{t.step_license}</h2>
            <p className="form-description">{t.lic_desc}</p>
            {data.licenses.map((item, index) => (
              <div key={item.id} className="education-card">
                <div className="education-header" onClick={() => handleListChange('licenses', index, 'isExpanded', !item.isExpanded)}>
                  <div className="education-summary">
                    <div className="education-school">{item.name || t.lic_empty}</div>
                    <div className="education-dates">
                      {item.yearMonth ? item.yearMonth.replace('-', t.basic_y) + t.basic_m : ''}
                    </div>
                  </div>
                  <div className="education-actions">
                    <button type="button" className="icon-btn" onClick={(e) => { e.stopPropagation(); handleListChange('licenses', index, 'isExpanded', !item.isExpanded); }}>
                      {item.isExpanded ? '▲' : '▼'}
                    </button>
                    <button type="button" className="icon-btn delete" onClick={(e) => { e.stopPropagation(); removeListItem('licenses', index); }}>
                      🗑️
                    </button>
                  </div>
                </div>

                {item.isExpanded && (
                  <div className="education-body">
                    <div className="form-row">
                      <div className="form-group">
                        <label className="form-label">{t.lic_date}</label>
                        <YearMonthSelector value={item.yearMonth} onChange={(v) => handleListChange('licenses', index, 'yearMonth', v)} />
                      </div>
                      <div className="form-group">
                        <label className="form-label">{t.lic_name}</label>
                        <input className="card-input" placeholder={t.lic_name_ph} value={item.name} onChange={(e) => handleListChange('licenses', index, 'name', e.target.value)} />
                      </div>
                    </div>
                  </div>
                )}
              </div>
            ))}
            <button type="button" className="add-link-btn" onClick={addLicenseItem}>{t.lic_add}</button>
          </>
        );
      case 4:
        return (
          <>
            <h2 className="form-title">{t.mot_title}</h2>
            <p className="form-description">{t.mot_desc}</p>
            <div className="form-group">
              <textarea 
                className="card-input" 
                style={{minHeight: '200px'}} 
                name="motivation" 
                value={data.motivation} 
                onChange={handleInputChange} 
              />
            </div>
            
            <div style={{ marginTop: '2rem' }}>
              <h3 style={{ fontSize: '1rem', marginBottom: '0.5rem' }}>{t.mot_tpl_title}</h3>
              <p style={{ fontSize: '0.9rem', color: '#64748b', marginBottom: '1rem' }}>{t.mot_tpl_desc}</p>
              
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div 
                  className="template-card" 
                  onClick={() => setData(prev => ({ ...prev, motivation: prev.motivation + (prev.motivation ? '\n\n' : '') + '前職ではX年間にわたってXX業務に携わってきました。貴社のXXについては以前から興味を感じており、XXな部分に大変魅力を感じます。今までの経験を活かしながら、さらにXXなどのスキルを身につけ、貴社におけるXX業務に貢献したいと考えております。' }))}
                  style={{ border: '1px solid #e2e8f0', borderRadius: '8px', padding: '1rem', cursor: 'pointer', background: '#fff' }}
                >
                  <h4 style={{ color: '#0ea5e9', fontSize: '0.95rem', marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}><span>+</span> {t.mot_tpl_1_title}</h4>
                  <p style={{ fontSize: '0.85rem', color: '#475569', lineHeight: '1.5' }}>前職ではX年間にわたってXX業務に携わってきました。貴社のXXについては以前から興味を感じており、XXな部分に大変魅力を感じます。今までの経験を活かしながら、さらにXXなどのスキルを身につけ、貴社におけるXX業務に貢献...</p>
                </div>
                <div 
                  className="template-card" 
                  onClick={() => setData(prev => ({ ...prev, motivation: prev.motivation + (prev.motivation ? '\n\n' : '') + '貴社が取り組まれているXX事業に関心があり、応募いたしました。特にXXな点に非常に魅力を感じています。これまでの私の経験を最大限活用しつつ、ぜひ貴社の一員としてその成長に関わりたいと考えております。' }))}
                  style={{ border: '1px solid #e2e8f0', borderRadius: '8px', padding: '1rem', cursor: 'pointer', background: '#fff' }}
                >
                  <h4 style={{ color: '#0ea5e9', fontSize: '0.95rem', marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}><span>+</span> {t.mot_tpl_2_title}</h4>
                  <p style={{ fontSize: '0.85rem', color: '#475569', lineHeight: '1.5' }}>貴社が取り組まれているXX事業に関心があり、応募いたしました。特にXXな点に非常に魅力を感じています。これまでの私の経験を最大限活用しつつ、ぜひ貴社の一員としてその成長に関わりたいと考えております。</p>
                </div>
              </div>
            </div>
          </>
        );
      case 5:
        return (
          <>
            <h2 className="form-title">{t.req_title}</h2>
            <p className="form-description">{t.req_desc}</p>
            
            <div className="form-group">
              <textarea 
                className="card-input" 
                style={{minHeight: '200px'}} 
                name="requests" 
                value={data.requests} 
                onChange={handleInputChange} 
              />
            </div>

            <div style={{ marginTop: '2rem', paddingTop: '1rem', borderTop: '1px solid #e2e8f0' }}>
              <h3 style={{ fontSize: '1rem', marginBottom: '1rem' }}>{t.req_other}</h3>
              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">{t.req_commute}</label>
                  <input className="form-input" name="commuteTime" value={data.commuteTime} onChange={handleInputChange} />
                </div>
                <div className="form-group">
                  <label className="form-label">{t.req_dep}</label>
                  <input className="form-input" type="number" name="dependents" value={data.dependents} onChange={handleInputChange} />
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label className="form-label" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <input type="checkbox" name="spouse" checked={data.spouse} onChange={handleInputChange} />
                    {t.req_spouse}
                  </label>
                </div>
                <div className="form-group">
                  <label className="form-label" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <input type="checkbox" name="spouseSupport" checked={data.spouseSupport} onChange={handleInputChange} />
                    {t.req_spouse_sup}
                  </label>
                </div>
              </div>
            </div>
          </>
        );
    }
  };

  // Convert complex education objects to display rows for the live preview
  const parsedEducations: HistoryItem[] = [];
  data.educations.forEach(edu => {
    const schoolFull = `${edu.school}${edu.faculty ? '　' + edu.faculty : ''}${edu.department ? '　' + edu.department : ''}`.trim();
    if (edu.startYearMonth && schoolFull) {
      const [sY, sM] = edu.startYearMonth.split('-');
      parsedEducations.push({ year: sY, month: parseInt(sM).toString(), text: `${schoolFull}　入学` });
    }
    if (edu.endYearMonth && schoolFull && edu.status) {
      const [eY, eM] = edu.endYearMonth.split('-');
      parsedEducations.push({ year: eY, month: parseInt(eM).toString(), text: `${schoolFull}　${edu.status}` });
    }
  });
  
  const parsedWorkHistories: HistoryItem[] = [];
  data.workHistories.forEach(work => {
    if (work.startYearMonth && work.company) {
      const [sY, sM] = work.startYearMonth.split('-');
      parsedWorkHistories.push({ year: sY, month: parseInt(sM).toString(), text: `${work.company}` + (work.position ? `　${work.position}` : '') + `　入社` });
    }
    
    // 备注写在中间 (between start and end)
    if (work.additionalInfo) {
      parsedWorkHistories.push({ year: '', month: '', text: work.additionalInfo });
    }

    if (work.isCurrent) {
      parsedWorkHistories.push({ year: '', month: '', text: `現在に至る` });
    } else if (work.endYearMonth) {
      const [eY, eM] = work.endYearMonth.split('-');
      parsedWorkHistories.push({ year: eY, month: parseInt(eM).toString(), text: `${work.company}` + (work.leaveReason ? `　${work.leaveReason}` : '') + `　退社` });
    }
  });
  
  const displayHistories = [
    ...(parsedEducations.length > 0 ? [{ year: '', month: '', text: '学歴' }] : []),
    ...parsedEducations,
    ...(parsedWorkHistories.length > 0 ? [{ year: '', month: '', text: '職歴' }] : []),
    ...parsedWorkHistories
  ];
  
  const displayLicenses = data.licenses
    .filter(l => l.yearMonth && l.name)
    .map(l => {
      const [y, m] = l.yearMonth.split('-');
      return { year: y, month: parseInt(m).toString(), text: l.name };
    });

  return (
    <div className="layout-container">
      {/* LEFT PANEL: Form */}
      <div className="left-panel">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '1rem', borderBottom: '1px solid #e2e8f0' }}>
          <button 
            onClick={() => navigate('/')} 
            className="btn btn-secondary"
            style={{ padding: '0.4rem 0.8rem', fontSize: '14px', display: 'flex', alignItems: 'center', gap: '0.5rem' }}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m15 18-6-6 6-6"/></svg>
            返回
          </button>
          <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
            <input 
              type="file" 
              accept="application/pdf" 
              style={{ display: 'none' }} 
              ref={pdfInputRef} 
              onChange={handlePdfUpload} 
            />
            <button 
              onClick={() => pdfInputRef.current?.click()} 
              className="btn btn-secondary"
              style={{ padding: '0.4rem 0.8rem', fontSize: '14px', background: '#e0f2fe', color: '#0284c7', borderColor: '#bae6fd' }}
            >
              📥 Import PDF
            </button>
            <button 
              onClick={() => {
                if (confirm('Are you sure you want to clear all data?')) {
                  setData(defaultData);
                  setCurrentStep(0);
                }
              }} 
              className="btn btn-secondary"
              style={{ padding: '0.4rem 0.8rem', fontSize: '14px', background: '#fee2e2', color: '#ef4444', borderColor: '#fecaca' }}
            >
              🗑️ Clear
            </button>
            <select className="form-input" style={{ width: 'auto', padding: '0.5rem' }} value={lang} onChange={(e) => setLang(e.target.value as Lang)}>
              <option value="zh">中文</option>
              <option value="ja">日本語</option>
              <option value="en">English</option>
            </select>
          </div>
        </div>
        <div className="stepper-container">
          <div className="stepper">
            {STEPS.map((step, idx) => {
              let stateClass = '';
              if (idx === currentStep) stateClass = 'active';
              else if (idx < currentStep) stateClass = 'completed';
              
              return (
                <div key={idx} className={`step ${stateClass}`} onClick={() => setCurrentStep(idx)}>
                  <div className="step-circle">{idx < currentStep ? '✓' : idx + 1}</div>
                  <div className="step-label">{step}</div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="form-content">
          {renderStepContent()}
        </div>

        <div className="form-actions">
          {currentStep > 0 ? (
            <button className="btn btn-secondary" onClick={() => setCurrentStep(s => s - 1)}>{t.btn_back}</button>
          ) : <div></div>}
          
          {currentStep < STEPS.length - 1 ? (
            <button className="btn btn-primary" onClick={() => setCurrentStep(s => s + 1)}>{t.btn_next}: {STEPS[currentStep + 1]}</button>
          ) : (
            <div style={{display:'flex', gap: '1rem'}}>
              <button className="btn btn-primary" onClick={() => handleDownload('pdf')} disabled={isGeneratingPdf}>
                 {isGeneratingPdf ? '...' : t.btn_finish_pdf}
              </button>
            </div>
          )}
        </div>
      </div>

      {/* RIGHT PANEL: Live Preview */}
      <div className="right-panel" style={{ background: '#f1f5f9', overflowY: 'auto' }}>
        {templateId === 'cv' ? (
          // CV PREVIEW
          <div style={{ fontFamily: "'Inter', 'Noto Sans JP', 'Hiragino Sans', 'Meiryo', sans-serif", color: '#475569' }}>
            <div className="preview-container" style={{ width: '210mm', minHeight: '297mm', height: 'max-content', background: '#fff', padding: '20mm', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)', margin: '0 auto', fontSize: '13px' }}>
              
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: '24px' }}>
                <div style={{ fontSize: '24px', fontWeight: 'bold', color: '#1e293b', letterSpacing: '2px' }}>職務経歴書</div>
                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontSize: '12px', marginBottom: '8px' }}>{data.date} 現在</div>
                  <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'flex-end' }}>
                    <span style={{ fontSize: '16px', marginRight: '16px', color: '#1e293b' }}>氏名:</span>
                    <span style={{ fontSize: '24px', fontWeight: 'normal', color: '#1e293b', letterSpacing: '2px' }}>{data.nameKanji}</span>
                  </div>
                </div>
              </div>

              <div style={{ marginBottom: '32px' }}>
                <div style={{ background: '#f1f5f9', padding: '12px 16px', fontWeight: 'bold', fontSize: '14px', color: '#1e293b', border: '1px solid #cbd5e1', borderBottom: 'none' }}>職務要約</div>
                <div style={{ border: '1px solid #cbd5e1', padding: '20px 16px', minHeight: '120px', whiteSpace: 'pre-wrap', lineHeight: '1.8', color: '#334155' }}>{data.cvSummary}</div>
              </div>

              <div style={{ marginBottom: '32px' }}>
                <div style={{ background: '#f1f5f9', padding: '12px 16px', fontWeight: 'bold', fontSize: '14px', color: '#1e293b', border: '1px solid #cbd5e1', borderBottom: 'none' }}>活かせる経験・知識・技術</div>
                <div style={{ border: '1px solid #cbd5e1', padding: '20px 16px', minHeight: '120px', whiteSpace: 'pre-wrap', lineHeight: '1.8', color: '#334155' }}>{data.cvSkills}</div>
              </div>

              <div style={{ marginBottom: '32px' }}>
                <div style={{ background: '#f1f5f9', padding: '12px 16px', fontWeight: 'bold', fontSize: '14px', color: '#1e293b', border: '1px solid #cbd5e1', borderBottom: 'none' }}>期間</div>
                <div style={{ border: '1px solid #cbd5e1', padding: '20px 16px', minHeight: '120px', whiteSpace: 'pre-wrap', lineHeight: '1.8', color: '#334155' }}>{data.cvHistory}</div>
              </div>

            </div>
          </div>
        ) : templateId === 'jis' ? (
          // JIS MODERN PREVIEW -> AS REQUESTED IN SCREENSHOTS
          <div style={{ fontFamily: "'Inter', 'Noto Sans JP', 'Hiragino Sans', 'Meiryo', sans-serif", color: '#475569' }}>
            <div className="preview-container" style={{ width: '210mm', minHeight: '297mm', height: 'max-content', background: '#fff', padding: '20mm', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)', margin: '0 auto', fontSize: '13px' }}>
              <table className="resume-table" style={{ marginBottom: '24px', width: '100%', borderCollapse: 'collapse', tableLayout: 'fixed' }}>
                <colgroup>
                  <col style={{ width: '15%' }} />
                  <col style={{ width: '35%' }} />
                  <col style={{ width: '20%' }} />
                  <col style={{ width: '15%' }} />
                  <col style={{ width: '40mm' }} />
                </colgroup>
                <tbody>
                  <tr>
                    <td style={{ padding: '12px 8px', border: '1px solid #cbd5e1', background: '#f1f5f9', fontWeight: 'bold', fontSize: '16px', letterSpacing: '2px' }}>履歴書</td>
                    <td colSpan={3} style={{ padding: '12px 8px', border: '1px solid #cbd5e1', background: '#f1f5f9', textAlign: 'right', fontSize: '12px' }}>{data.date} 現在</td>
                    <td rowSpan={4} style={{ padding: '0', border: '1px solid #cbd5e1', textAlign: 'center', verticalAlign: 'middle', background: '#fff' }}>
                      {data.photoBase64 ? (
                        <img src={data.photoBase64} style={{ maxWidth: '100%', maxHeight: '100%', objectFit: 'contain' }} alt="写真" />
                      ) : (
                        <span style={{ color: '#cbd5e1' }}></span>
                      )}
                    </td>
                  </tr>
                  <tr>
                    <td colSpan={4} style={{ border: '1px solid #cbd5e1', padding: '8px', borderBottom: '1px dashed #cbd5e1' }}>
                      <div style={{ fontSize: '10px', color: '#94a3b8' }}>ふりがな &nbsp;&nbsp;&nbsp; <span style={{color: '#475569', fontSize: '12px'}}>{data.nameFurigana}</span></div>
                    </td>
                  </tr>
                  <tr>
                    <td colSpan={4} style={{ border: '1px solid #cbd5e1', padding: '8px', borderTop: 'none', height: '65px' }}>
                      <span style={{ fontSize: '10px', color: '#94a3b8' }}>氏名</span>
                      <div style={{ fontSize: '24px', fontWeight: 'normal', textAlign: 'center', letterSpacing: '5px', marginTop: '-5px', color: '#1e293b' }}>{data.nameKanji}</div>
                    </td>
                  </tr>
                  <tr>
                    <td colSpan={2} style={{ border: '1px solid #cbd5e1', padding: '12px 8px', textAlign: 'center' }}>
                      <span style={{ fontSize: '10px', color: '#94a3b8', display: 'block', textAlign: 'left', marginTop: '-6px', marginBottom: '4px' }}>生年月日 (満歳)</span>
                      {data.birthYear}年 {data.birthMonth}月 {data.birthDay}日生 (満 {data.age}歳) 
                    </td>
                    <td style={{ border: '1px solid #cbd5e1', padding: '12px 8px', textAlign: 'center' }}>
                      <span style={{ fontSize: '10px', color: '#94a3b8', display: 'block', textAlign: 'center', marginTop: '-6px', marginBottom: '4px' }}>国籍</span>
                      国籍: {data.nationality}
                    </td>
                    <td style={{ border: '1px solid #cbd5e1', padding: '12px 8px', textAlign: 'center', whiteSpace: 'nowrap' }}>
                      <span style={{ fontSize: '10px', color: '#94a3b8', display: 'block', textAlign: 'center', marginTop: '-6px', marginBottom: '4px' }}>性別</span>
                      {data.gender === '男' ? <><span style={{border: '1px solid transparent', padding: '2px'}}>男</span> &nbsp; 女</> : 
                       data.gender === '女' ? <>男 &nbsp; <span style={{border: '1px solid transparent', padding: '2px'}}>女</span></> : 
                       <>男 &nbsp; 女</>}
                    </td>
                  </tr>
                  <tr>
                    <td colSpan={4} style={{ border: '1px solid #cbd5e1', padding: '8px', borderBottom: '1px dashed #cbd5e1' }}>
                      <div style={{ fontSize: '10px', color: '#94a3b8' }}>ふりがな &nbsp;&nbsp;&nbsp; <span style={{color: '#475569', fontSize: '12px'}}>{data.addressFuri}</span></div>
                    </td>
                    <td style={{ border: '1px solid #cbd5e1', padding: '8px', verticalAlign: 'top', background: '#fff' }}>
                      <div style={{fontSize: '10px', color: '#94a3b8'}}>電話番号</div>
                      <div style={{marginTop: '4px'}}>{data.phone}</div>
                    </td>
                  </tr>
                  <tr>
                    <td colSpan={4} style={{ border: '1px solid #cbd5e1', padding: '8px', borderTop: 'none', height: '65px' }}>
                      <span style={{fontSize: '10px', color: '#94a3b8', marginRight: '10px'}}>現住所</span> 〒{data.postalCode}<br/>
                      <div style={{textAlign: 'center', marginTop: '10px', fontSize: '14px'}}>{data.address}</div>
                    </td>
                    <td style={{ border: '1px solid #cbd5e1', padding: '8px', verticalAlign: 'top' }}>
                      <div style={{fontSize: '10px', color: '#94a3b8'}}>メールアドレス</div>
                      <div style={{wordBreak: 'break-all', marginTop: '4px', fontSize: '12px'}}>{data.email}</div>
                    </td>
                  </tr>
                </tbody>
              </table>

              <table className="resume-table" style={{ marginBottom: '24px', width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                  <tr>
                    <th style={{ width: '15%', border: '1px solid #cbd5e1', padding: '10px 8px', background: '#f1f5f9', textAlign: 'center', fontWeight: 'normal', color: '#1e293b' }}>年</th>
                    <th style={{ width: '10%', border: '1px solid #cbd5e1', padding: '10px 8px', background: '#f1f5f9', textAlign: 'center', fontWeight: 'normal', color: '#1e293b' }}>月</th>
                    <th style={{ border: '1px solid #cbd5e1', padding: '10px 8px', background: '#f1f5f9', textAlign: 'center', fontWeight: 'normal', color: '#1e293b', letterSpacing: '2px' }}>学歴・職歴</th>
                  </tr>
                </thead>
                <tbody>
                  {displayHistories.map((item, index) => {
                    const isNotes = !item.year && !item.month;
                    const isCurrent = isNotes && item.text === '現在に至る';
                    return (
                      <tr key={index}>
                        <td style={{ border: '1px solid #cbd5e1', padding: '10px 8px', textAlign: 'center' }}>{item.year || ''}</td>
                        <td style={{ border: '1px solid #cbd5e1', padding: '10px 8px', textAlign: 'center' }}>{item.month || ''}</td>
                        <td style={{ border: '1px solid #cbd5e1', padding: '10px 8px', textAlign: isCurrent ? 'right' : (isNotes ? 'center' : 'left'), paddingLeft: isNotes ? '8px' : '20px', paddingRight: isCurrent ? '40px' : '8px', whiteSpace: 'pre-wrap' }}>{item.text}</td>
                      </tr>
                    );
                  })}
                  {displayHistories.length < 5 && Array(5 - displayHistories.length).fill(null).map((_, i) => (
                    <tr key={`h-${i}`}><td style={{ border: '1px solid #cbd5e1', padding: '10px 8px', height: '30px' }}></td><td style={{ border: '1px solid #cbd5e1', padding: '10px 8px' }}></td><td style={{ border: '1px solid #cbd5e1', padding: '10px 8px' }}></td></tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="preview-container" style={{ width: '210mm', minHeight: '297mm', height: 'max-content', background: '#fff', padding: '20mm', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1)', margin: '40px auto', fontSize: '13px' }}>
              <table className="resume-table" style={{ marginBottom: '24px', width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                  <tr>
                    <th style={{ width: '15%', border: '1px solid #cbd5e1', padding: '10px 8px', background: '#f1f5f9', textAlign: 'center', fontWeight: 'normal', color: '#1e293b' }}>年</th>
                    <th style={{ width: '10%', border: '1px solid #cbd5e1', padding: '10px 8px', background: '#f1f5f9', textAlign: 'center', fontWeight: 'normal', color: '#1e293b' }}>月</th>
                    <th style={{ border: '1px solid #cbd5e1', padding: '10px 8px', background: '#f1f5f9', textAlign: 'center', fontWeight: 'normal', color: '#1e293b', letterSpacing: '2px' }}>免許・資格</th>
                  </tr>
                </thead>
                <tbody>
                  {displayLicenses.length === 0 ? (
                    <tr>
                      <td colSpan={3} style={{ border: '1px solid #cbd5e1', padding: '10px 8px', height: '30px' }}></td>
                    </tr>
                  ) : (
                    displayLicenses.map((item, index) => (
                      <tr key={index}>
                        <td style={{ border: '1px solid #cbd5e1', padding: '10px 8px', textAlign: 'center' }}>{item.year}</td>
                        <td style={{ border: '1px solid #cbd5e1', padding: '10px 8px', textAlign: 'center' }}>{item.month}</td>
                        <td style={{ border: '1px solid #cbd5e1', padding: '10px 8px', textAlign: 'left', paddingLeft: '20px', whiteSpace: 'pre-wrap' }}>{item.text}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>

              <table className="resume-table" style={{ marginBottom: '24px', width: '100%', borderCollapse: 'collapse', tableLayout: 'fixed' }}>
                <tbody>
                  <tr>
                    <td rowSpan={3} style={{ border: '1px solid #cbd5e1', padding: '0', verticalAlign: 'top', width: '65%' }}>
                      <div style={{ background: '#f1f5f9', padding: '12px', color: '#1e293b', fontSize: '13px' }}>志望の動機、特技</div>
                      <div style={{ padding: '12px', minHeight: '180px', whiteSpace: 'pre-wrap', lineHeight: '1.6' }}>{data.motivation}</div>
                    </td>
                    <td colSpan={2} style={{ border: '1px solid #cbd5e1', borderLeft: 'none', padding: '12px', verticalAlign: 'top', height: '1px' }}>
                      <span style={{ fontSize: '11px', color: '#94a3b8' }}>通勤時間</span><br/>
                      <div style={{marginTop: '8px'}}>{data.commuteTime}</div>
                    </td>
                  </tr>
                  <tr>
                    <td colSpan={2} style={{ border: '1px solid #cbd5e1', borderLeft: 'none', borderTop: 'none', padding: '12px', verticalAlign: 'top', height: '1px' }}>
                      <span style={{ fontSize: '11px', color: '#94a3b8' }}>扶養家族（配偶者を除く）</span><br/>
                      <div style={{marginTop: '8px'}}>{data.dependents} 人</div>
                    </td>
                  </tr>
                  <tr>
                    <td style={{ border: '1px solid #cbd5e1', borderLeft: 'none', borderTop: 'none', padding: '12px', width: '17.5%', verticalAlign: 'top', textAlign: 'center' }}>
                      <span style={{ fontSize: '11px', color: '#94a3b8', display: 'block', textAlign: 'left', marginBottom: '12px' }}>配偶者</span>
                      <span style={{ display: 'inline-block', width: '28px', height: '28px', lineHeight: '28px', textAlign: 'center', border: '1px solid transparent', margin: '0 4px' }}>有</span>
                      &nbsp;&nbsp;
                      <span style={{ display: 'inline-block', width: '28px', height: '28px', lineHeight: '28px', textAlign: 'center', border: '1px solid transparent', margin: '0 4px' }}>無</span>
                    </td>
                    <td style={{ border: '1px solid #cbd5e1', borderLeft: 'none', borderTop: 'none', padding: '12px', width: '17.5%', verticalAlign: 'top', textAlign: 'center' }}>
                      <span style={{ fontSize: '11px', color: '#94a3b8', display: 'block', textAlign: 'left', marginBottom: '12px' }}>配偶者の扶養義務</span>
                      <span style={{ display: 'inline-block', width: '28px', height: '28px', lineHeight: '28px', textAlign: 'center', border: '1px solid transparent', margin: '0 4px' }}>有</span>
                      &nbsp;&nbsp;
                      <span style={{ display: 'inline-block', width: '28px', height: '28px', lineHeight: '28px', textAlign: 'center', border: '1px solid transparent', margin: '0 4px' }}>無</span>
                    </td>
                  </tr>
                </tbody>
              </table>

              <table className="resume-table" style={{ width: '100%', borderCollapse: 'collapse' }}>
                <tbody>
                  <tr>
                    <td style={{ background: '#f1f5f9', padding: '10px 12px', border: '1px solid #cbd5e1', color: '#1e293b' }}>本人希望記入欄</td>
                  </tr>
                  <tr>
                    <td style={{ border: '1px solid #cbd5e1', padding: '12px', minHeight: '80px', whiteSpace: 'pre-wrap', lineHeight: '1.6' }}>
                      {data.requests}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        ) : (
          // CLASSIC PREVIEW
          <div style={{ fontFamily: "'Hiragino Mincho ProN', 'MS Mincho', serif", color: '#333' }}>
            <div className="preview-container" style={{ width: '210mm', minHeight: '297mm', height: 'max-content', background: '#fff', padding: '20mm', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1)', margin: '0 auto', fontSize: '12px' }}>
              <table className="resume-table" style={{ marginBottom: '20px', width: '100%', borderCollapse: 'collapse', tableLayout: 'fixed' }}>
                <colgroup>
                  <col style={{ width: '15%' }} />
                  <col style={{ width: '35%' }} />
                  <col style={{ width: '20%' }} />
                  <col style={{ width: '15%' }} />
                  <col style={{ width: '40mm' }} />
                </colgroup>
                <tbody>
                  <tr>
                    <td style={{ padding: '8px', border: '1px solid #ddd', background: '#f8f9fa', fontWeight: 'bold' }}>履歴書</td>
                    <td colSpan={3} style={{ padding: '8px', border: '1px solid #ddd', background: '#f8f9fa', textAlign: 'right' }}>{data.date}</td>
                    <td rowSpan={4} style={{ padding: '0', border: '1px solid #ddd', textAlign: 'center', verticalAlign: 'middle', background: '#fff' }}>
                      {data.photoBase64 ? (
                        <img src={data.photoBase64} style={{ maxWidth: '100%', maxHeight: '100%', objectFit: 'contain' }} alt="写真" />
                      ) : (
                        <span style={{color: '#999'}}>写真貼付位置</span>
                      )}
                    </td>
                  </tr>
                  <tr>
                    <td colSpan={4} style={{ border: '1px solid #ddd', padding: '8px', borderBottom: '1px dotted #ccc' }}>
                      <div style={{ fontSize: '10px', color: '#666' }}>ふりがな &nbsp;&nbsp;&nbsp; {data.nameFurigana}</div>
                    </td>
                  </tr>
                  <tr>
                    <td colSpan={4} style={{ border: '1px solid #ddd', padding: '8px', borderTop: 'none', height: '60px' }}>
                      <span style={{ fontSize: '10px' }}>氏名</span>
                      <div style={{ fontSize: '24px', fontWeight: 'bold', textAlign: 'center', letterSpacing: '5px', marginTop: '-10px' }}>{data.nameKanji}</div>
                    </td>
                  </tr>
                  <tr>
                    <td colSpan={2} style={{ border: '1px solid #ddd', padding: '8px', textAlign: 'center' }}>
                      {data.birthYear}年 {data.birthMonth}月 {data.birthDay}日生 (満 {data.age}歳) 
                    </td>
                    <td style={{ border: '1px solid #ddd', padding: '8px', textAlign: 'center' }}>
                      国籍：{data.nationality}
                    </td>
                    <td style={{ border: '1px solid #ddd', padding: '8px', textAlign: 'center', whiteSpace: 'nowrap' }}>
                      {data.gender === '男' ? <><span style={{border: '1px solid #000', borderRadius: '50%', padding: '2px 6px'}}>男</span> ・ 女</> : 
                       data.gender === '女' ? <>男 ・ <span style={{border: '1px solid #000', borderRadius: '50%', padding: '2px 6px'}}>女</span></> : 
                       <>男 ・ 女</>}
                    </td>
                  </tr>
                  <tr>
                    <td colSpan={4} style={{ border: '1px solid #ddd', padding: '8px', borderBottom: '1px dotted #ccc' }}>
                      <div style={{ fontSize: '10px', color: '#666' }}>ふりがな &nbsp;&nbsp;&nbsp; {data.addressFuri}</div>
                    </td>
                    <td style={{ border: '1px solid #ddd', padding: '8px', verticalAlign: 'top' }}>
                      <div style={{fontSize: '10px', color: '#666'}}>電話番号</div>
                      <div>{data.phone}</div>
                    </td>
                  </tr>
                  <tr>
                    <td colSpan={4} style={{ border: '1px solid #ddd', padding: '8px', borderTop: 'none', height: '60px' }}>
                      <span style={{fontSize: '10px', marginRight: '10px'}}>現住所</span> 〒{data.postalCode}<br/>
                      <div style={{textAlign: 'center', marginTop: '10px'}}>{data.address}</div>
                    </td>
                    <td style={{ border: '1px solid #ddd', padding: '8px', verticalAlign: 'top' }}>
                      <div style={{fontSize: '10px', color: '#666'}}>メールアドレス</div>
                      <div style={{wordBreak: 'break-all'}}>{data.email}</div>
                    </td>
                  </tr>
                </tbody>
              </table>

              <table className="resume-table" style={{ marginBottom: '20px', width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                  <tr>
                    <th style={{ width: '15%', border: '1px solid #ddd', padding: '8px', background: '#f8f9fa', textAlign: 'center', fontWeight: 'normal' }}>年</th>
                    <th style={{ width: '10%', border: '1px solid #ddd', padding: '8px', background: '#f8f9fa', textAlign: 'center', fontWeight: 'normal' }}>月</th>
                    <th style={{ border: '1px solid #ddd', padding: '8px', background: '#f8f9fa', textAlign: 'center', fontWeight: 'normal' }}>学歴・職歴</th>
                  </tr>
                </thead>
                <tbody>
                  {displayHistories.map((item, index) => {
                    const isNotes = !item.year && !item.month;
                    const isCurrent = isNotes && item.text === '現在に至る';
                    return (
                      <tr key={index}>
                        <td style={{ border: '1px solid #ddd', padding: '8px', textAlign: 'center' }}>{item.year || ''}</td>
                        <td style={{ border: '1px solid #ddd', padding: '8px', textAlign: 'center' }}>{item.month || ''}</td>
                        <td style={{ border: '1px solid #ddd', padding: '8px', textAlign: isCurrent ? 'right' : (isNotes ? 'center' : 'left'), paddingLeft: isNotes ? '8px' : '20px', paddingRight: isCurrent ? '40px' : '8px', whiteSpace: 'pre-wrap' }}>{item.text}</td>
                      </tr>
                    );
                  })}
                  {displayHistories.length < 5 && Array(5 - displayHistories.length).fill(null).map((_, i) => (
                     <tr key={`h-${i}`}><td style={{ border: '1px solid #ddd', height: '30px' }}></td><td style={{ border: '1px solid #ddd' }}></td><td style={{ border: '1px solid #ddd' }}></td></tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="preview-container" style={{ width: '210mm', minHeight: '297mm', height: 'max-content', background: '#fff', padding: '20mm', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1)', margin: '40px auto', fontSize: '12px' }}>
              <table className="resume-table" style={{ marginBottom: '20px', width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                  <tr>
                    <th style={{ width: '15%', border: '1px solid #ddd', padding: '8px', background: '#f8f9fa', textAlign: 'center', fontWeight: 'normal' }}>年</th>
                    <th style={{ width: '10%', border: '1px solid #ddd', padding: '8px', background: '#f8f9fa', textAlign: 'center', fontWeight: 'normal' }}>月</th>
                    <th style={{ border: '1px solid #ddd', padding: '8px', background: '#f8f9fa', textAlign: 'center', fontWeight: 'normal' }}>免許・資格</th>
                  </tr>
                </thead>
                <tbody>
                  {displayLicenses.length === 0 ? (
                    <tr>
                      <td colSpan={3} style={{ border: '1px solid #ddd', height: '60px' }}></td>
                    </tr>
                  ) : (
                    displayLicenses.map((item, index) => (
                      <tr key={index}>
                        <td style={{ border: '1px solid #ddd', padding: '8px', textAlign: 'center' }}>{item.year}</td>
                        <td style={{ border: '1px solid #ddd', padding: '8px', textAlign: 'center' }}>{item.month}</td>
                        <td style={{ border: '1px solid #ddd', padding: '8px', textAlign: 'center' }}>{item.text}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>

              <table className="resume-table" style={{ marginBottom: '20px', width: '100%', borderCollapse: 'collapse', tableLayout: 'fixed' }}>
                <tbody>
                  <tr>
                    <td rowSpan={3} style={{ border: '1px solid #ddd', padding: '0', verticalAlign: 'top', width: '70%' }}>
                      <div style={{ background: '#f8f9fa', padding: '8px', borderBottom: '1px solid #ddd' }}>志望の動機、特技</div>
                      <div style={{ padding: '8px', minHeight: '120px', whiteSpace: 'pre-wrap' }}>{data.motivation}</div>
                    </td>
                    <td colSpan={2} style={{ border: '1px solid #ddd', borderLeft: 'none', padding: '8px', verticalAlign: 'top', height: '1px' }}>
                      <span style={{ fontSize: '10px', color: '#666' }}>通勤時間</span><br/>
                      {data.commuteTime}
                    </td>
                  </tr>
                  <tr>
                    <td colSpan={2} style={{ border: '1px solid #ddd', borderLeft: 'none', borderTop: 'none', padding: '8px', verticalAlign: 'top', height: '1px' }}>
                      <span style={{ fontSize: '10px', color: '#666' }}>扶養家族 (配偶者を除く)</span><br/>
                      {data.dependents} 人
                    </td>
                  </tr>
                  <tr>
                    <td style={{ border: '1px solid #ddd', borderLeft: 'none', borderTop: 'none', padding: '8px', width: '15%', verticalAlign: 'top', textAlign: 'center' }}>
                      <span style={{ fontSize: '10px', color: '#666' }}>配偶者</span><br/>
                      <span style={{ display: 'inline-block', width: '28px', height: '28px', lineHeight: '28px', textAlign: 'center', border: data.spouse ? '1px solid #333' : '1px solid transparent', borderRadius: '50%', margin: '0 4px' }}>有</span>
                      <span style={{ display: 'inline-block', width: '28px', height: '28px', lineHeight: '28px', textAlign: 'center', border: !data.spouse ? '1px solid #333' : '1px solid transparent', borderRadius: '50%', margin: '0 4px' }}>無</span>
                    </td>
                    <td style={{ border: '1px solid #ddd', borderLeft: 'none', borderTop: 'none', borderRight: 'none', padding: '8px', width: '15%', verticalAlign: 'top', textAlign: 'center' }}>
                      <span style={{ fontSize: '10px', color: '#666' }}>配偶者の扶養義務</span><br/>
                      <span style={{ display: 'inline-block', width: '28px', height: '28px', lineHeight: '28px', textAlign: 'center', border: data.spouseSupport ? '1px solid #333' : '1px solid transparent', borderRadius: '50%', margin: '0 4px' }}>有</span>
                      <span style={{ display: 'inline-block', width: '28px', height: '28px', lineHeight: '28px', textAlign: 'center', border: !data.spouseSupport ? '1px solid #333' : '1px solid transparent', borderRadius: '50%', margin: '0 4px' }}>無</span>
                    </td>
                  </tr>
                </tbody>
              </table>

              <table className="resume-table" style={{ width: '100%', borderCollapse: 'collapse' }}>
                <tbody>
                  <tr>
                    <td style={{ background: '#f8f9fa', padding: '8px', border: '1px solid #ddd' }}>本人希望記入欄</td>
                  </tr>
                  <tr>
                    <td style={{ border: '1px solid #ddd', padding: '8px', minHeight: '80px', whiteSpace: 'pre-wrap' }}>
                      {data.requests}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
