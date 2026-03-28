import React, { useState, useEffect } from 'react';

const ANTHROPIC_STEPS = [
  {
    num: '1',
    title: '前往 Anthropic Console',
    desc: '點擊下方連結前往官方網站',
    link: 'https://console.anthropic.com',
    linkText: '開啟 console.anthropic.com ↗',
  },
  {
    num: '2',
    title: '登入或建立帳號',
    desc: '使用 Google 帳號或 email 註冊，需進行手機驗證',
  },
  {
    num: '3',
    title: '前往 API Keys 頁面',
    desc: '登入後點擊左側選單「API Keys」，再點「Create Key」',
  },
  {
    num: '4',
    title: '複製並貼上你的 Key',
    desc: 'Key 只會顯示一次，請立即複製後貼入下方欄位',
  },
];

const GEMINI_STEPS = [
  {
    num: '1',
    title: '前往 Google AI Studio',
    desc: '點擊下方連結前往官方網站',
    link: 'https://aistudio.google.com',
    linkText: '開啟 aistudio.google.com ↗',
  },
  {
    num: '2',
    title: '以 Google 帳號登入',
    desc: '使用您的 Google 帳號直接登入，無需另外註冊',
  },
  {
    num: '3',
    title: '建立 API Key',
    desc: '點擊左側「Get API key」→「Create API key」，選擇專案',
  },
  {
    num: '4',
    title: '複製並貼上你的 Key',
    desc: '複製顯示的 API Key 後貼入下方欄位',
  },
];

function TutorialStep({ step }) {
  return (
    <div style={{ display: 'flex', gap: 12, alignItems: 'flex-start', marginBottom: 12 }}>
      <div style={{
        minWidth: 28, height: 28, borderRadius: '50%',
        background: '#4A7C6F', color: '#fff',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        fontWeight: '700', fontSize: 13, flexShrink: 0,
      }}>
        {step.num}
      </div>
      <div>
        <div style={{ fontWeight: '600', fontSize: 14, color: '#2D5A52', marginBottom: 2 }}>
          {step.title}
        </div>
        <div style={{ fontSize: 13, color: '#555', lineHeight: 1.5 }}>{step.desc}</div>
        {step.link && (
          <a
            href={step.link}
            target="_blank"
            rel="noopener noreferrer"
            style={{
              display: 'inline-block', marginTop: 4,
              fontSize: 13, color: '#4A7C6F', fontWeight: '600',
              textDecoration: 'none', borderBottom: '1px solid #4A7C6F',
            }}
          >
            {step.linkText}
          </a>
        )}
      </div>
    </div>
  );
}

function KeyInput({ value, onChange, placeholder, hint }) {
  const [show, setShow] = useState(false);
  const isValidFormat = hint === 'anthropic'
    ? value.startsWith('sk-ant-')
    : value.startsWith('AIza');

  return (
    <div style={{ position: 'relative' }}>
      <div style={{ position: 'relative' }}>
        <input
          type={show ? 'text' : 'password'}
          value={value}
          onChange={e => onChange(e.target.value)}
          placeholder={placeholder}
          style={{
            width: '100%', boxSizing: 'border-box',
            padding: '10px 44px 10px 12px',
            border: `2px solid ${value && isValidFormat ? '#4A7C6F' : value ? '#E57373' : '#C8E0DB'}`,
            borderRadius: 10, fontSize: 14,
            fontFamily: 'inherit', color: '#333',
            background: '#FAFFFE', outline: 'none',
          }}
        />
        <button
          onClick={() => setShow(s => !s)}
          style={{
            position: 'absolute', right: 10, top: '50%',
            transform: 'translateY(-50%)',
            background: 'none', border: 'none', cursor: 'pointer',
            fontSize: 16, color: '#888', padding: 0,
          }}
          title={show ? '隱藏' : '顯示'}
        >
          {show ? '🙈' : '👁️'}
        </button>
      </div>
      {value && (
        <div style={{
          marginTop: 4, fontSize: 12,
          color: isValidFormat ? '#4A7C6F' : '#E57373',
        }}>
          {isValidFormat ? '✓ 格式正確' : '⚠ 格式可能有誤，請確認是否完整複製'}
        </div>
      )}
    </div>
  );
}

