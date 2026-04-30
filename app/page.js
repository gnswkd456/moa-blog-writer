'use client';

import { useState, useEffect } from 'react';

const CATEGORIES = [
  '카드매출담보대출',
  '병원대출',
  '신협 700일론',
  '대환대출',
  '개원자금',
  '의료장비대출',
  '사업자대출',
  '팩토링',
  '렌탈전환 운영자금',
  '직접입력',
];

const STYLES = [
  { id: 'jpintech', label: '제이핀테크', desc: '대화형 공감 톤 (j_fintech107 스타일)' },
  { id: 'moa', label: '모아파트너', desc: '전문적·데이터 기반 톤' },
  { id: 'story', label: '상생하는 금융이야기', desc: '따뜻한 감성 공감형 톤' },
  { id: 'custom', label: '직접 설정', desc: '톤을 직접 입력' },
];

const LENGTHS = [
  { id: 'short', label: '5,000자' },
  { id: 'medium', label: '10,000자' },
  { id: 'long', label: '15,000자 (권장)' },
  { id: 'ultra', label: '20,000자+' },
];

const CARD_TARGETS = [
  { id: 'smallbiz', label: '소상공인 / 자영업자', desc: '음식점·카페·미용실·편의점 등' },
  { id: 'hospital', label: '병원 / 의원 원장', desc: '의원·치과·한의원·피부과 등' },
  { id: 'both', label: '통합 (소상공인 + 병원)', desc: '업종별 섹션 분리 작성' },
];

