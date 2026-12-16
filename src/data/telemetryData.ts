export type TabId = 'command' | 'diagnostics' | 'trends' | 'scans' | 'devices';
export type Lang = 'en' | 'zh';
export type TimeRangeKey = '1H' | '24H' | '7D' | '30D' | '90D' | 'LAB';
export type OverlayKey = 'hrv_glucose' | 'rhr_spo2' | 'sleep_cortisol';
export type BaselineWindow = '7D' | '14D' | '30D' | '90D';
export type SemanticTone = 'primary' | 'secondary' | 'success' | 'warning' | 'error';

export interface BiomarkerItem {
  id: string;
  title: { en: string; zh: string };
  drawerTitle: { en: string; zh: string };
  value: string;
  shortStatus: { en: string; zh: string };
  fullStatus: { en: string; zh: string };
  refRange: { en: string; zh: string };
  percentileText: { en: string; zh: string };
  tone: SemanticTone;
  barPercent: number;
  subLabel: { en: string; zh: string };
  note: { en: string; zh: string };
  histogramBins: number[]; // percentages 0-100, 6 bins
  activeBinIndex: number;
  histogramAxis: [string, string, string];
  nCount: number;
  isSleep?: boolean;
  sleepSegments?: {
    rem: string;
    deep: string;
    light: string;
    awake: string;
    eff: string;
  };
}

export interface HeatmapDay {
  day: number;
  dateLabel: string;
  status: 'baseline' | 'strain' | 'anomaly' | 'today';
  opacity: number;
  readiness: number;
  hrv: number;
  rhr: number;
  summary: { en: string; zh: string };
}

export interface BaselineMetrics {
  rhr: string;
  hrv: string;
  spo2: string;
  glucose: string;
  temp: string;
}

export interface HardwareDevice {
  id: string;
  name: string;
  statusColor: 'success' | 'primary' | 'secondary' | 'warning';
  primaryMetric: string;
  specs: string;
  secondaryTag: string;
  firmware: string;
  packetLoss: string;
}

export interface ProfileTelemetry {
  id: 'ev' | 'mc';
  initials: string;
  name: { en: string; zh: string };
  cohortLabel: { en: string; zh: string };
  idTag: { en: string; zh: string };
  calibrationPct: string;
  readinessScore: number;
  readinessStatus: { en: string; zh: string };
  readinessTone: 'success' | 'warning';
  readinessDelta: string;
  readiness7DMean: string;
  ecgSummary: {
    rhythm: { en: string; zh: string };
    qtc: number;
    pr: number;
    rhr: number;
    rhrDelta: string;
    hrv: number;
    hrvBand: string;
    orthostaticDelta: string;
    orthostaticNote: { en: string; zh: string };
    bpTrend: string;
    bpMap: string;
    rmssd14d: number[];
    rmssdPercentile: string;
  };
  metabolic: {
    tir: string;
    glucose: number;
    glucoseCv: string;
    trendRate: string;
    glucoseCurve: number[];
    vo2Max: string;
    vo2Delta: string;
    expenditure: string;
    strain: string;
    hydration: string;
    hydrationLabel: { en: string; zh: string };
  };
  biomarkers: BiomarkerItem[];
  riskEngine: {
    confidence: string;
    summary: { en: string; zh: string };
    factors: Array<{
      label: { en: string; zh: string };
      value: string;
      tone: SemanticTone;
    }>;
    radarPoints: string; // SVG polygon points on 0..100 viewBox
    followUp: { en: string; zh: string };
  };
  correlation: Record<
    OverlayKey,
    Record<
      TimeRangeKey,
      {
        rValue: string;
        seriesA: number[];
        seriesB: number[];
        legendA: { en: string; zh: string };
        legendB: { en: string; zh: string };
      }
    >
  >;
  heatmapDays: HeatmapDay[];
  trajectory: {
    acwr: string;
    readinessSeries: number[];
    strainSeries: number[];
    strainValue: string;
  };
  circadian: {
    phaseShift: { en: string; zh: string };
    vo2Score: number;
    autonomicScore: number;
    metabolicScore: number;
    circadianScore: number;
    radarPoints: string;
  };
  baselines: Record<BaselineWindow, BaselineMetrics>;
  devices: HardwareDevice[];
}

export interface VitalsLogEntry {
  id: string;
  time: string;
  text: { en: string; zh: string };
  status: { en: string; zh: string };
  tone: SemanticTone;
}

export const INITIAL_LOGS: Record<'ev' | 'mc', VitalsLogEntry[]> = {
  ev: [
    {
      id: 'log-1',
      time: '07:15',
      text: {
        en: 'Morning Resting BP 114/72 mmHg',
        zh: '晨間靜息血壓 114/72 mmHg',
      },
      status: { en: 'Normal', zh: '正常' },
      tone: 'success',
    },
    {
      id: 'log-2',
      time: '06:00',
      text: {
        en: 'Fasting Lab Draw Synced (FHIR R4)',
        zh: '空腹檢驗抽血同步',
      },
      status: { en: 'Synced', zh: '已同步' },
      tone: 'secondary',
    },
  ],
  mc: [
    {
      id: 'log-mc-1',
      time: '06:45',
      text: {
        en: 'Post-Threshold Recovery HR 56 bpm',
        zh: '閾值訓練後恢復心率 56 bpm',
      },
      status: { en: 'Strain', zh: '負荷' },
      tone: 'warning',
    },
    {
      id: 'log-mc-2',
      time: '06:00',
      text: {
        en: 'VO2 Lab Panel Updated',
        zh: 'VO2 實驗室面板更新',
      },
      status: { en: 'Synced', zh: '已同步' },
      tone: 'secondary',
    },
  ],
};

function buildHeatmapDays(seed: 'ev' | 'mc'): HeatmapDay[] {
  const anomalyDays = seed === 'ev' ? [4, 9, 10, 23] : [3, 8, 12, 19, 25];
  const criticalDays = seed === 'ev' ? [9] : [8, 25];
  const days: HeatmapDay[] = [];
  for (let i = 1; i <= 30; i++) {
    const isToday = i === 30;
    const isCritical = criticalDays.includes(i);
    const isStrain = !isCritical && anomalyDays.includes(i);
    const status: HeatmapDay['status'] = isToday
      ? 'today'
      : isCritical
      ? 'anomaly'
      : isStrain
      ? 'strain'
      : 'baseline';

    const baseReadiness = seed === 'ev' ? 90 : 84;
    const readiness = isCritical
      ? baseReadiness - 14
      : isStrain
      ? baseReadiness - 6
      : baseReadiness + ((i * 3) % 5) - 2;
    const hrv = isCritical
      ? (seed === 'ev' ? 54 : 43)
      : isStrain
      ? (seed === 'ev' ? 60 : 49)
      : (seed === 'ev' ? 66 : 54) + (i % 6);
    const rhr = isCritical
      ? (seed === 'ev' ? 55 : 62)
      : isStrain
      ? (seed === 'ev' ? 52 : 59)
      : (seed === 'ev' ? 49 : 56) + (i % 3);

    const summary = isToday
      ? { en: 'Current cycle · Optimal recovery lock', zh: '今日週期 · 最佳恢復鎖定' }
      : isCritical
      ? { en: 'Multi-axis nocturnal drift (+4.8 bpm, -14% RMSSD)', zh: '多軸夜間偏移 (+4.8 bpm, -14% RMSSD)' }
      : isStrain
      ? { en: '1.5 SD sympathetic strain after threshold block', zh: '閾值課表後 1.5 SD 交感神經負荷升高' }
      : { en: 'Within ±1 SD autonomic & metabolic corridor', zh: '位於 ±1 SD 自律神經與代謝基準區間' };

    days.push({
      day: i,
      dateLabel: `Day ${i < 10 ? '0' + i : i}`,
      status,
      opacity: isToday ? 100 : isCritical ? 90 : isStrain ? 85 : 70 + ((i * 7) % 25),
      readiness,
      hrv,
      rhr,
      summary,
    });
  }
  return days;
}