export default function ApiKeyModal({ apiKey, geminiKey, onSave, onClose }) {
  const [tempKey, setTempKey] = useState(apiKey || '');
  const [tempGemini, setTempGemini] = useState(geminiKey || '');

  // ESC 鍵關閉
  useEffect(() => {
    const handleKey = (e) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', handleKey);
    return () => document.removeEventListener('keydown', handleKey);
  }, [onClose]);

  const handleOverlayClick = (e) => {
    if (e.target === e.currentTarget) onClose();
  };

  return (
    <div
      onClick={handleOverlayClick}
      style={{
        position: 'fixed', inset: 0, zIndex: 1000,
        background: 'rgba(0,0,0,0.5)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        padding: 16,
      }}
    >
      <div style={{
        background: '#fff', borderRadius: 20,
        maxWidth: 560, width: '100%',
        maxHeight: '90vh', overflowY: 'auto',
        boxShadow: '0 20px 60px rgba(0,0,0,0.25)',
      }}>
        {/* Header */}
        <div style={{
          display: 'flex', justifyContent: 'space-between', alignItems: 'center',
          padding: '20px 24px 0',
        }}>
          <div style={{ fontWeight: '700', fontSize: 18, color: '#2D5A52' }}>
            🔑 API Key 設定
          </div>
          <button
            onClick={onClose}
            style={{
              background: 'none', border: 'none', cursor: 'pointer',
              fontSize: 20, color: '#999', padding: '0 4px', lineHeight: 1,
            }}
            title="關閉"
          >
            ✕
          </button>
        </div>

        <div style={{ padding: '16px 24px 24px' }}>
          {/* 安全說明 */}
          <div style={{
            background: '#FFF8E1', border: '1px solid #FFE082',
            borderRadius: 12, padding: '12px 16px', marginBottom: 24,
          }}>
            <p style={{ margin: 0, fontSize: 13, color: '#795548', lineHeight: 1.6 }}>
              🔒 <strong>安全說明：</strong>您的 API Key 僅暫存在本分頁的 Session 中（sessionStorage），
              關閉分頁即自動清除，不會上傳至任何伺服器。本工具直接從您的瀏覽器呼叫 API，<strong>請勿在公用電腦使用</strong>。
            </p>
          </div>

          {/* Anthropic 區塊 */}
          <div style={{ marginBottom: 28 }}>
            <div style={{
              display: 'flex', alignItems: 'center', gap: 8, marginBottom: 16,
            }}>
              <div style={{
                background: '#2D5A52', color: '#fff',
                borderRadius: 8, padding: '4px 10px',
                fontSize: 13, fontWeight: '700',
              }}>
                Anthropic Claude
              </div>
              <span style={{
                background: '#E8F5E9', color: '#2E7D32',
                borderRadius: 6, padding: '2px 8px', fontSize: 12, fontWeight: '600',
              }}>
                必要 · 目前使用中
              </span>
            </div>

            <div style={{
              background: '#F8FFFE', border: '1px solid #C8E0DB',
              borderRadius: 12, padding: '16px', marginBottom: 16,
            }}>
              <div style={{ fontSize: 13, fontWeight: '600', color: '#4A7C6F', marginBottom: 12 }}>
                如何取得 Anthropic API Key
              </div>
              {ANTHROPIC_STEPS.map(step => <TutorialStep key={step.num} step={step} />)}
            </div>

            <KeyInput
              value={tempKey}
              onChange={setTempKey}
              placeholder="sk-ant-api03-..."
              hint="anthropic"
            />

            {tempKey && (
              <button
                onClick={() => setTempKey('')}
                style={{
                  marginTop: 8, background: 'none', border: 'none',
                  cursor: 'pointer', fontSize: 12, color: '#C62828',
                  padding: 0, textDecoration: 'underline',
                }}
              >
                清除 Key
              </button>
            )}
          </div>

          {/* 分隔線 */}
          <div style={{
            border: 'none', borderTop: '1px dashed #C8E0DB', marginBottom: 28,
          }} />

          {/* Google Gemini 區塊 */}
          <div style={{ marginBottom: 28 }}>
            <div style={{
              display: 'flex', alignItems: 'center', gap: 8, marginBottom: 16,
            }}>
              <div style={{
                background: '#1565C0', color: '#fff',
                borderRadius: 8, padding: '4px 10px',
                fontSize: 13, fontWeight: '700',
              }}>
                Google Gemini AI
              </div>
              <span style={{
                background: '#FFF3E0', color: '#E65100',
                borderRadius: 6, padding: '2px 8px', fontSize: 12, fontWeight: '600',
              }}>
                選填 · 未來功能
              </span>
            </div>

            <div style={{
              background: '#F0F4FF', border: '1px solid #C5CAE9',
              borderRadius: 12, padding: '16px', marginBottom: 16,
            }}>
              <div style={{ fontSize: 13, fontWeight: '600', color: '#1565C0', marginBottom: 12 }}>
                如何取得 Google Gemini API Key
              </div>
              {GEMINI_STEPS.map(step => (
                <div key={step.num} style={{ display: 'flex', gap: 12, alignItems: 'flex-start', marginBottom: 12 }}>
                  <div style={{
                    minWidth: 28, height: 28, borderRadius: '50%',
                    background: '#1565C0', color: '#fff',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontWeight: '700', fontSize: 13, flexShrink: 0,
                  }}>
                    {step.num}
                  </div>
                  <div>
                    <div style={{ fontWeight: '600', fontSize: 14, color: '#1565C0', marginBottom: 2 }}>
                      {step.title}
                    </div>
                    <div style={{ fontSize: 13, color: '#555', lineHeight: 1.5 }}>{step.desc}</div>
                    {step.link && (
                      <a
                        href={step.link}
                        target="_blank"
                        rel="noopener noreferrer"
                        style={{
                          display: 'inline-block', marginTop: 4,
                          fontSize: 13, color: '#1565C0', fontWeight: '600',
                          textDecoration: 'none', borderBottom: '1px solid #1565C0',
                        }}
                      >
                        {step.linkText}
                      </a>
                    )}
                  </div>
                </div>
              ))}
            </div>

            <KeyInput
              value={tempGemini}
              onChange={setTempGemini}
              placeholder="AIzaSy..."
              hint="gemini"
            />

            {tempGemini && (
              <button
                onClick={() => setTempGemini('')}
                style={{
                  marginTop: 8, background: 'none', border: 'none',
                  cursor: 'pointer', fontSize: 12, color: '#C62828',
                  padding: 0, textDecoration: 'underline',
                }}
              >
                清除 Key
              </button>
            )}
          </div>

          {/* 儲存按鈕 */}
          <button
            onClick={() => onSave(tempKey, tempGemini)}
            disabled={!tempKey.trim()}
            style={{
              width: '100%', padding: '12px',
              background: tempKey.trim()
                ? 'linear-gradient(135deg, #4A7C6F, #2D5A52)'
                : '#ccc',
              color: '#fff', border: 'none', borderRadius: 12,
              fontWeight: '700', fontSize: 15,
              cursor: tempKey.trim() ? 'pointer' : 'not-allowed',
              fontFamily: 'inherit', transition: 'all 0.2s',
            }}
          >
            {tempKey.trim() ? '儲存設定' : '請輸入 Anthropic API Key 後儲存'}
          </button>

          <p style={{
            margin: '12px 0 0', textAlign: 'center',
            fontSize: 12, color: '#aaa', fontStyle: 'italic',
          }}>
            未來功能將於此處新增其他 AI 服務設定
          </p>
        </div>
      </div>
    </div>
  );
}
