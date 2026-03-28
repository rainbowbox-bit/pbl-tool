import React, { useState, useCallback, useEffect, useMemo } from 'react';
import { SIX_DOMAINS, DOMAIN_ORDER, PBL_PHASES } from './data/curriculum';
import { useAI } from './hooks/useAI';
import { generateDocx } from './utils/docxGenerator';
import ApiKeyModal from './components/ApiKeyModal';

// ─────────── 共用元件 ───────────
const Label = ({ children, required }) => (
  <label style={{ display: 'block', fontWeight: '600', color: '#2D5A52', marginBottom: 6, fontSize: 14 }}>
    {children}{required && <span style={{ color: '#E53935', marginLeft: 4 }}>*</span>}
  </label>
);

const Input = ({ value, onChange, placeholder, multiline, rows = 3 }) => {
  const base = {
    width: '100%', boxSizing: 'border-box', padding: '10px 14px',
    border: '2px solid #C8E0DB', borderRadius: 10, fontSize: 14,
    fontFamily: 'inherit', color: '#333', background: '#FAFFFE',
    outline: 'none', resize: multiline ? 'vertical' : 'none',
    transition: 'border-color 0.2s',
  };
  return multiline
    ? <textarea value={value} onChange={e => onChange(e.target.value)}
        placeholder={placeholder} rows={rows}
        style={base} onFocus={e => e.target.style.borderColor = '#4A7C6F'}
        onBlur={e => e.target.style.borderColor = '#C8E0DB'} />
    : <input value={value} onChange={e => onChange(e.target.value)}
        placeholder={placeholder} style={{ ...base, height: 42 }}
        onFocus={e => e.target.style.borderColor = '#4A7C6F'}
        onBlur={e => e.target.style.borderColor = '#C8E0DB'} />;
};

const BTN_STYLES = {
  primary: { background: 'linear-gradient(135deg, #4A7C6F, #2D5A52)', color: '#fff' },
  secondary: { background: '#EEF7F5', color: '#2D5A52', border: '2px solid #C8E0DB' },
  ghost: { background: 'transparent', color: '#4A7C6F', border: '2px solid #4A7C6F' },
  danger: { background: '#FFF3F3', color: '#C62828', border: '2px solid #FFCDD2' },
};

const Btn = ({ onClick, children, variant = 'primary', disabled, style = {} }) => {
  return (
    <button onClick={onClick} disabled={disabled} style={{
      padding: '10px 22px', borderRadius: 10, fontWeight: '600', fontSize: 14,
      cursor: disabled ? 'not-allowed' : 'pointer', border: 'none', ...BTN_STYLES[variant],
      opacity: disabled ? 0.5 : 1, transition: 'all 0.2s',
      fontFamily: 'inherit', ...style
    }}>{children}</button>
  );
};

const AISuggestionBox = ({ suggestion, loading, error, onAsk }) => (
  <div style={{
    background: 'linear-gradient(135deg, #F0FAF8, #E8F5F2)',
    border: '2px solid #A8D5CB', borderRadius: 16, padding: 20,
    marginTop: 20,
  }}>
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        <span style={{ fontSize: 20 }}>🤖</span>
        <span style={{ fontWeight: '700', color: '#2D5A52', fontSize: 15 }}>AI 課程顧問建議</span>
      </div>
      <Btn onClick={onAsk} disabled={loading} variant="ghost" style={{ padding: '6px 14px', fontSize: 13 }}>
        {loading ? '分析中…' : suggestion ? '重新分析' : '請 AI 給建議'}
      </Btn>
    </div>
    {error && <div style={{ background: '#FFEBEE', border: '1px solid #FFCDD2', borderRadius: 8, padding: 12, color: '#C62828', fontSize: 13 }}>{error}</div>}
    {loading && (
      <div style={{ display: 'flex', gap: 6, padding: '8px 0' }}>
        {[0,1,2].map(i => (
          <div key={i} style={{
            width: 8, height: 8, borderRadius: '50%', background: '#4A7C6F',
            animation: 'bounce 1.2s ease-in-out infinite',
            animationDelay: `${i * 0.2}s`
          }} />
        ))}
      </div>
    )}
    {suggestion && !loading && (
      <p style={{ margin: 0, lineHeight: 1.8, color: '#2D5A52', fontSize: 14, whiteSpace: 'pre-wrap' }}>{suggestion}</p>
    )}
    {!suggestion && !loading && !error && (
      <p style={{ margin: 0, color: '#7AADA5', fontSize: 13, fontStyle: 'italic' }}>
        填完本步驟後，點擊右上角按鈕，AI 顧問將為你分析並提供具體建議。
      </p>
    )}
  </div>
);

