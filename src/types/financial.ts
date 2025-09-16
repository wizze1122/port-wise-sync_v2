// 財務風險評估系統類型定義

// 成本類型枚舉
export enum CostType {
  BERTH_FEE = 'berth_fee',           // 泊位使用費
  CARGO_HANDLING = 'cargo_handling', // 貨物裝卸費
  PILOT_FEE = 'pilot_fee',           // 引航費
  TUG_FEE = 'tug_fee',               // 拖船費
  STEVEDORE_FEE = 'stevedore_fee',   // 裝卸工費
  STORAGE_FEE = 'storage_fee',       // 倉儲費
  INSPECTION_FEE = 'inspection_fee', // 檢查費
  OVERTIME_FEE = 'overtime_fee',     // 加班費
  DELAY_PENALTY = 'delay_penalty',   // 延遲罰金
  WEATHER_LOSS = 'weather_loss'      // 天氣損失
}

// 風險等級
export enum RiskLevel {
  LOW = 'low',
  MEDIUM = 'medium',
  HIGH = 'high',
  CRITICAL = 'critical'
}

// 成本項目
export interface CostItem {
  id: string;
  type: CostType;
  name: string;
  baseAmount: number;        // 基礎金額
  actualAmount?: number;     // 實際金額
  currency: string;          // 貨幣單位 (TWD, USD等)
  unit: string;             // 計價單位 (小時、噸、次等)
  quantity: number;         // 數量
  rate: number;             // 單價

  // 時間相關
  plannedDuration?: number; // 計畫時長(小時)
  actualDuration?: number;  // 實際時長(小時)

  // 狀態
  status: 'estimated' | 'confirmed' | 'paid' | 'disputed';
  isVariable: boolean;      // 是否為變動成本

  // 風險因子
  riskFactors: string[];    // 影響此成本的風險因子
  lastUpdated: string;
}

// 收入項目
export interface RevenueItem {
  id: string;
  source: string;           // 收入來源
  name: string;
  amount: number;
  currency: string;

  // 合約相關
  contractAmount: number;   // 合約金額
  paymentTerms: string;     // 付款條件
  paymentStatus: 'pending' | 'partial' | 'completed' | 'overdue';

  // 時間
  expectedDate: string;     // 預期收款日期
  actualDate?: string;      // 實際收款日期

  lastUpdated: string;
}

// 財務風險因子
export interface RiskFactor {
  id: string;
  name: string;
  type: 'weather' | 'operational' | 'market' | 'regulatory' | 'technical';
  description: string;

  // 機率和影響
  probability: number;      // 發生機率 (0-100%)
  impact: number;          // 影響程度 (0-100%)
  riskScore: number;       // 風險分數 (probability * impact)
  level: RiskLevel;

  // 財務影響
  potentialCost: number;    // 潛在成本
  potentialRevenueLoss: number; // 潛在收入損失

  // 緩解措施
  mitigationActions: string[];
  contingencyPlan: string;

  // 監控
  isActive: boolean;
  monitoringFrequency: 'real-time' | 'hourly' | 'daily' | 'weekly';
  lastAssessment: string;
}

// 船舶財務資料
export interface VesselFinancials {
  vesselId: string;
  vesselName: string;
  vesselCode: string;

  // 基本財務資訊
  contractValue: number;     // 合約總值
  estimatedProfit: number;   // 預估利潤
  profitMargin: number;      // 利潤率

  // 成本結構
  costs: {
    fixed: CostItem[];       // 固定成本
    variable: CostItem[];    // 變動成本
    contingency: CostItem[]; // 應急成本
    total: number;
    breakdown: Record<CostType, number>;
  };

  // 收入結構
  revenues: {
    items: RevenueItem[];
    total: number;
    confirmed: number;       // 已確認收入
    pending: number;         // 待確認收入
  };

  // 現金流
  cashFlow: {
    inbound: {
      amount: number;
      timeline: string;
    }[];
    outbound: {
      amount: number;
      timeline: string;
    }[];
    netFlow: number;
    cumulativeFlow: number;
  };

  lastUpdated: string;
}

// 財務風險評估結果
export interface FinancialRiskAssessment {
  id: string;
  vesselId: string;
  assessmentDate: string;

  // 總體風險
  overallRisk: {
    level: RiskLevel;
    score: number;          // 0-100
    confidence: number;     // 評估信心度 0-100%
  };

  // 風險分類
  riskCategories: {
    operational: {
      level: RiskLevel;
      score: number;
      factors: RiskFactor[];
    };
    financial: {
      level: RiskLevel;
      score: number;
      factors: RiskFactor[];
    };
    weather: {
      level: RiskLevel;
      score: number;
      factors: RiskFactor[];
    };
    market: {
      level: RiskLevel;
      score: number;
      factors: RiskFactor[];
    };
  };

