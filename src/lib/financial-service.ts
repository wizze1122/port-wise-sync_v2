// 財務風險評估服務

import {
  CostType,
  RiskLevel,
  CostItem,
  RevenueItem,
  RiskFactor,
  VesselFinancials,
  FinancialRiskAssessment,
  FinancialSummary,
  CostOptimization,
  Budget,
  FinancialDashboardData
} from '@/types/financial';

// 根據船舶類型和作業類型計算基礎成本
export const calculateBaseCosts = (
  vesselType: string,
  operationType: string,
  dimensions: string,
  duration: number
): CostItem[] => {
  const costs: CostItem[] = [];
  const currentTime = new Date().toISOString();

  // 解析船舶尺寸
  const dimensionParts = dimensions.split(/[mx\/]/);
  const length = parseFloat(dimensionParts[0]) || 0;
  const tonnage = parseFloat(dimensionParts[1]) || 0;

  // 泊位使用費 - 按船舶長度和時間計算
  costs.push({
    id: `berth_fee_${Date.now()}`,
    type: CostType.BERTH_FEE,
    name: '泊位使用費',
    baseAmount: length * 50 * duration, // 每米每小時50元
    currency: 'TWD',
    unit: '米·小時',
    quantity: length * duration,
    rate: 50,
    plannedDuration: duration,
    status: 'estimated',
    isVariable: true,
    riskFactors: ['weather', 'operational_delay'],
    lastUpdated: currentTime
  });

  // 引航費 - 固定費用
  const pilotFee = vesselType.includes('液化天然氣') ? 80000 :
                   length > 200 ? 50000 : 30000;
  costs.push({
    id: `pilot_fee_${Date.now() + 1}`,
    type: CostType.PILOT_FEE,
    name: '引航費',
    baseAmount: pilotFee,
    currency: 'TWD',
    unit: '次',
    quantity: 1,
    rate: pilotFee,
    status: 'estimated',
    isVariable: false,
    riskFactors: ['weather', 'pilot_availability'],
    lastUpdated: currentTime
  });

  // 拖船費 - 按船舶大小
  if (length > 100) {
    const tugFee = length > 250 ? 120000 : 80000;
    costs.push({
      id: `tug_fee_${Date.now() + 2}`,
      type: CostType.TUG_FEE,
      name: '拖船費',
      baseAmount: tugFee,
      currency: 'TWD',
      unit: '次',
      quantity: 1,
      rate: tugFee,
      status: 'estimated',
      isVariable: false,
      riskFactors: ['weather', 'tug_availability'],
      lastUpdated: currentTime
    });
  }

  // 貨物裝卸費 - 按噸位計算
  if (operationType.includes('卸') || operationType.includes('裝')) {
    const handlingRate = vesselType.includes('液化天然氣') ? 15 :
                        vesselType.includes('貨櫃') ? 8 : 5;
    costs.push({
      id: `cargo_handling_${Date.now() + 3}`,
      type: CostType.CARGO_HANDLING,
      name: '貨物裝卸費',
      baseAmount: tonnage * handlingRate,
      currency: 'TWD',
      unit: '噸',
      quantity: tonnage,
      rate: handlingRate,
      plannedDuration: duration,
      status: 'estimated',
      isVariable: true,
      riskFactors: ['weather', 'equipment_failure', 'staff_shortage'],
      lastUpdated: currentTime
    });
  }

  // 裝卸工費 - 按工作時間
  const stevedoreRate = vesselType.includes('液化天然氣') ? 2000 : 1500;
  const stevedoreCount = vesselType.includes('液化天然氣') ? 6 : 4;
  costs.push({
    id: `stevedore_fee_${Date.now() + 4}`,
    type: CostType.STEVEDORE_FEE,
    name: '裝卸工費',
    baseAmount: stevedoreRate * stevedoreCount * duration,
    currency: 'TWD',
    unit: '人·小時',
    quantity: stevedoreCount * duration,
    rate: stevedoreRate,
    plannedDuration: duration,
    status: 'estimated',
    isVariable: true,
    riskFactors: ['overtime', 'staff_shortage'],
    lastUpdated: currentTime
  });

  // 檢查費 - 固定費用
  costs.push({
    id: `inspection_fee_${Date.now() + 5}`,
    type: CostType.INSPECTION_FEE,
    name: '貨物檢查費',
    baseAmount: 15000,
    currency: 'TWD',
    unit: '次',
    quantity: 1,
    rate: 15000,
    status: 'estimated',
    isVariable: false,
    riskFactors: ['regulatory_changes'],
    lastUpdated: currentTime
  });

  return costs;
};

