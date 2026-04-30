'use client';

import { useState, useEffect } from 'react';

const CATEGORIES = ['병원대출','신협 700일론','카드매출담보대출','대환대출','개원자금','의료장비대출','사업자대출','직접입력'];
const LENGTHS = [
  { id: 'short', label: '5,000자', value: 5000 },
  { id: 'medium', label: '15,000자', value: 15000 },
  { id: 'long', label: '25,000자', value: 25000 },
  { id: 'ultra', label: '35,000자+', value: 35000 },
];
const STYLES = [
  { id: 'moa', label: '모아파트너', desc: '전문적·데이터 기반 톤' },
  { id: 'story', label: '상생하는 금융이야기', desc: '따뜻한 공감형 톤' },
  { id: 'custom', label: '직접 설정', desc: '톤을 직접 입력' },
];

export default function Home() {
  const [activeTab, setActiveTab] = useState('write');
  const [keyword, setKeyword] = useState('');
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('병원대출');
  const [customCategory, setCustomCategory] = useState('');
  const [style, setStyle] = useState('moa');
  const [customTone, setCustomTone] = useState('');
  const [length, setLength] = useState('long');
  const [includeCase, setIncludeCase] = useState(true);
  const [includeCTA, setIncludeCTA] = useState(true);
  const [includeStats, setIncludeStats] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [result, setResult] = useState('');
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);
  const [usage, setUsage] = useState(null);
  const [history, setHistory] = useState([]);

  // Load history from localStorage
  useEffect(() => {
    const saved = localStorage.getItem('moa_blog_history');
    if (saved) {
      try { setHistory(JSON.parse(saved)); } catch {}
    }
  }, []);

  const saveToHistory = (kw, text) => {
    const entry = {
      id: Date.now(),
      keyword: kw,
      preview: text.substring(0, 100) + '...',
      charCount: text.length,
      date: new Date().toLocaleDateString('ko-KR'),
      fullText: text,
    };
    const updated = [entry, ...history].slice(0, 20);
    setHistory(updated);
    localStorage.setItem('moa_blog_history', JSON.stringify(updated));
  };

  const handleGenerate = async () => {
    if (!keyword.trim()) { setError('키워드를 입력해주세요.'); return; }
    
    setError('');
    setGenerating(true);
    setResult('');
    setUsage(null);
    setActiveTab('result');

    try {
      const res = await fetch('/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          keyword: keyword.trim(),
          title: title.trim(),
          category: category === '직접입력' ? customCategory : category,
          style,
          customTone,
          length,
          includeCase,
          includeCTA,
          includeStats,
        }),
      });

      const data = await res.json();
      if (data.error) throw new Error(data.error);

      setResult(data.text);
      setUsage(data.usage);
      saveToHistory(keyword.trim(), data.text);
    } catch (err) {
      setError('오류: ' + err.message);
      setActiveTab('write');
    }

    setGenerating(false);
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(result);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = result;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = () => {
    const blob = new Blob([result], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `blog_${keyword}_${new Date().toISOString().slice(0, 10)}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const loadFromHistory = (entry) => {
    setResult(entry.fullText);
    setActiveTab('result');
  };

  const getIncludes = () => {
    const arr = [];
    if (includeCase) arr.push('사례');
    if (includeCTA) arr.push('CTA');
    if (includeStats) arr.push('통계');
    return arr.join(', ') || '없음';
  };

  return (
    <div>
      {/* HEADER */}
      <header style={s.header}>
        <div style={s.headerInner}>
          <div style={s.logoRow}>
            <div style={s.logoIcon}>
              <svg width="22" height="22" viewBox="0 0 20 20" fill="none">
                <path d="M4 10l4 4 8-8" stroke="#00d4aa" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </div>
            <div>
              <h1 style={s.logoText}>MOA Blog Writer</h1>
              <p style={s.logoSub}>AI 네이버 블로그 자동 생성기</p>
            </div>
          </div>
          <div style={s.tabs}>
            {[
              { id: 'write', icon: '✏️', label: '글쓰기' },
              { id: 'result', icon: '📄', label: '결과물' },
              { id: 'history', icon: '📚', label: '히스토리' },
            ].map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                style={{ ...s.tab, ...(activeTab === tab.id ? s.tabActive : {}) }}
              >
                {tab.icon} {tab.label}
              </button>
            ))}
          </div>
        </div>
      </header>

      <div style={s.body}>

        {/* ===== WRITE TAB ===== */}
        {activeTab === 'write' && (
          <div style={s.writeGrid} className="animate-fade">
            {/* Left */}
            <div style={s.card}>
              <div style={s.cardHeader}>
                <span style={{ fontSize: 20 }}>✏️</span>
                <h2 style={s.cardTitle}>글 설정</h2>
              </div>

              {/* Keyword */}
              <div style={s.field}>
                <label style={s.label}>메인 키워드 <span style={{ color: '#ff6b6b' }}>*</span></label>
                <input
                  type="text" value={keyword}
                  onChange={e => setKeyword(e.target.value)}
                  placeholder="예: 병원대출 저금리"
                  style={s.input}
                  onKeyDown={e => e.key === 'Enter' && handleGenerate()}
                />
              </div>

              {/* Title */}
              <div style={s.field}>
                <label style={s.label}>제목 <span style={{ color: '#666', fontWeight: 400 }}>(비워두면 AI가 추천)</span></label>
                <input
                  type="text" value={title}
                  onChange={e => setTitle(e.target.value)}
                  placeholder="직접 입력하거나 비워두세요"
                  style={s.input}
                />
              </div>

              {/* Category */}
              <div style={s.field}>
                <label style={s.label}>카테고리</label>
                <div style={s.chipGroup}>
                  {CATEGORIES.map(cat => (
                    <button
                      key={cat}
                      onClick={() => setCategory(cat)}
                      style={{ ...s.chip, ...(category === cat ? s.chipActive : {}) }}
                    >{cat}</button>
                  ))}
                </div>
                {category === '직접입력' && (
                  <input
                    type="text" value={customCategory}
                    onChange={e => setCustomCategory(e.target.value)}
                    placeholder="카테고리를 입력하세요"
                    style={{ ...s.input, marginTop: 8 }}
                  />
                )}
              </div>

              {/* Length */}
              <div style={s.field}>
                <label style={s.label}>글 분량</label>
                <div style={s.chipGroup}>
                  {LENGTHS.map(opt => (
                    <button
                      key={opt.id}
                      onClick={() => setLength(opt.id)}
                      style={{ ...s.chip, ...(length === opt.id ? s.chipActive : {}) }}
                    >{opt.label}</button>
                  ))}
                </div>
              </div>

              {/* Style */}
              <div style={s.field}>
                <label style={s.label}>글 스타일</label>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  {STYLES.map(st => (
                    <button
                      key={st.id}
                      onClick={() => setStyle(st.id)}
                      style={{ ...s.styleBtn, ...(style === st.id ? s.styleBtnActive : {}) }}
                    >
                      <strong style={{ display: 'block', fontSize: 13, marginBottom: 2 }}>{st.label}</strong>
                      <span style={{ fontSize: 11, color: '#888' }}>{st.desc}</span>
                    </button>
                  ))}
                </div>
                {style === 'custom' && (
                  <textarea
                    value={customTone}
                    onChange={e => setCustomTone(e.target.value)}
                    placeholder="원하는 톤/스타일을 설명해주세요"
                    style={{ ...s.textarea, marginTop: 8 }}
                  />
                )}
              </div>

              {/* Checkboxes */}
              <div style={s.field}>
                <label style={s.label}>포함 항목</label>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  {[
                    { val: includeCase, set: setIncludeCase, label: '가상 사례/시나리오' },
                    { val: includeCTA, set: setIncludeCTA, label: 'CTA (연락처/카카오톡)' },
                    { val: includeStats, set: setIncludeStats, label: '데이터/통계 인용' },
                  ].map((opt, i) => (
                    <label key={i} style={s.checkLabel}>
                      <input type="checkbox" checked={opt.val} onChange={e => opt.set(e.target.checked)} style={{ accentColor: '#00d4aa', width: 16, height: 16 }} />
                      {opt.label}
                    </label>
                  ))}
                </div>
              </div>

              {error && <div style={s.errorBox}>{error}</div>}

              <button onClick={handleGenerate} disabled={generating} style={{ ...s.genBtn, ...(generating ? s.genBtnDisabled : {}) }}>
                {generating ? (
                  <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10 }}>
                    <span style={s.spinnerSm}></span> AI가 글을 쓰고 있습니다...
                  </span>
                ) : '🚀 블로그 글 생성하기'}
              </button>
            </div>

            {/* Right - Preview */}
            <div style={s.card}>
              <div style={s.cardHeader}>
                <span style={{ fontSize: 20 }}>👁️</span>
                <h2 style={s.cardTitle}>설정 미리보기</h2>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 0, marginBottom: 20 }}>
                {[
                  ['키워드', keyword || '미입력'],
                  ['제목', title || 'AI 자동 생성'],
                  ['카테고리', category === '직접입력' ? (customCategory || '미입력') : category],
                  ['스타일', STYLES.find(st => st.id === style)?.label],
                  ['분량', LENGTHS.find(l => l.id === length)?.label],
                  ['포함', getIncludes()],
                ].map(([label, value], i) => (
                  <div key={i} style={s.previewRow}>
                    <span style={s.previewLabel}>{label}</span>
                    <span style={s.previewValue}>{value}</span>
                  </div>
                ))}
              </div>

              <div style={s.tipBox}>
                <strong style={{ color: '#00d4aa', display: 'block', marginBottom: 6 }}>💡 TIP</strong>
                키워드는 구체적일수록 좋습니다.<br />
                예: &quot;병원대출&quot; → &quot;정형외과 개원 병원대출 저금리&quot;<br /><br />
                긴 글(25,000자+)은 생성에 1~2분 걸릴 수 있습니다.
              </div>

              <div style={{ ...s.tipBox, background: '#1a1a2e', marginTop: 12 }}>
                <strong style={{ color: '#ffd700', display: 'block', marginBottom: 6 }}>⚡ API 비용 안내</strong>
                Claude Sonnet 기준<br />
                5,000자 글 ≈ 약 50~100원<br />
                25,000자 글 ≈ 약 200~400원<br />
                35,000자 글 ≈ 약 300~500원<br /><br />
                autowork 월 구독 대비 <strong>90% 이상 절약</strong>
              </div>
            </div>
          </div>
        )}

        {/* ===== RESULT TAB ===== */}
        {activeTab === 'result' && (
          <div className="animate-fade" style={{ minHeight: 400 }}>
            {generating && (
              <div style={s.centerBox}>
                <div style={s.spinner}></div>
                <p style={{ fontSize: 16, fontWeight: 600, marginTop: 16 }}>AI가 블로그 글을 작성하고 있습니다</p>
                <p style={{ fontSize: 13, color: '#888', marginTop: 4 }}>분량에 따라 30초~2분 정도 소요됩니다</p>
              </div>
            )}

            {!generating && !result && (
              <div style={s.centerBox}>
                <div style={{ fontSize: 48, marginBottom: 16 }}>📝</div>
                <p style={{ fontSize: 16, fontWeight: 600, color: '#ccc' }}>아직 생성된 글이 없습니다</p>
                <p style={{ fontSize: 13, color: '#888', marginTop: 4 }}>&quot;글쓰기&quot; 탭에서 설정 후 생성해주세요</p>
              </div>
            )}

            {!generating && result && (
              <>
                <div style={s.toolbar}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                    <span style={s.charBadge}>{result.length.toLocaleString()}자</span>
                    {usage && (
                      <span style={{ fontSize: 11, color: '#666' }}>
                        입력 {usage.input_tokens?.toLocaleString()} + 출력 {usage.output_tokens?.toLocaleString()} 토큰
                      </span>
                    )}
                  </div>
                  <div style={{ display: 'flex', gap: 8 }}>
                    <button onClick={handleCopy} style={s.toolBtn}>
                      {copied ? '✅ 복사됨!' : '📋 복사'}
                    </button>
                    <button onClick={handleDownload} style={s.toolBtn}>💾 다운로드</button>
                  </div>
                </div>
                <div style={s.resultContent}>
                  <pre style={s.resultText}>{result}</pre>
                </div>
              </>
            )}
          </div>
        )}

        {/* ===== HISTORY TAB ===== */}
        {activeTab === 'history' && (
          <div className="animate-fade">
            <div style={s.card}>
              <div style={s.cardHeader}>
                <span style={{ fontSize: 20 }}>📚</span>
                <h2 style={s.cardTitle}>생성 히스토리</h2>
                <span style={{ fontSize: 12, color: '#666', marginLeft: 'auto' }}>최근 20개</span>
              </div>

              {history.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '40px 0', color: '#666' }}>
                  <p style={{ fontSize: 14 }}>아직 생성된 글이 없습니다</p>
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  {history.map(entry => (
                    <div
                      key={entry.id}
                      onClick={() => loadFromHistory(entry)}
                      style={s.historyItem}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                        <strong style={{ fontSize: 14, color: '#fff' }}>{entry.keyword}</strong>
                        <span style={{ fontSize: 11, color: '#666' }}>{entry.date}</span>
                      </div>
                      <p style={{ fontSize: 12, color: '#888', lineHeight: 1.5 }}>{entry.preview}</p>
                      <span style={{ ...s.charBadge, fontSize: 10, padding: '2px 8px', marginTop: 6, display: 'inline-block' }}>
                        {entry.charCount.toLocaleString()}자
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

      </div>
    </div>
  );
}

// ===== STYLES =====
const s = {
  header: {
    background: 'linear-gradient(135deg, #0d0d1a, #1a1a2e)',
    borderBottom: '1px solid #1e1e3a',
    padding: '16px 24px 0',
    position: 'sticky', top: 0, zIndex: 100,
  },
  headerInner: { maxWidth: 1100, margin: '0 auto' },
  logoRow: { display: 'flex', alignItems: 'center', gap: 12, marginBottom: 14 },
  logoIcon: {
    width: 36, height: 36, background: '#1a1a2e', borderRadius: 8,
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    border: '1px solid #00d4aa',
  },
  logoText: { fontSize: 18, fontWeight: 800, color: '#fff', margin: 0, letterSpacing: '-0.5px' },
  logoSub: { fontSize: 11, color: '#00d4aa', margin: 0, fontWeight: 500, marginTop: 2 },
  tabs: { display: 'flex', gap: 0 },
  tab: {
    padding: '10px 22px', background: 'none', border: 'none',
    borderBottom: '2px solid transparent',
    color: '#666', fontSize: 14, fontWeight: 500,
    cursor: 'pointer', fontFamily: "'Noto Sans KR', sans-serif",
    transition: 'all 0.2s',
  },
  tabActive: { color: '#00d4aa', borderBottomColor: '#00d4aa', fontWeight: 700 },
  body: { maxWidth: 1100, margin: '0 auto', padding: '24px 24px 80px' },
  writeGrid: { display: 'grid', gridTemplateColumns: '1fr 340px', gap: 20 },
  card: {
    background: '#111128', borderRadius: 14,
    border: '1px solid #1e1e3a', padding: 24,
  },
  cardHeader: {
    display: 'flex', alignItems: 'center', gap: 10,
    marginBottom: 20, paddingBottom: 14, borderBottom: '1px solid #1e1e3a',
  },
  cardTitle: { fontSize: 16, fontWeight: 700, color: '#fff', margin: 0 },
  field: { marginBottom: 20 },
  label: { display: 'block', fontSize: 13, fontWeight: 600, color: '#ccc', marginBottom: 8 },
  input: {
    width: '100%', padding: '12px 14px', background: '#0a0a16',
    border: '1px solid #2a2a4a', borderRadius: 10,
    color: '#fff', fontSize: 14, fontFamily: "'Noto Sans KR', sans-serif",
    outline: 'none', transition: 'all 0.2s',
  },
  textarea: {
    width: '100%', padding: '12px 14px', background: '#0a0a16',
    border: '1px solid #2a2a4a', borderRadius: 10,
    color: '#fff', fontSize: 14, fontFamily: "'Noto Sans KR', sans-serif",
    resize: 'vertical', minHeight: 60, outline: 'none',
  },
  chipGroup: { display: 'flex', flexWrap: 'wrap', gap: 8 },
  chip: {
    padding: '7px 14px', background: '#0a0a16', border: '1px solid #2a2a4a',
    borderRadius: 20, color: '#888', fontSize: 12, fontWeight: 500,
    cursor: 'pointer', fontFamily: "'Noto Sans KR', sans-serif", transition: 'all 0.2s',
  },
  chipActive: { background: 'rgba(0,212,170,0.1)', borderColor: '#00d4aa', color: '#00d4aa' },
  styleBtn: {
    padding: '12px 16px', background: '#0a0a16', border: '1px solid #2a2a4a',
    borderRadius: 10, color: '#aaa', cursor: 'pointer', textAlign: 'left',
    fontFamily: "'Noto Sans KR', sans-serif", transition: 'all 0.2s', width: '100%',
  },
  styleBtnActive: { background: 'rgba(0,212,170,0.06)', borderColor: '#00d4aa', color: '#fff' },
  checkLabel: {
    display: 'flex', alignItems: 'center', gap: 8,
    fontSize: 13, color: '#ccc', cursor: 'pointer',
  },
  errorBox: {
    padding: '10px 14px', background: 'rgba(255,107,107,0.08)',
    border: '1px solid rgba(255,107,107,0.25)', borderRadius: 8,
    color: '#ff6b6b', fontSize: 13, marginBottom: 16,
  },
  genBtn: {
    width: '100%', padding: 16, border: 'none', borderRadius: 12,
    fontSize: 16, fontWeight: 700, cursor: 'pointer',
    fontFamily: "'Noto Sans KR', sans-serif", transition: 'all 0.2s',
    background: 'linear-gradient(135deg, #00d4aa, #00b894)', color: '#000',
    marginTop: 8,
  },
  genBtnDisabled: { background: '#333', color: '#666', cursor: 'not-allowed' },
  spinnerSm: {
    display: 'inline-block', width: 18, height: 18,
    border: '2px solid rgba(0,0,0,0.15)', borderTopColor: '#555',
    borderRadius: '50%', animation: 'spin 0.8s linear infinite',
  },
  previewRow: {
    display: 'flex', justifyContent: 'space-between', alignItems: 'center',
    padding: '10px 0', borderBottom: '1px solid #1a1a30',
  },
  previewLabel: { fontSize: 12, color: '#888', fontWeight: 500 },
  previewValue: {
    fontSize: 13, color: '#fff', fontWeight: 600, textAlign: 'right',
    maxWidth: '60%', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
  },
  tipBox: {
    padding: '14px 16px', background: '#0a0a16', borderRadius: 10,
    border: '1px solid #1a1a30', fontSize: 13, color: '#bbb', lineHeight: 1.7,
  },
  centerBox: {
    display: 'flex', flexDirection: 'column', alignItems: 'center',
    justifyContent: 'center', minHeight: 400, textAlign: 'center',
  },
  spinner: {
    display: 'inline-block', width: 40, height: 40,
    border: '3px solid #1e1e3a', borderTopColor: '#00d4aa',
    borderRadius: '50%', animation: 'spin 0.8s linear infinite',
  },
  toolbar: {
    display: 'flex', justifyContent: 'space-between', alignItems: 'center',
    padding: '12px 16px', background: '#111128',
    borderRadius: '14px 14px 0 0', border: '1px solid #1e1e3a', borderBottom: 'none',
  },
  charBadge: {
    padding: '4px 12px', background: 'rgba(0,212,170,0.1)',
    borderRadius: 20, color: '#00d4aa', fontSize: 12, fontWeight: 700,
  },
  toolBtn: {
    padding: '8px 16px', background: '#1a1a30', border: '1px solid #2a2a4a',
    borderRadius: 8, color: '#ccc', fontSize: 12, fontWeight: 600,
    cursor: 'pointer', fontFamily: "'Noto Sans KR', sans-serif", transition: 'all 0.2s',
  },
  resultContent: {
    background: '#111128', border: '1px solid #1e1e3a', borderTop: 'none',
    borderRadius: '0 0 14px 14px', padding: 24,
    maxHeight: '70vh', overflow: 'auto',
  },
  resultText: {
    whiteSpace: 'pre-wrap', wordBreak: 'break-word',
    fontFamily: "'Noto Sans KR', sans-serif",
    fontSize: 14, lineHeight: 1.9, color: '#e0e0e0', margin: 0,
  },
  historyItem: {
    padding: '16px', background: '#0a0a16', borderRadius: 10,
    border: '1px solid #1e1e3a', cursor: 'pointer', transition: 'all 0.2s',
  },
};
