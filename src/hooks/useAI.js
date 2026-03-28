import { useState, useCallback } from 'react';
import { SYSTEM_PROMPT } from '../data/curriculum';

const API_URL = 'https://api.anthropic.com/v1/messages';

export function useAI() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const getStepPrompt = (step, formData) => {
    const classInfo = formData.classInfo || {};
    const ages = (classInfo.ageGroups || []).join('、') + '歲';
    const theme = formData.themeContext?.themeName || '（主題未填）';

    const stepContexts = {
      1: `老師正在釐清「${theme}」的主題脈絡。
班級：${classInfo.className || '未填'}，混齡：${ages}
老師填寫的內容：
- 主題來源：${formData.themeContext?.themeSource || '未填'}
- 驅動問題：${formData.themeContext?.drivingQuestion || '未填'}
- 幼兒先備知識：${formData.themeContext?.priorKnowledge || '未填'}
- 預期探究方向：${formData.themeContext?.explorationDirection || '未填'}

請給老師具體的課程顧問建議，協助強化驅動問題的深度與探究方向的完整性。`,

      2: `老師正在規劃「${theme}」六大領域學習目標。
混齡年齡層：${ages}
老師已選的領域目標與活動連結：
${JSON.stringify(formData.domainMapping || {}, null, 2)}

請逐一分析六大領域的規劃是否完整，並針對混齡差異化提供具體建議。`,

      3: `老師正在規劃「${theme}」的學習歷程（三個階段）。
混齡年齡層：${ages}
老師填寫的歷程規劃：
${JSON.stringify(formData.learningJourney || {}, null, 2)}

請針對引發期→深化期→統整期的連貫性、活動多元性、鷹架設計提供建議。`,

      4: `老師正在設計「${theme}」的評量計畫。
混齡年齡層：${ages}
評量設計：
${JSON.stringify(formData.assessment || {}, null, 2)}

請從「逆向設計」角度，協助老師確認評量指標是否對應學習目標，並提供混齡差異化評量的具體建議。`,
    };

    return stepContexts[step] || '請提供課程規劃建議。';
  };

  const askAI = useCallback(async (step, formData, apiKey) => {
    if (!apiKey) {
      setError('請輸入 Anthropic API Key');
      return null;
    }

    setLoading(true);
    setError(null);

    try {
      const response = await fetch(API_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-api-key': apiKey,
          'anthropic-version': '2023-06-01',
        },
        body: JSON.stringify({
          model: 'claude-sonnet-4-20250514',
          max_tokens: 600,
          system: SYSTEM_PROMPT,
          messages: [{ role: 'user', content: getStepPrompt(step, formData) }]
        })
      });

      if (!response.ok) {
        const err = await response.json();
        throw new Error(err.error?.message || `API 錯誤：${response.status}`);
      }

      const data = await response.json();
      return data.content?.[0]?.text || null;
    } catch (e) {
      setError(e.message);
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  return { askAI, loading, error };
}
