// DOCX 生成器 - 使用 docx.js
import {
  Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell,
  AlignmentType, HeadingLevel, BorderStyle, WidthType, ShadingType,
  VerticalAlign, LevelFormat
} from 'docx';
import { saveAs } from 'file-saver';
import { DOMAIN_ORDER, SIX_DOMAINS, PBL_PHASES } from '../data/curriculum';

const border = { style: BorderStyle.SINGLE, size: 1, color: 'AAAAAA' };
const borders = { top: border, bottom: border, left: border, right: border };
const noBorders = {
  top: { style: BorderStyle.NONE }, bottom: { style: BorderStyle.NONE },
  left: { style: BorderStyle.NONE }, right: { style: BorderStyle.NONE }
};

const headerShading = { fill: '4A7C6F', type: ShadingType.CLEAR };
const subHeaderShading = { fill: 'D4EAE6', type: ShadingType.CLEAR };
const altRowShading = { fill: 'F5FAF9', type: ShadingType.CLEAR };
const whiteShading = { fill: 'FFFFFF', type: ShadingType.CLEAR };

function headerCell(text, width, options = {}) {
  return new TableCell({
    borders,
    width: { size: width, type: WidthType.DXA },
    shading: options.shading || headerShading,
    margins: { top: 80, bottom: 80, left: 120, right: 120 },
    verticalAlign: VerticalAlign.CENTER,
    children: [new Paragraph({
      alignment: AlignmentType.CENTER,
      children: [new TextRun({
        text,
        bold: true,
        color: options.color || 'FFFFFF',
        size: options.size || 18,
        font: 'Arial Unicode MS'
      })]
    })]
  });
}

function dataCell(text, width, options = {}) {
  return new TableCell({
    borders,
    width: { size: width, type: WidthType.DXA },
    shading: options.shading || whiteShading,
    margins: { top: 60, bottom: 60, left: 120, right: 120 },
    verticalAlign: VerticalAlign.CENTER,
    children: [new Paragraph({
      alignment: options.align || AlignmentType.LEFT,
      children: [new TextRun({
        text: text || '—',
        size: 18,
        font: 'Arial Unicode MS',
        bold: options.bold || false,
        color: options.color || '333333'
      })]
    })]
  });
}

function sectionTitle(text) {
  return new Paragraph({
    spacing: { before: 300, after: 120 },
    border: { bottom: { style: BorderStyle.SINGLE, size: 4, color: '4A7C6F', space: 4 } },
    children: [new TextRun({
      text,
      bold: true,
      size: 24,
      color: '2D5A52',
      font: 'Arial Unicode MS'
    })]
  });
}

function bodyText(text) {
  return new Paragraph({
    spacing: { before: 60, after: 60 },
    children: [new TextRun({ text, size: 20, font: 'Arial Unicode MS', color: '444444' })]
  });
}

function labelValue(label, value) {
  return new Paragraph({
    spacing: { before: 80, after: 40 },
    children: [
      new TextRun({ text: `${label}：`, bold: true, size: 20, font: 'Arial Unicode MS', color: '2D5A52' }),
      new TextRun({ text: value || '（未填寫）', size: 20, font: 'Arial Unicode MS', color: '444444' })
    ]
  });
}