// 計算收入項目
export const calculateRevenues = (
  contractFee: number,
  penaltyFee: number,
  vesselType: string
): RevenueItem[] => {
  const revenues: RevenueItem[] = [];
  const currentTime = new Date().toISOString();

  // 主要合約收入
  revenues.push({
    id: `contract_revenue_${Date.now()}`,
    source: 'contract',
    name: '港口服務合約收入',
    amount: contractFee,
    currency: 'TWD',
    contractAmount: contractFee,
    paymentTerms: '作業完成後30天內',
    paymentStatus: 'pending',
    expectedDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
    lastUpdated: currentTime
  });

  // 附加服務收入
  if (vesselType.includes('液化天然氣')) {
    revenues.push({
      id: `lng_service_${Date.now() + 1}`,
      source: 'additional_service',
      name: 'LNG專業服務費',
      amount: contractFee * 0.15, // 15%附加費
      currency: 'TWD',
      contractAmount: contractFee * 0.15,
      paymentTerms: '與主合約同期',
      paymentStatus: 'pending',
      expectedDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
      lastUpdated: currentTime
    });
  }

  return revenues;
};

// 評估風險因子
export const assessRiskFactors = (
  vesselType: string,
  weatherConditions: any,
  operationalData: any
): RiskFactor[] => {
  const risks: RiskFactor[] = [];
  const currentTime = new Date().toISOString();

  // 天氣風險
  if (weatherConditions) {
    const weatherRisk: RiskFactor = {
      id: `weather_risk_${Date.now()}`,
      name: '惡劣天氣風險',
      type: 'weather',
      description: '強風、降雨或其他惡劣天氣條件可能導致作業延遲',
      probability: weatherConditions.riskLevel === 'high' ? 80 :
                  weatherConditions.riskLevel === 'medium' ? 50 : 20,
      impact: 70,
      riskScore: 0,
      level: RiskLevel.MEDIUM,
      potentialCost: 150000,
      potentialRevenueLoss: 50000,
      mitigationActions: [
        '密切監控天氣預報',
        '準備應急設備',
        '調整作業時間',
        '啟動應急計劃'
      ],
      contingencyPlan: '如遇惡劣天氣，立即暫停戶外作業，等待天氣改善',
      isActive: true,
      monitoringFrequency: 'hourly',
      lastAssessment: currentTime
    };
    weatherRisk.riskScore = (weatherRisk.probability * weatherRisk.impact) / 100;
    weatherRisk.level = weatherRisk.riskScore > 50 ? RiskLevel.HIGH :
                        weatherRisk.riskScore > 25 ? RiskLevel.MEDIUM : RiskLevel.LOW;
    risks.push(weatherRisk);
  }

  // 作業風險
  const operationalRisk: RiskFactor = {
    id: `operational_risk_${Date.now() + 1}`,
    name: '作業延遲風險',
    type: 'operational',
    description: '設備故障、人員短缺或其他作業問題可能導致延遲',
    probability: vesselType.includes('液化天然氣') ? 30 : 20,
    impact: 60,
    riskScore: 0,
    level: RiskLevel.LOW,
    potentialCost: 80000,
    potentialRevenueLoss: 30000,
    mitigationActions: [
      '設備預防性維護',
      '備用人員待命',
      '優化作業流程',
      '建立應急供應鏈'
    ],
    contingencyPlan: '啟動備用設備和人員，通知相關方調整時間安排',
    isActive: true,
    monitoringFrequency: 'real-time',
    lastAssessment: currentTime
  };
  operationalRisk.riskScore = (operationalRisk.probability * operationalRisk.impact) / 100;
  operationalRisk.level = operationalRisk.riskScore > 50 ? RiskLevel.HIGH :
                          operationalRisk.riskScore > 25 ? RiskLevel.MEDIUM : RiskLevel.LOW;
  risks.push(operationalRisk);

  // 市場風險 - 針對高價值貨物
  if (vesselType.includes('液化天然氣')) {
    const marketRisk: RiskFactor = {
      id: `market_risk_${Date.now() + 2}`,
      name: 'LNG市場價格風險',
      type: 'market',
      description: 'LNG市場價格波動可能影響客戶付款能力',
      probability: 25,
      impact: 40,
      riskScore: 10,
      level: RiskLevel.LOW,
      potentialCost: 0,
      potentialRevenueLoss: 200000,
      mitigationActions: [
        '客戶信用評估',
        '付款保證要求',
        '價格調整條款',
        '風險分散策略'
      ],
      contingencyPlan: '要求額外付款保證或調整付款條件',
      isActive: true,
      monitoringFrequency: 'daily',
      lastAssessment: currentTime
    };
    risks.push(marketRisk);
  }

  return risks;
};