  // 財務影響預測
  financialImpact: {
    worstCase: {
      totalCost: number;
      revenueLoss: number;
      netImpact: number;
    };
    mostLikely: {
      totalCost: number;
      revenueLoss: number;
      netImpact: number;
    };
    bestCase: {
      totalCost: number;
      revenueLoss: number;
      netImpact: number;
    };
  };

  // 建議措施
  recommendations: {
    priority: 'high' | 'medium' | 'low';
    action: string;
    expectedBenefit: number;
    implementationCost: number;
    timeframe: string;
  }[];

  // 監控指標
  kpis: {
    name: string;
    currentValue: number;
    targetValue: number;
    threshold: number;
    status: 'normal' | 'warning' | 'critical';
  }[];

  assessedBy: string;
  validUntil: string;
}

// 財務報表摘要
export interface FinancialSummary {
  period: {
    startDate: string;
    endDate: string;
  };

  // 總體指標
  totalRevenue: number;
  totalCosts: number;
  grossProfit: number;
  netProfit: number;
  profitMargin: number;

  // 按船舶分類
  byVessel: {
    vesselId: string;
    vesselName: string;
    revenue: number;
    costs: number;
    profit: number;
    margin: number;
    riskLevel: RiskLevel;
  }[];

  // 成本分析
  costAnalysis: {
    byType: Record<CostType, {
      amount: number;
      percentage: number;
      trend: 'increasing' | 'stable' | 'decreasing';
    }>;
    fixedVsVariable: {
      fixed: number;
      variable: number;
      fixedPercentage: number;
    };
  };

  // 風險暴露
  riskExposure: {
    totalRiskAmount: number;
    highRiskVessels: number;
    criticalIssues: number;
    contingencyRequired: number;
  };

  // 預測
  forecast: {
    nextPeriodRevenue: number;
    nextPeriodCosts: number;
    expectedProfit: number;
    confidence: number;
  };

  generatedAt: string;
}

// 成本優化建議
export interface CostOptimization {
  id: string;
  targetVesselId?: string;  // 特定船舶或全體

  // 優化機會
  opportunities: {
    area: string;
    description: string;
    currentCost: number;
    optimizedCost: number;
    savings: number;
    savingsPercentage: number;

    // 實施資訊
    implementationDifficulty: 'easy' | 'medium' | 'hard';
    timeToImplement: number; // 天數
    requiredResources: string[];

    // 風險考量
    risks: string[];
    mitigation: string[];
  }[];

  // 總計
  totalCurrentCost: number;
  totalOptimizedCost: number;
  totalSavings: number;
  totalSavingsPercentage: number;

  // 優先順序
  priority: number;
  expectedROI: number;      // 投資報酬率

  generatedAt: string;
  validUntil: string;
}

// 預算管理
export interface Budget {
  id: string;
  name: string;
  period: {
    startDate: string;
    endDate: string;
  };

  // 預算項目
  budgetItems: {
    category: CostType;
    budgeted: number;
    actual: number;
    variance: number;
    variancePercentage: number;
    status: 'under' | 'on-track' | 'over' | 'critical';
  }[];

  // 總計
  totalBudgeted: number;
  totalActual: number;
  totalVariance: number;

  // 預測
  forecastedTotal: number;
  forecastAccuracy: number;

  // 控制措施
  approvalLimits: Record<CostType, number>;
  alertThresholds: Record<CostType, number>;

  status: 'draft' | 'approved' | 'active' | 'closed';
  lastUpdated: string;
}

// 財務儀表板數據
export interface FinancialDashboardData {
  overview: {
    totalRevenue: number;
    totalCosts: number;
    profit: number;
    profitMargin: number;
    riskLevel: RiskLevel;

    // 趨勢 (與上期比較)
    revenueTrend: number;    // 百分比變化
    costTrend: number;
    profitTrend: number;
  };

  // 關鍵指標
  kpis: {
    name: string;
    value: number;
    target: number;
    unit: string;
    trend: 'up' | 'down' | 'stable';
    status: 'good' | 'warning' | 'critical';
  }[];

  // 風險警示
  alerts: {
    level: RiskLevel;
    message: string;
    vesselId?: string;
    amount?: number;
    recommendedAction: string;
    urgency: 'low' | 'medium' | 'high';
  }[];

  // 現金流狀況
  cashFlowStatus: {
    currentBalance: number;
    projectedInflow: number;
    projectedOutflow: number;
    netProjection: number;
    daysToBreakeven?: number;
  };

  lastUpdated: string;
}