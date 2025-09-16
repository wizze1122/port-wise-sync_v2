import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Cloud,
  RefreshCw,
  MapPin,
  Calendar,
  TrendingUp,
  AlertTriangle,
  Eye,
  Wind,
  Droplets
} from "lucide-react";
import { PortId } from '@/types/berth';
import { WeatherForecast, WeatherData } from '@/types/weather';
import { getWeatherForecast, getPortRiskStatistics } from '@/lib/weather-service';
import WeatherForecastCard from './WeatherForecastCard';
import WeatherAlert from './WeatherAlert';

interface WeatherDashboardProps {
  portId?: PortId;
  showAlerts?: boolean;
  compact?: boolean;
}

const WeatherDashboard: React.FC<WeatherDashboardProps> = ({
  portId = 'kaohsiung',
  showAlerts = true,
  compact = false
}) => {
  const [currentPort, setCurrentPort] = useState<PortId>(portId);
  const [weatherForecast, setWeatherForecast] = useState<WeatherForecast | null>(null);
  const [riskStatistics, setRiskStatistics] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);
  const [dismissedAlerts, setDismissedAlerts] = useState<Set<string>>(new Set());

  // 載入天氣數據
  const loadWeatherData = async (port: PortId) => {
    setLoading(true);
    try {
      const [forecast, stats] = await Promise.all([
        getWeatherForecast(port),
        getPortRiskStatistics(port)
      ]);

      setWeatherForecast(forecast);
      setRiskStatistics(stats);
      setLastUpdated(new Date());
    } catch (error) {
      console.error('Failed to load weather data:', error);
    } finally {
      setLoading(false);
    }
  };

  // 初始載入和港口變更時重新載入
  useEffect(() => {
    loadWeatherData(currentPort);
  }, [currentPort]);

  // 自動更新 (每30分鐘)
  useEffect(() => {
    const interval = setInterval(() => {
      loadWeatherData(currentPort);
    }, 30 * 60 * 1000);

    return () => clearInterval(interval);
  }, [currentPort]);

  // 港口選項
  const portOptions = [
    { id: 'kaohsiung' as PortId, name: '高雄港', nameEn: 'Kaohsiung' },
    { id: 'taipei' as PortId, name: '台北港', nameEn: 'Taipei' },
    { id: 'keelung' as PortId, name: '基隆港', nameEn: 'Keelung' }
  ];

  // 處理警報解除
  const handleDismissAlert = (alertId: string) => {
    setDismissedAlerts(prev => new Set([...prev, alertId]));
  };

  // 手動重新整理
  const handleRefresh = () => {
    loadWeatherData(currentPort);
  };

  // 獲取今天的天氣
  const getTodaysWeather = (): WeatherData | null => {
    if (!weatherForecast) return null;
    const today = new Date().toISOString().split('T')[0];
    return weatherForecast.forecast.find(w => w.date === today) || weatherForecast.forecast[0];
  };

  // 獲取風險統計顏色
  const getRiskColor = (riskLevel: string) => {
    switch (riskLevel) {
      case 'safe': return 'text-green-400';
      case 'warning': return 'text-yellow-400';
      case 'danger': return 'text-red-400';
      default: return 'text-slate-400';
    }
  };

  const todaysWeather = getTodaysWeather();
  const activeAlerts = weatherForecast?.alerts.filter(alert =>
    !dismissedAlerts.has(alert.id)
  ) || [];

  if (compact) {
    return (
      <Card className="bg-slate-800/50 backdrop-blur-sm border-slate-600/50">
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle className="text-slate-200 flex items-center gap-2 text-sm">
              <Cloud className="w-4 h-4" />
              天氣概況
            </CardTitle>
            <Button
              variant="ghost"
              size="sm"
              onClick={handleRefresh}
              disabled={loading}
              className="h-6 w-6 p-0"
            >
              <RefreshCw className={`w-3 h-3 ${loading ? 'animate-spin' : ''}`} />
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {todaysWeather && (
            <WeatherForecastCard weather={todaysWeather} compact />
          )}
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* 標題和控制區 */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="bg-blue-600 rounded-lg p-2">
            <Cloud className="w-5 h-5 text-white" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-slate-200">天氣預報中心</h2>
            <p className="text-sm text-slate-400">Weather Forecast Center</p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {lastUpdated && (
            <div className="text-xs text-slate-400">
              更新時間: {lastUpdated.toLocaleTimeString()}
            </div>
          )}
          <Button
            variant="outline"
            size="sm"
            onClick={handleRefresh}
            disabled={loading}
            className="border-slate-600 text-slate-300 hover:bg-slate-700"
          >
            <RefreshCw className={`w-4 h-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
            重新整理
          </Button>
        </div>
      </div>

      {/* 警報區域 */}
      {showAlerts && activeAlerts.length > 0 && (
        <div className="space-y-3">
          <h3 className="text-sm font-medium text-slate-300 flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-yellow-400" />
            天氣警報 ({activeAlerts.length})
          </h3>
          <div className="space-y-2">
            {activeAlerts.map(alert => (
              <WeatherAlert
                key={alert.id}
                alert={alert}
                onDismiss={handleDismissAlert}
                compact
              />
            ))}
          </div>
        </div>
      )}

      {/* 港口選擇和概覽 */}
      <Tabs value={currentPort} onValueChange={(value) => setCurrentPort(value as PortId)}>
        <div className="flex items-center justify-between mb-4">
          <TabsList className="bg-slate-800/50">
            {portOptions.map(port => (
              <TabsTrigger
                key={port.id}
                value={port.id}
                className="data-[state=active]:bg-slate-700"
              >
                <MapPin className="w-4 h-4 mr-2" />
                {port.name}
              </TabsTrigger>
            ))}
          </TabsList>

          {riskStatistics && (
            <div className="flex items-center gap-4">
              <div className="text-sm text-slate-400">
                7天風險概況:
              </div>
              <Badge className={`${getRiskColor(riskStatistics.overallRisk)}`}>
                {riskStatistics.overallRisk === 'safe' ? '安全' :
                 riskStatistics.overallRisk === 'warning' ? '警告' : '危險'}
              </Badge>
              <div className="text-xs text-slate-400">
                安全: {riskStatistics.safeDays}天 |
                警告: {riskStatistics.warningDays}天 |
                危險: {riskStatistics.dangerDays}天
              </div>
            </div>
          )}
        </div>

        {portOptions.map(port => (
          <TabsContent key={port.id} value={port.id}>
            {weatherForecast ? (
              <div className="space-y-6">
                {/* 今日天氣重點 */}
                {todaysWeather && (
                  <Card className="bg-slate-800/50 backdrop-blur-sm border-slate-600/50">
                    <CardHeader>
                      <CardTitle className="text-slate-200 flex items-center gap-2">
                        <Calendar className="w-5 h-5" />
                        今日天氣 - {port.name}
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <WeatherForecastCard weather={todaysWeather} showDetails />
                    </CardContent>
                  </Card>
                )}

                {/* 7天預報 */}
                <Card className="bg-slate-800/50 backdrop-blur-sm border-slate-600/50">
                  <CardHeader>
                    <CardTitle className="text-slate-200 flex items-center gap-2">
                      <TrendingUp className="w-5 h-5" />
                      7天天氣預報
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-7 gap-4">
                      {weatherForecast.forecast.map((weather, index) => (
                        <WeatherForecastCard
                          key={weather.date}
                          weather={weather}
                          compact
                        />
                      ))}
                    </div>
                  </CardContent>
                </Card>

                {/* 作業安全指標 */}
                {todaysWeather && (
                  <Card className="bg-slate-800/50 backdrop-blur-sm border-slate-600/50">
                    <CardHeader>
                      <CardTitle className="text-slate-200 flex items-center gap-2">
                        <Eye className="w-5 h-5" />
                        作業安全指標
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                        <div className="bg-slate-700/30 rounded-lg p-3 text-center">
                          <Wind className="w-5 h-5 mx-auto mb-2 text-green-400" />
                          <div className="text-xs text-slate-400 mb-1">風速</div>
                          <div className="text-sm font-medium text-slate-200">
                            {todaysWeather.wind.speed} m/s
                          </div>
                          <Badge
                            variant="outline"
                            className={
                              todaysWeather.wind.speed > 15 ? 'border-red-400 text-red-400' :
                              todaysWeather.wind.speed > 10 ? 'border-yellow-400 text-yellow-400' :
                              'border-green-400 text-green-400'
                            }
                          >
                            {todaysWeather.wind.speed > 15 ? '危險' :
                             todaysWeather.wind.speed > 10 ? '警告' : '安全'}
                          </Badge>
                        </div>

                        <div className="bg-slate-700/30 rounded-lg p-3 text-center">
                          <Droplets className="w-5 h-5 mx-auto mb-2 text-blue-400" />
                          <div className="text-xs text-slate-400 mb-1">降雨</div>
                          <div className="text-sm font-medium text-slate-200">
                            {todaysWeather.rainfall} mm/h
                          </div>
                          <Badge
                            variant="outline"
                            className={
                              todaysWeather.rainfall > 10 ? 'border-red-400 text-red-400' :
                              todaysWeather.rainfall > 5 ? 'border-yellow-400 text-yellow-400' :
                              'border-green-400 text-green-400'
                            }
                          >
                            {todaysWeather.rainfall > 10 ? '危險' :
                             todaysWeather.rainfall > 5 ? '警告' : '安全'}
                          </Badge>
                        </div>

                        <div className="bg-slate-700/30 rounded-lg p-3 text-center">
                          <Eye className="w-5 h-5 mx-auto mb-2 text-purple-400" />
                          <div className="text-xs text-slate-400 mb-1">能見度</div>
                          <div className="text-sm font-medium text-slate-200">
                            {todaysWeather.visibility} km
                          </div>
                          <Badge
                            variant="outline"
                            className={
                              todaysWeather.visibility < 1 ? 'border-red-400 text-red-400' :
                              todaysWeather.visibility < 3 ? 'border-yellow-400 text-yellow-400' :
                              'border-green-400 text-green-400'
                            }
                          >
                            {todaysWeather.visibility < 1 ? '危險' :
                             todaysWeather.visibility < 3 ? '警告' : '安全'}
                          </Badge>
                        </div>

                        <div className="bg-slate-700/30 rounded-lg p-3 text-center">
                          <AlertTriangle className="w-5 h-5 mx-auto mb-2 text-orange-400" />
                          <div className="text-xs text-slate-400 mb-1">整體風險</div>
                          <div className="text-sm font-medium text-slate-200">
                            {todaysWeather.riskLevel === 'safe' ? '安全' :
                             todaysWeather.riskLevel === 'warning' ? '警告' : '危險'}
                          </div>
                          <Badge
                            variant="outline"
                            className={getRiskColor(todaysWeather.riskLevel)}
                          >
                            {todaysWeather.riskLevel === 'safe' ? '可正常作業' :
                             todaysWeather.riskLevel === 'warning' ? '注意安全' : '暫停作業'}
                          </Badge>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                )}
              </div>
            ) : (
              <div className="flex items-center justify-center p-8">
                <div className="text-slate-400">載入天氣數據中...</div>
              </div>
            )}
          </TabsContent>
        ))}
      </Tabs>
    </div>
  );
};

export default WeatherDashboard;