// 執行財務風險評估
export const performFinancialRiskAssessment = (
  vesselFinancials: VesselFinancials,
  riskFactors: RiskFactor[]
): FinancialRiskAssessment => {
  const currentTime = new Date().toISOString();

  // 計算各類風險分數
  const operationalRisks = riskFactors.filter(r => r.type === 'operational');
  const financialRisks = riskFactors.filter(r => r.type === 'market');
  const weatherRisks = riskFactors.filter(r => r.type === 'weather');

  const getAverageRiskScore = (risks: RiskFactor[]) => {
    if (risks.length === 0) return 0;
    return risks.reduce((sum, r) => sum + r.riskScore, 0) / risks.length;
  };

  const getRiskLevel = (score: number): RiskLevel => {
    if (score >= 70) return RiskLevel.CRITICAL;
    if (score >= 50) return RiskLevel.HIGH;
    if (score >= 25) return RiskLevel.MEDIUM;
    return RiskLevel.LOW;
  };

  const operationalScore = getAverageRiskScore(operationalRisks);
  const financialScore = getAverageRiskScore(financialRisks);
  const weatherScore = getAverageRiskScore(weatherRisks);
  const overallScore = (operationalScore + financialScore + weatherScore) / 3;

  // 計算財務影響
  const totalPotentialCost = riskFactors.reduce((sum, r) => sum + r.potentialCost, 0);
  const totalPotentialRevenueLoss = riskFactors.reduce((sum, r) => sum + r.potentialRevenueLoss, 0);

  const assessment: FinancialRiskAssessment = {
    id: `assessment_${vesselFinancials.vesselId}_${Date.now()}`,
    vesselId: vesselFinancials.vesselId,
    assessmentDate: currentTime,

    overallRisk: {
      level: getRiskLevel(overallScore),
      score: overallScore,
      confidence: 85
    },

    riskCategories: {
      operational: {
        level: getRiskLevel(operationalScore),
        score: operationalScore,
        factors: operationalRisks
      },
      financial: {
        level: getRiskLevel(financialScore),
        score: financialScore,
        factors: financialRisks
      },
      weather: {
        level: getRiskLevel(weatherScore),
        score: weatherScore,
        factors: weatherRisks
      },
      market: {
        level: getRiskLevel(financialScore),
        score: financialScore,
        factors: financialRisks
      }
    },

    financialImpact: {
      worstCase: {
        totalCost: totalPotentialCost,
        revenueLoss: totalPotentialRevenueLoss,
        netImpact: totalPotentialCost + totalPotentialRevenueLoss
      },
      mostLikely: {
        totalCost: totalPotentialCost * 0.6,
        revenueLoss: totalPotentialRevenueLoss * 0.4,
        netImpact: (totalPotentialCost * 0.6) + (totalPotentialRevenueLoss * 0.4)
      },
      bestCase: {
        totalCost: totalPotentialCost * 0.2,
        revenueLoss: totalPotentialRevenueLoss * 0.1,
        netImpact: (totalPotentialCost * 0.2) + (totalPotentialRevenueLoss * 0.1)
      }
    },

    recommendations: [
      {
        priority: 'high',
        action: '加強天氣監控和預警系統',
        expectedBenefit: 100000,
        implementationCost: 20000,
        timeframe: '1週內'
      },
      {
        priority: 'medium',
        action: '建立設備備援機制',
        expectedBenefit: 80000,
        implementationCost: 50000,
        timeframe: '2週內'
      }
    ],

    kpis: [
      {
        name: '作業準時率',
        currentValue: 85,
        targetValue: 95,
        threshold: 80,
        status: 'warning'
      },
      {
        name: '成本控制率',
        currentValue: 92,
        targetValue: 95,
        threshold: 90,
        status: 'normal'
      }
    ],

    assessedBy: 'Financial Risk System',
    validUntil: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString()
  };

  return assessment;
};

