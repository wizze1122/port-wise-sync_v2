// 天氣預報系統類型定義

export type WeatherCondition = 'sunny' | 'cloudy' | 'rainy' | 'windy' | 'stormy';
export type RiskLevel = 'safe' | 'warning' | 'danger';
export type SpecialWeatherEvent = 'front' | 'monsoon' | 'thunderstorm' | 'typhoon' | 'fog';

// 基本天氣數據接口
export interface WeatherData {
  date: string;
  weather: WeatherCondition;
  temperature: {
    min: number;
    max: number;
    current: number;
  };
  humidity: number;
  pressure: number;
  rainfall: number;
  wind: {
    speed: number;
    direction: number;
    gust?: number;
  };
  visibility: number;
  riskLevel: RiskLevel;
  specialEvents?: SpecialWeatherEvent[];
}

// 港口天氣影響評估
export interface WeatherImpact {
  date: string;
  portId: string;
  operationSafety: {
    loading: boolean;
    unloading: boolean;
    berthing: boolean;
    pilotage: boolean;
  };
  restrictions: string[];
  recommendations: string[];
  estimatedDelay?: number; // 預估延誤小時數
}

// 天氣警報接口
export interface WeatherAlert {
  id: string;
  type: SpecialWeatherEvent;
  severity: RiskLevel;
  startTime: string;
  endTime?: string;
  affectedPorts: string[];
  description: string;
  recommendations: string[];
}

// 天氣容許值設定
export interface WeatherThresholds {
  maxWindSpeed: number;      // 最大風速 (m/s)
  maxRainfall: number;       // 最大降雨量 (mm/h)
  minVisibility: number;     // 最低能見度 (km)
  maxWaveHeight: number;     // 最大浪高 (m)
  maxGustSpeed: number;      // 最大陣風速度 (m/s)
}

// 7天天氣預報
export interface WeatherForecast {
  location: {
    name: string;
    portId: string;
    coordinates: {
      lat: number;
      lng: number;
    };
  };
  forecast: WeatherData[];
  alerts: WeatherAlert[];
  lastUpdated: string;
  dataSource: string;
}

// 海象資訊
export interface MarineCondition {
  waveHeight: number;
  wavePeriod: number;
  waveDirection: number;
  tideLevel: number;
  tidalRange: number;
  seaTemperature: number;
  visibility: number;
}

// 完整天氣資訊（包含海象）
export interface ComprehensiveWeather extends WeatherData {
  marine: MarineCondition;
  impact: WeatherImpact;
  uvIndex?: number;
  airQuality?: {
    aqi: number;
    pm25: number;
    description: string;
  };
}

// 天氣API回應接口
export interface WeatherApiResponse {
  success: boolean;
  data?: WeatherForecast;
  error?: string;
  timestamp: string;
}

// 天氣服務配置
export interface WeatherServiceConfig {
  apiKey?: string;
  baseUrl: string;
  updateInterval: number; // 更新間隔（分鐘）
  cacheTimeout: number;   // 緩存超時（分鐘）
  retryAttempts: number;
  enableAlerts: boolean;
}