const css = `
  * { box-sizing: border-box; }
  body { background: #f0f2f5; }
  .wrap { max-width: 900px; margin: 0 auto; padding: 24px 16px; }
  .header { background: #1a1a2e; color: #fff; border-radius: 12px; padding: 24px 28px; margin-bottom: 20px; }
  .header h1 { margin: 0 0 4px; font-size: 22px; font-weight: 700; }
  .header p { margin: 0; font-size: 13px; color: #aaa; }
  .badge { display: inline-block; background: #e94560; color: #fff; font-size: 11px; padding: 2px 8px; border-radius: 20px; margin-left: 8px; vertical-align: middle; }
  .card { background: #fff; border-radius: 12px; padding: 20px 24px; margin-bottom: 16px; box-shadow: 0 1px 4px rgba(0,0,0,0.07); }
  .card-title { font-size: 13px; font-weight: 700; color: #555; margin: 0 0 14px; text-transform: uppercase; letter-spacing: 0.5px; }
  .style-grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 8px; }
  .style-btn { border: 1.5px solid #e0e0e0; border-radius: 8px; padding: 10px 12px; cursor: pointer; background: #fff; text-align: left; transition: all 0.15s; }
  .style-btn:hover { border-color: #4f8ef7; }
  .style-btn.active { border-color: #4f8ef7; background: #f0f5ff; }
  .style-btn .name { font-size: 13px; font-weight: 700; color: #222; display: block; margin-bottom: 2px; }
  .style-btn .desc { font-size: 11px; color: #888; display: block; }
  .jpintech-tag { background: #e94560; color: #fff; font-size: 10px; padding: 1px 5px; border-radius: 4px; margin-left: 4px; }
  .target-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; }
  .target-btn { border: 1.5px solid #e0e0e0; border-radius: 8px; padding: 10px 12px; cursor: pointer; background: #fff; text-align: left; transition: all 0.15s; }
  .target-btn:hover { border-color: #f59e0b; }
  .target-btn.active { border-color: #f59e0b; background: #fffbeb; }
  .target-btn .name { font-size: 12px; font-weight: 700; color: #222; display: block; margin-bottom: 2px; }
  .target-btn .desc { font-size: 10px; color: #888; display: block; }
  .target-notice { font-size: 12px; color: #f59e0b; background: #fffbeb; border: 1px solid #fde68a; border-radius: 6px; padding: 8px 12px; margin-top: 8px; }
  .cat-grid { display: flex; flex-wrap: wrap; gap: 6px; }
  .cat-btn { border: 1.5px solid #e0e0e0; border-radius: 20px; padding: 5px 14px; font-size: 12px; cursor: pointer; background: #fff; color: #444; transition: all 0.15s; }
  .cat-btn:hover { border-color: #4f8ef7; color: #4f8ef7; }
  .cat-btn.active { border-color: #4f8ef7; background: #4f8ef7; color: #fff; }
  .len-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 6px; }
  .len-btn { border: 1.5px solid #e0e0e0; border-radius: 6px; padding: 7px 4px; font-size: 12px; cursor: pointer; background: #fff; color: #444; text-align: center; transition: all 0.15s; }
  .len-btn.active { border-color: #4f8ef7; background: #4f8ef7; color: #fff; }
  .form-row { margin-bottom: 14px; }
  .form-label { font-size: 12px; color: #666; margin-bottom: 6px; display: block; font-weight: 600; }
  .form-input { width: 100%; border: 1.5px solid #e0e0e0; border-radius: 8px; padding: 10px 12px; font-size: 14px; outline: none; transition: border-color 0.15s; font-family: inherit; }
  .form-input:focus { border-color: #4f8ef7; }
  .checks { display: flex; gap: 16px; flex-wrap: wrap; }
  .check-label { display: flex; align-items: center; gap: 6px; font-size: 13px; color: #444; cursor: pointer; }
  .check-label input { width: 15px; height: 15px; cursor: pointer; accent-color: #4f8ef7; }
  .cta-row { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
  .gen-btn { width: 100%; padding: 14px; background: #1a1a2e; color: #fff; border: none; border-radius: 10px; font-size: 15px; font-weight: 700; cursor: pointer; transition: background 0.15s; margin-top: 4px; }
  .gen-btn:hover:not(:disabled) { background: #16213e; }
  .gen-btn:disabled { background: #aaa; cursor: not-allowed; }
  .gen-btn.loading { background: #e94560; }
  .result-area { background: #f8f9fa; border: 1.5px solid #e0e0e0; border-radius: 8px; padding: 16px; min-height: 200px; white-space: pre-wrap; font-size: 13px; line-height: 1.8; color: #333; max-height: 600px; overflow-y: auto; }
  .result-actions { display: flex; gap: 8px; margin-bottom: 10px; }
  .action-btn { flex: 1; padding: 9px; border: 1.5px solid #e0e0e0; border-radius: 7px; background: #fff; font-size: 12px; cursor: pointer; font-weight: 600; color: #444; transition: all 0.15s; }
  .action-btn:hover { border-color: #4f8ef7; color: #4f8ef7; }
  .action-btn.green { border-color: #10b981; color: #10b981; }
  .stat-row { display: flex; gap: 12px; margin-bottom: 10px; flex-wrap: wrap; }
  .stat { background: #f0f5ff; border-radius: 6px; padding: 6px 12px; font-size: 12px; color: #4f8ef7; font-weight: 600; }
  .error { background: #fff0f0; border: 1px solid #ffcdd2; border-radius: 8px; padding: 12px 16px; color: #c62828; font-size: 13px; margin-bottom: 12px; }
  .tab-row { display: flex; gap: 4px; margin-bottom: 16px; }
  .tab { padding: 8px 18px; border-radius: 8px; cursor: pointer; font-size: 13px; font-weight: 600; color: #888; background: transparent; border: none; }
  .tab.active { background: #fff; color: #1a1a2e; box-shadow: 0 1px 4px rgba(0,0,0,0.1); }
  .history-item { border: 1px solid #e0e0e0; border-radius: 8px; padding: 12px; margin-bottom: 8px; cursor: pointer; transition: border-color 0.15s; }
  .history-item:hover { border-color: #4f8ef7; }
  .history-kw { font-size: 13px; font-weight: 700; color: #222; }
  .history-meta { font-size: 11px; color: #999; margin-top: 2px; }
  .history-preview { font-size: 12px; color: #666; margin-top: 6px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .spinner { display: inline-block; width: 14px; height: 14px; border: 2px solid rgba(255,255,255,0.3); border-top-color: #fff; border-radius: 50%; animation: spin 0.7s linear infinite; margin-right: 8px; vertical-align: middle; }
  @keyframes spin { to { transform: rotate(360deg); } }
  @media (max-width: 600px) {
    .style-grid { grid-template-columns: 1fr 1fr; }
    .target-grid { grid-template-columns: 1fr; }
    .len-grid { grid-template-columns: repeat(2, 1fr); }
    .cta-row { grid-template-columns: 1fr; }
  }
`;

