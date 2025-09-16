import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import {
  Sun,
  Cloud,
  CloudRain,
  Wind,
  Zap,
  Eye,
  Droplets,
  Thermometer,
  AlertTriangle,
  CheckCircle,
  AlertCircle
} from "lucide-react";
import { WeatherData, WeatherCondition, RiskLevel } from '@/types/weather';

interface WeatherForecastCardProps {
  weather: WeatherData;
  showDetails?: boolean;
  compact?: boolean;
}

const WeatherForecastCard: React.FC<WeatherForecastCardProps> = ({
  weather,
  showDetails = false,
  compact = false
}) => {
  // 天氣圖示映射
  const getWeatherIcon = (condition: WeatherCondition) => {
    const iconProps = { className: "w-5 h-5" };

    switch (condition) {
      case 'sunny':
        return <Sun {...iconProps} className="w-5 h-5 text-yellow-400" />;
      case 'cloudy':
        return <Cloud {...iconProps} className="w-5 h-5 text-gray-400" />;
      case 'rainy':
        return <CloudRain {...iconProps} className="w-5 h-5 text-blue-400" />;
      case 'windy':
        return <Wind {...iconProps} className="w-5 h-5 text-green-400" />;
      case 'stormy':
        return <Zap {...iconProps} className="w-5 h-5 text-purple-400" />;
      default:
        return <Cloud {...iconProps} className="w-5 h-5 text-gray-400" />;
    }
  };

  // 天氣狀況中文映射
  const getWeatherLabel = (condition: WeatherCondition): string => {
    const labels = {
      sunny: '晴朗',
      cloudy: '多雲',
      rainy: '雨天',
      windy: '強風',
      stormy: '風暴'
    };
    return labels[condition];
  };

  // 風險等級顯示
  const getRiskBadge = (riskLevel: RiskLevel) => {
    const configs = {
      safe: {
        variant: 'default' as const,
        className: 'bg-green-500/20 text-green-400 border-green-400/50',
        icon: <CheckCircle className="w-3 h-3" />,
        label: '安全'
      },
      warning: {
        variant: 'secondary' as const,
        className: 'bg-yellow-500/20 text-yellow-400 border-yellow-400/50',
        icon: <AlertTriangle className="w-3 h-3" />,
        label: '警告'
      },
      danger: {
        variant: 'destructive' as const,
        className: 'bg-red-500/20 text-red-400 border-red-400/50',
        icon: <AlertCircle className="w-3 h-3" />,
        label: '危險'
      }
    };

    const config = configs[riskLevel];

    return (
      <Badge variant={config.variant} className={config.className}>
        {config.icon}
        <span className="ml-1">{config.label}</span>
      </Badge>
    );
  };

  // 格式化日期
  const formatDate = (dateStr: string): string => {
    const date = new Date(dateStr);
    const month = date.getMonth() + 1;
    const day = date.getDate();
    const weekday = ['日', '一', '二', '三', '四', '五', '六'][date.getDay()];
    return `${month}/${day} (${weekday})`;
  };

  // 風向轉換
  const getWindDirection = (degrees: number): string => {
    const directions = ['北', '東北', '東', '東南', '南', '西南', '西', '西北'];
    const index = Math.round(degrees / 45) % 8;
    return directions[index];
  };

  if (compact) {
    return (
      <div className="bg-slate-700/30 rounded-lg p-3 min-w-[120px]">
        <div className="text-center mb-2">
          <div className="text-xs text-slate-400 mb-1">
            {formatDate(weather.date)}
          </div>
          <div className="flex justify-center mb-2">
            {getWeatherIcon(weather.weather)}
          </div>
          <div className="text-sm text-slate-200 mb-1">
            {getWeatherLabel(weather.weather)}
          </div>
        </div>

        <div className="text-center space-y-1">
          <div className="text-sm text-slate-200">
            {weather.temperature.max}° / {weather.temperature.min}°
          </div>
          <div className="flex justify-center">
            {getRiskBadge(weather.riskLevel)}
          </div>
        </div>

        {weather.wind.speed > 10 && (
          <div className="mt-2 text-xs text-center">
            <div className="flex items-center justify-center gap-1 text-blue-400">
              <Wind className="w-3 h-3" />
              {weather.wind.speed}m/s
            </div>
          </div>
        )}
      </div>
    );
  }

  return (
    <Card className="bg-slate-800/50 backdrop-blur-sm border-slate-600/50">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-slate-200 flex items-center gap-2">
            {getWeatherIcon(weather.weather)}
            <span>{formatDate(weather.date)}</span>
          </CardTitle>
          {getRiskBadge(weather.riskLevel)}
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        {/* 基本天氣資訊 */}
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <div className="text-sm text-slate-400">天氣狀況</div>
            <div className="text-slate-200 font-medium">
              {getWeatherLabel(weather.weather)}
            </div>
          </div>

          <div className="space-y-2">
            <div className="text-sm text-slate-400">溫度</div>
            <div className="flex items-center gap-1 text-slate-200">
              <Thermometer className="w-4 h-4 text-orange-400" />
              <span>{weather.temperature.max}° / {weather.temperature.min}°</span>
            </div>
          </div>
        </div>

        {/* 風力資訊 */}
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <div className="text-sm text-slate-400">風力</div>
            <div className="flex items-center gap-1 text-slate-200">
              <Wind className="w-4 h-4 text-green-400" />
              <span>{weather.wind.speed}m/s</span>
              <span className="text-xs text-slate-400">
                {getWindDirection(weather.wind.direction)}
              </span>
            </div>
          </div>

          <div className="space-y-2">
            <div className="text-sm text-slate-400">能見度</div>
            <div className="flex items-center gap-1 text-slate-200">
              <Eye className="w-4 h-4 text-blue-400" />
              <span>{weather.visibility}km</span>
            </div>
          </div>
        </div>

        {/* 降雨資訊 */}
        {weather.rainfall > 0 && (
          <div className="flex items-center gap-2 text-slate-200">
            <Droplets className="w-4 h-4 text-blue-400" />
            <span className="text-sm">降雨量: {weather.rainfall}mm/h</span>
          </div>
        )}

        {/* 詳細資訊 */}
        {showDetails && (
          <div className="space-y-2 pt-2 border-t border-slate-600/50">
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div className="text-slate-400">
                濕度: <span className="text-slate-200">{weather.humidity}%</span>
              </div>
              <div className="text-slate-400">
                氣壓: <span className="text-slate-200">{weather.pressure}hPa</span>
              </div>
            </div>

            {weather.wind.gust && (
              <div className="text-sm text-slate-400">
                陣風: <span className="text-slate-200">{weather.wind.gust}m/s</span>
              </div>
            )}
          </div>
        )}

        {/* 特殊天氣事件 */}
        {weather.specialEvents && weather.specialEvents.length > 0 && (
          <Alert className="bg-yellow-500/10 border-yellow-500/50">
            <AlertTriangle className="w-4 h-4 text-yellow-400" />
            <AlertDescription className="text-yellow-200">
              特殊天氣: {weather.specialEvents.map(event => {
                const eventLabels = {
                  front: '鋒面',
                  monsoon: '季風',
                  thunderstorm: '雷雨',
                  typhoon: '颱風',
                  fog: '濃霧'
                };
                return eventLabels[event];
              }).join(', ')}
            </AlertDescription>
          </Alert>
        )}
      </CardContent>
    </Card>
  );
};

export default WeatherForecastCard;