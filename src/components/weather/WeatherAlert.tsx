import React from 'react';
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  AlertTriangle,
  AlertCircle,
  Info,
  X,
  Clock,
  MapPin,
  Wind,
  CloudRain,
  Zap,
  Eye
} from "lucide-react";
import { WeatherAlert as WeatherAlertType, SpecialWeatherEvent, RiskLevel } from '@/types/weather';

interface WeatherAlertProps {
  alert: WeatherAlertType;
  onDismiss?: (alertId: string) => void;
  compact?: boolean;
}

const WeatherAlertComponent: React.FC<WeatherAlertProps> = ({
  alert,
  onDismiss,
  compact = false
}) => {
  // 事件類型圖示和標籤映射
  const getEventConfig = (event: SpecialWeatherEvent) => {
    const configs = {
      front: {
        icon: <CloudRain className="w-4 h-4" />,
        label: '鋒面',
        color: 'text-blue-400'
      },
      monsoon: {
        icon: <Wind className="w-4 h-4" />,
        label: '季風',
        color: 'text-green-400'
      },
      thunderstorm: {
        icon: <Zap className="w-4 h-4" />,
        label: '雷雨',
        color: 'text-purple-400'
      },
      typhoon: {
        icon: <Zap className="w-4 h-4" />,
        label: '颱風',
        color: 'text-red-400'
      },
      fog: {
        icon: <Eye className="w-4 h-4" />,
        label: '濃霧',
        color: 'text-gray-400'
      }
    };
    return configs[event];
  };

  // 嚴重程度配置
  const getSeverityConfig = (severity: RiskLevel) => {
    const configs = {
      safe: {
        icon: <Info className="w-4 h-4" />,
        bgColor: 'bg-blue-500/10',
        borderColor: 'border-blue-500/50',
        textColor: 'text-blue-400',
        badgeClass: 'bg-blue-500/20 text-blue-400 border-blue-400/50'
      },
      warning: {
        icon: <AlertTriangle className="w-4 h-4" />,
        bgColor: 'bg-yellow-500/10',
        borderColor: 'border-yellow-500/50',
        textColor: 'text-yellow-400',
        badgeClass: 'bg-yellow-500/20 text-yellow-400 border-yellow-400/50'
      },
      danger: {
        icon: <AlertCircle className="w-4 h-4" />,
        bgColor: 'bg-red-500/10',
        borderColor: 'border-red-500/50',
        textColor: 'text-red-400',
        badgeClass: 'bg-red-500/20 text-red-400 border-red-400/50'
      }
    };
    return configs[severity];
  };

  // 港口名稱映射
  const getPortName = (portId: string): string => {
    const portNames = {
      kaohsiung: '高雄港',
      taipei: '台北港',
      keelung: '基隆港'
    };
    return portNames[portId as keyof typeof portNames] || portId;
  };

  // 格式化時間
  const formatDateTime = (dateStr: string): string => {
    const date = new Date(dateStr);
    const month = date.getMonth() + 1;
    const day = date.getDate();
    const hours = date.getHours().toString().padStart(2, '0');
    const minutes = date.getMinutes().toString().padStart(2, '0');
    return `${month}/${day} ${hours}:${minutes}`;
  };

  const eventConfig = getEventConfig(alert.type);
  const severityConfig = getSeverityConfig(alert.severity);

  if (compact) {
    return (
      <div className={`p-3 rounded-lg border ${severityConfig.bgColor} ${severityConfig.borderColor}`}>
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2">
            <span className={eventConfig.color}>
              {eventConfig.icon}
            </span>
            <span className="text-sm font-medium text-slate-200">
              {eventConfig.label}警報
            </span>
            <Badge className={severityConfig.badgeClass}>
              {alert.severity === 'danger' ? '危險' : alert.severity === 'warning' ? '警告' : '注意'}
            </Badge>
          </div>
          {onDismiss && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => onDismiss(alert.id)}
              className="h-6 w-6 p-0 text-slate-400 hover:text-slate-200"
            >
              <X className="w-3 h-3" />
            </Button>
          )}
        </div>
        <p className="text-sm text-slate-300 mb-2">{alert.description}</p>
        <div className="flex items-center gap-4 text-xs text-slate-400">
          <div className="flex items-center gap-1">
            <Clock className="w-3 h-3" />
            {formatDateTime(alert.startTime)}
          </div>
          <div className="flex items-center gap-1">
            <MapPin className="w-3 h-3" />
            {alert.affectedPorts.map(getPortName).join(', ')}
          </div>
        </div>
      </div>
    );
  }

  return (
    <Alert className={`${severityConfig.bgColor} ${severityConfig.borderColor}`}>
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-3">
          <span className={severityConfig.textColor}>
            {severityConfig.icon}
          </span>
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className={eventConfig.color}>
                {eventConfig.icon}
              </span>
              <span className="font-semibold text-slate-200">
                {eventConfig.label}警報
              </span>
              <Badge className={severityConfig.badgeClass}>
                {alert.severity === 'danger' ? '危險' : alert.severity === 'warning' ? '警告' : '注意'}
              </Badge>
            </div>
            <div className="flex items-center gap-4 text-sm text-slate-400">
              <div className="flex items-center gap-1">
                <Clock className="w-3 h-3" />
                <span>
                  開始: {formatDateTime(alert.startTime)}
                  {alert.endTime && ` | 結束: ${formatDateTime(alert.endTime)}`}
                </span>
              </div>
            </div>
          </div>
        </div>

        {onDismiss && (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => onDismiss(alert.id)}
            className="h-8 w-8 p-0 text-slate-400 hover:text-slate-200"
          >
            <X className="w-4 h-4" />
          </Button>
        )}
      </div>

      <AlertDescription className="space-y-3">
        <p className="text-slate-200">{alert.description}</p>

        <div className="flex items-center gap-1 text-sm">
          <MapPin className="w-4 h-4 text-slate-400" />
          <span className="text-slate-300">
            影響港口: {alert.affectedPorts.map(getPortName).join(', ')}
          </span>
        </div>

        {alert.recommendations.length > 0 && (
          <div className="space-y-2">
            <div className="text-sm font-medium text-slate-300">建議措施:</div>
            <ul className="list-disc list-inside space-y-1 text-sm text-slate-300 ml-2">
              {alert.recommendations.map((recommendation, index) => (
                <li key={index}>{recommendation}</li>
              ))}
            </ul>
          </div>
        )}
      </AlertDescription>
    </Alert>
  );
};

export default WeatherAlertComponent;