# 🌊 港口排程協調管理系統 (Port-wise Sync)

智能化港口船舶排程與泊位管理系統，支援短期、中期、長期排程規劃及風險評估。

## 📋 專案簡介

港口排程協調管理系統是一個現代化的港口管理解決方案，整合了船舶排程、泊位分配、天氣風險評估和財務分析功能。系統提供直觀的甘特圖視覺化介面，協助港口管理人員進行高效的決策規劃。

## ✨ 核心功能

### 🚢 船舶排程管理
- **短期排程** (24小時內) - 即時排程調整與智能衝突檢測
- **中期排程** (24-72小時) - 協調安排與優化配置
- **長期排程** (7天以上) - 戰略性規劃與資源預配

### ⚓ 泊位管理系統
- 即時泊位狀態監控
- 智能泊位分配演算法
- 拖拉操作的視覺化泊位指派
- 支援高雄港、基隆港、台中港等多港口

### 🌤️ 天氣風險評估
- 72小時天氣預報整合
- 智能風險等級分析 (安全/警告/危險)
- 天氣事件對作業影響預測
- 自動排程調整建議

### 💰 財務風險分析
- 延滯成本評估與預測
- 收益趨勢分析圖表
- 風險緩解策略建議
- 多情境財務影響模擬

### 👥 人員管理
- 作業人員排程甘特圖
- 時間軸人力配置
- 與泊位作業同步協調

## 🏗️ 技術架構

### 前端技術棧
- **React 18** - 現代化前端框架
- **TypeScript** - 型別安全的開發體驗
- **Vite** - 快速建構工具
- **Tailwind CSS** - 實用優先的CSS框架
- **shadcn/ui** - 高品質UI組件庫

### 主要依賴
- **React Router** - 單頁應用路由管理
- **Lucide React** - 美觀的圖示庫
- **Recharts** - 數據視覺化圖表
- **React Hook Form** - 表單狀態管理
- **Date-fns** - 日期時間處理
- **React Query** - 服務端狀態管理

## 🚀 快速開始

### 環境要求
- Node.js 18+
- npm 或 yarn

### 安裝步驟

```bash
# 1. 克隆專案
git clone <YOUR_REPOSITORY_URL>
cd port-wise-sync-main

# 2. 安裝依賴
npm install

# 3. 啟動開發服務器
npm run dev

# 4. 開啟瀏覽器訪問
# http://localhost:8080
```

### 可用指令

```bash
# 開發模式
npm run dev

# 產品構建
npm run build

# 開發模式構建
npm run build:dev

# 程式碼檢查
npm run lint

# 預覽構建結果
npm run preview
```

## 📁 專案結構

```
src/
├── components/
│   ├── port/                 # 港口相關組件
│   │   ├── ShortTermScheduling.tsx    # 短期排程
│   │   ├── MidTermScheduling.tsx      # 中期排程
│   │   ├── LongTermScheduling.tsx     # 長期排程
│   │   ├── BerthStatusCard.tsx        # 泊位狀態卡片
│   │   └── PortRealtimeInfo.tsx       # 港口即時資訊
│   ├── scheduling/           # 排程相關組件
│   │   └── GanttChart.tsx             # 甘特圖組件
│   ├── weather/             # 天氣相關組件
│   │   ├── WeatherDashboard.tsx       # 天氣儀表板
│   │   ├── WeatherForecastCard.tsx    # 天氣預報卡片
│   │   └── WeatherAlert.tsx           # 天氣警報
│   ├── financial/           # 財務相關組件
│   │   ├── FinancialDashboard.tsx     # 財務儀表板
│   │   └── RiskAssessment.tsx         # 風險評估
│   ├── staff/               # 人員管理組件
│   │   └── StaffManagement.tsx        # 人員管理
│   └── ui/                  # 基礎UI組件 (shadcn/ui)
├── pages/                   # 頁面組件
│   ├── ShortTermPage.tsx             # 短期排程頁面
│   ├── MidTermPage.tsx               # 中期排程頁面
│   └── LongTermPage.tsx              # 長期排程頁面
├── lib/                     # 工具庫
├── hooks/                   # 自定義Hook
└── types/                   # TypeScript類型定義
```

## 🎯 主要頁面功能

### 短期排程頁面
- 24小時內船舶作業排程
- 智能天氣衝突檢測
- 即時排程調整與重新安排
- 人員配置甘特圖
- 發布指令與狀態更新

### 中期排程頁面
- 3天期間(9/11-9/13)船舶協調
- 6艘船舶排程管理 (明亮7號、斯里達邁、嫚妮、高威、海洋之星、龍騰號)
- 裝載/卸載作業規劃
- 財務風險評估與延滯分析
- 72小時天氣風險趨勢

### 長期排程頁面
- 7天期間戰略性規劃
- 4艘主要船舶長期排程
- 延滯相關財務分析
- 收益成本趨勢預測
- 風險緩解建議

## 🔧 開發特色

### 響應式設計
- 支援桌面、平板、手機多尺寸適配
- 現代化的漸層背景與毛玻璃效果
- 深色主題與藍色系配色方案

### 交互體驗
- 拖拉操作的直觀船舶分配
- 懸停效果與狀態反饋
- 平滑的動畫過渡效果
- Toast通知系統

### 數據視覺化
- SVG繪製的趨勢圖表
- 多色彩編碼的風險等級顯示
- 甘特圖時間軸視覺化
- 即時數據更新與狀態同步

## 🛠️ 自定義與擴展

### 新增港口
在 `lib/berth-management.ts` 中新增港口配置

### 客製化主題
修改 `tailwind.config.js` 中的顏色配置

### 新增排程類型
擴展 `types/` 目錄中的TypeScript介面定義

## 📈 效能優化

- React 18並發特性
- 組件懶加載
- 圖片優化與快取
- Bundle分割優化

## 🤝 貢獻指南

歡迎提交Issue和Pull Request來改進此專案！

## 📄 授權

此專案採用 MIT 授權條款。

---

🌊 **港口排程協調管理系統** - 讓港口管理更智能、更高效！# port-wise-sync-main
# port-wise-sync
# port-wise-sync_v2
