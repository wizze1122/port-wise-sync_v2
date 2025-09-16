# 港口航運排程管理系統設計文檔

## 概述

港口航運排程管理系統是一個基於React + TypeScript的現代化Web應用程序，採用響應式設計和模組化架構。系統提供三層級排程管理（長期/中期/短期），整合天氣預報、人員調度、財務分析等功能，為港口管理者提供全方位的決策支援工具。

## 架構

### 系統架構圖

```mermaid
graph TB
    A[用戶界面層] --> B[業務邏輯層]
    B --> C[數據管理層]
    C --> D[外部服務層]
    
    A --> A1[React Components]
    A --> A2[UI Components]
    A --> A3[Layout Components]
    
    B --> B1[排程管理服務]
    B --> B2[人員管理服務]
    B --> B3[財務分析服務]
    B --> B4[天氣服務]
    
    C --> C1[狀態管理]
    C --> C2[本地存儲]
    C --> C3[數據驗證]
    
    D --> D1[中央氣象局API]
    D --> D2[港口管理系統API]
    D --> D3[人員管理系統API]
```

### 技術棧

- **前端框架**: React 18.3.1 + TypeScript
- **路由管理**: React Router DOM 6.30.1
- **狀態管理**: TanStack Query 5.83.0
- **UI組件庫**: Radix UI + shadcn/ui
- **樣式框架**: Tailwind CSS 3.4.17
- **圖表庫**: Recharts 2.15.4
- **圖標庫**: Lucide React 0.462.0
- **構建工具**: Vite 5.4.19

## 組件和接口

### 核心組件架構

```mermaid
graph TD
    App --> Router
    Router --> ShippingSchedulePage
    Router --> LongTermPage
    Router --> MidTermPage
    Router --> ShortTermPage
    
    ShippingSchedulePage --> ShippingScheduleDashboard
    LongTermPage --> LongTermScheduling
    MidTermPage --> MidTermScheduling
    ShortTermPage --> ShortTermScheduling
    
    ShippingScheduleDashboard --> VesselTable
    ShippingScheduleDashboard --> StatisticsCards
    
    LongTermScheduling --> WeatherForecast
    LongTermScheduling --> GanttChart
    LongTermScheduling --> RiskAnalysis
    
    MidTermScheduling --> BerthStatus
    MidTermScheduling --> DragDropScheduler
    MidTermScheduling --> WeatherOverlay
    
    ShortTermScheduling --> RealTimeMonitor
    ShortTermScheduling --> StaffScheduler
    ShortTermScheduling --> OperationTimeline
```

### 主要組件說明

#### 1. ShippingScheduleDashboard
- **功能**: 系統首頁，提供整體概覽和快速導航
- **主要特性**:
  - 三層級排程快速入口
  - 待安排船舶列表
  - 統計數據展示
  - 通知中心

#### 2. LongTermScheduling
- **功能**: 長期排程管理（3天-1週）
- **主要特性**:
  - 天氣預報載入和顯示
  - 7天甘特圖排程
  - 港口氣象影響預測
  - 財務風險評估

#### 3. MidTermScheduling
- **功能**: 中期排程管理（1天-3天）
- **主要特性**:
  - 泊位即時狀態顯示
  - 拖拉式船舶排程
  - 3天天氣預報
  - 多港口切換

#### 4. ShortTermScheduling
- **功能**: 短期排程管理（24小時內）
- **主要特性**:
  - 即時作業監控
  - 智慧調度中心
  - 24小時甘特圖
  - 風險評估和預警

### 接口設計

#### 船舶數據接口
```typescript
interface Vessel {
  id: string;
  vesselCode: string;
  vesselName: string;
  vesselNameEn?: string;
  berthCode: string;
  dimensions: string;
  agent: string;
  eta: string;
  purpose: string;
  vesselType: string;
  imo: string;
  cargoContent: string;
  contractFee: number;
  penaltyFee: number;
  priority: 'high' | 'medium' | 'low';
  waitingTime?: string;
}
```

#### 泊位狀態接口
```typescript
interface BerthStatus {
  id: string;
  name: string;
  status: 'available' | 'occupied' | 'maintenance';
  currentShip?: string;
  estimatedCompletion?: string;
  portId: 'kaohsiung' | 'taipei' | 'keelung';
}
```

