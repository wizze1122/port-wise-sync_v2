import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Progress } from "@/components/ui/progress";
import {
  TrendingUp,
  TrendingDown,
  DollarSign,
  AlertTriangle,
  PieChart,
  BarChart3,
  Target,
  Clock,
  Shield,
  Zap,
  RefreshCw,
  Download,
  Calculator,
  Activity
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { generateMockFinancialData } from '@/lib/financial-service';
import { RiskLevel } from '@/types/financial';

interface FinancialDashboardProps {
  className?: string;
}

export const FinancialDashboard: React.FC<FinancialDashboardProps> = ({ className }) => {
  const [dashboardData, setDashboardData] = useState(generateMockFinancialData());
  const [selectedTimeframe, setSelectedTimeframe] = useState<'daily' | 'weekly' | 'monthly'>('weekly');
  const [isLoading, setIsLoading] = useState(false);

  const refreshData = async () => {
    setIsLoading(true);
    setTimeout(() => {
      setDashboardData(generateMockFinancialData());
      setIsLoading(false);
    }, 1000);
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('zh-TW', {
      style: 'currency',
      currency: 'TWD',
      minimumFractionDigits: 0
    }).format(amount);
  };

  const formatPercentage = (value: number) => {
    return `${value.toFixed(1)}%`;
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

  const getAlertLevelColor = (level: RiskLevel) => {
    switch (level) {
      case RiskLevel.LOW: return 'border-blue-500 bg-blue-500/10 text-blue-400';
      case RiskLevel.MEDIUM: return 'border-yellow-500 bg-yellow-500/10 text-yellow-400';
      case RiskLevel.HIGH: return 'border-orange-500 bg-orange-500/10 text-orange-400';
      case RiskLevel.CRITICAL: return 'border-red-500 bg-red-500/10 text-red-400';
    }
  };

  const getKpiStatusColor = (status: string) => {
    switch (status) {
      case 'good': return 'text-green-400';
      case 'warning': return 'text-yellow-400';
      case 'critical': return 'text-red-400';
      default: return 'text-slate-400';
    }
  };

  const getTrendIcon = (trend: string) => {
    switch (trend) {
      case 'up': return <TrendingUp className="w-4 h-4 text-green-400" />;
      case 'down': return <TrendingDown className="w-4 h-4 text-red-400" />;
      default: return <Activity className="w-4 h-4 text-slate-400" />;
    }
  };

  return (
    <div className={`space-y-6 ${className || ''}`}>
      {/* 頂部總覽卡片 */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* 總營收 */}
        <Card className="bg-gradient-to-br from-green-900/40 to-green-800/40 backdrop-blur-md border-green-300/30">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-green-100 text-sm font-medium">總營收</p>
                <p className="text-2xl font-bold text-white">
                  {formatCurrency(dashboardData.overview.totalRevenue)}
                </p>
                <div className="flex items-center mt-1 text-xs">
                  <TrendingUp className="w-3 h-3 mr-1 text-green-400" />
                  <span className="text-green-400">+{formatPercentage(dashboardData.overview.revenueTrend)}</span>
                </div>
              </div>
              <div className="p-2 bg-green-500/20 rounded-lg">
                <DollarSign className="w-6 h-6 text-green-400" />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* 總成本 */}
        <Card className="bg-gradient-to-br from-blue-900/40 to-blue-800/40 backdrop-blur-md border-blue-300/30">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-blue-100 text-sm font-medium">總成本</p>
                <p className="text-2xl font-bold text-white">
                  {formatCurrency(dashboardData.overview.totalCosts)}
                </p>
                <div className="flex items-center mt-1 text-xs">
                  <TrendingUp className="w-3 h-3 mr-1 text-blue-400" />
                  <span className="text-blue-400">+{formatPercentage(dashboardData.overview.costTrend)}</span>
                </div>
              </div>
              <div className="p-2 bg-blue-500/20 rounded-lg">
                <Calculator className="w-6 h-6 text-blue-400" />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* 淨利潤 */}
        <Card className="bg-gradient-to-br from-purple-900/40 to-purple-800/40 backdrop-blur-md border-purple-300/30">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-purple-100 text-sm font-medium">淨利潤</p>
                <p className="text-2xl font-bold text-white">
                  {formatCurrency(dashboardData.overview.profit)}
                </p>
                <div className="flex items-center mt-1 text-xs">
                  <TrendingUp className="w-3 h-3 mr-1 text-purple-400" />
                  <span className="text-purple-400">+{formatPercentage(dashboardData.overview.profitTrend)}</span>
                </div>
              </div>
              <div className="p-2 bg-purple-500/20 rounded-lg">
                <Target className="w-6 h-6 text-purple-400" />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* 風險等級 */}
        <Card className="bg-gradient-to-br from-orange-900/40 to-orange-800/40 backdrop-blur-md border-orange-300/30">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-orange-100 text-sm font-medium">風險等級</p>
                <Badge className={`mt-1 ${getRiskLevelColor(dashboardData.overview.riskLevel)}`}>
                  {getRiskLevelText(dashboardData.overview.riskLevel)}
                </Badge>
                <p className="text-xs text-orange-200 mt-1">利潤率 {formatPercentage(dashboardData.overview.profitMargin)}</p>
              </div>
              <div className="p-2 bg-orange-500/20 rounded-lg">
                <Shield className="w-6 h-6 text-orange-400" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* 主要內容區域 */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* KPI 指標 */}
        <Card className="lg:col-span-2 bg-slate-900/40 backdrop-blur-md border-slate-300/30">
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="text-slate-100 flex items-center gap-2">
                <BarChart3 className="w-5 h-5" />
                關鍵績效指標
              </CardTitle>
              <Button
                onClick={refreshData}
                variant="outline"
                size="sm"
                disabled={isLoading}
                className="border-slate-600 text-slate-300 hover:bg-slate-700/50"
              >
                <RefreshCw className={`w-4 h-4 mr-2 ${isLoading ? 'animate-spin' : ''}`} />
                更新
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {dashboardData.kpis.map((kpi, index) => (
                <div key={index} className="p-3 bg-slate-800/30 rounded-lg">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <span className="text-slate-200 font-medium">{kpi.name}</span>
                      {getTrendIcon(kpi.trend)}
                    </div>
                    <Badge className={getKpiStatusColor(kpi.status)}>
                      {kpi.status === 'good' ? '正常' : kpi.status === 'warning' ? '注意' : '嚴重'}
                    </Badge>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-slate-300">
                      {kpi.value}{kpi.unit} / {kpi.target}{kpi.unit}
                    </span>
                    <span className={getKpiStatusColor(kpi.status)}>
                      {((kpi.value / kpi.target) * 100).toFixed(0)}%
                    </span>
                  </div>
                  <Progress
                    value={(kpi.value / kpi.target) * 100}
                    className="mt-2 h-2"
                  />
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* 風險警示 */}
        <Card className="bg-slate-900/40 backdrop-blur-md border-slate-300/30">
          <CardHeader>
            <CardTitle className="text-slate-100 flex items-center gap-2">
              <AlertTriangle className="w-5 h-5" />
              風險警示
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {dashboardData.alerts.map((alert, index) => (
                <div
                  key={index}
                  className={`p-3 rounded-lg border ${getAlertLevelColor(alert.level)}`}
                >
                  <div className="flex items-start justify-between mb-2">
                    <div className="text-sm font-medium">
                      {alert.message}
                    </div>
                    <Badge
                      className={`text-xs ${
                        alert.urgency === 'high' ? 'bg-red-500/20 text-red-400' :
                        alert.urgency === 'medium' ? 'bg-yellow-500/20 text-yellow-400' :
                        'bg-blue-500/20 text-blue-400'
                      }`}
                    >
                      {alert.urgency === 'high' ? '緊急' :
                       alert.urgency === 'medium' ? '重要' : '一般'}
                    </Badge>
                  </div>
                  {alert.amount && (
                    <div className="text-xs opacity-70 mb-1">
                      涉及金額: {formatCurrency(alert.amount)}
                    </div>
                  )}
                  <div className="text-xs opacity-80">
                    建議行動: {alert.recommendedAction}
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* 現金流狀況 */}
      <Card className="bg-slate-900/40 backdrop-blur-md border-slate-300/30">
        <CardHeader>
          <CardTitle className="text-slate-100 flex items-center gap-2">
            <Activity className="w-5 h-5" />
            現金流狀況
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="p-4 bg-slate-800/30 rounded-lg">
              <div className="text-slate-300 text-sm mb-1">當前餘額</div>
              <div className="text-xl font-bold text-white">
                {formatCurrency(dashboardData.cashFlowStatus.currentBalance)}
              </div>
            </div>
            <div className="p-4 bg-green-900/20 rounded-lg border border-green-500/30">
              <div className="text-green-300 text-sm mb-1">預期收入</div>
              <div className="text-xl font-bold text-green-400">
                +{formatCurrency(dashboardData.cashFlowStatus.projectedInflow)}
              </div>
            </div>
            <div className="p-4 bg-red-900/20 rounded-lg border border-red-500/30">
              <div className="text-red-300 text-sm mb-1">預期支出</div>
              <div className="text-xl font-bold text-red-400">
                -{formatCurrency(dashboardData.cashFlowStatus.projectedOutflow)}
              </div>
            </div>
            <div className="p-4 bg-blue-900/20 rounded-lg border border-blue-500/30">
              <div className="text-blue-300 text-sm mb-1">淨現金流</div>
              <div className={`text-xl font-bold ${
                dashboardData.cashFlowStatus.netProjection >= 0 ? 'text-green-400' : 'text-red-400'
              }`}>
                {dashboardData.cashFlowStatus.netProjection >= 0 ? '+' : ''}
                {formatCurrency(dashboardData.cashFlowStatus.netProjection)}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* 底部工具欄 */}
      <div className="flex flex-wrap items-center gap-4">
        <Dialog>
          <DialogTrigger asChild>
            <Button variant="outline" className="border-slate-600 text-slate-300 hover:bg-slate-700/50">
              <PieChart className="w-4 h-4 mr-2" />
              詳細分析
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-4xl">
            <DialogHeader>
              <DialogTitle>財務詳細分析</DialogTitle>
              <DialogDescription>
                詳細的財務數據分析和風險評估報告
              </DialogDescription>
            </DialogHeader>
            <div className="p-4">
              <p className="text-slate-600">詳細分析功能開發中...</p>
            </div>
          </DialogContent>
        </Dialog>

        <Button variant="outline" className="border-slate-600 text-slate-300 hover:bg-slate-700/50">
          <Download className="w-4 h-4 mr-2" />
          匯出報表
        </Button>

        <div className="flex items-center gap-2 ml-auto">
          <span className="text-slate-400 text-sm">時間範圍:</span>
          <select
            value={selectedTimeframe}
            onChange={(e) => setSelectedTimeframe(e.target.value as any)}
            className="px-3 py-1 bg-slate-800 border border-slate-600 rounded text-slate-300 text-sm"
          >
            <option value="daily">每日</option>
            <option value="weekly">每週</option>
            <option value="monthly">每月</option>
          </select>
        </div>
      </div>

      <div className="text-xs text-slate-500 text-center">
        最後更新: {new Date(dashboardData.lastUpdated).toLocaleString('zh-TW')}
      </div>
    </div>
  );
};