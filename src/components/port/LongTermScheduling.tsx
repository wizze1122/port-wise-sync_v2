import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Cloud,
  Sun,
  CloudRain,
  Wind,
  AlertTriangle,
  Settings,
  Calendar,
  MapPin,
  TrendingDown,
  TrendingUp,
  Download,
  BarChart3,
  Home,
  RefreshCw,
  DollarSign,
  TrendingDown as TrendDown
} from "lucide-react";
import WeatherDashboard from '@/components/weather/WeatherDashboard';
import { getWeatherForecast, getWeatherImpactForDate } from '@/lib/weather-service';
import { WeatherForecast, WeatherImpact } from '@/types/weather';
import { PortId } from '@/types/berth';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const LongTermScheduling = () => {
  const [selectedDate, setSelectedDate] = useState('2025-09-11');
  const [selectedPort, setSelectedPort] = useState<PortId>('kaohsiung');
  const [toleranceSettings, setToleranceSettings] = useState({
    maxWindSpeed: 15,
    maxRainfall: 10,
    minVisibility: 1
  });
  const [weatherForecast, setWeatherForecast] = useState<WeatherForecast | null>(null);
  const [weatherImpacts, setWeatherImpacts] = useState<Record<string, WeatherImpact | null>>({});
  const [isLoading, setIsLoading] = useState(false);

  // 模擬7天天氣資料（9/11-9/17）
  const mockWeatherData = [
    { date: '2025-09-11', weather: 'sunny', temp: '28-32°C', rain: 10, wind: 15, icon: Sun },
    { date: '2025-09-12', weather: 'cloudy', temp: '26-30°C', rain: 30, wind: 20, icon: Cloud },
    { date: '2025-09-13', weather: 'rainy', temp: '24-28°C', rain: 80, wind: 35, icon: CloudRain },
    { date: '2025-09-14', weather: 'windy', temp: '25-29°C', rain: 20, wind: 45, icon: Wind },
    { date: '2025-09-15', weather: 'sunny', temp: '27-31°C', rain: 5, wind: 12, icon: Sun },
    { date: '2025-09-16', weather: 'stormy', temp: '22-26°C', rain: 90, wind: 55, icon: AlertTriangle },
    { date: '2025-09-17', weather: 'sunny', temp: '29-33°C', rain: 15, wind: 18, icon: Sun }
  ];

  // 模擬特殊天氣事件（9/11-9/17）
  const specialEvents = [
    {
      id: 1,
      type: '鋒面',
      severity: 'warning',
      date: '2025-09-13',
      time: '14:00-18:00',
      description: '冷鋒過境，預計帶來強風豪雨',
      impact: '可能影響港口作業'
    },
    {
      id: 2,
      type: '季風',
      severity: 'info',
      date: '2025-09-14',
      time: '全天',
      description: '東北季風增強',
      impact: '風浪加大，影響靠港作業'
    },
    {
      id: 3,
      type: '雷雨',
      severity: 'critical',
      date: '2025-09-16',
      time: '16:00-20:00',
      description: '局部強對流雷雨',
      impact: '嚴重影響戶外作業安全'
    }
  ];

  // 不同日期的天氣影響模擬
  const getWeatherByDate = (date: string) => {
    switch (date) {
      case '2025-09-11':
        return {
          '泊位1號': Array.from({length: 24}, (_, i) => ({ hour: i, status: i >= 11 && i <= 14 ? 'rain' : 'normal' })),
          '泊位2號': Array.from({length: 24}, (_, i) => ({ hour: i, status: i >= 8 && i <= 12 ? 'wind' : 'normal' })),
          '泊位3號': Array.from({length: 24}, (_, i) => ({ hour: i, status: i >= 16 && i <= 19 ? 'storm' : 'normal' })),
          '泊位4號': Array.from({length: 24}, (_, i) => ({ hour: i, status: 'normal' }))
        };
      case '2025-09-12':
        return {
          '泊位1號': Array.from({length: 24}, (_, i) => ({ hour: i, status: i >= 9 && i <= 11 ? 'wind' : 'normal' })),
          '泊位2號': Array.from({length: 24}, (_, i) => ({ hour: i, status: i >= 14 && i <= 17 ? 'rain' : 'normal' })),
          '泊位3號': Array.from({length: 24}, (_, i) => ({ hour: i, status: 'normal' })),
          '泊位4號': Array.from({length: 24}, (_, i) => ({ hour: i, status: i >= 18 && i <= 20 ? 'fog' : 'normal' }))
        };
      case '2025-09-13':
        return {
          '泊位1號': Array.from({length: 24}, (_, i) => ({ hour: i, status: i >= 13 && i <= 18 ? 'storm' : 'normal' })),
          '泊位2號': Array.from({length: 24}, (_, i) => ({ hour: i, status: i >= 13 && i <= 18 ? 'storm' : 'normal' })),
          '泊位3號': Array.from({length: 24}, (_, i) => ({ hour: i, status: i >= 13 && i <= 18 ? 'storm' : 'normal' })),
          '泊位4號': Array.from({length: 24}, (_, i) => ({ hour: i, status: i >= 13 && i <= 18 ? 'storm' : 'normal' }))
        };
      case '2025-09-14':
        return {
          '泊位1號': Array.from({length: 24}, (_, i) => ({ hour: i, status: i >= 6 && i <= 12 ? 'wind' : 'normal' })),
          '泊位2號': Array.from({length: 24}, (_, i) => ({ hour: i, status: i >= 6 && i <= 12 ? 'wind' : 'normal' })),
          '泊位3號': Array.from({length: 24}, (_, i) => ({ hour: i, status: i >= 15 && i <= 17 ? 'rain' : 'normal' })),
          '泊位4號': Array.from({length: 24}, (_, i) => ({ hour: i, status: 'normal' }))
        };
      case '2025-09-15':
        return {
          '泊位1號': Array.from({length: 24}, (_, i) => ({ hour: i, status: 'normal' })),
          '泊位2號': Array.from({length: 24}, (_, i) => ({ hour: i, status: 'normal' })),
          '泊位3號': Array.from({length: 24}, (_, i) => ({ hour: i, status: 'normal' })),
          '泊位4號': Array.from({length: 24}, (_, i) => ({ hour: i, status: 'normal' }))
        };
      case '2025-09-16':
        return {
          '泊位1號': Array.from({length: 24}, (_, i) => ({ hour: i, status: i >= 14 && i <= 20 ? 'storm' : 'normal' })),
          '泊位2號': Array.from({length: 24}, (_, i) => ({ hour: i, status: i >= 14 && i <= 20 ? 'storm' : 'normal' })),
          '泊位3號': Array.from({length: 24}, (_, i) => ({ hour: i, status: i >= 14 && i <= 20 ? 'storm' : 'normal' })),
          '泊位4號': Array.from({length: 24}, (_, i) => ({ hour: i, status: i >= 14 && i <= 20 ? 'storm' : 'normal' }))
        };
      case '2025-09-17':
        return {
          '泊位1號': Array.from({length: 24}, (_, i) => ({ hour: i, status: i >= 10 && i <= 12 ? 'rain' : 'normal' })),
          '泊位2號': Array.from({length: 24}, (_, i) => ({ hour: i, status: 'normal' })),
          '泊位3號': Array.from({length: 24}, (_, i) => ({ hour: i, status: 'normal' })),
          '泊位4號': Array.from({length: 24}, (_, i) => ({ hour: i, status: 'normal' }))
        };
      default:
        return {
          '泊位1號': Array.from({length: 24}, (_, i) => ({ hour: i, status: 'normal' })),
          '泊位2號': Array.from({length: 24}, (_, i) => ({ hour: i, status: 'normal' })),
          '泊位3號': Array.from({length: 24}, (_, i) => ({ hour: i, status: 'normal' })),
          '泊位4號': Array.from({length: 24}, (_, i) => ({ hour: i, status: 'normal' }))
        };
    }
  };

  // 甘特圖船舶排程資料
  const shipSchedules = [
    {
      vesselCode: '623989/0013',
      vesselName: '明亮7號',
      vesselNameEn: '',
      berthCode: '8807',
      imo: '#928110',
      schedule: [
        { day: 0, start: 8, duration: 6, type: '裝載', status: 'normal' },
        { day: 1, start: 10, duration: 8, type: '卸載', status: 'warning' }
      ]
    },
    {
      vesselCode: '613029/0004',
      vesselName: '斯里達邁',
      vesselNameEn: 'SERI DAMAI',
      berthCode: '8201',
      imo: '9896440',
      schedule: [
        { day: 2, start: 6, duration: 12, type: '卸載', status: 'critical' },
        { day: 3, start: 14, duration: 4, type: '離港', status: 'normal' }
      ]
    },
    {
      vesselCode: '502553/0010',
      vesselName: '嫚妮',
      vesselNameEn: 'AMANI',
      berthCode: '8201',
      imo: '9661869',
      schedule: [
        { day: 4, start: 9, duration: 10, type: '卸載', status: 'normal' },
        { day: 5, start: 16, duration: 6, type: '裝載', status: 'warning' }
      ]
    },
    {
      vesselCode: '626228/0002',
      vesselName: '高威',
      vesselNameEn: 'CELSIUS GALWAY',
      berthCode: '8201',
      imo: '9958999',
      schedule: [
        { day: 6, start: 7, duration: 8, type: '卸載', status: 'normal' }
      ]
    }
  ];

  const loadWeatherData = async () => {
    setIsLoading(true);
    try {
      const forecast = await getWeatherForecast(selectedPort);
      setWeatherForecast(forecast);

      // 載入每一天的天氣影響資料
      const impacts: Record<string, WeatherImpact | null> = {};
      for (const weatherData of forecast.forecast) {
        const impact = await getWeatherImpactForDate(weatherData.date, selectedPort);
        impacts[weatherData.date] = impact;
      }
      setWeatherImpacts(impacts);
    } catch (error) {
      console.error('載入天氣資料失敗:', error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadWeatherData();
  }, [selectedPort]);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'rain': return 'bg-blue-500';
      case 'wind': return 'bg-yellow-500';
      case 'storm': return 'bg-red-500';
      case 'fog': return 'bg-gray-500';
      default: return 'bg-green-500';
    }
  };

  const getScheduleStatusColor = (status: string) => {
    switch (status) {
      case 'critical': return 'bg-red-500';
      case 'warning': return 'bg-yellow-500'; 
      default: return 'bg-blue-500';
    }
  };

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'critical': return 'border-red-500 bg-red-500/10 text-red-400';
      case 'warning': return 'border-yellow-500 bg-yellow-500/10 text-yellow-400';
      default: return 'border-blue-500 bg-blue-500/10 text-blue-400';
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-800 to-teal-600 p-6">
      {/* Header */}
      <div className="mb-6 relative">
        <Button
          onClick={() => window.location.href = '/'}
          variant="outline"
          size="sm"
          className="absolute left-0 top-1/2 transform -translate-y-1/2 border-teal-300/50 text-white bg-slate-800/60 hover:bg-slate-700/80 backdrop-blur-sm"
        >
          <Home className="w-4 h-4 mr-2" />
          首頁
        </Button>
        <div className="text-center">
          <h1 className="text-4xl font-bold text-white drop-shadow-lg mb-4">🌤️ 長期排程策略規劃</h1>
          <p className="text-xl text-teal-50 drop-shadow">🗓️ 3天至1週的天氣影響評估與排程優化 (9/11-9/17)</p>
        </div>
      </div>

      {/* 4 Row Layout */}
      <div className="space-y-6">
        
        {/* Row 1: 條件輸入和特殊天氣事件 */}
        <div className="grid grid-cols-2 gap-6">
          {/* 左側：條件輸入 */}
          <Card className="bg-slate-800/50 backdrop-blur-md border-teal-300/30 shadow-xl">
            <CardHeader>
              <CardTitle className="text-blue-100 flex items-center gap-2">
                <Download className="w-5 h-5" />
                條件輸入
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex gap-2">
                <Button
                  onClick={loadWeatherData}
                  disabled={isLoading}
                  className="flex-1 bg-blue-600 hover:bg-blue-700"
                >
                  <RefreshCw className={`w-4 h-4 mr-2 ${isLoading ? 'animate-spin' : ''}`} />
                  {isLoading ? '載入中...' : '載入天氣預報'}
                </Button>
              </div>
              
              {weatherForecast && (
                <div className="space-y-2">
                  <h4 className="text-sm font-medium text-slate-300">未來7天天氣概況 (9/11-9/17)</h4>
                  <div className="grid grid-cols-1 gap-2">
                    {weatherForecast.forecast.map((day, idx) => {
                      const getWeatherIcon = (weather: string) => {
                        switch (weather) {
                          case 'sunny': return <Sun className="w-4 h-4 text-yellow-400" />;
                          case 'cloudy': return <Cloud className="w-4 h-4 text-gray-400" />;
                          case 'rainy': return <CloudRain className="w-4 h-4 text-blue-400" />;
                          case 'windy': return <Wind className="w-4 h-4 text-green-400" />;
                          case 'stormy': return <AlertTriangle className="w-4 h-4 text-red-400" />;
                          default: return <Cloud className="w-4 h-4 text-gray-400" />;
                        }
                      };

                      return (
                        <div key={idx} className="flex items-center justify-between p-2 bg-slate-700/30 rounded">
                          <div className="flex items-center gap-2">
                            {getWeatherIcon(day.weather)}
                            <span className="text-base text-slate-300">
                              {new Date(day.date).toLocaleDateString('zh-TW', { month: '2-digit', day: '2-digit' })}
                            </span>
                            <Badge className={`ml-2 ${
                              day.riskLevel === 'safe' ? 'bg-green-500/20 text-green-400' :
                              day.riskLevel === 'warning' ? 'bg-yellow-500/20 text-yellow-400' :
                              'bg-red-500/20 text-red-400'
                            }`}>
                              {day.riskLevel === 'safe' ? '安全' : day.riskLevel === 'warning' ? '警告' : '危險'}
                            </Badge>
                          </div>
                          <div className="text-base text-slate-400">
                            <span className="mr-2">{day.temperature.max}°/{day.temperature.min}°</span>
                            <span className="mr-2">雨:{day.rainfall}mm</span>
                            <span>風:{day.wind.speed}m/s</span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              <div className="flex justify-end">
                <Dialog>
                  <DialogTrigger asChild>
                    <Button variant="outline" size="sm" className="border-slate-600 text-slate-300">
                      <Settings className="w-4 h-4 mr-2" />
                      設定變動容許值
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="bg-slate-800 border-slate-600">
                    <DialogHeader>
                      <DialogTitle className="text-slate-100">變動容許值設定</DialogTitle>
                      <DialogDescription className="text-slate-400">
                        設定天氣條件的容許範圍，用於風險評估計算
                      </DialogDescription>
                    </DialogHeader>
                    <div className="grid gap-4 py-4">
                      <div className="grid grid-cols-4 items-center gap-4">
                        <Label htmlFor="wind" className="text-right text-slate-300">最大風速</Label>
                        <Input
                          id="wind"
                          type="number"
                          value={toleranceSettings.maxWindSpeed}
                          onChange={(e) => setToleranceSettings(prev => ({...prev, maxWindSpeed: Number(e.target.value)}))}
                          className="col-span-3 bg-slate-700 border-slate-600 text-slate-100"
                        />
                      </div>
                      <div className="grid grid-cols-4 items-center gap-4">
                        <Label htmlFor="rain" className="text-right text-slate-300">最大降雨量</Label>
                        <Input
                          id="rain"
                          type="number"
                          value={toleranceSettings.maxRainfall}
                          onChange={(e) => setToleranceSettings(prev => ({...prev, maxRainfall: Number(e.target.value)}))}
                          className="col-span-3 bg-slate-700 border-slate-600 text-slate-100"
                        />
                      </div>
                      <div className="grid grid-cols-4 items-center gap-4">
                        <Label htmlFor="visibility" className="text-right text-slate-300">最低能見度</Label>
                        <Input
                          id="visibility"
                          type="number"
                          value={toleranceSettings.minVisibility}
                          onChange={(e) => setToleranceSettings(prev => ({...prev, minVisibility: Number(e.target.value)}))}
                          className="col-span-3 bg-slate-700 border-slate-600 text-slate-100"
                        />
                      </div>
                    </div>
                  </DialogContent>
                </Dialog>
              </div>
            </CardContent>
          </Card>

          {/* 右側：天氣警報和特殊事件 */}
          {weatherForecast && (
            <Card className="bg-slate-800/50 backdrop-blur-md border-teal-300/30 shadow-xl">
              <CardHeader>
                <CardTitle className="text-blue-100 flex items-center gap-2">
                  <AlertTriangle className="w-5 h-5" />
                  天氣警報與特殊事件
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {/* 天氣警報 */}
                {weatherForecast.alerts.length > 0 && (
                  <div className="space-y-2">
                    <h4 className="text-sm font-medium text-slate-300">活躍警報</h4>
                    {weatherForecast.alerts.slice(0, 3).map((alert) => (
                      <div
                        key={alert.id}
                        className={`p-3 rounded-lg border ${
                          alert.severity === 'danger' ? 'bg-red-500/10 border-red-500/50 text-red-400' :
                          alert.severity === 'warning' ? 'bg-yellow-500/10 border-yellow-500/50 text-yellow-400' :
                          'bg-blue-500/10 border-blue-500/50 text-blue-400'
                        }`}
                      >
                        <div className="font-medium mb-1">{alert.type === 'front' ? '鋒面' : alert.type === 'monsoon' ? '季風' : alert.type === 'thunderstorm' ? '雷雨' : alert.type}警報</div>
                        <div className="text-sm">{alert.description}</div>
                      </div>
                    ))}
                  </div>
                )}

                {/* 氣象圖 */}
                <div className="bg-slate-700/30 rounded-lg p-4">
                  <div className="relative bg-slate-900 rounded-lg overflow-hidden w-full">
                    <img
                      src="/202516_090714_d2.gif"
                      alt="Weather Map"
                      className="w-full h-[300px] object-contain"
                    />
                  </div>
                </div>
              </CardContent>
            </Card>
          )}
        </div>

        {/* Row 3: 港口氣象影響預測 - 只在載入天氣資料後顯示 */}
        {weatherForecast && (
          <Card className="bg-slate-800/50 backdrop-blur-md border-teal-300/30 shadow-xl">
          <CardHeader>
            <CardTitle className="text-blue-100 flex items-center gap-2">
              <MapPin className="w-5 h-5" />
              港口氣象影響預測
            </CardTitle>
            <div className="flex items-center gap-2">
              <Select value={selectedDate} onValueChange={setSelectedDate}>
                <SelectTrigger className="w-40 bg-slate-700 border-slate-600 text-slate-200">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="bg-slate-800 border-slate-600">
                  {weatherForecast.forecast.map((day) => (
                    <SelectItem key={day.date} value={day.date} className="text-slate-200">
                      {new Date(day.date).toLocaleDateString('zh-TW')}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </CardHeader>
          
          <CardContent>
            {/* 橫向X軸時間軸 - 藍色橫向時間軸 */}
            <div className="bg-gradient-to-r from-blue-900 via-blue-800 to-blue-700 rounded-lg p-4 mb-4">
              <div className="text-center text-white font-bold mb-3">24小時時間軸</div>
              <div className="flex justify-between items-center">
                {Array.from({length: 25}, (_, i) => (
                  <div key={i} className="flex flex-col items-center">
                    <div className="text-white text-xs font-medium">
                      {i === 24 ? '00:00' : `${i.toString().padStart(2, '0')}:00`}
                    </div>
                    <div className="w-px h-3 bg-white/40 mt-1"></div>
                  </div>
                ))}
              </div>
            </div>

            {/* 泊位狀態列 */}
            <div className="space-y-3">
              {Object.entries(getWeatherByDate(selectedDate)).map(([berth, hours]) => (
                <div key={berth} className="flex items-center gap-2">
                  <div className="w-16 text-base text-slate-300 font-medium">
                    {berth}
                  </div>
                  <div className="flex-1 flex gap-1">
                    {hours.map((slot, hourIdx) => (
                      <div 
                        key={hourIdx}
                        className={`flex-1 h-6 rounded-sm ${getStatusColor(slot.status)} opacity-80 hover:opacity-100 cursor-pointer transition-opacity`}
                        title={`${hourIdx}:00 - ${slot.status === 'normal' ? '正常' : slot.status === 'rain' ? '降雨' : slot.status === 'wind' ? '強風' : slot.status === 'fog' ? '濃霧' : '暴風雨'}`}
                      ></div>
                    ))}
                  </div>
                </div>
              ))}
              
              <div className="flex items-center gap-4 text-base text-slate-400 mt-4">
                <div className="flex items-center gap-1">
                  <div className="w-3 h-3 bg-green-500 rounded-sm"></div>
                  <span>正常</span>
                </div>
                <div className="flex items-center gap-1">
                  <div className="w-3 h-3 bg-blue-500 rounded-sm"></div>
                  <span>降雨</span>
                </div>
                <div className="flex items-center gap-1">
                  <div className="w-3 h-3 bg-yellow-500 rounded-sm"></div>
                  <span>強風</span>
                </div>
                <div className="flex items-center gap-1">
                  <div className="w-3 h-3 bg-gray-500 rounded-sm"></div>
                  <span>濃霧</span>
                </div>
                <div className="flex items-center gap-1">
                  <div className="w-3 h-3 bg-red-500 rounded-sm"></div>
                  <span>暴風雨</span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
        )}

        {/* Row 4: 船隻排程甘特圖 - 只在載入天氣資料後顯示 */}
        {weatherForecast && (
          <Card className="bg-slate-800/50 backdrop-blur-md border-teal-300/30 shadow-xl">
            <CardHeader>
              <CardTitle className="text-blue-100 flex items-center gap-2">
                <Calendar className="w-5 h-5" />
                船隻排程甘特圖
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {/* 時段標題橫向 */}
                <div className="grid grid-cols-8 gap-2 text-base text-slate-400 mb-4">
                  <div className="col-span-1 text-slate-300 font-medium">船隻</div>
                  {weatherForecast.forecast.map((day) => (
                    <div key={day.date} className="text-center font-medium">
                      {new Date(day.date).toLocaleDateString('zh-TW', { month: '2-digit', day: '2-digit' })}
                    </div>
                  ))}
                </div>
                
                {shipSchedules.map((ship, idx) => (
                  <div key={idx} className="grid grid-cols-8 gap-2 items-center">
                    <div className="col-span-1 text-base text-slate-300">
                      <div className="font-medium">
                        {ship.vesselName}
                        {ship.vesselNameEn && (
                          <div className="text-xs text-slate-400 font-mono">
                            {ship.vesselNameEn}
                          </div>
                        )}
                      </div>
                      <div className="text-xs text-slate-400">
                        <div>傳編: {ship.vesselCode}</div>
                        <div>泊位: {ship.berthCode}</div>
                        <div>IMO: {ship.imo}</div>
                      </div>
                    </div>
                    
                    {weatherForecast.forecast.map((_, dayIdx) => {
                      const daySchedule = ship.schedule.find(s => s.day === dayIdx);
                      return (
                        <div key={dayIdx} className="h-8 relative">
                          {daySchedule && (
                            <div 
                              className={`h-6 rounded ${getScheduleStatusColor(daySchedule.status)} opacity-80 hover:opacity-100 cursor-pointer transition-opacity flex items-center justify-center text-white text-xs font-medium`}
                              title={`${daySchedule.type} - ${daySchedule.start}:00~${daySchedule.start + daySchedule.duration}:00`}
                            >
                              {daySchedule.type}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                ))}
                
                <div className="flex items-center gap-4 text-base text-slate-400 mt-4">
                  <div className="flex items-center gap-1">
                    <div className="w-3 h-3 bg-blue-500 rounded"></div>
                    <span>正常排程</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <div className="w-3 h-3 bg-yellow-500 rounded"></div>
                    <span>天氣警告</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <div className="w-3 h-3 bg-red-500 rounded"></div>
                    <span>高風險</span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Row 5: 財務風險評估 - 只在載入天氣資料後顯示 */}
        {weatherForecast && (
          <Card className="bg-slate-800/50 backdrop-blur-md border-teal-300/30 shadow-xl">
            <CardHeader>
              <CardTitle className="text-blue-100 flex items-center gap-2">
                <BarChart3 className="w-5 h-5" />
                財務風險評估
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                {/* 財務趨勢分析圖表 */}
                <div>
                  <div className="bg-slate-700/30 rounded-lg p-4 h-full">
                    <div className="text-base text-slate-300 font-medium mb-3">財務趨勢分析</div>
                    <div className="grid grid-cols-7 gap-2 text-base text-slate-400 mb-4">
                      {weatherForecast.forecast.map((day) => (
                        <div key={day.date} className="text-center font-medium">
                          {new Date(day.date).toLocaleDateString('zh-TW', { month: '2-digit', day: '2-digit' })}
                        </div>
                      ))}
                    </div>

                    {/* 收益預測曲線圖 */}
                    <div className="relative h-40 bg-slate-800/50 rounded-lg p-4 mb-4">
                      <div className="absolute inset-4">
                        {/* 網格線 */}
                        <div className="absolute inset-0">
                          {[0, 25, 50, 75, 100].map(percent => (
                            <div
                              key={percent}
                              className="absolute w-full h-px bg-slate-600/30"
                              style={{ bottom: `${percent}%` }}
                            />
                          ))}
                        </div>

                        {/* 收益曲線 */}
                        <svg className="w-full h-full">
                          <defs>
                            <linearGradient id="revenueGradient" x1="0%" y1="0%" x2="0%" y2="100%">
                              <stop offset="0%" style={{ stopColor: '#10b981', stopOpacity: 0.8 }} />
                              <stop offset="50%" style={{ stopColor: '#f59e0b', stopOpacity: 0.6 }} />
                              <stop offset="100%" style={{ stopColor: '#ef4444', stopOpacity: 0.4 }} />
                            </linearGradient>
                          </defs>

                          {weatherForecast.forecast.map((day, idx) => {
                            const baseRevenue = 450000;
                            // 更複雜的收益計算，考慮多種因素
                            let totalImpact = 1;

                            // 天氣影響
                            if (day.weather === 'rainy') totalImpact *= (0.65 + Math.random() * 0.15);
                            else if (day.weather === 'stormy') totalImpact *= (0.25 + Math.random() * 0.20);
                            else if (day.weather === 'windy') totalImpact *= (0.78 + Math.random() * 0.15);
                            else if (day.weather === 'cloudy') totalImpact *= (0.88 + Math.random() * 0.12);
                            else totalImpact *= (0.95 + Math.random() * 0.10);

                            // 週期性影響（工作日 vs 週末）
                            const dayOfWeek = new Date(day.date).getDay();
                            if (dayOfWeek === 0 || dayOfWeek === 6) totalImpact *= 0.85;

                            // 市場波動
                            totalImpact *= (0.95 + Math.random() * 0.1);

                            const revenue = Math.round(baseRevenue * totalImpact);
                            const x = (idx / (weatherForecast.forecast.length - 1)) * 100;
                            const y = 100 - ((revenue / baseRevenue) * 80 + 10);

                            const nextDay = weatherForecast.forecast[idx + 1];
                            if (nextDay) {
                              let nextImpact = 1;
                              if (nextDay.weather === 'rainy') nextImpact *= (0.65 + Math.random() * 0.15);
                              else if (nextDay.weather === 'stormy') nextImpact *= (0.25 + Math.random() * 0.20);
                              else if (nextDay.weather === 'windy') nextImpact *= (0.78 + Math.random() * 0.15);
                              else if (nextDay.weather === 'cloudy') nextImpact *= (0.88 + Math.random() * 0.12);
                              else nextImpact *= (0.95 + Math.random() * 0.10);

                              const nextRevenue = Math.round(baseRevenue * nextImpact);
                              const nextX = ((idx + 1) / (weatherForecast.forecast.length - 1)) * 100;
                              const nextY = 100 - ((nextRevenue / baseRevenue) * 80 + 10);

                              return (
                                <g key={day.date}>
                                  <line
                                    x1={`${x}%`}
                                    y1={`${y}%`}
                                    x2={`${nextX}%`}
                                    y2={`${nextY}%`}
                                    stroke="url(#revenueGradient)"
                                    strokeWidth="3"
                                    strokeLinecap="round"
                                  />
                                  <circle
                                    cx={`${x}%`}
                                    cy={`${y}%`}
                                    r="4"
                                    fill="#10b981"
                                    className="drop-shadow-sm"
                                  />
                                </g>
                              );
                            }

                            return (
                              <circle
                                key={day.date}
                                cx={`${x}%`}
                                cy={`${y}%`}
                                r="4"
                                fill="#10b981"
                                className="drop-shadow-sm"
                              />
                            );
                          })}
                        </svg>

                        {/* Y軸標籤 */}
                        <div className="absolute left-0 top-0 bottom-0 w-12 flex flex-col justify-between text-xs text-slate-500 -ml-12">
                          <span>500K</span>
                          <span>400K</span>
                          <span>300K</span>
                          <span>200K</span>
                          <span>100K</span>
                        </div>
                      </div>
                    </div>

                    {/* 成本預測曲線圖 */}
                    <div className="relative h-32 bg-slate-800/50 rounded-lg p-4">
                      <div className="absolute inset-4">
                        <svg className="w-full h-full">
                          <defs>
                            <linearGradient id="costGradient" x1="0%" y1="0%" x2="0%" y2="100%">
                              <stop offset="0%" style={{ stopColor: '#f97316', stopOpacity: 0.9 }} />
                              <stop offset="100%" style={{ stopColor: '#dc2626', stopOpacity: 0.7 }} />
                            </linearGradient>
                          </defs>

                          {weatherForecast.forecast.map((day, idx) => {
                            const baseCost = 280000;
                            let costMultiplier = 1;

                            // 天氣成本影響
                            if (day.weather === 'rainy') costMultiplier *= (1.25 + Math.random() * 0.15);
                            else if (day.weather === 'stormy') costMultiplier *= (1.75 + Math.random() * 0.25);
                            else if (day.weather === 'windy') costMultiplier *= (1.12 + Math.random() * 0.08);
                            else if (day.weather === 'cloudy') costMultiplier *= (1.05 + Math.random() * 0.05);

                            // 人力成本波動
                            costMultiplier *= (0.98 + Math.random() * 0.08);

                            const cost = Math.round(baseCost * costMultiplier);
                            const x = (idx / (weatherForecast.forecast.length - 1)) * 100;
                            const y = 100 - ((cost / (baseCost * 2)) * 80 + 10);

                            const nextDay = weatherForecast.forecast[idx + 1];
                            if (nextDay) {
                              let nextMultiplier = 1;
                              if (nextDay.weather === 'rainy') nextMultiplier *= (1.25 + Math.random() * 0.15);
                              else if (nextDay.weather === 'stormy') nextMultiplier *= (1.75 + Math.random() * 0.25);
                              else if (nextDay.weather === 'windy') nextMultiplier *= (1.12 + Math.random() * 0.08);

                              const nextCost = Math.round(baseCost * nextMultiplier);
                              const nextX = ((idx + 1) / (weatherForecast.forecast.length - 1)) * 100;
                              const nextY = 100 - ((nextCost / (baseCost * 2)) * 80 + 10);

                              return (
                                <g key={day.date}>
                                  <line
                                    x1={`${x}%`}
                                    y1={`${y}%`}
                                    x2={`${nextX}%`}
                                    y2={`${nextY}%`}
                                    stroke="url(#costGradient)"
                                    strokeWidth="2"
                                    strokeLinecap="round"
                                  />
                                  <circle
                                    cx={`${x}%`}
                                    cy={`${y}%`}
                                    r="3"
                                    fill="#f97316"
                                    className="drop-shadow-sm"
                                  />
                                </g>
                              );
                            }

                            return (
                              <circle
                                key={day.date}
                                cx={`${x}%`}
                                cy={`${y}%`}
                                r="3"
                                fill="#f97316"
                                className="drop-shadow-sm"
                              />
                            );
                          })}
                        </svg>
                      </div>
                    </div>

                    {/* 圖例 */}
                    <div className="flex items-center gap-4 text-base text-slate-400 mt-4">
                      <div className="flex items-center gap-1">
                        <div className="w-3 h-3 bg-emerald-500 rounded-full"></div>
                        <span>預期收益趨勢</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <div className="w-3 h-3 bg-orange-500 rounded-full"></div>
                        <span>預期成本趨勢</span>
                      </div>
                    </div>
                  </div>

                </div>

                {/* 延滯相關財務分析 */}
                <div className="space-y-4">
                  <div className="text-lg text-slate-300 font-medium mb-4">延滯風險財務評估</div>

                  {/* 延滯統計卡片 */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {/* 預期作業延滯 */}
                    <div className="bg-slate-700/30 rounded-lg p-4">
                      <div className="text-sm text-slate-400 mb-2">預期作業延滯</div>
                      <div className="text-2xl font-bold text-red-400 mb-1">
                        {weatherForecast.forecast.filter(d => ['rainy', 'stormy'].includes(d.weather)).length}天
                      </div>
                      <div className="text-xs text-slate-500">
                        高風險: {weatherForecast.forecast.filter(d => d.weather === 'stormy').length}天 |
                        中風險: {weatherForecast.forecast.filter(d => d.weather === 'rainy').length}天
                      </div>
                    </div>

                    {/* 預期延滯衍生費用 */}
                    <div className="bg-slate-700/30 rounded-lg p-4">
                      <div className="text-sm text-slate-400 mb-2">預期延滯衍生費用</div>
                      <div className="text-2xl font-bold text-orange-400 mb-1">
                        ${Math.round(weatherForecast.forecast.reduce((total, day) => {
                          if (day.weather === 'stormy') return total + 125000;
                          if (day.weather === 'rainy') return total + 65000;
                          if (day.weather === 'windy') return total + 25000;
                          return total;
                        }, 0) / 1000)}K
                      </div>
                      <div className="text-xs text-slate-500">
                        平均延滯成本: $78K/天
                      </div>
                    </div>

                    {/* 預期作業費用 */}
                    <div className="bg-slate-700/30 rounded-lg p-4">
                      <div className="text-sm text-slate-400 mb-2">預期作業費用</div>
                      <div className="text-2xl font-bold text-blue-400 mb-1">
                        ${Math.round(weatherForecast.forecast.reduce((total, day) => {
                          const baseCost = 280000;
                          let multiplier = 1;
                          if (day.weather === 'stormy') multiplier = 1.8;
                          else if (day.weather === 'rainy') multiplier = 1.3;
                          else if (day.weather === 'windy') multiplier = 1.15;
                          return total + (baseCost * multiplier);
                        }, 0) / 1000000 * 10) / 10}M
                      </div>
                      <div className="text-xs text-slate-500">
                        基準成本: $1.96M (增加率: +18%)
                      </div>
                    </div>
                  </div>

                  {/* 延滯時間和最大費用 */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {/* 預期可能延滯時間 */}
                    <div className="bg-slate-700/30 rounded-lg p-4">
                      <div className="text-base text-slate-300 font-medium mb-3">預期可能延滯時間</div>
                      <div className="space-y-3">
                        {weatherForecast.forecast.map((day, idx) => {
                          let delayHours = 0;
                          let severity = 'low';

                          if (day.weather === 'stormy') {
                            delayHours = 8 + Math.floor(Math.random() * 4);
                            severity = 'high';
                          } else if (day.weather === 'rainy') {
                            delayHours = 3 + Math.floor(Math.random() * 3);
                            severity = 'medium';
                          } else if (day.weather === 'windy') {
                            delayHours = 1 + Math.floor(Math.random() * 2);
                            severity = 'low';
                          }

                          if (delayHours === 0) return null;

                          return (
                            <div key={idx} className="flex items-center justify-between">
                              <div className="text-sm text-slate-400">
                                {new Date(day.date).toLocaleDateString('zh-TW', { month: '2-digit', day: '2-digit' })}
                              </div>
                              <div className="flex items-center gap-2">
                                <span className={`text-sm font-medium ${
                                  severity === 'high' ? 'text-red-400' :
                                  severity === 'medium' ? 'text-yellow-400' : 'text-blue-400'
                                }`}>
                                  {delayHours}小時
                                </span>
                                <div className={`w-2 h-2 rounded-full ${
                                  severity === 'high' ? 'bg-red-500' :
                                  severity === 'medium' ? 'bg-yellow-500' : 'bg-blue-500'
                                }`}></div>
                              </div>
                            </div>
                          );
                        }).filter(Boolean)}
                      </div>
                      <div className="mt-4 pt-3 border-t border-slate-600">
                        <div className="text-sm text-slate-400">
                          總延滯時間: <span className="text-red-400 font-medium">
                            {weatherForecast.forecast.reduce((total, day) => {
                              if (day.weather === 'stormy') return total + 10;
                              if (day.weather === 'rainy') return total + 4;
                              if (day.weather === 'windy') return total + 2;
                              return total;
                            }, 0)}小時
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* 最大可能延滯衍生費用 */}
                    <div className="bg-slate-700/30 rounded-lg p-4">
                      <div className="text-base text-slate-300 font-medium mb-3">最大可能延滯衍生費用</div>
                      <div className="space-y-4">
                        {/* 最壞情況預估 */}
                        <div className="bg-red-500/10 border border-red-500/30 rounded-lg p-3">
                          <div className="text-sm text-red-400 font-medium mb-2">最壞情況 (99%信賴區間)</div>
                          <div className="text-xl font-bold text-red-400">
                            ${Math.round(weatherForecast.forecast.reduce((total, day) => {
                              if (day.weather === 'stormy') return total + 180000;
                              if (day.weather === 'rainy') return total + 95000;
                              if (day.weather === 'windy') return total + 45000;
                              return total;
                            }, 0) / 1000)}K
                          </div>
                        </div>

                        {/* 可能情況預估 */}
                        <div className="bg-yellow-500/10 border border-yellow-500/30 rounded-lg p-3">
                          <div className="text-sm text-yellow-400 font-medium mb-2">可能情況 (80%信賴區間)</div>
                          <div className="text-xl font-bold text-yellow-400">
                            ${Math.round(weatherForecast.forecast.reduce((total, day) => {
                              if (day.weather === 'stormy') return total + 135000;
                              if (day.weather === 'rainy') return total + 75000;
                              if (day.weather === 'windy') return total + 30000;
                              return total;
                            }, 0) / 1000)}K
                          </div>
                        </div>

                        {/* 樂觀情況預估 */}
                        <div className="bg-green-500/10 border border-green-500/30 rounded-lg p-3">
                          <div className="text-sm text-green-400 font-medium mb-2">樂觀情況 (50%信賴區間)</div>
                          <div className="text-xl font-bold text-green-400">
                            ${Math.round(weatherForecast.forecast.reduce((total, day) => {
                              if (day.weather === 'stormy') return total + 85000;
                              if (day.weather === 'rainy') return total + 45000;
                              if (day.weather === 'windy') return total + 18000;
                              return total;
                            }, 0) / 1000)}K
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* 建議行動 */}
                  <div className="bg-slate-700/30 rounded-lg p-4">
                    <div className="text-base text-slate-300 font-medium mb-3">風險緩解建議</div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <div className="text-sm text-slate-400 font-medium">即時行動</div>
                        <div className="space-y-1">
                          <div className="flex items-center gap-2 text-sm text-slate-400">
                            <div className="w-2 h-2 rounded-full bg-red-400"></div>
                            9/13鋒面期間暫停高風險作業
                          </div>
                          <div className="flex items-center gap-2 text-sm text-slate-400">
                            <div className="w-2 h-2 rounded-full bg-yellow-400"></div>
                            9/16雷雨前完成戶外裝卸
                          </div>
                          <div className="flex items-center gap-2 text-sm text-slate-400">
                            <div className="w-2 h-2 rounded-full bg-blue-400"></div>
                            增加保險覆蓋至$450K
                          </div>
                        </div>
                      </div>
                      <div className="space-y-2">
                        <div className="text-sm text-slate-400 font-medium">長期優化</div>
                        <div className="space-y-1">
                          <div className="flex items-center gap-2 text-sm text-slate-400">
                            <div className="w-2 h-2 rounded-full bg-emerald-400"></div>
                            建立天氣預警系統
                          </div>
                          <div className="flex items-center gap-2 text-sm text-slate-400">
                            <div className="w-2 h-2 rounded-full bg-purple-400"></div>
                            評估室內儲存方案
                          </div>
                          <div className="flex items-center gap-2 text-sm text-slate-400">
                            <div className="w-2 h-2 rounded-full bg-orange-400"></div>
                            制定彈性排程政策
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
};

export default LongTermScheduling;