export default function Home() {
  const [activeTab, setActiveTab] = useState('write');
  const [keyword, setKeyword] = useState('');
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('카드매출담보대출');
  const [customCategory, setCustomCategory] = useState('');
  const [cardTarget, setCardTarget] = useState('smallbiz');
  const [style, setStyle] = useState('jpintech');
  const [customTone, setCustomTone] = useState('');
  const [length, setLength] = useState('long');
  const [includeCase, setIncludeCase] = useState(true);
  const [includeCTA, setIncludeCTA] = useState(true);
  const [includeStats, setIncludeStats] = useState(true);
  const [ctaPhone, setCtaPhone] = useState('010-3921-2350');
  const [ctaKakao, setCtaKakao] = useState('');
  const [generating, setGenerating] = useState(false);
  const [result, setResult] = useState('');
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);
  const [usage, setUsage] = useState(null);
  const [history, setHistory] = useState([]);

  useEffect(() => {
    try {
      const saved = localStorage.getItem('blog_history_v2');
      if (saved) setHistory(JSON.parse(saved));
    } catch {}
  }, []);

  const saveHistory = (kw, text) => {
    const entry = { id: Date.now(), keyword: kw, style, category, charCount: text.length, date: new Date().toLocaleDateString('ko-KR'), fullText: text, preview: text.substring(0, 120) };
    const updated = [entry, ...history].slice(0, 30);
    setHistory(updated);
    try { localStorage.setItem('blog_history_v2', JSON.stringify(updated)); } catch {}
  };

  const handleGenerate = async () => {
    const finalCategory = category === '직접입력' ? customCategory : category;
    if (!keyword.trim()) { setError('키워드를 입력해주세요.'); return; }
    if (!finalCategory.trim()) { setError('카테고리를 입력해주세요.'); return; }
    setGenerating(true); setError(''); setResult(''); setUsage(null);
    try {
      const res = await fetch('/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ keyword, title, category: finalCategory, cardTarget: finalCategory === '카드매출담보대출' ? cardTarget : null, style, customTone, length, includeCase, includeCTA, includeStats, ctaPhone, ctaKakao }),
      });
      const data = await res.json();
      if (data.error) { setError(data.error); return; }
      setResult(data.text);
      setUsage(data.usage);
      saveHistory(keyword, data.text);
    } catch (err) {
      setError('네트워크 오류가 발생했습니다.');
    } finally {
      setGenerating(false);
    }
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(result).then(() => { setCopied(true); setTimeout(() => setCopied(false), 2000); }).catch(() => {
      const ta = document.createElement('textarea'); ta.value = result; document.body.appendChild(ta); ta.select(); document.execCommand('copy'); document.body.removeChild(ta);
      setCopied(true); setTimeout(() => setCopied(false), 2000);
    });
  };

  const handleDownload = () => {
    const blob = new Blob([result], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a'); a.href = url; a.download = `blog_${keyword}_${new Date().toISOString().slice(0,10)}.txt`; a.click(); URL.revokeObjectURL(url);
  };

  return (
    <>
      <style>{css}</style>
      <div className="wrap">
        <div className="header">
          <h1>MOA 블로그 라이터 <span className="badge">v2</span></h1>
          <p>네이버 블로그 SEO 자동생성기 · 제이핀테크 톤 추가 · 카드매출 타겟 분리</p>
        </div>
        <div className="tab-row">
          <button className={`tab ${activeTab === 'write' ? 'active' : ''}`} onClick={() => setActiveTab('write')}>✍️ 글 작성</button>
          <button className={`tab ${activeTab === 'history' ? 'active' : ''}`} onClick={() => setActiveTab('history')}>📚 히스토리 ({history.length})</button>
        </div>
        {activeTab === 'write' && (
          <>
            <div className="card">
              <div className="card-title">브랜드 톤 선택</div>
              <div className="style-grid">
                {STYLES.map(s => (
                  <button key={s.id} className={`style-btn ${style === s.id ? 'active' : ''}`} onClick={() => setStyle(s.id)}>
                    <span className="name">{s.label}{s.id === 'jpintech' && <span className="jpintech-tag">NEW</span>}</span>
                    <span className="desc">{s.desc}</span>
                  </button>
                ))}
              </div>
              {style === 'custom' && (
                <textarea className="form-input" style={{ marginTop: 10, height: 80, resize: 'vertical' }} placeholder="예: 친근하고 편안한 말투..." value={customTone} onChange={e => setCustomTone(e.target.value)} />
              )}
            </div>
            <div className="card">
              <div className="card-title">카테고리</div>
              <div className="cat-grid">
                {CATEGORIES.map(c => (
                  <button key={c} className={`cat-btn ${category === c ? 'active' : ''}`} onClick={() => setCategory(c)}>{c}</button>
                ))}
              </div>
              {category === '직접입력' && (
                <input className="form-input" style={{ marginTop: 10 }} placeholder="카테고리 직접 입력..." value={customCategory} onChange={e => setCustomCategory(e.target.value)} />
              )}
              {category === '카드매출담보대출' && (
                <div style={{ marginTop: 14 }}>
                  <div className="form-label" style={{ marginBottom: 8 }}>🎯 타겟 선택 (카드매출담보대출 전용)</div>
                  <div className="target-grid">
                    {CARD_TARGETS.map(t => (
                      <button key={t.id} className={`target-btn ${cardTarget === t.id ? 'active' : ''}`} onClick={() => setCardTarget(t.id)}>
                        <span className="name">{t.label}</span>
                        <span className="desc">{t.desc}</span>
                      </button>
                    ))}
                  </div>
                  {cardTarget === 'smallbiz' && <div className="target-notice">음식점·카페·미용실 등 업종 사례로 작성 — 병원 내용 제외</div>}
                  {cardTarget === 'hospital' && <div className="target-notice">의원·치과·한의원 원장 타겟 — 건강보험 환급 매출 포함</div>}
                  {cardTarget === 'both' && <div className="target-notice">소상공인 + 병원 섹션 분리하여 통합 작성</div>}
                </div>
              )}
            </div>
            <div className="card">
              <div className="card-title">키워드 & 제목</div>
              <div className="form-row">
                <label className="form-label">메인 키워드 *</label>
                <input className="form-input" placeholder="예: 카드매출담보대출, 소상공인 운영자금..." value={keyword} onChange={e => setKeyword(e.target.value)} />
              </div>
              <div className="form-row" style={{ marginBottom: 0 }}>
                <label className="form-label">제목 (선택 — 비워두면 AI가 추천)</label>
                <input className="form-input" placeholder="직접 제목 지정 시 입력..." value={title} onChange={e => setTitle(e.target.value)} />
              </div>
            </div>
            <div className="card">
              <div className="card-title">글 분량</div>
              <div className="len-grid">
                {LENGTHS.map(l => (
                  <button key={l.id} className={`len-btn ${length === l.id ? 'active' : ''}`} onClick={() => setLength(l.id)}>{l.label}</button>
                ))}
              </div>
            </div>
            <div className="card">
              <div className="card-title">포함 요소</div>
              <div className="checks" style={{ marginBottom: 14 }}>
                <label className="check-label"><input type="checkbox" checked={includeCase} onChange={e => setIncludeCase(e.target.checked)} />업종별 사례</label>
                <label className="check-label"><input type="checkbox" checked={includeStats} onChange={e => setIncludeStats(e.target.checked)} />수치/통계</label>
                <label className="check-label"><input type="checkbox" checked={includeCTA} onChange={e => setIncludeCTA(e.target.checked)} />CTA 상담 안내</label>
              </div>
              {includeCTA && (
                <div className="cta-row">
                  <div>
                    <label className="form-label">전화번호</label>
                    <input className="form-input" value={ctaPhone} onChange={e => setCtaPhone(e.target.value)} placeholder="010-0000-0000" />
                  </div>
                  <div>
                    <label className="form-label">카카오톡 아이디 (선택)</label>
                    <input className="form-input" value={ctaKakao} onChange={e => setCtaKakao(e.target.value)} placeholder="kakao_id" />
                  </div>
                </div>
              )}
            </div>
            <button className={`gen-btn ${generating ? 'loading' : ''}`} onClick={handleGenerate} disabled={generating}>
              {generating ? <><span className="spinner" />생성 중...</> : '🚀 블로그 글 생성하기'}
            </button>
            {error && <div className="error" style={{ marginTop: 16 }}>⚠️ {error}</div>}
            {result && (
              <div className="card" style={{ marginTop: 16 }}>
                <div className="stat-row">
                  <div className="stat">📝 {result.length.toLocaleString()}자</div>
                  {usage && <div className="stat">🔤 입력 {usage.input_tokens?.toLocaleString()} / 출력 {usage.output_tokens?.toLocaleString()} 토큰</div>}
                </div>
                <div className="result-actions">
                  <button className={`action-btn ${copied ? 'green' : ''}`} onClick={handleCopy}>{copied ? '✅ 복사됨!' : '📋 전체 복사'}</button>
                  <button className="action-btn" onClick={handleDownload}>💾 TXT 다운로드</button>
                  <button className="action-btn" onClick={() => setResult('')}>🗑️ 초기화</button>
                </div>
                <div className="result-area">{result}</div>
              </div>
            )}
          </>
        )}
        {activeTab === 'history' && (
          <div className="card">
            <div className="card-title">생성 히스토리</div>
            {history.length === 0 && <p style={{ color: '#999', fontSize: 13 }}>아직 생성된 글이 없습니다.</p>}
            {history.map(item => (
              <div key={item.id} className="history-item" onClick={() => { setResult(item.fullText); setActiveTab('write'); }}>
                <div className="history-kw">{item.keyword}</div>
                <div className="history-meta">{item.category} · {item.style} · {item.charCount?.toLocaleString()}자 · {item.date}</div>
                <div className="history-preview">{item.preview}</div>
              </div>
            ))}
            {history.length > 0 && (
              <button className="action-btn" style={{ marginTop: 8 }} onClick={() => { setHistory([]); localStorage.removeItem('blog_history_v2'); }}>
                🗑️ 히스토리 전체 삭제
              </button>
            )}
          </div>
        )}
      </div>
    </>
  );
}