export const PROFILES: Record<'ev' | 'mc', ProfileTelemetry> = {
  ev: {
    id: 'ev',
    initials: 'EV',
    name: { en: 'Dr. E. Vance', zh: '林詠晴醫師' },
    cohortLabel: { en: 'Primary Subject', zh: '主要受試者' },
    idTag: { en: 'ID-049 · LAB-SYNC', zh: 'ID-049 · 檢驗同步' },
    calibrationPct: '99.4%',
    readinessScore: 92,
    readinessStatus: { en: 'OPTIMAL', zh: '最佳狀態' },
    readinessTone: 'success',
    readinessDelta: '+4.2',
    readiness7DMean: '87.8',
    ecgSummary: {
      rhythm: { en: 'SINUS RHYTHM', zh: '竇性心律' },
      qtc: 408,
      pr: 156,
      rhr: 49,
      rhrDelta: '-2.1 vs 14D',
      hrv: 68,
      hrvBand: '14D Band: 61–74',
      orthostaticDelta: '+11',
      orthostaticNote: { en: 'Normal Recovery', zh: '迷走恢復正常' },
      bpTrend: '114/72',
      bpMap: 'MAP 86 · Stable',
      rmssd14d: [62, 65, 59, 64, 69, 60, 67, 71, 68, 63, 66, 70, 69, 68],
      rmssdPercentile: '68 ms · 68th pct',
    },
    metabolic: {
      tir: '98.4%',
      glucose: 91,
      glucoseCv: 'CV 12.4%',
      trendRate: '0.2 mg/dL/min →',
      glucoseCurve: [88, 86, 89, 93, 108, 102, 87, 89, 104, 96, 90, 91],
      vo2Max: '54.8',
      vo2Delta: '+0.6 mL/kg',
      expenditure: '2,480',
      strain: 'Strain 14.2',
      hydration: '96.2%',
      hydrationLabel: { en: 'Euhydrated', zh: '水分充足' },
    },
    biomarkers: [
      {
        id: 'hscrp',
        title: { en: 'Cardiovascular · hs-CRP', zh: '心血管 · hs-CRP 發炎指標' },
        drawerTitle: { en: 'hs-CRP (Cardiovascular)', zh: 'hs-CRP · 發炎指標' },
        value: '0.42 mg/L',
        shortStatus: { en: 'OPT', zh: '最佳' },
        fullStatus: { en: 'OPTIMAL', zh: '最佳' },
        refRange: { en: 'Ref: < 1.0 mg/L · Lab Sync', zh: '參考區間: < 1.0 mg/L · 檢驗同步' },
        percentileText: { en: '94th percentile corridor', zh: '第 94 百分位區間' },
        tone: 'success',
        barPercent: 25,
        subLabel: { en: 'ApoB 68 · 0–1.0', zh: 'ApoB 68 · 0–1.0' },
        note: {
          en: '94th percentile low-inflammation corridor; consistent with 90-day ApoB 68 mg/dL.',
          zh: '位於第 94 百分位低發炎區間；與 90 天 ApoB 68 mg/dL 趨勢一致。',
        },
        histogramBins: [25, 50, 100, 75, 40, 20],
        activeBinIndex: 2,
        histogramAxis: ['0.20', '0.42 (Current)', '1.00 mg/L'],
        nCount: 12,
      },
      {
        id: 'spo2',
        title: { en: 'Respiratory · SpO2 / RR', zh: '呼吸系統 · Nocturnal SpO2' },
        drawerTitle: { en: 'Respiratory · Nocturnal SpO2', zh: '呼吸系統 · 夜間血氧飽和度' },
        value: '98.6% · 14.2',
        shortStatus: { en: 'OPT', zh: '最佳' },
        fullStatus: { en: 'OPTIMAL', zh: '最佳' },
        refRange: { en: 'Ref: 95.0 – 100%', zh: '參考區間: 95.0 – 100%' },
        percentileText: { en: 'Zero desaturation events', zh: '零次夜間低血氧事件' },
        tone: 'success',
        barPercent: 92,
        subLabel: { en: '95–100%', zh: '95–100%' },
        note: {
          en: 'Mean nocturnal oxygen saturation 98.6% with respiratory rate 14.2 br/min and zero desaturation events.',
          zh: '夜間平均血氧飽和度 98.6%，呼吸速率 14.2 次/分，無任何血氧下降事件。',
        },
        histogramBins: [15, 30, 55, 85, 100, 60],
        activeBinIndex: 4,
        histogramAxis: ['95.0%', '98.6% (Current)', '100%'],
        nCount: 30,
      },
      {
        id: 'sleep',
        title: { en: 'Sleep Architecture', zh: '睡眠結構分佈' },
        drawerTitle: { en: 'Sleep Architecture', zh: '睡眠結構 · 晝夜節律' },
        value: '7h 35m',
        shortStatus: { en: '-14m DEBT', zh: '-14分負債' },
        fullStatus: { en: 'CIRCADIAN', zh: '晝夜相位' },
        refRange: { en: 'Target: 7h 45m (-14m Debt)', zh: '目標: 7h 45m (-14分睡眠債)' },
        percentileText: { en: 'Sleep Efficiency 94%', zh: '睡眠效率 94%' },
        tone: 'secondary',
        barPercent: 86,
        subLabel: { en: 'REM 1h52 · Deep 1h38', zh: 'REM 1h52 · 深層 1h38' },
        note: {
          en: 'REM 1h 52m (24.6%), Deep 1h 38m (21.5%), Light 4h 05m (53.9%), Awake 18m. Phase onset delayed +38m.',
          zh: '快速動眼期 1h 52m (24.6%)、深層睡眠 1h 38m (21.5%)、淺層 4h 05m (53.9%)、清醒 18m。入睡相位延遲 +38 分鐘。',
        },
        histogramBins: [20, 45, 70, 100, 80, 35],
        activeBinIndex: 3,
        histogramAxis: ['6h 00m', '7h 35m (Current)', '9h 00m'],
        nCount: 30,
        isSleep: true,
        sleepSegments: {
          rem: '25%',
          deep: '21%',
          light: '46%',
          awake: '8%',
          eff: 'Eff 94%',
        },
      },
      {
        id: 'inflammatory',
        title: { en: 'Inflammatory · CK / IL-6', zh: '恢復與發炎 · CK / IL-6' },
        drawerTitle: { en: 'Inflammatory · CK / IL-6', zh: '發炎負荷 · CK / IL-6' },
        value: '184 U/L',
        shortStatus: { en: 'STRAIN', zh: '負荷' },
        fullStatus: { en: 'STRAIN', zh: '負荷升高' },
        refRange: { en: 'Ref: 30 – 200 U/L', zh: '參考區間: 30 – 200 U/L' },
        percentileText: { en: '+28% vs 30D mean', zh: '較 30 日均值高 +28%' },
        tone: 'warning',
        barPercent: 80,
        subLabel: { en: 'IL-6 1.1 pg/mL', zh: 'IL-6 1.1 pg/mL' },
        note: {
          en: 'Post-threshold session creatine kinase elevation (+28% above 30D mean). Expected clearance in 36h.',
          zh: '高強度閾值訓練後肌酸激酶上升（高於 30 日均值 +28%），預計 36 小時內清除回穩。',
        },
        histogramBins: [35, 65, 90, 60, 100, 40],
        activeBinIndex: 4,
        histogramAxis: ['45 U/L', '184 (Current)', '220 U/L'],
        nCount: 8,
      },
      {
        id: 'neuromuscular',
        title: { en: 'Neuromuscular Readiness', zh: '神經肌肉準備度' },
        drawerTitle: { en: 'Neuromuscular · CMJ Power', zh: '神經肌肉 · CMJ 爆發力' },
        value: '4.8 kW/kg',
        shortStatus: { en: 'OPT', zh: '最佳' },
        fullStatus: { en: 'OPTIMAL', zh: '最佳' },
        refRange: { en: 'Ref: > 4.4 kW/kg', zh: '參考區間: > 4.4 kW/kg' },
        percentileText: { en: 'Symmetry 98.9%', zh: '雙側對稱性 98.9%' },
        tone: 'success',
        barPercent: 84,
        subLabel: { en: 'Symmetry 98.9%', zh: '對稱性 98.9%' },
        note: {
          en: 'Countermovement jump peak power and grip symmetry within 2.1% of 30D peak baseline.',
          zh: '反向跳躍峰值功率與握力對稱性距離 30 日峰值基準僅差 2.1%，神經驅動良好。',
        },
        histogramBins: [20, 40, 60, 90, 100, 50],
        activeBinIndex: 4,
        histogramAxis: ['4.0', '4.8 (Current)', '5.2 kW/kg'],
        nCount: 14,
      },
    ],
    riskEngine: {
      confidence: '87% CONF',
      summary: {
        en: 'Multi-parameter nocturnal drift detected: +4.8 bpm RHR nadir, -14% overnight RMSSD, and +38m circadian phase shift.',
        zh: '偵測到多參數夜間漂移：靜息心率最低點 +4.8 bpm、夜間 RMSSD -14%，伴隨 +38 分鐘晝夜相位延遲。',
      },
      factors: [
        { label: { en: 'Sympathetic Load', zh: '交感神經負荷' }, value: '+22%', tone: 'error' },
        { label: { en: 'Core Temp Delta', zh: '核心體溫偏移' }, value: '+0.3°C', tone: 'warning' },
        { label: { en: 'Glycemic Var.', zh: '血糖變異度' }, value: '12.4%', tone: 'success' },
      ],
      radarPoints: '50,16 80,44 65,78 34,68 24,39',
      followUp: {
        en: 'Run 60s Orthostatic Tilt & log subjective recovery',
        zh: '執行 60 秒姿勢性自主神經測試並記錄主觀恢復感',
      },
    },
    correlation: {
      hrv_glucose: {
        '1H': {
          rValue: 'r = -0.52',
          seriesA: [72, 68, 65, 63, 60, 56, 52, 48, 45, 42],
          seriesB: [58, 60, 55, 48, 42, 46, 54, 62, 60, 56],
          legendA: { en: 'HRV 68 ms (RMSSD)', zh: 'HRV 68 ms (RMSSD)' },
          legendB: { en: 'Glucose 91 mg/dL', zh: '血糖 91 mg/dL' },
        },
        '24H': {
          rValue: 'r = -0.64',
          seriesA: [78, 70, 50, 42, 34, 48, 36, 24, 30, 26],
          seriesB: [45, 48, 72, 64, 56, 32, 54, 76, 60, 58],
          legendA: { en: 'HRV 68 ms (RMSSD)', zh: 'HRV 68 ms (RMSSD)' },
          legendB: { en: 'Glucose 91 mg/dL', zh: '血糖 91 mg/dL' },
        },
        '7D': {
          rValue: 'r = -0.58',
          seriesA: [66, 60, 68, 54, 46, 40, 48, 36, 32, 28],
          seriesB: [52, 58, 48, 66, 72, 60, 54, 68, 62, 54],
          legendA: { en: '7D Mean HRV 67.4 ms', zh: '7日均值 HRV 67.4 ms' },
          legendB: { en: 'Fasting Glucose 89 mg/dL', zh: '空腹血糖 89 mg/dL' },
        },
        '30D': {
          rValue: 'r = -0.61',
          seriesA: [70, 64, 58, 62, 52, 44, 38, 42, 34, 30],
          seriesB: [48, 56, 62, 50, 64, 70, 66, 52, 58, 54],
          legendA: { en: '30D HRV 65.9 ms', zh: '30日 HRV 65.9 ms' },
          legendB: { en: '30D Mean Glucose 91 mg/dL', zh: '30日均值血糖 91 mg/dL' },
        },
        '90D': {
          rValue: 'r = -0.49',
          seriesA: [76, 72, 66, 60, 58, 52, 46, 40, 36, 32],
          seriesB: [50, 52, 58, 62, 56, 64, 68, 60, 58, 52],
          legendA: { en: '90D HRV 64.2 ms', zh: '90日 HRV 64.2 ms' },
          legendB: { en: '90D Mean Glucose 92 mg/dL', zh: '90日均值血糖 92 mg/dL' },
        },
        'LAB': {
          rValue: 'r = -0.71',
          seriesA: [82, 74, 66, 58, 50, 42, 38, 34, 30, 24],
          seriesB: [40, 46, 52, 58, 64, 70, 68, 62, 56, 50],
          legendA: { en: 'Lab-Synced HRV 68 ms', zh: '檢驗同步 HRV 68 ms' },
          legendB: { en: 'HbA1c 4.9% / Glucose 91', zh: 'HbA1c 4.9% / 血糖 91' },
        },
      },
      rhr_spo2: {
        '1H': {
          rValue: 'r = -0.34',
          seriesA: [58, 56, 55, 57, 54, 52, 53, 50, 51, 49],
          seriesB: [28, 30, 29, 28, 31, 30, 29, 28, 27, 28],
          legendA: { en: 'RHR 49 bpm', zh: '靜息心率 49 bpm' },
          legendB: { en: 'SpO2 98.6%', zh: '血氧 SpO2 98.6%' },
        },
        '24H': {
          rValue: 'r = -0.41',
          seriesA: [48, 52, 62, 58, 54, 66, 70, 62, 56, 52],
          seriesB: [34, 32, 26, 28, 30, 24, 22, 26, 28, 26],
          legendA: { en: 'RHR 49 bpm', zh: '靜息心率 49 bpm' },
          legendB: { en: 'SpO2 98.6%', zh: '血氧 SpO2 98.6%' },
        },
        '7D': {
          rValue: 'r = -0.38',
          seriesA: [50, 54, 58, 64, 60, 56, 52, 54, 50, 48],
          seriesB: [30, 28, 27, 24, 26, 28, 30, 29, 31, 30],
          legendA: { en: '7D RHR 50.4 bpm', zh: '7日靜息心率 50.4 bpm' },
          legendB: { en: '7D SpO2 98.5%', zh: '7日血氧 98.5%' },
        },
        '30D': {
          rValue: 'r = -0.44',
          seriesA: [52, 56, 60, 68, 64, 58, 54, 50, 52, 48],
          seriesB: [32, 30, 28, 24, 26, 29, 30, 32, 30, 29],
          legendA: { en: '30D RHR 51.8 bpm', zh: '30日靜息心率 51.8 bpm' },
          legendB: { en: '30D SpO2 98.3%', zh: '30日血氧 98.3%' },
        },
        '90D': {
          rValue: 'r = -0.46',
          seriesA: [54, 58, 62, 60, 66, 62, 58, 54, 50, 49],
          seriesB: [34, 32, 30, 31, 27, 28, 30, 31, 32, 30],
          legendA: { en: '90D RHR 52.3 bpm', zh: '90日靜息心率 52.3 bpm' },
          legendB: { en: '90D SpO2 98.2%', zh: '90日血氧 98.2%' },
        },
        'LAB': {
          rValue: 'r = -0.51',
          seriesA: [56, 60, 64, 58, 54, 50, 48, 46, 44, 42],
          seriesB: [30, 28, 26, 28, 30, 31, 32, 33, 34, 34],
          legendA: { en: 'Resting HR 49 bpm', zh: '靜息心率 49 bpm' },
          legendB: { en: 'VO2 / SpO2 98.6%', zh: 'VO2 / 血氧 98.6%' },
        },
      },
      sleep_cortisol: {
        '1H': {
          rValue: 'r = -0.72',
          seriesA: [38, 40, 42, 44, 46, 48, 50, 52, 54, 56],
          seriesB: [76, 72, 68, 64, 58, 52, 48, 44, 40, 38],
          legendA: { en: 'Sleep Efficiency 94%', zh: '睡眠效率 94%' },
          legendB: { en: 'AM Cortisol 12.4 ug/dL', zh: '晨間皮質醇 12.4 ug/dL' },
        },
        '24H': {
          rValue: 'r = -0.78',
          seriesA: [32, 36, 44, 56, 62, 50, 38, 30, 26, 24],
          seriesB: [78, 70, 58, 44, 36, 52, 64, 74, 80, 76],
          legendA: { en: 'Sleep Architecture 7h35m', zh: '睡眠時長 7h35m' },
          legendB: { en: 'Salivary Cortisol Curve', zh: '唾液皮質醇曲線' },
        },
        '7D': {
          rValue: 'r = -0.74',
          seriesA: [36, 40, 48, 54, 46, 38, 32, 28, 26, 24],
          seriesB: [74, 68, 56, 48, 58, 66, 72, 76, 78, 74],
          legendA: { en: '7D Sleep 7h40m', zh: '7日睡眠 7h40m' },
          legendB: { en: '7D Cortisol Trend', zh: '7日皮質醇趨勢' },
        },
        '30D': {
          rValue: 'r = -0.69',
          seriesA: [40, 44, 52, 58, 50, 42, 36, 32, 28, 26],
          seriesB: [70, 64, 54, 46, 54, 62, 68, 74, 76, 72],
          legendA: { en: '30D Sleep 7h32m', zh: '30日睡眠 7h32m' },
          legendB: { en: '30D Cortisol Slope', zh: '30日皮質醇斜率' },
        },
        '90D': {
          rValue: 'r = -0.66',
          seriesA: [42, 46, 50, 54, 48, 42, 38, 34, 30, 28],
          seriesB: [68, 62, 56, 50, 56, 62, 66, 70, 74, 70],
          legendA: { en: '90D Sleep 7h38m', zh: '90日睡眠 7h38m' },
          legendB: { en: '90D Cortisol Baseline', zh: '90日皮質醇基準' },
        },
        'LAB': {
          rValue: 'r = -0.81',
          seriesA: [34, 38, 42, 48, 44, 38, 32, 28, 24, 22],
          seriesB: [76, 72, 64, 54, 60, 68, 74, 78, 82, 78],
          legendA: { en: 'Deep + REM 3h30m', zh: '深層+REM 3h30m' },
          legendB: { en: 'Serum Cortisol 11.8', zh: '血清皮質醇 11.8' },
        },
      },
    },
    heatmapDays: buildHeatmapDays('ev'),
    trajectory: {
      acwr: 'ACWR 1.08',
      readinessSeries: [34, 30, 42, 54, 38, 28, 22, 18],
      strainSeries: [62, 58, 40, 28, 46, 52, 48, 44],
      strainValue: '14.2',
    },
    circadian: {
      phaseShift: { en: '+38m Phase Shift', zh: '+38 分相位差' },
      vo2Score: 94,
      autonomicScore: 91,
      metabolicScore: 96,
      circadianScore: 82,
      radarPoints: '50,14 84,40 70,80 30,74 18,40',
    },
    baselines: {
      '7D': { rhr: '50.4 ± 1.5 bpm', hrv: '68.1 ms (62–75)', spo2: '98.5% (Min 97.0%)', glucose: '90 mg/dL · CV 11.8%', temp: '36.44 ± 0.12 °C' },
      '14D': { rhr: '51.1 ± 1.8 bpm', hrv: '67.4 ms (61–74)', spo2: '98.4% (Min 96.8%)', glucose: '89 mg/dL · CV 12.4%', temp: '36.42 ± 0.15 °C' },
      '30D': { rhr: '51.8 ± 2.1 bpm', hrv: '65.9 ms (59–73)', spo2: '98.3% (Min 96.4%)', glucose: '91 mg/dL · CV 13.1%', temp: '36.40 ± 0.18 °C' },
      '90D': { rhr: '52.3 ± 2.4 bpm', hrv: '64.2 ms (57–72)', spo2: '98.2% (Min 96.1%)', glucose: '92 mg/dL · CV 13.6%', temp: '36.39 ± 0.20 °C' },
    },
    devices: [
      {
        id: 'polar-h10',
        name: 'Polar H10 ECG Strap',
        statusColor: 'success',
        primaryMetric: '99.6% SNR',
        specs: '250Hz Lead-I · 1.2 kΩ',
        secondaryTag: 'BAT 88%',
        firmware: 'FW v3.1.1',
        packetLoss: '0.08%',
      },
      {
        id: 'dexcom-g7',
        name: 'Dexcom G7 CGM',
        statusColor: 'success',
        primaryMetric: 'MARD 8.2%',
        specs: '5m Interstitial · Day 6/10',
        secondaryTag: 'ACTIVE',
        firmware: 'FW v1.4.0',
        packetLoss: '0.00%',
      },
      {
        id: 'oura-gen4',
        name: 'Oura Gen 4 Ring',
        statusColor: 'primary',
        primaryMetric: '99.4% LOCK',
        specs: 'PPG + Temp · FW v4.12',
        secondaryTag: 'BAT 94%',
        firmware: 'FW v4.12',
        packetLoss: '0.12%',
      },
      {
        id: 'clinical-lab',
        name: 'Clinical Lab Panel',
        statusColor: 'secondary',
        primaryMetric: '42 MARKERS',
        specs: 'FHIR R4 API · Verified',
        secondaryTag: '06:00 UTC',
        firmware: 'HL7 FHIR R4',
        packetLoss: 'Verified',
      },
    ],
  },
  mc: {
    id: 'mc',
    initials: 'MC',
    name: { en: 'M. Chen', zh: '陳明哲' },
    cohortLabel: { en: 'Endurance Cohort', zh: '耐力研究組' },
    idTag: { en: 'ID-118 · VO2-LAB', zh: 'ID-118 · VO2實驗室' },
    calibrationPct: '98.9%',
    readinessScore: 84,
    readinessStatus: { en: 'MODERATE', zh: '中度負荷' },
    readinessTone: 'warning',
    readinessDelta: '-1.8',
    readiness7DMean: '85.8',
    ecgSummary: {
      rhythm: { en: 'SINUS BRADYCARDIA', zh: '竇性緩脈' },
      qtc: 416,
      pr: 164,
      rhr: 56,
      rhrDelta: '+2.4 vs 14D',
      hrv: 54,
      hrvBand: '14D Band: 51–63',
      orthostaticDelta: '+16',
      orthostaticNote: { en: 'Elevated Sympathetic', zh: '交感張力偏高' },
      bpTrend: '118/76',
      bpMap: 'MAP 90 · Stable',
      rmssd14d: [59, 61, 57, 55, 52, 56, 60, 58, 53, 50, 52, 55, 53, 54],
      rmssdPercentile: '54 ms · 49th pct',
    },
    metabolic: {
      tir: '94.6%',
      glucose: 98,
      glucoseCv: 'CV 15.1%',
      trendRate: '+0.4 mg/dL/min ↗',
      glucoseCurve: [92, 95, 99, 114, 122, 108, 94, 96, 112, 104, 99, 98],
      vo2Max: '61.2',
      vo2Delta: '+0.9 mL/kg',
      expenditure: '3,140',
      strain: 'Strain 16.8',
      hydration: '93.8%',
      hydrationLabel: { en: 'Mild Deficit', zh: '輕度補水需求' },
    },
    biomarkers: [
      {
        id: 'hscrp',
        title: { en: 'Cardiovascular · hs-CRP', zh: '心血管 · hs-CRP 發炎指標' },
        drawerTitle: { en: 'hs-CRP (Cardiovascular)', zh: 'hs-CRP · 發炎指標' },
        value: '0.68 mg/L',
        shortStatus: { en: 'OPT', zh: '正常' },
        fullStatus: { en: 'OPTIMAL', zh: '正常' },
        refRange: { en: 'Ref: < 1.0 mg/L · Lab Sync', zh: '參考區間: < 1.0 mg/L · 檢驗同步' },
        percentileText: { en: '76th percentile corridor', zh: '第 76 百分位區間' },
        tone: 'success',
        barPercent: 45,
        subLabel: { en: 'ApoB 74 · 0–1.0', zh: 'ApoB 74 · 0–1.0' },
        note: {
          en: 'Mild transient elevation post-long tempo block; ApoB 74 mg/dL remains well within target.',
          zh: '長距離節奏跑後短暫輕微升高，ApoB 74 mg/dL 維持在目標區間內。',
        },
        histogramBins: [20, 40, 75, 100, 65, 30],
        activeBinIndex: 3,
        histogramAxis: ['0.25', '0.68 (Current)', '1.20 mg/L'],
        nCount: 10,
      },
      {
        id: 'spo2',
        title: { en: 'Respiratory · SpO2 / RR', zh: '呼吸系統 · Nocturnal SpO2' },
        drawerTitle: { en: 'Respiratory · Nocturnal SpO2', zh: '呼吸系統 · 夜間血氧飽和度' },
        value: '97.9% · 15.1',
        shortStatus: { en: 'OPT', zh: '正常' },
        fullStatus: { en: 'OPTIMAL', zh: '正常' },
        refRange: { en: 'Ref: 95.0 – 100%', zh: '參考區間: 95.0 – 100%' },
        percentileText: { en: 'Altitude camp adaptation', zh: '高海拔訓練適應中' },
        tone: 'success',
        barPercent: 86,
        subLabel: { en: '95–100%', zh: '95–100%' },
        note: {
          en: 'Nocturnal SpO2 97.9% with slightly elevated respiratory rate 15.1 br/min following aerobic overload.',
          zh: '高有氧負荷後夜間血氧 97.9%，呼吸速率微升至 15.1 次/分。',
        },
        histogramBins: [20, 35, 70, 100, 80, 45],
        activeBinIndex: 3,
        histogramAxis: ['95.0%', '97.9% (Current)', '100%'],
        nCount: 30,
      },
      {
        id: 'sleep',
        title: { en: 'Sleep Architecture', zh: '睡眠結構分佈' },
        drawerTitle: { en: 'Sleep Architecture', zh: '睡眠結構 · 晝夜節律' },
        value: '6h 58m',
        shortStatus: { en: '-47m DEBT', zh: '-47分負債' },
        fullStatus: { en: 'CIRCADIAN', zh: '睡眠負債' },
        refRange: { en: 'Target: 7h 45m (-47m Debt)', zh: '目標: 7h 45m (-47分負債)' },
        percentileText: { en: 'Sleep Efficiency 89%', zh: '睡眠效率 89%' },
        tone: 'secondary',
        barPercent: 74,
        subLabel: { en: 'REM 1h34 · Deep 1h22', zh: 'REM 1h34 · 深層 1h22' },
        note: {
          en: 'REM 1h 34m (22.5%), Deep 1h 22m (19.6%), Light 4h 02m (57.9%), Awake 28m. Early wake onset.',
          zh: 'REM 1h 34m (22.5%)、深層 1h 22m (19.6%)、淺層 4h 02m (57.9%)、清醒 28m。早醒導致睡眠不足。',
        },
        histogramBins: [35, 65, 100, 75, 45, 20],
        activeBinIndex: 2,
        histogramAxis: ['6h 00m', '6h 58m (Current)', '9h 00m'],
        nCount: 30,
        isSleep: true,
        sleepSegments: {
          rem: '22%',
          deep: '20%',
          light: '48%',
          awake: '10%',
          eff: 'Eff 89%',
        },
      },
      {
        id: 'inflammatory',
        title: { en: 'Inflammatory · CK / IL-6', zh: '恢復與發炎 · CK / IL-6' },
        drawerTitle: { en: 'Inflammatory · CK / IL-6', zh: '發炎負荷 · CK / IL-6' },
        value: '242 U/L',
        shortStatus: { en: 'STRAIN', zh: '警戒' },
        fullStatus: { en: 'ELEVATED', zh: '顯著升高' },
        refRange: { en: 'Ref: 30 – 200 U/L', zh: '參考區間: 30 – 200 U/L' },
        percentileText: { en: '+48% vs 30D mean', zh: '較 30 日均值高 +48%' },
        tone: 'warning',
        barPercent: 92,
        subLabel: { en: 'IL-6 1.8 pg/mL', zh: 'IL-6 1.8 pg/mL' },
        note: {
          en: 'Elevated muscular microtrauma marker after 28km marathon-pace session. Recommend low-zone recovery.',
          zh: '28 公里馬拉松配速課表後肌酸激酶顯著升高，建議安排 Zone 1 動態恢復。',
        },
        histogramBins: [20, 40, 55, 70, 85, 100],
        activeBinIndex: 5,
        histogramAxis: ['60 U/L', '242 (Current)', '260 U/L'],
        nCount: 9,
      },
      {
        id: 'neuromuscular',
        title: { en: 'Neuromuscular Readiness', zh: '神經肌肉準備度' },
        drawerTitle: { en: 'Neuromuscular · CMJ Power', zh: '神經肌肉 · CMJ 爆發力' },
        value: '4.3 kW/kg',
        shortStatus: { en: 'MOD', zh: '略降' },
        fullStatus: { en: 'MODERATE', zh: '中度' },
        refRange: { en: 'Ref: > 4.4 kW/kg', zh: '參考區間: > 4.4 kW/kg' },
        percentileText: { en: 'Symmetry 96.4%', zh: '雙側對稱性 96.4%' },
        tone: 'warning',
        barPercent: 72,
        subLabel: { en: 'Symmetry 96.4%', zh: '對稱性 96.4%' },
        note: {
          en: 'Slight peripheral neuromuscular fatigue (-5.8% below 30D peak). Deload window recommended.',
          zh: '周邊神經肌肉出現輕微疲勞（低於 30 日峰值 5.8%），建議減量調整。',
        },
        histogramBins: [25, 65, 100, 85, 50, 20],
        activeBinIndex: 2,
        histogramAxis: ['3.8', '4.3 (Current)', '5.0 kW/kg'],
        nCount: 14,
      },
    ],
    riskEngine: {
      confidence: '91% CONF',
      summary: {
        en: 'Overreaching alert: +6.2 bpm RHR elevation, -19% overnight RMSSD, and CK 242 U/L post-marathon block.',
        zh: '過度訓練預警：靜息心率上升 +6.2 bpm、夜間 RMSSD -19%，伴隨肌酸激酶 242 U/L。',
      },
      factors: [
        { label: { en: 'Sympathetic Load', zh: '交感神經負荷' }, value: '+34%', tone: 'error' },
        { label: { en: 'CK Clearance', zh: '肌酸激酶負荷' }, value: '242 U/L', tone: 'warning' },
        { label: { en: 'Glycemic Var.', zh: '血糖變異度' }, value: '15.1%', tone: 'warning' },
      ],
      radarPoints: '50,12 85,46 68,82 31,72 20,34',
      followUp: {
        en: 'Complete 60s Orthostatic Tilt & schedule Zone 1 recovery',
        zh: '執行 60 秒姿勢性自主神經測試並切換為 Zone 1 恢復課表',
      },
    },
    correlation: {
      hrv_glucose: {
        '1H': {
          rValue: 'r = -0.68',
          seriesA: [64, 62, 60, 56, 54, 58, 52, 48, 46, 44],
          seriesB: [62, 66, 70, 74, 68, 60, 64, 72, 74, 70],
          legendA: { en: 'HRV 54 ms (RMSSD)', zh: 'HRV 54 ms (RMSSD)' },
          legendB: { en: 'Glucose 98 mg/dL', zh: '血糖 98 mg/dL' },
        },
        '24H': {
          rValue: 'r = -0.71',
          seriesA: [72, 66, 58, 52, 46, 54, 48, 40, 44, 42],
          seriesB: [52, 58, 76, 70, 62, 42, 60, 80, 68, 66],
          legendA: { en: 'HRV 54 ms (RMSSD)', zh: 'HRV 54 ms (RMSSD)' },
          legendB: { en: 'Glucose 98 mg/dL', zh: '血糖 98 mg/dL' },
        },
        '7D': {
          rValue: 'r = -0.63',
          seriesA: [60, 56, 62, 50, 44, 48, 52, 46, 42, 40],
          seriesB: [56, 64, 58, 70, 76, 68, 62, 72, 68, 64],
          legendA: { en: '7D Mean HRV 55.2 ms', zh: '7日均值 HRV 55.2 ms' },
          legendB: { en: 'Fasting Glucose 96 mg/dL', zh: '空腹血糖 96 mg/dL' },
        },
        '30D': {
          rValue: 'r = -0.59',
          seriesA: [64, 60, 56, 58, 50, 46, 42, 48, 44, 42],
          seriesB: [54, 60, 66, 58, 68, 74, 70, 60, 64, 62],
          legendA: { en: '30D HRV 56.8 ms', zh: '30日 HRV 56.8 ms' },
          legendB: { en: '30D Mean Glucose 95 mg/dL', zh: '30日均值血糖 95 mg/dL' },
        },
        '90D': {
          rValue: 'r = -0.54',
          seriesA: [68, 64, 60, 56, 54, 50, 48, 46, 44, 42],
          seriesB: [52, 56, 60, 64, 60, 66, 70, 64, 62, 58],
          legendA: { en: '90D HRV 58.1 ms', zh: '90日 HRV 58.1 ms' },
          legendB: { en: '90D Mean Glucose 94 mg/dL', zh: '90日均值血糖 94 mg/dL' },
        },
        'LAB': {
          rValue: 'r = -0.74',
          seriesA: [74, 68, 62, 56, 50, 46, 42, 40, 38, 36],
          seriesB: [48, 54, 60, 66, 72, 76, 72, 68, 64, 60],
          legendA: { en: 'Lab-Synced HRV 54 ms', zh: '檢驗同步 HRV 54 ms' },
          legendB: { en: 'HbA1c 5.1% / Glucose 98', zh: 'HbA1c 5.1% / 血糖 98' },
        },
      },
      rhr_spo2: {
        '1H': {
          rValue: 'r = -0.42',
          seriesA: [66, 64, 63, 65, 62, 60, 61, 58, 59, 57],
          seriesB: [34, 36, 35, 34, 37, 36, 35, 34, 33, 34],
          legendA: { en: 'RHR 56 bpm', zh: '靜息心率 56 bpm' },
          legendB: { en: 'SpO2 97.9%', zh: '血氧 SpO2 97.9%' },
        },
        '24H': {
          rValue: 'r = -0.47',
          seriesA: [56, 60, 70, 66, 62, 74, 78, 70, 64, 60],
          seriesB: [38, 36, 30, 32, 34, 28, 26, 30, 32, 30],
          legendA: { en: 'RHR 56 bpm', zh: '靜息心率 56 bpm' },
          legendB: { en: 'SpO2 97.9%', zh: '血氧 SpO2 97.9%' },
        },
        '7D': {
          rValue: 'r = -0.44',
          seriesA: [58, 62, 66, 72, 68, 64, 60, 62, 58, 56],
          seriesB: [34, 32, 31, 28, 30, 32, 34, 33, 35, 34],
          legendA: { en: '7D RHR 55.2 bpm', zh: '7日靜息心率 55.2 bpm' },
          legendB: { en: '7D SpO2 98.0%', zh: '7日血氧 98.0%' },
        },
        '30D': {
          rValue: 'r = -0.48',
          seriesA: [60, 64, 68, 74, 70, 64, 60, 58, 60, 56],
          seriesB: [36, 34, 32, 28, 30, 33, 34, 36, 34, 33],
          legendA: { en: '30D RHR 54.6 bpm', zh: '30日靜息心率 54.6 bpm' },
          legendB: { en: '30D SpO2 98.1%', zh: '30日血氧 98.1%' },
        },
        '90D': {
          rValue: 'r = -0.45',
          seriesA: [62, 66, 70, 68, 72, 68, 64, 60, 58, 56],
          seriesB: [38, 36, 34, 35, 31, 32, 34, 35, 36, 34],
          legendA: { en: '90D RHR 54.1 bpm', zh: '90日靜息心率 54.1 bpm' },
          legendB: { en: '90D SpO2 98.2%', zh: '90日血氧 98.2%' },
        },
        'LAB': {
          rValue: 'r = -0.53',
          seriesA: [64, 68, 72, 66, 62, 58, 56, 54, 52, 50],
          seriesB: [34, 32, 30, 32, 34, 35, 36, 37, 38, 38],
          legendA: { en: 'Resting HR 56 bpm', zh: '靜息心率 56 bpm' },
          legendB: { en: 'VO2 / SpO2 97.9%', zh: 'VO2 / 血氧 97.9%' },
        },
      },
      sleep_cortisol: {
        '1H': {
          rValue: 'r = -0.76',
          seriesA: [44, 46, 48, 50, 52, 54, 56, 58, 60, 62],
          seriesB: [82, 78, 74, 70, 64, 58, 54, 50, 46, 44],
          legendA: { en: 'Sleep Efficiency 89%', zh: '睡眠效率 89%' },
          legendB: { en: 'AM Cortisol 15.2 ug/dL', zh: '晨間皮質醇 15.2 ug/dL' },
        },
        '24H': {
          rValue: 'r = -0.82',
          seriesA: [40, 44, 52, 64, 70, 58, 46, 38, 34, 32],
          seriesB: [84, 76, 64, 50, 42, 58, 70, 80, 86, 82],
          legendA: { en: 'Sleep Architecture 6h58m', zh: '睡眠時長 6h58m' },
          legendB: { en: 'Salivary Cortisol Curve', zh: '唾液皮質醇曲線' },
        },
        '7D': {
          rValue: 'r = -0.77',
          seriesA: [42, 46, 54, 60, 52, 44, 38, 34, 32, 30],
          seriesB: [80, 74, 62, 54, 64, 72, 78, 82, 84, 80],
          legendA: { en: '7D Sleep 7h05m', zh: '7日睡眠 7h05m' },
          legendB: { en: '7D Cortisol Trend', zh: '7日皮質醇趨勢' },
        },
        '30D': {
          rValue: 'r = -0.73',
          seriesA: [46, 50, 58, 64, 56, 48, 42, 38, 34, 32],
          seriesB: [76, 70, 60, 52, 60, 68, 74, 80, 82, 78],
          legendA: { en: '30D Sleep 7h12m', zh: '30日睡眠 7h12m' },
          legendB: { en: '30D Cortisol Slope', zh: '30日皮質醇斜率' },
        },
        '90D': {
          rValue: 'r = -0.68',
          seriesA: [48, 52, 56, 60, 54, 48, 44, 40, 36, 34],
          seriesB: [74, 68, 62, 56, 62, 68, 72, 76, 80, 76],
          legendA: { en: '90D Sleep 7h18m', zh: '90日睡眠 7h18m' },
          legendB: { en: '90D Cortisol Baseline', zh: '90日皮質醇基準' },
        },
        'LAB': {
          rValue: 'r = -0.84',
          seriesA: [40, 44, 48, 54, 50, 44, 38, 34, 30, 28],
          seriesB: [82, 78, 70, 60, 66, 74, 80, 84, 88, 84],
          legendA: { en: 'Deep + REM 2h56m', zh: '深層+REM 2h56m' },
          legendB: { en: 'Serum Cortisol 15.2', zh: '血清皮質醇 15.2' },
        },
      },
    },
    heatmapDays: buildHeatmapDays('mc'),
    trajectory: {
      acwr: 'ACWR 1.24',
      readinessSeries: [42, 38, 48, 62, 56, 44, 36, 30],
      strainSeries: [50, 44, 32, 22, 36, 42, 34, 28],
      strainValue: '16.8',
    },
    circadian: {
      phaseShift: { en: '+52m Phase Shift', zh: '+52 分相位差' },
      vo2Score: 98,
      autonomicScore: 81,
      metabolicScore: 88,
      circadianScore: 76,
      radarPoints: '50,10 80,42 66,76 34,70 22,42',
    },
    baselines: {
      '7D': { rhr: '55.2 ± 1.9 bpm', hrv: '55.2 ms (49–62)', spo2: '98.0% (Min 96.2%)', glucose: '96 mg/dL · CV 14.8%', temp: '36.52 ± 0.16 °C' },
      '14D': { rhr: '54.6 ± 2.0 bpm', hrv: '56.4 ms (51–63)', spo2: '98.1% (Min 96.4%)', glucose: '95 mg/dL · CV 14.2%', temp: '36.49 ± 0.17 °C' },
      '30D': { rhr: '54.1 ± 2.2 bpm', hrv: '57.8 ms (52–65)', spo2: '98.2% (Min 96.5%)', glucose: '94 mg/dL · CV 13.7%', temp: '36.47 ± 0.18 °C' },
      '90D': { rhr: '53.8 ± 2.5 bpm', hrv: '58.9 ms (53–67)', spo2: '98.3% (Min 96.6%)', glucose: '93 mg/dL · CV 13.2%', temp: '36.45 ± 0.19 °C' },
    },
    devices: [
      {
        id: 'polar-h10',
        name: 'Polar H10 ECG Strap',
        statusColor: 'success',
        primaryMetric: '99.2% SNR',
        specs: '250Hz Lead-I · 1.4 kΩ',
        secondaryTag: 'BAT 76%',
        firmware: 'FW v3.1.1',
        packetLoss: '0.11%',
      },
      {
        id: 'dexcom-g7',
        name: 'Dexcom G7 CGM',
        statusColor: 'success',
        primaryMetric: 'MARD 8.4%',
        specs: '5m Interstitial · Day 4/10',
        secondaryTag: 'ACTIVE',
        firmware: 'FW v1.4.0',
        packetLoss: '0.00%',
      },
      {
        id: 'oura-gen4',
        name: 'Oura Gen 4 Ring',
        statusColor: 'primary',
        primaryMetric: '98.9% LOCK',
        specs: 'PPG + Temp · FW v4.12',
        secondaryTag: 'BAT 89%',
        firmware: 'FW v4.12',
        packetLoss: '0.18%',
      },
      {
        id: 'clinical-lab',
        name: 'VO2 Metabolic Lab',
        statusColor: 'secondary',
        primaryMetric: '38 MARKERS',
        specs: 'FHIR R4 API · Verified',
        secondaryTag: '06:00 UTC',
        firmware: 'HL7 FHIR R4',
        packetLoss: 'Verified',
      },
    ],
  },
};