// ─────────── 步驟元件 ───────────

// Step 0: 設定
function Step0({ data, onChange }) {
  const ages = data?.ageGroups || [];
  const toggleAge = (age) => {
    onChange('ageGroups', ages.includes(age) ? ages.filter(a => a !== age) : [...ages, age].sort());
  };
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <div>
        <Label required>班別名稱</Label>
        <Input value={data?.className || ''} onChange={v => onChange('className', v)} placeholder="例：陽光班" />
      </div>
      <div>
        <Label required>混齡年齡層（可複選）</Label>
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginTop: 4 }}>
          {['3', '4', '5'].map(age => {
            const label = `${age}-${parseInt(age)+1}歲`;
            const selected = ages.includes(age);
            return (
              <button key={age} onClick={() => toggleAge(age)} style={{
                padding: '10px 20px', borderRadius: 12, fontWeight: '600', fontSize: 14,
                border: `2px solid ${selected ? '#4A7C6F' : '#C8E0DB'}`,
                background: selected ? '#4A7C6F' : '#FAFFFE',
                color: selected ? '#fff' : '#666',
                cursor: 'pointer', fontFamily: 'inherit', transition: 'all 0.2s'
              }}>{label}</button>
            );
          })}
        </div>
      </div>
      <div>
        <Label required>執行週期</Label>
        <Input value={data?.duration || ''} onChange={v => onChange('duration', v)} placeholder="例：114 學年度下學期，約 6 週（3月～4月）" />
      </div>
      <div style={{ background: '#FFF8E1', border: '1px solid #FFE082', borderRadius: 12, padding: 16 }}>
        <p style={{ margin: 0, fontSize: 13, color: '#795548', lineHeight: 1.7 }}>
          <strong>💡 提醒：</strong>本工具適用於「已選定主題」的 PBL 課程深度規劃。
          若尚未確定主題，建議先與班級幼兒進行興趣觀察與討論，再使用此工具。
        </p>
      </div>
    </div>
  );
}

// Step 1: 主題脈絡
function Step1({ data, onChange }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <div>
        <Label required>主題名稱</Label>
        <Input value={data?.themeName || ''} onChange={v => onChange('themeName', v)} placeholder="例：情緒萬花筒、我們的社區、水的探索" />
      </div>
      <div>
        <Label required>主題來源</Label>
        <Input value={data?.themeSource || ''} onChange={v => onChange('themeSource', v)}
          multiline rows={3} placeholder="說明這個主題是如何浮現的。例：幼兒在扮演區發生衝突後，老師觀察到班上對情緒表達有強烈興趣…" />
      </div>
      <div>
        <Label required>幼兒先備知識</Label>
        <Input value={data?.priorKnowledge || ''} onChange={v => onChange('priorKnowledge', v)}
          multiline rows={3} placeholder="幼兒對此主題已有哪些了解？有什麼相關生活經驗？" />
      </div>
      <div>
        <Label required>驅動問題</Label>
        <Input value={data?.drivingQuestion || ''} onChange={v => onChange('drivingQuestion', v)}
          multiline rows={2} placeholder="以幼兒的角度提出核心探究問題。例：我們的感覺從哪裡來？我們可以怎麼讓心情變好？" />
        <p style={{ margin: '6px 0 0', fontSize: 12, color: '#888' }}>好的驅動問題應具體、開放且與幼兒生活相關</p>
      </div>
      <div>
        <Label>預期探究方向</Label>
        <Input value={data?.explorationDirection || ''} onChange={v => onChange('explorationDirection', v)}
          multiline rows={3} placeholder="老師預計引導幼兒探索哪些方向？（非固定答案，可隨探究調整）" />
      </div>
    </div>
  );
}