#### 天氣數據接口
```typescript
interface WeatherData {
  date: string;
  weather: 'sunny' | 'cloudy' | 'rainy' | 'windy' | 'stormy';
  temp: string;
  rain: number;
  wind: number;
  visibility: number;
  riskLevel: 'safe' | 'warning' | 'danger';
}
```

#### 排程任務接口
```typescript
interface ScheduleTask {
  id: string;
  vesselId: string;
  vesselName: string;
  berthId: string;
  startTime: number;
  duration: number;
  type: 'arrival' | 'loading' | 'unloading' | 'maintenance' | 'inspection';
  status: 'scheduled' | 'in_progress' | 'completed' | 'conflict';
  assignedStaff?: StaffAssignment[];
}
```

## 數據模型

### 核心數據實體

#### 1. 船舶管理
```typescript
// 船舶基本資訊
class VesselEntity {
  id: string;
  code: string;
  name: string;
  nameEn?: string;
  type: VesselType;
  dimensions: VesselDimensions;
  agent: Agent;
  imo?: string;
  
  // 航次資訊
  voyage: VoyageInfo;
  cargo: CargoInfo;
  schedule: ScheduleInfo;
  
  // 財務資訊
  fees: VesselFees;
  
  // 狀態資訊
  status: VesselStatus;
  priority: Priority;
}

enum VesselType {
  BULK_CARRIER = 'bulk_carrier',
  CONTAINER = 'container',
  LNG_CARRIER = 'lng_carrier',
  WORK_VESSEL = 'work_vessel',
  YACHT = 'yacht'
}
```

#### 2. 泊位管理
```typescript
class BerthEntity {
  id: string;
  name: string;
  portId: string;
  type: BerthType;
  capacity: BerthCapacity;
  facilities: Facility[];
  
  // 當前狀態
  status: BerthStatus;
  currentVessel?: VesselEntity;
  estimatedCompletion?: Date;
  
  // 排程資訊
  schedule: BerthSchedule[];
  maintenance: MaintenanceSchedule[];
}
```

#### 3. 人員管理
```typescript
class StaffEntity {
  id: string;
  name: string;
  type: StaffType;
  shift: ShiftType;
  skills: Skill[];
  
  // 可用性
  isAvailable: boolean;
  currentAssignment?: Assignment;
  
  // 成本資訊
  hourlyRate: number;
  overtimeRate: number;
  
  // 排程資訊
  schedule: StaffSchedule[];
}
```

#### 4. 天氣管理
```typescript
class WeatherEntity {
  date: Date;
  location: Location;
  
  // 基本天氣資訊
  temperature: TemperatureRange;
  humidity: number;
  pressure: number;
  
  // 海象資訊
  windSpeed: number;
  windDirection: number;
  waveHeight: number;
  visibility: number;
  rainfall: number;
  
  // 風險評估
  riskLevel: RiskLevel;
  warnings: WeatherWarning[];
  
  // 對作業的影響
  operationImpact: OperationImpact[];
}
```

### 數據關係圖

```mermaid
erDiagram
    VESSEL ||--o{ SCHEDULE_TASK : has
    VESSEL ||--o{ STAFF_ASSIGNMENT : requires
    VESSEL }o--|| BERTH : assigned_to
    
    BERTH ||--o{ SCHEDULE_TASK : hosts
    BERTH }o--|| PORT : belongs_to
    
    STAFF ||--o{ STAFF_ASSIGNMENT : participates
    STAFF ||--o{ STAFF_SCHEDULE : has
    
    WEATHER ||--o{ WEATHER_IMPACT : affects
    WEATHER_IMPACT }o--|| SCHEDULE_TASK : impacts
    
    SCHEDULE_TASK ||--o{ OPERATION : contains
    OPERATION ||--o{ STAFF_ASSIGNMENT : requires
```

## 錯誤處理

### 錯誤分類和處理策略

#### 1. 網路錯誤
```typescript
class NetworkErrorHandler {
  static handle(error: NetworkError): ErrorResponse {
    switch (error.type) {
      case 'TIMEOUT':
        return {
          message: '請求超時，請檢查網路連線',
          action: 'RETRY',
          retryDelay: 3000
        };
      case 'CONNECTION_FAILED':
        return {
          message: '無法連接到服務器',
          action: 'OFFLINE_MODE',
          fallback: 'USE_CACHED_DATA'
        };
      case 'SERVER_ERROR':
        return {
          message: '服務器暫時無法回應',
          action: 'RETRY_LATER',
          retryDelay: 30000
        };
    }
  }
}
```