export async function generateDocx(formData) {
  const {
    classInfo, themeContext, domainMapping,
    learningJourney, assessment, aiSuggestions
  } = formData;

  const selectedAges = classInfo?.ageGroups || [];

  // === 第一部分：封面資訊 ===
  const coverSection = [
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { before: 400, after: 200 },
      children: [new TextRun({
        text: 'PBL 課程規劃表',
        bold: true, size: 40, color: '2D5A52', font: 'Arial Unicode MS'
      })]
    }),
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { before: 0, after: 80 },
      children: [new TextRun({
        text: `主題：${themeContext?.themeName || '（未填寫）'}`,
        bold: true, size: 28, color: '4A7C6F', font: 'Arial Unicode MS'
      })]
    }),
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { before: 0, after: 400 },
      children: [new TextRun({
        text: `菁湖非營利幼兒園　　${new Date().getFullYear()}學年`,
        size: 20, color: '888888', font: 'Arial Unicode MS'
      })]
    }),
  ];

  // === 第一節：班級與主題基本資料 ===
  const basicInfoSection = [
    sectionTitle('一、班級與主題基本資料'),
    new Table({
      width: { size: 9026, type: WidthType.DXA },
      columnWidths: [2000, 5026, 2000],
      rows: [
        new TableRow({ children: [
          headerCell('欄位', 2000, { shading: subHeaderShading, color: '2D5A52' }),
          headerCell('內容', 5026, { shading: subHeaderShading, color: '2D5A52' }),
          headerCell('備註', 2000, { shading: subHeaderShading, color: '2D5A52' }),
        ]}),
        new TableRow({ children: [
          dataCell('班別', 2000, { bold: true }),
          dataCell(classInfo?.className || '', 5026),
          dataCell('', 2000),
        ]}),
        new TableRow({ children: [
          dataCell('混齡年齡層', 2000, { bold: true }),
          dataCell(selectedAges.map(a => `${a}歲`).join('、'), 5026),
          dataCell('', 2000),
        ]}),
        new TableRow({ children: [
          dataCell('主題名稱', 2000, { bold: true }),
          dataCell(themeContext?.themeName || '', 5026),
          dataCell('', 2000),
        ]}),
        new TableRow({ children: [
          dataCell('執行週期', 2000, { bold: true }),
          dataCell(classInfo?.duration || '', 5026),
          dataCell('', 2000),
        ]}),
        new TableRow({ children: [
          dataCell('主題來源', 2000, { bold: true }),
          dataCell(themeContext?.themeSource || '', 5026),
          dataCell('', 2000),
        ]}),
      ]
    }),
    new Paragraph({ spacing: { before: 0, after: 200 }, children: [] }),
  ];

  // === 第二節：主題脈絡 ===
  const themeSection = [
    sectionTitle('二、主題脈絡釐清'),
    labelValue('驅動問題', themeContext?.drivingQuestion),
    labelValue('幼兒先備知識', themeContext?.priorKnowledge),
    labelValue('預期探究方向', themeContext?.explorationDirection),
    new Paragraph({ spacing: { before: 0, after: 200 }, children: [] }),
  ];

  // === 第三節：六大領域對應表 ===
  const domainRows = [];
  // 表頭
  const domainHeaderCells = [
    headerCell('領域', 1200),
    headerCell('課綱目標', 2200),
    headerCell('主題活動連結', 2626),
  ];
  if (selectedAges.length > 0) {
    selectedAges.forEach(age => {
      domainHeaderCells.push(headerCell(`${age}歲\n差異化目標`, Math.floor(3000 / selectedAges.length)));
    });
  }
  domainRows.push(new TableRow({ children: domainHeaderCells }));

  DOMAIN_ORDER.forEach((domainId, idx) => {
    const domain = SIX_DOMAINS[domainId];
    const mapping = domainMapping?.[domainId] || {};
    const shading = idx % 2 === 0 ? whiteShading : altRowShading;

    const cells = [
      dataCell(`${domain.icon} ${domain.name}`, 1200, { bold: true, shading }),
      dataCell((mapping.goals || []).join('\n'), 2200, { shading }),
      dataCell(mapping.activityLink || '', 2626, { shading }),
    ];

    if (selectedAges.length > 0) {
      const ageColWidth = Math.floor(3000 / selectedAges.length);
      selectedAges.forEach(age => {
        const ageKey = `${age}-${parseInt(age) + 1}`;
        cells.push(dataCell(mapping.ageTargets?.[age] || domain.ageTargets?.[ageKey] || '', ageColWidth, { shading }));
      });
    }

    domainRows.push(new TableRow({ children: cells }));
  });

  const totalDomainWidth = 1200 + 2200 + 2626 + (selectedAges.length > 0 ? 3000 : 0);
  const domainSection = [
    sectionTitle('三、六大領域學習目標對照'),
    new Table({
      width: { size: totalDomainWidth, type: WidthType.DXA },
      columnWidths: [1200, 2200, 2626, ...(selectedAges.map(() => Math.floor(3000 / selectedAges.length)))],
      rows: domainRows,
    }),
    new Paragraph({ spacing: { before: 0, after: 200 }, children: [] }),
  ];

  // === 第四節：學習歷程 ===
  const journeyRows = [
    new TableRow({ children: [
      headerCell('階段', 1400),
      headerCell('主要活動', 2400),
      headerCell('學習鷹架策略', 2200),
      headerCell('所需資源', 1800),
      headerCell('預計週數', 1226),
    ]})
  ];

  PBL_PHASES.forEach((phase, idx) => {
    const phaseData = learningJourney?.[phase.id] || {};
    const shading = idx % 2 === 0 ? whiteShading : altRowShading;
    journeyRows.push(new TableRow({ children: [
      dataCell(`${phase.name}\n${phase.subtitle}`, 1400, { bold: true, shading }),
      dataCell(phaseData.activities || '', 2400, { shading }),
      dataCell(phaseData.scaffolding || '', 2200, { shading }),
      dataCell(phaseData.resources || '', 1800, { shading }),
      dataCell(phaseData.weeks || '', 1226, { align: AlignmentType.CENTER, shading }),
    ]}));
  });

  const journeySection = [
    sectionTitle('四、學習歷程規劃'),
    new Table({
      width: { size: 9026, type: WidthType.DXA },
      columnWidths: [1400, 2400, 2200, 1800, 1226],
      rows: journeyRows,
    }),
    new Paragraph({ spacing: { before: 0, after: 200 }, children: [] }),
  ];

  // === 第五節：評量計畫 ===
  const assessmentSection = [
    sectionTitle('五、評量計畫'),
    labelValue('形成性評量方式', assessment?.formative),
    new Paragraph({ spacing: { before: 80, after: 40 }, children: [
      new TextRun({ text: '總結性評量指標（依年齡層）：', bold: true, size: 20, font: 'Arial Unicode MS', color: '2D5A52' })
    ]}),
  ];

  if (selectedAges.length > 0) {
    const assessRows = [
      new TableRow({ children: [
        headerCell('評量項目', 2400),
        ...selectedAges.map(age => headerCell(`${age}歲 評量標準`, Math.floor(6626 / selectedAges.length)))
      ]})
    ];

    const items = assessment?.summativeItems || [];
    (items.length > 0 ? items : ['（尚未填寫）']).forEach((item, idx) => {
      const shading = idx % 2 === 0 ? whiteShading : altRowShading;
      const ageStandards = assessment?.ageStandards || {};
      assessRows.push(new TableRow({ children: [
        dataCell(item, 2400, { shading }),
        ...selectedAges.map(age => {
          const colWidth = Math.floor(6626 / selectedAges.length);
          return dataCell(ageStandards?.[age]?.[idx] || '', colWidth, { shading });
        })
      ]}));
    });

    assessmentSection.push(new Table({
      width: { size: 9026, type: WidthType.DXA },
      columnWidths: [2400, ...selectedAges.map(() => Math.floor(6626 / selectedAges.length))],
      rows: assessRows,
    }));
  }
  assessmentSection.push(new Paragraph({ spacing: { before: 0, after: 200 }, children: [] }));

  // === 第六節：AI 建議摘要 ===
  const aiSection = [
    sectionTitle('六、AI 顧問建議摘要'),
    bodyText('以下為各規劃步驟中 AI 課程顧問所提供的重點建議，供教師參考：'),
  ];

  const stepNames = ['主題脈絡', '六大領域', '學習歷程', '評量設計'];
  stepNames.forEach((name, idx) => {
    const suggestion = aiSuggestions?.[idx];
    if (suggestion) {
      aiSection.push(
        new Paragraph({
          spacing: { before: 120, after: 40 },
          children: [new TextRun({ text: `▍步驟${idx + 1}（${name}）`, bold: true, size: 20, color: '4A7C6F', font: 'Arial Unicode MS' })]
        }),
        bodyText(suggestion)
      );
    }
  });

  // === 組合文件 ===
  const allContent = [
    ...coverSection,
    ...basicInfoSection,
    ...themeSection,
    ...domainSection,
    ...journeySection,
    ...assessmentSection,
    ...aiSection,
  ];

  const doc = new Document({
    styles: {
      default: {
        document: { run: { font: 'Arial Unicode MS', size: 20, color: '333333' } }
      }
    },
    sections: [{
      properties: {
        page: {
          size: { width: 11906, height: 16838 },
          margin: { top: 1134, right: 1134, bottom: 1134, left: 1134 }
        }
      },
      children: allContent,
    }]
  });

  const buffer = await Packer.toBuffer(doc);
  const blob = new Blob([buffer], { type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' });
  const themeName = themeContext?.themeName || '課程';
  saveAs(blob, `PBL課程規劃_${themeName}.docx`);
}