export const UI_COPY = {
  en: {
    calBadge: 'CAL',
    scanBtn: 'Scan',
    sensors: ['ECG 250Hz', 'CGM 5m', 'Ring 94%', 'Lab 06:00'],
    readiness: 'Readiness',
    vs7d: 'vs 7D',
    drillDown: 'Drill-Down',
    disclaimer:
      'Telemetry visualization for preventive health tracking only; not intended for medical diagnosis or clinical decision-making.',
    nav: {
      command: 'Command',
      diagnostics: 'Diag',
      trends: 'Trends',
      scans: 'Scans',
      devices: 'Devices',
    },
    command: {
      autonomicTitle: 'Autonomic & Cardiac',
      leadTag: 'LEAD-I · 250Hz',
      restingHr: 'Resting HR',
      hrvRmssd: 'HRV (RMSSD)',
      orthostaticDelta: 'Orthostatic Δ',
      bpTrend: 'BP Trend (AM)',
      rmssdCorridor: '14-DAY RMSSD CORRIDOR (MS)',
      metabolicTitle: 'Metabolic & Bioenergetic',
      cgmLabel: 'Interstitial Glucose (CGM)',
      vo2Max: 'VO2 MAX',
      expenditure: 'EXPENDITURE',
      hydration: 'HYDRATION',
      biomarkerTitle: 'Biomarker Matrix',
      tapDetail: 'TAP FOR DETAIL',
      riskTitle: 'Differential Risk Engine',
      contributing: 'Contributing Factors',
      suggestedCheck: 'Suggested Follow-up Check',
      startCheck: 'Start Check',
    },
    diagnostics: {
      title: 'Diagnostic Drill-Down',
      syncTag: 'LAB + WEARABLE SYNC',
      overlaySuffix: 'Autonomic–Glycemic Overlay',
      overlays: {
        hrv_glucose: 'HRV (ms) + Glucose',
        rhr_spo2: 'RHR + SpO2',
        sleep_cortisol: 'Sleep + Cortisol',
      },
      labBadge: 'LAB',
      distTitle: '90-Day Distribution Histogram',
      testsCount: 'tests',
      symptomTitle: 'Symptom & Context Tagging',
      notePlaceholder: 'Add clinical note or symptom tag...',
      logBtn: 'Log',
      latestNotePrefix: 'Latest Tag: ',
      defaultNote: 'Deload week fasting draw · 06:00 UTC',
    },
    trends: {
      title: 'Longitudinal Analytics',
      cohortTag: '30-DAY COHORT',
      heatmapTitle: '30-Day Deviation Heatmap',
      flags: 'FLAGS',
      legendBaseline: '■ Baseline (±1 SD)',
      legendStrain: '■ Elevated Strain',
      legendAnomaly: '■ Multi-Axis Drift',
      trajectoryTitle: 'Readiness vs. Strain Trajectory',
      readinessLegend: '● Readiness',
      strainLegend: '--- Strain Index',
      radarTitle: 'Circadian Phase & Multi-Axis Score',
      vo2Label: 'Cardiorespiratory VO2',
      autonomicLabel: 'Autonomic Stability',
      metabolicLabel: 'Metabolic Flexibility',
      circadianLabel: 'Circadian Alignment',
    },
    scans: {
      title: 'Guided Checks & Log',
      readyTag: 'PROTOCOL READY',
      runningTag: 'RUNNING',
      tiltTitle: '60s Orthostatic Tilt Check',
      tiltBadge: 'RECOMMENDED',
      tiltDesc:
        'Supine 30s followed by immediate standing 30s to measure Orthostatic Δ peak heart rate and vagal recovery slope.',
      lastRecord: 'Last Record:',
      startProtocol: 'Start Check',
      ecgTitle: '30s Lead-I ECG Snapshot',
      ecgCapture: 'Capture',
      ecgDesc:
        '250Hz single-lead live waveform acquisition evaluating PR interval, QTc, and premature beat frequency.',
      logTitle: 'Symptom & Context Tagging',
      todayCount: 'today',
      quickTags: [
        'High Training Load',
        'Late Meal (<2h)',
        'Electrolyte Bolus',
        'Travel / Jetlag',
      ],
      customPlaceholder: 'Log custom vital or symptom...',
      addBtn: 'Log',
    },
    devices: {
      title: 'Devices & Baselines',
      onlineBadge: '4 / 4 ONLINE',
      integrityTitle: 'Signal Integrity',
      driftDefault: 'DRIFT ±1.2 ms',
      driftLocked: 'LOCKED ±0.8 ms',
      composite: 'COMPOSITE',
      locked: 'Locked',
      artifactRej: 'ARTIFACT REJ.',
      mean24h: '24H Mean',
      lastSync: 'LAST SYNC',
      syncAgo: '12s ago',
      syncNow: 'Just now',
      calibrateBtn: 'Run Multi-Sensor Calibration',
      calibratingBtn: 'Calibrating BLE 5.3 Bus...',
      hardwareTitle: 'Connected Hardware',
      busTag: 'TELEMETRY BUS',
      baselinesTitle: 'Rolling Baselines',
      rhrLabel: 'Resting Heart Rate',
      hrvLabel: 'HRV (RMSSD Corridor)',
      spo2Label: 'Nocturnal SpO2',
      glucoseLabel: 'Fasting Glucose',
      tempLabel: 'Core Temp Baseline',
    },
    modals: {
      drawerHistTitle: '90-Day Distribution Histogram',
      drawerPlaceholder: 'Add clinical note or symptom tag...',
      saveBtn: 'Save',
      scanTitle: 'Live Sensor Calibration',
      scanDesc: 'Lead-I ECG & PPG optical lock verified at 99.4% signal-to-noise ratio.',
      completeSnapshot: 'Complete Snapshot',
    },
  },
  zh: {
    calBadge: '校準',
    scanBtn: '快篩',
    sensors: ['ECG 250Hz', 'CGM 5分', '指環 94%', '檢驗 06:00'],
    readiness: '恢復準備度',
    vs7d: '較 7日',
    drillDown: '深度分析',
    disclaimer: '本介面僅供預防性健康追蹤與生理遙測視覺化之用，非作為醫療診斷或臨床決策依據。',
    nav: {
      command: '總覽',
      diagnostics: '診斷',
      trends: '趨勢',
      scans: '掃描',
      devices: '裝置',
    },
    command: {
      autonomicTitle: '自律神經與心血管',
      leadTag: 'LEAD-I · 250Hz',
      restingHr: '靜息心率',
      hrvRmssd: 'HRV (RMSSD)',
      orthostaticDelta: '姿勢性 Δ',
      bpTrend: '晨間血壓趨勢',
      rmssdCorridor: '14 日 RMSSD 基準走廊 (MS)',
      metabolicTitle: '代謝與生物能量',
      cgmLabel: '間質液血糖 (CGM)',
      vo2Max: '最大攝氧量',
      expenditure: '能量消耗',
      hydration: '水合狀態',
      biomarkerTitle: '多系統生物標記矩陣',
      tapDetail: '點擊檢視詳情',
      riskTitle: '差異化風險分析引擎',
      contributing: '主要影響因子',
      suggestedCheck: '建議追蹤檢測',
      startCheck: '開始檢測',
    },
    diagnostics: {
      title: '診斷深度分析',
      syncTag: '檢驗 + 穿戴同步',
      overlaySuffix: '自律神經–血糖疊加趨勢',
      overlays: {
        hrv_glucose: 'HRV (ms) + 血糖',
        rhr_spo2: '靜息心率 + SpO2',
        sleep_cortisol: '睡眠 + 皮質醇',
      },
      labBadge: '檢驗',
      distTitle: '90 天歷史分佈直方圖',
      testsCount: '次檢驗',
      symptomTitle: '症狀與情境標記',
      notePlaceholder: '輸入臨床備註或症狀標籤...',
      logBtn: '記錄',
      latestNotePrefix: '最新標記：',
      defaultNote: '減量週空腹抽血 · 06:00 UTC',
    },
    trends: {
      title: '長期趨勢分析',
      cohortTag: '30 天生理世代',
      heatmapTitle: '30 天多軸異常熱圖',
      flags: '次警示',
      legendBaseline: '■ 基準區間 (±1 SD)',
      legendStrain: '■ 負荷升高',
      legendAnomaly: '■ 多軸偏移',
      trajectoryTitle: '恢復準備度 vs. 訓練負荷',
      readinessLegend: '● 準備度',
      strainLegend: '--- 負荷指數',
      radarTitle: '晝夜節律相位與多維評分',
      vo2Label: '心肺適能 VO2',
      autonomicLabel: '自律神經穩定',
      metabolicLabel: '代謝彈性',
      circadianLabel: '晝夜節律對齊',
    },
    scans: {
      title: '引導式檢測與日誌',
      readyTag: '協定就緒',
      runningTag: '執行中',
      tiltTitle: '60 秒姿勢性自主神經測試',
      tiltBadge: '建議執行',
      tiltDesc: '仰臥 30 秒後立即站立 30 秒，量測心率峰值差 (Orthostatic Δ) 與迷走神經恢復斜率。',
      lastRecord: '上次紀錄：',
      startProtocol: '開始檢測',
      ecgTitle: '30 秒 Lead-I 心電圖快照',
      ecgCapture: '擷取',
      ecgDesc: '250Hz 單導程即時波形擷取，評估 PR 間期、QTc 與心室早期收縮頻率。',
      logTitle: '症狀與生理情境標記',
      todayCount: '筆',
      quickTags: ['高強度訓練負荷', '睡前 2 小時進食', '電解質補充', '跨時區飛行'],
      customPlaceholder: '輸入自訂生理數值或症狀...',
      addBtn: '記錄',
    },
    devices: {
      title: '已連線裝置與基準線',
      onlineBadge: '4 / 4 在線',
      integrityTitle: '訊號完整性',
      driftDefault: '漂移 ±1.2 ms',
      driftLocked: '鎖定 ±0.8 ms',
      composite: '綜合品質',
      locked: '已鎖定',
      artifactRej: '偽影抑制',
      mean24h: '24H 均值',
      lastSync: '上次同步',
      syncAgo: '12 秒前',
      syncNow: '剛剛',
      calibrateBtn: '執行多感測器校準',
      calibratingBtn: '正在校準 BLE 5.3 匯流排...',
      hardwareTitle: '已連線硬體矩陣',
      busTag: '遙測匯流排',
      baselinesTitle: '動態生理基準線',
      rhrLabel: '靜息心率',
      hrvLabel: 'HRV (RMSSD 區間)',
      spo2Label: '夜間血氧 SpO2',
      glucoseLabel: '空腹血糖',
      tempLabel: '核心體溫基準',
    },
    modals: {
      drawerHistTitle: '90 天歷史分佈直方圖',
      drawerPlaceholder: '輸入臨床備註或症狀標籤...',
      saveBtn: '儲存',
      scanTitle: '即時感測器校準',
      scanDesc: 'Lead-I 心電圖與 PPG 光學鎖定驗證信噪比達 99.4%。',
      completeSnapshot: '完成快照擷取',
    },
  },
} as const;