#### 2. 數據驗證錯誤
```typescript
class ValidationErrorHandler {
  static validateVessel(vessel: Partial<Vessel>): ValidationResult {
    const errors: ValidationError[] = [];
    
    if (!vessel.vesselCode) {
      errors.push({
        field: 'vesselCode',
        message: '船舶編號不能為空',
        severity: 'ERROR'
      });
    }
    
    if (!vessel.eta || !isValidDate(vessel.eta)) {
      errors.push({
        field: 'eta',
        message: 'ETA格式不正確',
        severity: 'ERROR'
      });
    }
    
    return {
      isValid: errors.length === 0,
      errors
    };
  }
}
```

#### 3. 業務邏輯錯誤
```typescript
class BusinessLogicErrorHandler {
  static handleScheduleConflict(conflict: ScheduleConflict): ConflictResolution {
    return {
      type: 'SCHEDULE_CONFLICT',
      message: `泊位${conflict.berthId}在${conflict.timeSlot}已被佔用`,
      suggestions: [
        '調整到其他可用泊位',
        '延後排程時間',
        '縮短作業時間'
      ],
      autoResolve: conflict.canAutoResolve
    };
  }
  
  static handleStaffShortage(shortage: StaffShortage): StaffingSolution {
    return {
      type: 'STAFF_SHORTAGE',
      message: `${shortage.staffType}人力不足${shortage.shortageCount}人`,
      solutions: [
        '調用備用人員',
        '安排加班',
        '外包作業',
        '調整作業時程'
      ],
      estimatedCost: shortage.estimatedCost
    };
  }
}
```

### 全局錯誤邊界

```typescript
class GlobalErrorBoundary extends React.Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false, error: null };
  }
  
  static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      error: {
        message: error.message,
        stack: error.stack,
        timestamp: new Date().toISOString()
      }
    };
  }
  
  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    // 記錄錯誤到監控系統
    ErrorReportingService.report({
      error,
      errorInfo,
      userAgent: navigator.userAgent,
      url: window.location.href,
      userId: getCurrentUserId()
    });
  }
  
  render() {
    if (this.state.hasError) {
      return <ErrorFallbackComponent error={this.state.error} />;
    }
    
    return this.props.children;
  }
}
```

## 測試策略

### 測試金字塔

```mermaid
graph TD
    A[E2E Tests<br/>端到端測試] --> B[Integration Tests<br/>整合測試]
    B --> C[Unit Tests<br/>單元測試]
    
    A --> A1[用戶流程測試]
    A --> A2[跨頁面功能測試]
    
    B --> B1[組件整合測試]
    B --> B2[API整合測試]
    B --> B3[狀態管理測試]
    
    C --> C1[純函數測試]
    C --> C2[組件單元測試]
    C --> C3[工具函數測試]
```

### 測試分類

#### 1. 單元測試
```typescript
// 工具函數測試
describe('staffUtils', () => {
  describe('getRequiredStaffForVessel', () => {
    it('should return correct staff requirements for LNG vessel', () => {
      const result = getRequiredStaffForVessel('液化天然氣', '液化天然氣', '卸載作業');
      
      expect(result).toEqual({
        vesselType: '液化天然氣',
        cargoType: '液化天然氣',
        operationType: '卸載作業',
        requiredStaff: {
          [StaffType.TALLY_SUPERVISOR]: 2,
          [StaffType.DOCK_SECURITY]: 3,
          [StaffType.TALLY_CLERK_DOCKSIDE]: 1
        },
        duration: 8,
        priority: 'high'
      });
    });
  });
});

// 組件單元測試
describe('VesselTable', () => {
  it('should render vessel list correctly', () => {
    const mockVessels = [
      {
        id: '1',
        vesselName: '測試船舶',
        vesselCode: '123456/0001',
        priority: 'high'
      }
    ];
    
    render(<VesselTable vessels={mockVessels} />);
    
    expect(screen.getByText('測試船舶')).toBeInTheDocument();
    expect(screen.getByText('123456/0001')).toBeInTheDocument();
  });
});
```