// 生成財務摘要報表
export const generateFinancialSummary = (
  vesselFinancialsList: VesselFinancials[],
  startDate: string,
  endDate: string
): FinancialSummary => {
  const totalRevenue = vesselFinancialsList.reduce((sum, v) => sum + v.revenues.total, 0);
  const totalCosts = vesselFinancialsList.reduce((sum, v) => sum + v.costs.total, 0);
  const grossProfit = totalRevenue - totalCosts;
  const profitMargin = totalRevenue > 0 ? (grossProfit / totalRevenue) * 100 : 0;

  // 按船舶分類
  const byVessel = vesselFinancialsList.map(v => ({
    vesselId: v.vesselId,
    vesselName: v.vesselName,
    revenue: v.revenues.total,
    costs: v.costs.total,
    profit: v.revenues.total - v.costs.total,
    margin: v.revenues.total > 0 ? ((v.revenues.total - v.costs.total) / v.revenues.total) * 100 : 0,
    riskLevel: v.estimatedProfit > 0 ? RiskLevel.LOW : RiskLevel.HIGH
  }));

  // 成本分析
  const costByType: Record<CostType, { amount: number; percentage: number; trend: 'increasing' | 'stable' | 'decreasing' }> = {} as any;

  Object.values(CostType).forEach(type => {
    const amount = vesselFinancialsList.reduce((sum, v) => sum + (v.costs.breakdown[type] || 0), 0);
    costByType[type] = {
      amount,
      percentage: totalCosts > 0 ? (amount / totalCosts) * 100 : 0,
      trend: 'stable' // 簡化處理，實際應該比較歷史數據
    };
  });

  const fixedCosts = vesselFinancialsList.reduce((sum, v) => sum + v.costs.fixed.reduce((s, c) => s + c.baseAmount, 0), 0);
  const variableCosts = vesselFinancialsList.reduce((sum, v) => sum + v.costs.variable.reduce((s, c) => s + c.baseAmount, 0), 0);

  return {
    period: { startDate, endDate },
    totalRevenue,
    totalCosts,
    grossProfit,
    netProfit: grossProfit, // 簡化處理
    profitMargin,
    byVessel,
    costAnalysis: {
      byType: costByType,
      fixedVsVariable: {
        fixed: fixedCosts,
        variable: variableCosts,
        fixedPercentage: totalCosts > 0 ? (fixedCosts / totalCosts) * 100 : 0
      }
    },
    riskExposure: {
      totalRiskAmount: totalCosts * 0.15, // 假設15%風險暴露
      highRiskVessels: byVessel.filter(v => v.riskLevel === RiskLevel.HIGH).length,
      criticalIssues: 0, // 實際應該從風險評估中計算
      contingencyRequired: totalCosts * 0.05 // 5%應急準備金
    },
    forecast: {
      nextPeriodRevenue: totalRevenue * 1.05, // 假設5%成長
      nextPeriodCosts: totalCosts * 1.03, // 假設3%成長
      expectedProfit: (totalRevenue * 1.05) - (totalCosts * 1.03),
      confidence: 75
    },
    generatedAt: new Date().toISOString()
  };
};

// 生成模擬財務數據
export const generateMockFinancialData = (): FinancialDashboardData => {
  return {
    overview: {
      totalRevenue: 125000000,
      totalCosts: 89000000,
      profit: 36000000,
      profitMargin: 28.8,
      riskLevel: RiskLevel.MEDIUM,
      revenueTrend: 5.2,
      costTrend: 3.1,
      profitTrend: 8.5
    },
    kpis: [
      {
        name: '營收成長率',
        value: 5.2,
        target: 8.0,
        unit: '%',
        trend: 'up',
        status: 'warning'
      },
      {
        name: '成本控制率',
        value: 94.2,
        target: 95.0,
        unit: '%',
        trend: 'stable',
        status: 'good'
      },
      {
        name: '準時完工率',
        value: 87.5,
        target: 95.0,
        unit: '%',
        trend: 'down',
        status: 'warning'
      },
      {
        name: '客戶滿意度',
        value: 4.2,
        target: 4.5,
        unit: '/5',
        trend: 'up',
        status: 'good'
      }
    ],
    alerts: [
      {
        level: RiskLevel.HIGH,
        message: '泊位2號斯里達邁號作業成本超支25%',
        vesselId: '613029/0004',
        amount: 2100000,
        recommendedAction: '檢討作業流程，控制加班成本',
        urgency: 'high'
      },
      {
        level: RiskLevel.MEDIUM,
        message: '本週天氣風險較高，可能影響戶外作業',
        recommendedAction: '調整作業時間，準備應急措施',
        urgency: 'medium'
      },
      {
        level: RiskLevel.LOW,
        message: 'LNG設備使用率達90%，建議安排維護',
        recommendedAction: '規劃設備保養時間',
        urgency: 'low'
      }
    ],
    cashFlowStatus: {
      currentBalance: 15200000,
      projectedInflow: 45000000,
      projectedOutflow: 38000000,
      netProjection: 7000000,
      daysToBreakeven: undefined
    },
    lastUpdated: new Date().toISOString()
  };
};