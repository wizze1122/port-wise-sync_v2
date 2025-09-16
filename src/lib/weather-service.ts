// 天氣預報服務

import {
  WeatherData,
  WeatherForecast,
  WeatherCondition,
  RiskLevel,
  WeatherAlert,
  WeatherImpact,
  WeatherThresholds,
  SpecialWeatherEvent,
  ComprehensiveWeather,
  MarineCondition
} from '@/types/weather';
import { PortId } from '@/types/berth';

// 預設天氣容許值
export const defaultWeatherThresholds: WeatherThresholds = {
  maxWindSpeed: 15,      // 15 m/s
  maxRainfall: 10,       // 10 mm/h
  minVisibility: 1,      // 1 km
  maxWaveHeight: 2.5,    // 2.5 m
  maxGustSpeed: 20       // 20 m/s
};

// 模擬天氣數據生成器
const generateWeatherCondition = (dayOffset: number): WeatherCondition => {
  const conditions: WeatherCondition[] = ['sunny', 'cloudy', 'rainy', 'windy'];
  // 根據日期偏移模擬不同的天氣模式
  const index = (dayOffset + Math.floor(Math.random() * 2)) % conditions.length;
  return conditions[index];
};

const generateTemperature = (condition: WeatherCondition) => {
  const baseTemp = 28; // 基準溫度
  let variation = 0;

  switch (condition) {
    case 'sunny': variation = 5; break;
    case 'cloudy': variation = 2; break;
    case 'rainy': variation = -3; break;
    case 'windy': variation = 0; break;
    case 'stormy': variation = -5; break;
  }

  const current = baseTemp + variation + (Math.random() - 0.5) * 4;
  return {
    current: Math.round(current),
    min: Math.round(current - 3 - Math.random() * 2),
    max: Math.round(current + 3 + Math.random() * 2)
  };
};

const generateWindData = (condition: WeatherCondition) => {
  let baseSpeed = 5;

  switch (condition) {
    case 'sunny': baseSpeed = 3; break;
    case 'cloudy': baseSpeed = 5; break;
    case 'rainy': baseSpeed = 8; break;
    case 'windy': baseSpeed = 12; break;
    case 'stormy': baseSpeed = 18; break;
  }

  const speed = baseSpeed + Math.random() * 5;
  return {
    speed: Math.round(speed),
    direction: Math.round(Math.random() * 360),
    gust: Math.round(speed * 1.5)
  };
};

const calculateRiskLevel = (data: Partial<WeatherData>, thresholds: WeatherThresholds): RiskLevel => {
  const wind = data.wind?.speed || 0;
  const rainfall = data.rainfall || 0;
  const visibility = data.visibility || 10;

  if (wind > thresholds.maxWindSpeed ||
      rainfall > thresholds.maxRainfall ||
      visibility < thresholds.minVisibility) {
    return 'danger';
  }

  if (wind > thresholds.maxWindSpeed * 0.7 ||
      rainfall > thresholds.maxRainfall * 0.7 ||
      visibility < thresholds.minVisibility * 1.5) {
    return 'warning';
  }

  return 'safe';
};

const generateSpecialEvents = (condition: WeatherCondition, riskLevel: RiskLevel): SpecialWeatherEvent[] => {
  const events: SpecialWeatherEvent[] = [];

  if (condition === 'rainy' && riskLevel === 'danger') {
    events.push('thunderstorm');
  }

  if (condition === 'windy' && riskLevel === 'warning') {
    events.push('monsoon');
  }

  if (condition === 'stormy') {
    events.push('front');
  }

  // 隨機添加霧的情況
  if (Math.random() < 0.1) {
    events.push('fog');
  }

  return events;
};

// 生成模擬天氣數據
export const generateMockWeatherData = (
  daysCount: number = 7,
  thresholds: WeatherThresholds = defaultWeatherThresholds
): WeatherData[] => {
  const weatherData: WeatherData[] = [];
  const now = new Date();

  for (let i = 0; i < daysCount; i++) {
    const date = new Date(now);
    date.setDate(date.getDate() + i);

    const condition = generateWeatherCondition(i);
    const temperature = generateTemperature(condition);
    const wind = generateWindData(condition);

    const rainfall = condition === 'rainy' || condition === 'stormy'
      ? Math.round(Math.random() * 15)
      : Math.round(Math.random() * 2);

    const visibility = condition === 'stormy' || condition === 'rainy'
      ? Math.round(2 + Math.random() * 3)
      : Math.round(5 + Math.random() * 10);

    const weatherPoint: Partial<WeatherData> = {
      weather: condition,
      wind,
      rainfall,
      visibility
    };

    const riskLevel = calculateRiskLevel(weatherPoint, thresholds);
    const specialEvents = generateSpecialEvents(condition, riskLevel);

    weatherData.push({
      date: date.toISOString().split('T')[0],
      weather: condition,
      temperature,
      humidity: Math.round(60 + Math.random() * 30),
      pressure: Math.round(1000 + Math.random() * 40),
      rainfall,
      wind,
      visibility,
      riskLevel,
      specialEvents: specialEvents.length > 0 ? specialEvents : undefined
    });
  }

  return weatherData;
};

