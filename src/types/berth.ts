// 泊位狀態管理系統類型定義

export type BerthStatus = 'available' | 'occupied' | 'maintenance';
export type PortId = 'kaohsiung' | 'taipei' | 'keelung';

// 泊位基本資訊接口
export interface BerthInfo {
  id: string;
  name: string;
  portId: PortId;
  status: BerthStatus;
  currentShip?: string;
  currentShipId?: string;
  estimatedCompletion?: string;
  capacity?: {
    maxLength: number;
    maxWidth: number;
    maxDraft: number;
    maxTonnage: number;
  };
  facilities?: string[];
  lastUpdated?: string;
}

// 港口配置接口
export interface PortConfig {
  id: PortId;
  name: string;
  nameEn: string;
  berths: BerthInfo[];
  location: {
    lat: number;
    lng: number;
  };
  imageUrl?: string;
  totalBerths: number;
  availableBerths: number;
  occupiedBerths: number;
  maintenanceBerths: number;
}

// 泊位使用歷史記錄
export interface BerthUsageRecord {
  id: string;
  berthId: string;
  vesselId: string;
  vesselName: string;
  startTime: string;
  endTime?: string;
  operationType: 'arrival' | 'loading' | 'unloading' | 'maintenance' | 'inspection';
  status: 'scheduled' | 'in_progress' | 'completed' | 'cancelled';
}

// 泊位狀態統計
export interface BerthStatistics {
  portId: PortId;
  totalBerths: number;
  available: number;
  occupied: number;
  maintenance: number;
  utilizationRate: number;
  averageOccupancyTime: number;
  lastUpdated: string;
}

// 泊位操作接口
export interface BerthOperation {
  assignVesselToBerth: (vesselId: string, berthId: string) => Promise<{ success: boolean; error?: string }>;
  releaseBerth: (berthId: string) => Promise<{ success: boolean; error?: string }>;
  setBerthMaintenance: (berthId: string, estimatedCompletion: string) => Promise<{ success: boolean; error?: string }>;
  updateBerthStatus: (berthId: string, status: BerthStatus) => Promise<{ success: boolean; error?: string }>;
}