#### 2. 整合測試
```typescript
describe('Scheduling Integration', () => {
  it('should handle vessel assignment to berth', async () => {
    const mockVessel = createMockVessel();
    const mockBerth = createMockBerth();
    
    // 模擬拖拉操作
    const result = await assignVesselToBerth(mockVessel.id, mockBerth.id);
    
    expect(result.success).toBe(true);
    expect(result.scheduleTask).toBeDefined();
    expect(result.scheduleTask.vesselId).toBe(mockVessel.id);
    expect(result.scheduleTask.berthId).toBe(mockBerth.id);
  });
  
  it('should detect and handle scheduling conflicts', async () => {
    const vessel1 = createMockVessel();
    const vessel2 = createMockVessel();
    const berth = createMockBerth();
    
    // 先分配第一艘船
    await assignVesselToBerth(vessel1.id, berth.id);
    
    // 嘗試分配第二艘船到同一泊位
    const result = await assignVesselToBerth(vessel2.id, berth.id);
    
    expect(result.success).toBe(false);
    expect(result.error.type).toBe('SCHEDULE_CONFLICT');
  });
});
```

#### 3. 端到端測試
```typescript
describe('Port Scheduling E2E', () => {
  it('should complete full scheduling workflow', async () => {
    // 1. 訪問首頁
    await page.goto('/');
    await expect(page.locator('h1')).toContainText('航運排程儀表板');
    
    // 2. 進入中期排程
    await page.click('[data-testid="mid-term-scheduling"]');
    await expect(page.locator('h1')).toContainText('中期排程協調安排');
    
    // 3. 拖拉船舶到泊位
    const vessel = page.locator('[data-testid="waiting-vessel-1"]');
    const berth = page.locator('[data-testid="berth-2"]');
    
    await vessel.dragTo(berth);
    
    // 4. 驗證排程已創建
    await expect(page.locator('[data-testid="schedule-task"]')).toBeVisible();
    
    // 5. 檢查甘特圖更新
    await expect(page.locator('[data-testid="gantt-chart"]')).toContainText('測試船舶');
  });
});
```

### 測試數據管理

```typescript
// 測試數據工廠
class TestDataFactory {
  static createVessel(overrides: Partial<Vessel> = {}): Vessel {
    return {
      id: faker.string.uuid(),
      vesselCode: faker.string.numeric(6) + '/0001',
      vesselName: faker.company.name() + '號',
      berthCode: faker.helpers.arrayElement(['8201', '8807', '9號碼頭']),
      dimensions: `${faker.number.int({min: 50, max: 300})}m/${faker.number.int({min: 1000, max: 120000})}`,
      agent: faker.company.name(),
      eta: faker.date.future().toISOString(),
      purpose: faker.helpers.arrayElement(['4/卸非兩岸', '2/空船', '9/修護']),
      vesselType: faker.helpers.arrayElement(['液化天然氣', '工作船', '貨櫃船']),
      imo: faker.string.numeric(7),
      cargoContent: faker.commerce.product(),
      contractFee: faker.number.int({min: 50000, max: 10000000}),
      penaltyFee: faker.number.int({min: 10000, max: 2000000}),
      priority: faker.helpers.arrayElement(['high', 'medium', 'low']),
      ...overrides
    };
  }
  
  static createBerth(overrides: Partial<BerthStatus> = {}): BerthStatus {
    return {
      id: faker.string.uuid(),
      name: `泊位${faker.number.int({min: 1, max: 10})}號`,
      status: faker.helpers.arrayElement(['available', 'occupied', 'maintenance']),
      ...overrides
    };
  }
}
```

### 性能測試

```typescript
describe('Performance Tests', () => {
  it('should render large vessel list within acceptable time', async () => {
    const largeVesselList = Array.from({length: 1000}, () => TestDataFactory.createVessel());
    
    const startTime = performance.now();
    render(<VesselTable vessels={largeVesselList} />);
    const endTime = performance.now();
    
    const renderTime = endTime - startTime;
    expect(renderTime).toBeLessThan(1000); // 應在1秒內完成渲染
  });
  
  it('should handle frequent schedule updates efficiently', async () => {
    const scheduleUpdates = Array.from({length: 100}, () => ({
      vesselId: faker.string.uuid(),
      berthId: faker.string.uuid(),
      startTime: faker.number.int({min: 6, max: 23}),
      duration: faker.number.int({min: 1, max: 8})
    }));
    
    const startTime = performance.now();
    
    for (const update of scheduleUpdates) {
      await updateSchedule(update);
    }
    
    const endTime = performance.now();
    const totalTime = endTime - startTime;
    
    expect(totalTime).toBeLessThan(5000); // 100次更新應在5秒內完成
  });
});
```