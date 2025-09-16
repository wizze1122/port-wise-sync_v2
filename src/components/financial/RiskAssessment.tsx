import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import {
  AlertTriangle,
  TrendingUp,
  TrendingDown,
  Shield,
  Zap,
  Clock,
  DollarSign,
  Activity,
  Target,
  Eye,
  CheckCircle,
  XCircle,
  AlertCircle
} from "lucide-react";
import {
  calculateBaseCosts,
  calculateRevenues,
  assessRiskFactors,
  performFinancialRiskAssessment
} from '@/lib/financial-service';
import { RiskLevel, RiskFactor, FinancialRiskAssessment, VesselFinancials } from '@/types/financial';

interface RiskAssessmentProps {
  vesselId?: string;
  vesselType?: string;
  operationType?: string;
  dimensions?: string;
  duration?: number;
  contractFee?: number;
  className?: string;
}

export const RiskAssessment: React.FC<RiskAssessmentProps> = ({
  vesselId = 'mock_vessel_1',
  vesselType = '液化天然氣',
  operationType = '卸貨作業',
  dimensions = '290m/110000',
  duration = 12,
  contractFee = 8500000,
  className
}) => {
  const [assessment, setAssessment] = useState<FinancialRiskAssessment | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [selectedRiskCategory, setSelectedRiskCategory] = useState<'operational' | 'financial' | 'weather' | 'market'>('operational');

  useEffect(() => {
    performAssessment();
  }, [vesselId, vesselType, operationType, dimensions, duration, contractFee]);

  const performAssessment = async () => {
    setIsLoading(true);

    try {
      // 模擬API調用延遲
      await new Promise(resolve => setTimeout(resolve, 1500));

      // 計算成本和收入
      const costs = calculateBaseCosts(vesselType, operationType, dimensions, duration);
      const revenues = calculateRevenues(contractFee, 0, vesselType);

      // 模擬天氣條件
      const mockWeatherConditions = {
        riskLevel: Math.random() > 0.7 ? 'high' : Math.random() > 0.4 ? 'medium' : 'low'
      };

      // 評估風險因子
      const riskFactors = assessRiskFactors(vesselType, mockWeatherConditions, {});

      // 建立船舶財務數據
      const vesselFinancials: VesselFinancials = {
        vesselId,
        vesselName: vesselType.includes('液化天然氣') ? '斯里達邁' : '測試船舶',
        vesselCode: vesselId,
        contractValue: contractFee,
        estimatedProfit: contractFee * 0.25,
        profitMargin: 25,
        costs: {
          fixed: costs.filter(c => !c.isVariable),
          variable: costs.filter(c => c.isVariable),
          contingency: [],
          total: costs.reduce((sum, c) => sum + c.baseAmount, 0),
          breakdown: costs.reduce((acc, c) => {
            acc[c.type] = (acc[c.type] || 0) + c.baseAmount;
            return acc;
          }, {} as any)
        },
        revenues: {
          items: revenues,
          total: revenues.reduce((sum, r) => sum + r.amount, 0),
          confirmed: revenues.reduce((sum, r) => sum + (r.paymentStatus === 'completed' ? r.amount : 0), 0),
          pending: revenues.reduce((sum, r) => sum + (r.paymentStatus === 'pending' ? r.amount : 0), 0)
        },
        cashFlow: {
          inbound: [{ amount: contractFee, timeline: '作業完成後30天' }],
          outbound: [{ amount: costs.reduce((sum, c) => sum + c.baseAmount, 0), timeline: '作業進行中' }],
          netFlow: contractFee - costs.reduce((sum, c) => sum + c.baseAmount, 0),
          cumulativeFlow: contractFee - costs.reduce((sum, c) => sum + c.baseAmount, 0)
        },
        lastUpdated: new Date().toISOString()
      };

      // 執行風險評估
      const riskAssessment = performFinancialRiskAssessment(vesselFinancials, riskFactors);
      setAssessment(riskAssessment);
    } catch (error) {
      console.error('風險評估失敗:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('zh-TW', {
      style: 'currency',
      currency: 'TWD',
      minimumFractionDigits: 0
    }).format(amount);
  };

  const getRiskLevelColor = (level: RiskLevel) => {
    switch (level) {
      case RiskLevel.LOW: return 'text-green-400 bg-green-900/20 border-green-500';
      case RiskLevel.MEDIUM: return 'text-yellow-400 bg-yellow-900/20 border-yellow-500';
      case RiskLevel.HIGH: return 'text-orange-400 bg-orange-900/20 border-orange-500';
      case RiskLevel.CRITICAL: return 'text-red-400 bg-red-900/20 border-red-500';
    }
  };

  const getRiskLevelText = (level: RiskLevel) => {
    switch (level) {
      case RiskLevel.LOW: return '低風險';
      case RiskLevel.MEDIUM: return '中等風險';
      case RiskLevel.HIGH: return '高風險';
      case RiskLevel.CRITICAL: return '嚴重風險';
    }
  };

  const getRiskIcon = (level: RiskLevel) => {
    switch (level) {
      case RiskLevel.LOW: return <CheckCircle className="w-4 h-4" />;
      case RiskLevel.MEDIUM: return <AlertCircle className="w-4 h-4" />;
      case RiskLevel.HIGH: return <AlertTriangle className="w-4 h-4" />;
      case RiskLevel.CRITICAL: return <XCircle className="w-4 h-4" />;
    }
  };

  if (isLoading) {
    return (
      <div className={`${className || ''}`}>
        <Card className="bg-slate-900/40 backdrop-blur-md border-slate-300/30">
          <CardHeader>
            <CardTitle className="text-slate-100 flex items-center gap-2">
              <Shield className="w-5 h-5 animate-pulse" />
              執行風險評估中...
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="animate-pulse">
                <div className="h-4 bg-slate-700 rounded mb-2"></div>
                <div className="h-4 bg-slate-700 rounded w-3/4"></div>
              </div>
              <Progress value={66} className="h-2" />
              <div className="text-sm text-slate-400 text-center">
                正在分析財務風險因子...
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!assessment) {
    return (
      <div className={`${className || ''}`}>
        <Card className="bg-slate-900/40 backdrop-blur-md border-slate-300/30">
          <CardHeader>
            <CardTitle className="text-slate-100 flex items-center gap-2">
              <XCircle className="w-5 h-5 text-red-400" />
              風險評估失敗
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-slate-400">無法載入風險評估數據</p>
            <Button onClick={performAssessment} className="mt-4">
              重新評估
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const selectedCategory = assessment.riskCategories[selectedRiskCategory];

  return (
    <div className={`space-y-6 ${className || ''}`}>
      {/* 總體風險概覽 */}
      <Card className="bg-slate-900/40 backdrop-blur-md border-slate-300/30">
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="text-slate-100 flex items-center gap-2">
              <Shield className="w-5 h-5" />
              財務風險評估總覽
            </CardTitle>
            <Button
              onClick={performAssessment}
              variant="outline"
              size="sm"
              className="border-slate-600 text-slate-300 hover:bg-slate-700/50"
            >
              <Zap className="w-4 h-4 mr-2" />
              重新評估
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* 總體風險等級 */}
            <div className="text-center">
              <div className="mb-2">
                <Badge className={`text-lg px-4 py-2 ${getRiskLevelColor(assessment.overallRisk.level)}`}>
                  {getRiskIcon(assessment.overallRisk.level)}
                  <span className="ml-2">{getRiskLevelText(assessment.overallRisk.level)}</span>
                </Badge>
              </div>
              <div className="text-2xl font-bold text-white mb-1">
                {assessment.overallRisk.score.toFixed(1)}/100
              </div>
              <div className="text-sm text-slate-400">
                信心度: {assessment.overallRisk.confidence}%
              </div>
              <Progress
                value={assessment.overallRisk.score}
                className="mt-2 h-2"
              />
            </div>

            {/* 財務影響預測 */}
            <div className="space-y-2">
              <h4 className="text-slate-200 font-medium">財務影響預測</h4>
              <div className="space-y-1 text-sm">
                <div className="flex justify-between text-green-400">
                  <span>最佳情況:</span>
                  <span>{formatCurrency(assessment.financialImpact.bestCase.netImpact)}</span>
                </div>
                <div className="flex justify-between text-yellow-400">
                  <span>最可能:</span>
                  <span>{formatCurrency(assessment.financialImpact.mostLikely.netImpact)}</span>
                </div>
                <div className="flex justify-between text-red-400">
                  <span>最壞情況:</span>
                  <span>{formatCurrency(assessment.financialImpact.worstCase.netImpact)}</span>
                </div>
              </div>
            </div>

            {/* KPI 狀態 */}
            <div className="space-y-2">
              <h4 className="text-slate-200 font-medium">關鍵指標</h4>
              <div className="space-y-1">
                {assessment.kpis.map((kpi, index) => (
                  <div key={index} className="flex items-center justify-between text-sm">
                    <span className="text-slate-300">{kpi.name}</span>
                    <div className="flex items-center gap-2">
                      <span className={
                        kpi.status === 'normal' ? 'text-green-400' :
                        kpi.status === 'warning' ? 'text-yellow-400' : 'text-red-400'
                      }>
                        {kpi.currentValue}
                      </span>
                      <div className={`w-2 h-2 rounded-full ${
                        kpi.status === 'normal' ? 'bg-green-400' :
                        kpi.status === 'warning' ? 'bg-yellow-400' : 'bg-red-400'
                      }`} />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* 風險分類詳情 */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* 風險分類選擇 */}
        <div className="lg:col-span-1">
          <Card className="bg-slate-900/40 backdrop-blur-md border-slate-300/30">
            <CardHeader>
              <CardTitle className="text-slate-100 text-lg">風險分類</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {Object.entries(assessment.riskCategories).map(([key, category]) => (
                  <Button
                    key={key}
                    onClick={() => setSelectedRiskCategory(key as any)}
                    variant={selectedRiskCategory === key ? "default" : "outline"}
                    className={`w-full justify-between ${
                      selectedRiskCategory === key
                        ? 'bg-blue-600 hover:bg-blue-700'
                        : 'border-slate-600 text-slate-300 hover:bg-slate-700/50'
                    }`}
                  >
                    <span className="flex items-center gap-2">
                      {getRiskIcon(category.level)}
                      {key === 'operational' ? '作業風險' :
                       key === 'financial' ? '財務風險' :
                       key === 'weather' ? '天氣風險' : '市場風險'}
                    </span>
                    <Badge className={getRiskLevelColor(category.level)}>
                      {category.score.toFixed(0)}
                    </Badge>
                  </Button>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* 選中風險分類的詳細信息 */}
        <div className="lg:col-span-2">
          <Card className="bg-slate-900/40 backdrop-blur-md border-slate-300/30">
            <CardHeader>
              <CardTitle className="text-slate-100 flex items-center gap-2">
                {getRiskIcon(selectedCategory.level)}
                {selectedRiskCategory === 'operational' ? '作業風險' :
                 selectedRiskCategory === 'financial' ? '財務風險' :
                 selectedRiskCategory === 'weather' ? '天氣風險' : '市場風險'}詳情
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {/* 風險因子列表 */}
                {selectedCategory.factors.map((factor, index) => (
                  <div key={index} className="p-4 bg-slate-800/30 rounded-lg">
                    <div className="flex items-start justify-between mb-2">
                      <div>
                        <h4 className="text-slate-200 font-medium">{factor.name}</h4>
                        <p className="text-sm text-slate-400 mt-1">{factor.description}</p>
                      </div>
                      <Badge className={getRiskLevelColor(factor.level)}>
                        {getRiskLevelText(factor.level)}
                      </Badge>
                    </div>

                    <div className="grid grid-cols-2 gap-4 mt-3">
                      <div>
                        <div className="text-xs text-slate-400 mb-1">發生機率</div>
                        <div className="flex items-center gap-2">
                          <Progress value={factor.probability} className="h-1 flex-1" />
                          <span className="text-sm text-slate-300">{factor.probability}%</span>
                        </div>
                      </div>
                      <div>
                        <div className="text-xs text-slate-400 mb-1">影響程度</div>
                        <div className="flex items-center gap-2">
                          <Progress value={factor.impact} className="h-1 flex-1" />
                          <span className="text-sm text-slate-300">{factor.impact}%</span>
                        </div>
                      </div>
                    </div>

                    <div className="mt-3 grid grid-cols-2 gap-4 text-sm">
                      <div>
                        <span className="text-slate-400">潛在成本: </span>
                        <span className="text-red-400">{formatCurrency(factor.potentialCost)}</span>
                      </div>
                      <div>
                        <span className="text-slate-400">收入損失: </span>
                        <span className="text-red-400">{formatCurrency(factor.potentialRevenueLoss)}</span>
                      </div>
                    </div>

                    {/* 緩解措施 */}
                    {factor.mitigationActions.length > 0 && (
                      <div className="mt-3">
                        <div className="text-xs text-slate-400 mb-2">緩解措施:</div>
                        <div className="space-y-1">
                          {factor.mitigationActions.map((action, actionIndex) => (
                            <div key={actionIndex} className="flex items-center gap-2 text-xs text-slate-300">
                              <div className="w-1 h-1 bg-blue-400 rounded-full" />
                              {action}
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                ))}

                {selectedCategory.factors.length === 0 && (
                  <div className="text-center py-8 text-slate-400">
                    <CheckCircle className="w-12 h-12 mx-auto mb-2 text-green-400" />
                    <p>此類別目前沒有識別到的風險因子</p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* 建議措施 */}
      <Card className="bg-slate-900/40 backdrop-blur-md border-slate-300/30">
        <CardHeader>
          <CardTitle className="text-slate-100 flex items-center gap-2">
            <Target className="w-5 h-5" />
            建議措施
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {assessment.recommendations.map((rec, index) => (
              <div key={index} className="p-4 bg-slate-800/30 rounded-lg">
                <div className="flex items-center justify-between mb-2">
                  <Badge className={
                    rec.priority === 'high' ? 'bg-red-500/20 text-red-400' :
                    rec.priority === 'medium' ? 'bg-yellow-500/20 text-yellow-400' :
                    'bg-blue-500/20 text-blue-400'
                  }>
                    {rec.priority === 'high' ? '高優先級' :
                     rec.priority === 'medium' ? '中優先級' : '低優先級'}
                  </Badge>
                  <div className="text-sm text-slate-400">{rec.timeframe}</div>
                </div>
                <h4 className="text-slate-200 font-medium mb-2">{rec.action}</h4>
                <div className="flex justify-between text-sm">
                  <span className="text-green-400">效益: {formatCurrency(rec.expectedBenefit)}</span>
                  <span className="text-orange-400">成本: {formatCurrency(rec.implementationCost)}</span>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <div className="text-xs text-slate-500 text-center">
        評估完成時間: {new Date(assessment.assessmentDate).toLocaleString('zh-TW')} |
        有效期至: {new Date(assessment.validUntil).toLocaleString('zh-TW')}
      </div>
    </div>
  );
};