// 生成港口天氣影響評估
export const generateWeatherImpact = (weather: WeatherData, portId: string): WeatherImpact => {
  const isSafeForLoading = weather.riskLevel !== 'danger' &&
                          weather.wind.speed < 20 &&
                          weather.rainfall < 15;

  const isSafeForBerthing = weather.riskLevel !== 'danger' &&
                           weather.wind.speed < 25 &&
                           weather.visibility > 0.5;

  const restrictions: string[] = [];
  const recommendations: string[] = [];
  let estimatedDelay = 0;

  if (weather.riskLevel === 'danger') {
    restrictions.push('暫停所有戶外作業');
    recommendations.push('所有船舶應做好防護措施');
    estimatedDelay = 4;
  }

  if (weather.wind.speed > 15) {
    restrictions.push('限制高空作業');
    recommendations.push('加強繫纜檢查');
    estimatedDelay += 2;
  }

  if (weather.rainfall > 10) {
    restrictions.push('限制甲板作業');
    recommendations.push('注意防滑措施');
    estimatedDelay += 1;
  }

  if (weather.visibility < 1) {
    restrictions.push('限制船舶進出港');
    recommendations.push('啟用雷達引導');
    estimatedDelay += 3;
  }

  return {
    date: weather.date,
    portId,
    operationSafety: {
      loading: isSafeForLoading,
      unloading: isSafeForLoading,
      berthing: isSafeForBerthing,
      pilotage: weather.visibility > 1 && weather.wind.speed < 20
    },
    restrictions,
    recommendations,
    estimatedDelay: estimatedDelay > 0 ? estimatedDelay : undefined
  };
};

// 生成天氣警報
export const generateWeatherAlerts = (forecast: WeatherData[]): WeatherAlert[] => {
  const alerts: WeatherAlert[] = [];

  forecast.forEach((weather, index) => {
    if (weather.riskLevel === 'danger' || weather.specialEvents?.length) {
      const alert: WeatherAlert = {
        id: `alert-${Date.now()}-${index}`,
        type: weather.specialEvents?.[0] || 'front',
        severity: weather.riskLevel,
        startTime: weather.date,
        endTime: forecast[index + 1]?.date,
        affectedPorts: ['kaohsiung', 'taipei', 'keelung'],
        description: `${weather.weather === 'stormy' ? '強風暴雨' : '天氣警報'}，風速${weather.wind.speed}m/s，降雨量${weather.rainfall}mm/h`,
        recommendations: [
          '加強船舶繫纜檢查',
          '暫停危險作業',
          '人員做好防護準備',
          '密切關注天氣變化'
        ]
      };

      alerts.push(alert);
    }
  });

  return alerts;
};

// 主要天氣預報獲取函數
export const getWeatherForecast = async (portId: PortId): Promise<WeatherForecast> => {
  // 模擬API延遲
  await new Promise(resolve => setTimeout(resolve, 500));

  const portLocations = {
    kaohsiung: { name: '高雄港', lat: 22.6163, lng: 120.2999 },
    taipei: { name: '台北港', lat: 25.1776, lng: 121.3951 },
    keelung: { name: '基隆港', lat: 25.1350, lng: 121.7336 }
  };

  const location = portLocations[portId];
  const forecast = generateMockWeatherData(7);
  const alerts = generateWeatherAlerts(forecast);

  return {
    location: {
      name: location.name,
      portId,
      coordinates: {
        lat: location.lat,
        lng: location.lng
      }
    },
    forecast,
    alerts,
    lastUpdated: new Date().toISOString(),
    dataSource: '中央氣象局（模擬資料）'
  };
};

// 獲取特定日期的天氣影響
export const getWeatherImpactForDate = async (
  date: string,
  portId: PortId
): Promise<WeatherImpact | null> => {
  const forecast = await getWeatherForecast(portId);
  const weatherData = forecast.forecast.find(w => w.date === date);

  if (!weatherData) {
    return null;
  }

  return generateWeatherImpact(weatherData, portId);
};

// 檢查天氣是否適合特定作業
export const checkOperationSafety = (
  weather: WeatherData,
  operation: 'loading' | 'unloading' | 'berthing' | 'pilotage',
  customThresholds?: Partial<WeatherThresholds>
): boolean => {
  const thresholds = { ...defaultWeatherThresholds, ...customThresholds };

  switch (operation) {
    case 'loading':
    case 'unloading':
      return weather.wind.speed < thresholds.maxWindSpeed &&
             weather.rainfall < thresholds.maxRainfall &&
             weather.riskLevel !== 'danger';

    case 'berthing':
      return weather.wind.speed < thresholds.maxWindSpeed * 1.5 &&
             weather.visibility > thresholds.minVisibility &&
             weather.riskLevel !== 'danger';

    case 'pilotage':
      return weather.visibility > thresholds.minVisibility * 2 &&
             weather.wind.speed < thresholds.maxWindSpeed * 1.2;

    default:
      return false;
  }
};

// 獲取港口風險等級統計
export const getPortRiskStatistics = async (portId: PortId) => {
  const forecast = await getWeatherForecast(portId);

  const riskCounts = forecast.forecast.reduce(
    (counts, weather) => {
      counts[weather.riskLevel]++;
      return counts;
    },
    { safe: 0, warning: 0, danger: 0 }
  );

  return {
    portId,
    totalDays: forecast.forecast.length,
    safeDays: riskCounts.safe,
    warningDays: riskCounts.warning,
    dangerDays: riskCounts.danger,
    overallRisk: riskCounts.danger > 0 ? 'danger' as RiskLevel :
                 riskCounts.warning > 2 ? 'warning' as RiskLevel : 'safe' as RiskLevel
  };
};