// Step 2: 六大領域
function Step2({ data, onChange, ageGroups }) {
  const [activeTab, setActiveTab] = useState('physical');
  const domain = SIX_DOMAINS[activeTab];
  const domainData = data?.[activeTab] || {};

  const updateDomain = (field, value) => {
    onChange(activeTab, { ...domainData, [field]: value });
  };

  const toggleGoal = (goalText) => {
    const current = domainData.goals || [];
    const updated = current.includes(goalText) ? current.filter(g => g !== goalText) : [...current, goalText];
    updateDomain('goals', updated);
  };

  return (
    <div>
      {/* 領域切換標籤 */}
      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 20 }}>
        {DOMAIN_ORDER.map(id => {
          const d = SIX_DOMAINS[id];
          const isActive = activeTab === id;
          const domData = data?.[id] || {};
          const hasContent = (domData.goals?.length > 0) || domData.activityLink;
          return (
            <button key={id} onClick={() => setActiveTab(id)} style={{
              padding: '8px 14px', borderRadius: 10, fontWeight: '600', fontSize: 13,
              border: `2px solid ${isActive ? d.accent : '#C8E0DB'}`,
              background: isActive ? d.accent : hasContent ? d.color : '#FAFFFE',
              color: isActive ? '#fff' : '#444',
              cursor: 'pointer', fontFamily: 'inherit', transition: 'all 0.2s',
              position: 'relative'
            }}>
              {d.icon} {d.name}
              {hasContent && !isActive && (
                <span style={{ position: 'absolute', top: -4, right: -4, width: 8, height: 8, borderRadius: '50%', background: d.accent }} />
              )}
            </button>
          );
        })}
      </div>

      {/* 領域內容 */}
      <div style={{ background: domain.color, border: `2px solid ${domain.accent}40`, borderRadius: 16, padding: 20 }}>
        <h3 style={{ margin: '0 0 16px', color: domain.accent }}>{domain.icon} {domain.name}</h3>

        <div style={{ marginBottom: 16 }}>
          <Label>選擇課綱目標（可複選）</Label>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginTop: 8 }}>
            {domain.goals.map(goal => {
              const selected = (domainData.goals || []).includes(goal.text);
              return (
                <label key={goal.id} style={{ display: 'flex', alignItems: 'center', gap: 10, cursor: 'pointer', padding: '8px 12px', borderRadius: 8, background: selected ? `${domain.accent}20` : '#fff', border: `1px solid ${selected ? domain.accent : '#ddd'}` }}>
                  <input type="checkbox" checked={selected} onChange={() => toggleGoal(goal.text)} style={{ width: 16, height: 16, accentColor: domain.accent }} />
                  <span style={{ fontSize: 14, color: '#333' }}>{goal.text}</span>
                </label>
              );
            })}
          </div>
        </div>

        <div style={{ marginBottom: 16 }}>
          <Label>對應的主題活動連結</Label>
          <Input value={domainData.activityLink || ''} onChange={v => updateDomain('activityLink', v)}
            multiline rows={3} placeholder={`說明在「${domain.name}」領域中，哪些主題活動能達成上述目標？`} />
        </div>

        {ageGroups?.length > 0 && (
          <div>
            <Label>混齡差異化目標</Label>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginTop: 8 }}>
              {ageGroups.map(age => {
                const ageKey = `${age}-${parseInt(age)+1}`;
                return (
                  <div key={age} style={{ background: '#fff', borderRadius: 10, padding: 12, border: `1px solid ${domain.accent}40` }}>
                    <div style={{ fontWeight: '700', color: domain.accent, marginBottom: 6, fontSize: 13 }}>
                      {age}-{parseInt(age)+1} 歲
                      <span style={{ fontWeight: '400', color: '#888', marginLeft: 8 }}>
                        參考：{domain.ageTargets?.[ageKey] || ''}
                      </span>
                    </div>
                    <Input value={domainData.ageTargets?.[age] || ''} onChange={v => updateDomain('ageTargets', { ...domainData.ageTargets, [age]: v })}
                      placeholder={`針對 ${age}-${parseInt(age)+1} 歲的具體學習目標…`} />
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// Step 3: 學習歷程
function Step3({ data, onChange }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      {PBL_PHASES.map(phase => {
        const phaseData = data?.[phase.id] || {};
        const colors = {
          launch: { bg: '#FFF3E0', border: '#FB8C00', accent: '#E65100' },
          explore: { bg: '#E3F2FD', border: '#1E88E5', accent: '#0D47A1' },
          conclude: { bg: '#F3E5F5', border: '#8E24AA', accent: '#4A148C' },
        };
        const c = colors[phase.id];
        return (
          <div key={phase.id} style={{ background: c.bg, border: `2px solid ${c.border}40`, borderRadius: 16, padding: 20 }}>
            <div style={{ marginBottom: 16 }}>
              <h3 style={{ margin: '0 0 4px', color: c.accent, fontSize: 18 }}>{phase.name}</h3>
              <p style={{ margin: 0, color: '#666', fontSize: 13 }}>{phase.description}</p>
              <div style={{ marginTop: 8, display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                {phase.suggestions.map(s => (
                  <span key={s} style={{ background: '#fff', border: `1px solid ${c.border}`, borderRadius: 6, padding: '2px 8px', fontSize: 12, color: c.accent }}>{s}</span>
                ))}
              </div>
            </div>
            <div style={{ display: 'grid', gap: 14 }}>
              <div>
                <Label required>主要活動內容</Label>
                <Input value={phaseData.activities || ''} onChange={v => onChange(phase.id, { ...phaseData, activities: v })}
                  multiline rows={3} placeholder="描述此階段的主要活動，包含教師引導方式與幼兒參與形式…" />
              </div>
              <div>
                <Label>學習鷹架策略</Label>
                <Input value={phaseData.scaffolding || ''} onChange={v => onChange(phase.id, { ...phaseData, scaffolding: v })}
                  multiline rows={2} placeholder="老師如何提供鷹架支持？例：提問策略、示範、分組合作、文件記錄…" />
              </div>
              <div className="two-col-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
                <div>
                  <Label>所需資源</Label>
                  <Input value={phaseData.resources || ''} onChange={v => onChange(phase.id, { ...phaseData, resources: v })}
                    multiline rows={2} placeholder="材料、設備、場地、人力…" />
                </div>
                <div>
                  <Label>預計週數</Label>
                  <Input value={phaseData.weeks || ''} onChange={v => onChange(phase.id, { ...phaseData, weeks: v })}
                    placeholder="例：2 週" />
                </div>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

// Step 4: 評量
function Step4({ data, onChange, ageGroups }) {
  const items = data?.summativeItems || [''];
  const setItems = (newItems) => onChange('summativeItems', newItems);
  const ageStandards = data?.ageStandards || {};

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <div>
        <Label required>形成性評量方式</Label>
        <Input value={data?.formative || ''} onChange={v => onChange('formative', v)}
          multiline rows={3} placeholder="在探究過程中，老師如何持續觀察與記錄幼兒的學習？例：軼事記錄、學習檔案、照片、作品蒐集、觀察記錄表…" />
      </div>

      <div>
        <Label required>總結性評量指標</Label>
        <p style={{ margin: '0 0 10px', fontSize: 13, color: '#888' }}>
          列出評量項目，並針對不同年齡層說明具體標準（逆向設計：先定終點，再規劃歷程）
        </p>
        {items.map((item, idx) => (
          <div key={idx} style={{ background: '#F5FAF9', border: '1px solid #C8E0DB', borderRadius: 12, padding: 16, marginBottom: 12 }}>
            <div style={{ display: 'flex', gap: 10, alignItems: 'flex-start', marginBottom: 12 }}>
              <span style={{ background: '#4A7C6F', color: '#fff', borderRadius: '50%', width: 24, height: 24, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12, fontWeight: '700', flexShrink: 0, marginTop: 9 }}>{idx + 1}</span>
              <div style={{ flex: 1 }}>
                <Input value={item} onChange={v => {
                  const newItems = [...items];
                  newItems[idx] = v;
                  setItems(newItems);
                }} placeholder={`評量項目 ${idx + 1}，例：能說出不同情緒的名稱與對應感受`} />
              </div>
              {items.length > 1 && (
                <button onClick={() => setItems(items.filter((_, i) => i !== idx))} style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: 18, color: '#E53935', padding: '8px 4px' }}>✕</button>
              )}
            </div>

            {ageGroups?.length > 0 && (
              <div style={{ marginLeft: 34, display: 'flex', flexDirection: 'column', gap: 8 }}>
                <div style={{ fontSize: 12, color: '#4A7C6F', fontWeight: '600' }}>各年齡層評量標準：</div>
                {ageGroups.map(age => (
                  <div key={age} style={{ display: 'grid', gridTemplateColumns: '80px 1fr', gap: 8, alignItems: 'center' }}>
                    <span style={{ fontSize: 13, fontWeight: '600', color: '#4A7C6F' }}>{age}-{parseInt(age)+1}歲</span>
                    <Input value={ageStandards?.[age]?.[idx] || ''} onChange={v => {
                      const newStandards = { ...ageStandards };
                      if (!newStandards[age]) newStandards[age] = [];
                      const ageArr = [...(newStandards[age] || [])];
                      ageArr[idx] = v;
                      newStandards[age] = ageArr;
                      onChange('ageStandards', newStandards);
                    }} placeholder={`${age}-${parseInt(age)+1}歲的具體表現標準…`} />
                  </div>
                ))}
              </div>
            )}
          </div>
        ))}
        <Btn onClick={() => setItems([...items, ''])} variant="secondary" style={{ width: '100%' }}>
          + 新增評量項目
        </Btn>
      </div>
    </div>
  );
}

// Step 5: 預覽與輸出
function Step5({ formData, onGenerate, generating, onClearData, docxSuccess, docxError }) {
  const { classInfo, themeContext, domainMapping, learningJourney, assessment } = formData;
  const completedDomains = DOMAIN_ORDER.filter(id => {
    const d = domainMapping?.[id] || {};
    return (d.goals?.length > 0) || d.activityLink;
  });

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      {/* 完整度摘要 */}
      <div style={{ background: '#F0FAF8', border: '2px solid #4A7C6F', borderRadius: 16, padding: 20 }}>
        <h3 style={{ margin: '0 0 16px', color: '#2D5A52' }}>📋 課程規劃完整度</h3>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {[
            { label: '班級基本資料', done: !!(classInfo?.className && classInfo?.ageGroups?.length > 0) },
            { label: '主題脈絡', done: !!(themeContext?.themeName && themeContext?.drivingQuestion) },
            { label: `六大領域（已完成 ${completedDomains.length}/6）`, done: completedDomains.length === 6 },
            { label: '學習歷程（三個階段）', done: PBL_PHASES.every(p => learningJourney?.[p.id]?.activities) },
            { label: '評量計畫', done: !!(assessment?.formative && assessment?.summativeItems?.some(i => i)) },
          ].map(({ label, done }) => (
            <div key={label} style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <span style={{ fontSize: 18 }}>{done ? '✅' : '⚠️'}</span>
              <span style={{ fontSize: 14, color: done ? '#2D5A52' : '#E65100', fontWeight: done ? '400' : '600' }}>{label}</span>
            </div>
          ))}
        </div>
      </div>

      {/* 主題摘要 */}
      <div style={{ background: '#fff', border: '1px solid #C8E0DB', borderRadius: 16, padding: 20 }}>
        <h4 style={{ margin: '0 0 12px', color: '#4A7C6F' }}>主題摘要</h4>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
          <div><span style={{ fontSize: 12, color: '#888' }}>班別</span><br /><strong>{classInfo?.className || '—'}</strong></div>
          <div><span style={{ fontSize: 12, color: '#888' }}>年齡層</span><br /><strong>{(classInfo?.ageGroups || []).map(a => `${a}-${parseInt(a)+1}歲`).join('、') || '—'}</strong></div>
          <div style={{ gridColumn: '1 / -1' }}><span style={{ fontSize: 12, color: '#888' }}>主題名稱</span><br /><strong style={{ fontSize: 18, color: '#2D5A52' }}>{themeContext?.themeName || '—'}</strong></div>
          <div style={{ gridColumn: '1 / -1' }}><span style={{ fontSize: 12, color: '#888' }}>驅動問題</span><br /><em style={{ color: '#444' }}>{themeContext?.drivingQuestion || '—'}</em></div>
        </div>
      </div>

      {/* 下載按鈕 */}
      <div style={{ textAlign: 'center', padding: 20 }}>
        <Btn onClick={onGenerate} disabled={generating} style={{ fontSize: 16, padding: '14px 40px' }}>
          {generating ? '⏳ 產生中…' : '📄 下載 PBL 課程規劃表 (.docx)'}
        </Btn>
        {docxSuccess && (
          <div style={{ marginTop: 12, padding: '10px 16px', background: '#E8F5E9', border: '1px solid #A5D6A7', borderRadius: 10, color: '#2E7D32', fontSize: 14, fontWeight: '600' }}>
            ✓ 文件已下載！
          </div>
        )}
        {docxError && (
          <div style={{ marginTop: 12, padding: '10px 16px', background: '#FFEBEE', border: '1px solid #FFCDD2', borderRadius: 10, color: '#C62828', fontSize: 13 }}>
            ⚠ {docxError}
          </div>
        )}
        <p style={{ margin: '12px 0 0', fontSize: 13, color: '#888' }}>
          文件將包含六大領域對照表、學習歷程規劃、評量計畫及 AI 顧問建議摘要
        </p>
      </div>

      {/* 清除資料 */}
      <div style={{ textAlign: 'center', paddingTop: 8, borderTop: '1px dashed #C8E0DB' }}>
        <Btn onClick={onClearData} variant="danger" style={{ fontSize: 13, padding: '8px 20px' }}>
          🗑️ 清除所有課程規劃資料
        </Btn>
        <p style={{ margin: '6px 0 0', fontSize: 12, color: '#aaa' }}>清除後無法復原，建議先下載文件再清除</p>
      </div>
    </div>
  );
}

// ─────────── 主應用 ───────────
const STEPS = [
  { title: '班級設定', icon: '🏫' },
  { title: '主題脈絡', icon: '🌱' },
  { title: '六大領域', icon: '📚' },
  { title: '學習歷程', icon: '🗺️' },
  { title: '評量設計', icon: '✏️' },
  { title: '輸出文件', icon: '📄' },
];

function loadFormData(key, fallback) {
  try {
    const saved = JSON.parse(localStorage.getItem('pbl_form_data') || '{}');
    return saved[key] ?? fallback;
  } catch { return fallback; }
}

export default function App() {
  const [currentStep, setCurrentStep] = useState(() =>
    parseInt(localStorage.getItem('pbl_current_step') || '0', 10)
  );
  const [apiKey, setApiKey] = useState(() => sessionStorage.getItem('pbl_anthropic_api_key') || '');
  const [geminiKey, setGeminiKey] = useState(() => sessionStorage.getItem('pbl_gemini_api_key') || '');
  const [showApiModal, setShowApiModal] = useState(false);
  const [aiSuggestions, setAiSuggestions] = useState(() => {
    try { return JSON.parse(localStorage.getItem('pbl_ai_suggestions') || '{}'); }
    catch { return {}; }
  });
  const [generating, setGenerating] = useState(false);
  const [docxSuccess, setDocxSuccess] = useState(false);
  const [docxError, setDocxError] = useState('');

  const [classInfo, setClassInfo] = useState(() => loadFormData('classInfo', {}));
  const [themeContext, setThemeContext] = useState(() => loadFormData('themeContext', {}));
  const [domainMapping, setDomainMapping] = useState(() => loadFormData('domainMapping', {}));
  const [learningJourney, setLearningJourney] = useState(() => loadFormData('learningJourney', {}));
  const [assessment, setAssessment] = useState(() => loadFormData('assessment', { summativeItems: [''] }));

  const { askAI, loading: aiLoading, error: aiError } = useAI();

  // 自動開啟 Modal（首次無 API Key 時）
  useEffect(() => {
    if (!apiKey) setShowApiModal(true);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // 持久化 API Keys（sessionStorage：關閉分頁即清除）
  useEffect(() => {
    if (apiKey) sessionStorage.setItem('pbl_anthropic_api_key', apiKey);
    else sessionStorage.removeItem('pbl_anthropic_api_key');
  }, [apiKey]);
  useEffect(() => {
    if (geminiKey) sessionStorage.setItem('pbl_gemini_api_key', geminiKey);
    else sessionStorage.removeItem('pbl_gemini_api_key');
  }, [geminiKey]);

  // 持久化表單資料
  useEffect(() => {
    localStorage.setItem('pbl_form_data', JSON.stringify(
      { classInfo, themeContext, domainMapping, learningJourney, assessment }
    ));
  }, [classInfo, themeContext, domainMapping, learningJourney, assessment]);
  useEffect(() => {
    localStorage.setItem('pbl_ai_suggestions', JSON.stringify(aiSuggestions));
  }, [aiSuggestions]);
  useEffect(() => {
    localStorage.setItem('pbl_current_step', String(currentStep));
  }, [currentStep]);

  const formData = useMemo(
    () => ({ classInfo, themeContext, domainMapping, learningJourney, assessment, aiSuggestions }),
    [classInfo, themeContext, domainMapping, learningJourney, assessment, aiSuggestions]
  );

  const validateStep = (step) => {
    if (step === 0) return !!(classInfo.className && classInfo.ageGroups?.length > 0 && classInfo.duration);
    if (step === 1) return !!(themeContext.themeName && themeContext.themeSource && themeContext.drivingQuestion);
    if (step === 2) return DOMAIN_ORDER.some(id => domainMapping[id]?.goals?.length > 0);
    if (step === 3) return PBL_PHASES.some(p => learningJourney[p.id]?.activities);
    if (step === 4) return !!(assessment.formative);
    return true;
  };

  const handleClearData = () => {
    if (!window.confirm('確定要清除所有課程規劃資料嗎？此動作無法復原。')) return;
    ['pbl_form_data', 'pbl_ai_suggestions', 'pbl_current_step'].forEach(k => localStorage.removeItem(k));
    ['pbl_anthropic_api_key', 'pbl_gemini_api_key'].forEach(k => sessionStorage.removeItem(k));
    window.location.reload();
  };

  const handleAsk = useCallback(async () => {
    const stepIndex = currentStep - 1; // steps 1-4 map to AI prompt indices 1-4
    if (stepIndex < 1 || stepIndex > 4) return;
    const result = await askAI(stepIndex, formData, apiKey);
    if (result) setAiSuggestions(prev => ({ ...prev, [stepIndex - 1]: result }));
  }, [currentStep, formData, apiKey, askAI]);

  const handleGenerate = async () => {
    setGenerating(true);
    setDocxSuccess(false);
    setDocxError('');
    try {
      await generateDocx(formData);
      setDocxSuccess(true);
      setTimeout(() => setDocxSuccess(false), 3000);
    } catch (e) {
      setDocxError('文件生成失敗：' + e.message);
    } finally {
      setGenerating(false);
    }
  };

  const showAI = currentStep >= 1 && currentStep <= 4;

  return (
    <div style={{ minHeight: '100vh', background: 'linear-gradient(160deg, #F0FAF8 0%, #E8F5F0 50%, #FBF8F3 100%)', fontFamily: '"Noto Sans TC", "Microsoft JhengHei", sans-serif' }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Noto+Sans+TC:wght@400;500;600;700&display=swap');
        @keyframes bounce { 0%,80%,100%{transform:scale(0)} 40%{transform:scale(1)} }
        * { box-sizing: border-box; }
        ::-webkit-scrollbar { width: 6px; }
        ::-webkit-scrollbar-track { background: #f0f0f0; }
        ::-webkit-scrollbar-thumb { background: #4A7C6F; border-radius: 3px; }
        @media (max-width: 480px) { .step-label { display: none; } }
        @media (max-width: 560px) { .two-col-grid { grid-template-columns: 1fr !important; } }
      `}</style>

      {/* 頂部標題 */}
      <header style={{ background: 'linear-gradient(135deg, #2D5A52, #4A7C6F)', padding: '20px 24px', color: '#fff', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <div style={{ fontSize: 12, opacity: 0.7, marginBottom: 4 }}>袋鼠老師陪你幼教有愛</div>
          <h1 style={{ margin: 0, fontSize: 22, fontWeight: '700' }}>🌿 PBL 課程規劃助手</h1>
          <div style={{ fontSize: 12, opacity: 0.7, marginTop: 4 }}>專題式學習 · 六大領域 · 混齡班設計</div>
        </div>
        {/* API Key 設定按鈕 */}
        <button onClick={() => setShowApiModal(true)} style={{
          padding: '8px 16px', borderRadius: 10,
          border: '2px solid rgba(255,255,255,0.4)',
          background: apiKey ? 'rgba(168,213,203,0.3)' : 'rgba(255,100,100,0.25)',
          color: '#fff', fontFamily: 'inherit', fontSize: 13,
          cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 6,
        }}>
          <span>{apiKey ? '🔑' : '⚠️'}</span>
          <span>{apiKey ? 'API 已設定' : '設定 API Key'}</span>
        </button>
      </header>

      {showApiModal && (
        <ApiKeyModal
          apiKey={apiKey}
          geminiKey={geminiKey}
          onSave={(anthropic, gemini) => {
            setApiKey(anthropic);
            setGeminiKey(gemini);
            setShowApiModal(false);
          }}
          onClose={() => setShowApiModal(false)}
        />
      )}

      <div style={{ maxWidth: 860, margin: '0 auto', padding: '24px 16px' }}>

        {/* 步驟進度條 */}
        <div style={{ background: '#fff', borderRadius: 16, padding: '16px 20px', marginBottom: 24, boxShadow: '0 2px 12px rgba(74,124,111,0.08)' }}>
          <div style={{ display: 'flex', alignItems: 'center' }}>
            {STEPS.map((step, idx) => (
              <React.Fragment key={idx}>
                <button onClick={() => setCurrentStep(idx)} style={{
                  display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4,
                  background: 'none', border: 'none', cursor: 'pointer',
                  padding: '6px 8px', borderRadius: 10,
                  flex: 1, minWidth: 0,
                }}>
                  <div style={{
                    width: 36, height: 36, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center',
                    background: idx === currentStep ? '#4A7C6F' : idx < currentStep ? '#A8D5CB' : '#F0F4F3',
                    color: idx <= currentStep ? '#fff' : '#999',
                    fontSize: idx === currentStep ? 16 : 14,
                    fontWeight: '700', transition: 'all 0.3s',
                    border: idx === currentStep ? '3px solid #2D5A52' : '3px solid transparent'
                  }}>
                    {idx < currentStep ? '✓' : step.icon}
                  </div>
                  <span className="step-label" style={{ fontSize: 11, color: idx === currentStep ? '#2D5A52' : idx < currentStep ? '#4A7C6F' : '#999', fontWeight: idx === currentStep ? '700' : '400', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', maxWidth: '100%' }}>
                    {step.title}
                  </span>
                </button>
                {idx < STEPS.length - 1 && (
                  <div style={{ flex: 1, height: 3, background: idx < currentStep ? '#4A7C6F' : '#E8F0EE', borderRadius: 2, maxWidth: 40, margin: '0 2px', transition: 'background 0.3s' }} />
                )}
              </React.Fragment>
            ))}
          </div>
        </div>

        {/* 步驟內容卡片 */}
        <div style={{ background: '#fff', borderRadius: 20, padding: 28, boxShadow: '0 4px 24px rgba(74,124,111,0.10)', marginBottom: 24 }}>
          <h2 style={{ margin: '0 0 20px', color: '#2D5A52', display: 'flex', alignItems: 'center', gap: 10 }}>
            <span style={{ fontSize: 28 }}>{STEPS[currentStep].icon}</span>
            {STEPS[currentStep].title}
            <span style={{ marginLeft: 'auto', fontSize: 12, color: '#888', fontWeight: '400' }}>步驟 {currentStep + 1} / {STEPS.length}</span>
          </h2>

          {currentStep === 0 && <Step0 data={classInfo} onChange={(k, v) => setClassInfo(p => ({ ...p, [k]: v }))} />}
          {currentStep === 1 && <Step1 data={themeContext} onChange={(k, v) => setThemeContext(p => ({ ...p, [k]: v }))} />}
          {currentStep === 2 && <Step2 data={domainMapping} onChange={(id, v) => setDomainMapping(p => ({ ...p, [id]: v }))} ageGroups={classInfo?.ageGroups} />}
          {currentStep === 3 && <Step3 data={learningJourney} onChange={(id, v) => setLearningJourney(p => ({ ...p, [id]: v }))} />}
          {currentStep === 4 && <Step4 data={assessment} onChange={(k, v) => setAssessment(p => ({ ...p, [k]: v }))} ageGroups={classInfo?.ageGroups} />}
          {currentStep === 5 && <Step5 formData={formData} onGenerate={handleGenerate} generating={generating} onClearData={handleClearData} docxSuccess={docxSuccess} docxError={docxError} />}

          {/* AI 建議框 */}
          {showAI && (
            <AISuggestionBox
              suggestion={aiSuggestions[currentStep - 1]}
              loading={aiLoading}
              error={aiError}
              onAsk={handleAsk}
            />
          )}
        </div>

        {/* 導航按鈕 */}
        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
          <Btn onClick={() => setCurrentStep(s => Math.max(0, s - 1))} disabled={currentStep === 0} variant="secondary">
            ← 上一步
          </Btn>
          {currentStep < STEPS.length - 1 && (
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 4 }}>
              <Btn
                onClick={() => setCurrentStep(s => Math.min(STEPS.length - 1, s + 1))}
                disabled={!validateStep(currentStep)}
              >
                下一步 →
              </Btn>
              {!validateStep(currentStep) && (
                <span style={{ fontSize: 12, color: '#E65100' }}>⚠ 請先完成必填欄位再繼續</span>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
