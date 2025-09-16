// 船舶數據適配器 - 將不同格式的船舶數據轉換為統一格式

import { PendingVessel } from '@/components/dnd/DragDropScheduler';

// 現有船舶數據格式
export interface WaitingShip {
  id: string;
  vesselCode: string;
  vesselName: string;
  vesselNameEn?: string;
  berthCode: string;
  dimensions: string;
  agent: string;
  purpose: string;
  vesselType: string;
  imo: string;
  cargo: string;
  waitingTime: string;
  priority: 'high' | 'medium' | 'low';
}

// 首頁船舶數據格式
export interface DashboardShip {
  id: number;
  vesselCode: string;
  berthCode: string;
  vesselName: string;
  vesselNameEn: string;
  dimensions: string;
  agent: string;
  eta: string;
  purpose: string;
  vesselType: string;
  route: string;
  imo: string;
  cargoContent: string;
  contractFee: number;
  penaltyFee: number;
}

// 將 WaitingShip 轉換為 PendingVessel
export const waitingShipToPendingVessel = (ship: WaitingShip): PendingVessel => {
  // 從船舶類型和尺寸推斷需求
  const dimensions = ship.dimensions.split(/[mx\/]/);
  const length = parseFloat(dimensions[0]) || 0;
  const tonnage = parseFloat(dimensions[1]) || 0;

  // 根據船舶類型估算作業時間
  const getEstimatedDuration = (vesselType: string, purpose: string): number => {
    if (vesselType.includes('液化天然氣')) {
      return purpose.includes('卸') ? 12 : 8;
    }
    if (vesselType.includes('貨櫃')) {
      return 6;
    }
    if (vesselType.includes('工作船') || vesselType.includes('遊艇')) {
      return 4;
    }
    return 6; // 預設值
  };

  // 根據船舶類型推斷設施需求
  const getSpecialFacilities = (vesselType: string): string[] => {
    const facilities: string[] = [];

    if (vesselType.includes('液化天然氣')) {
      facilities.push('LNG卸載設備', '深水泊位');
    }
    if (vesselType.includes('貨櫃')) {
      facilities.push('貨櫃裝卸設備');
    }
    if (vesselType.includes('工作船')) {
      facilities.push('小型船舶');
    }
    if (vesselType.includes('遊艇')) {
      facilities.push('遊艇服務');
    }

    return facilities;
  };

  return {
    id: ship.id,
    vesselCode: ship.vesselCode,
    vesselName: ship.vesselName,
    vesselNameEn: ship.vesselNameEn,
    dimensions: ship.dimensions,
    agent: ship.agent,
    eta: ship.waitingTime, // 使用等待時間作為ETA的替代
    purpose: ship.purpose,
    vesselType: ship.vesselType,
    imo: ship.imo,
    cargoContent: ship.cargo,
    contractFee: 0, // 中期排程中沒有這些財務數據
    penaltyFee: 0,
    priority: ship.priority,
    estimatedDuration: getEstimatedDuration(ship.vesselType, ship.purpose),
    requirements: {
      minLength: length > 100 ? length * 0.9 : undefined,
      minWidth: length > 200 ? 30 : undefined,
      maxDraft: vesselType.includes('液化天然氣') ? 15 : undefined,
      specialFacilities: getSpecialFacilities(ship.vesselType)
    }
  };
};

// 將首頁船舶數據轉換為 PendingVessel
export const dashboardShipToPendingVessel = (ship: DashboardShip): PendingVessel => {
  // 解析尺寸資訊
  const dimensions = ship.dimensions.split(/[mx\/]/);
  const length = parseFloat(dimensions[0]) || 0;
  const tonnage = parseFloat(dimensions[1]) || 0;

  // 根據船舶類型和貨物推斷優先級
  const getPriority = (vesselType: string, contractFee: number): 'high' | 'medium' | 'low' => {
    if (vesselType.includes('液化天然氣') || contractFee > 5000000) {
      return 'high';
    }
    if (contractFee > 1000000) {
      return 'medium';
    }
    return 'low';
  };

  // 根據船舶類型估算作業時間
  const getEstimatedDuration = (vesselType: string, purpose: string): number => {
    if (vesselType.includes('液化天然氣')) {
      return purpose.includes('卸') ? 12 : 8;
    }
    if (vesselType.includes('貨櫃')) {
      return 6;
    }
    if (vesselType.includes('工作船') || vesselType.includes('遊艇')) {
      return 4;
    }
    return 6;
  };

  // 根據船舶類型推斷設施需求
  const getSpecialFacilities = (vesselType: string): string[] => {
    const facilities: string[] = [];

    if (vesselType.includes('液化天然氣')) {
      facilities.push('LNG卸載設備', '深水泊位');
    }
    if (vesselType.includes('貨櫃')) {
      facilities.push('貨櫃裝卸設備');
    }
    if (vesselType.includes('工作船')) {
      facilities.push('小型船舶');
    }
    if (vesselType.includes('遊艇')) {
      facilities.push('遊艇服務');
    }

    return facilities;
  };

  return {
    id: ship.id.toString(),
    vesselCode: ship.vesselCode,
    vesselName: ship.vesselName,
    vesselNameEn: ship.vesselNameEn || undefined,
    dimensions: ship.dimensions,
    agent: ship.agent,
    eta: ship.eta,
    purpose: ship.purpose,
    vesselType: ship.vesselType,
    imo: ship.imo,
    cargoContent: ship.cargoContent,
    contractFee: ship.contractFee,
    penaltyFee: ship.penaltyFee,
    priority: getPriority(ship.vesselType, ship.contractFee),
    estimatedDuration: getEstimatedDuration(ship.vesselType, ship.purpose),
    requirements: {
      minLength: length > 100 ? length * 0.9 : undefined,
      minWidth: length > 200 ? 30 : undefined,
      maxDraft: vesselType.includes('液化天然氣') ? 15 : undefined,
      specialFacilities: getSpecialFacilities(ship.vesselType)
    }
  };
};

// 批量轉換函數
export const convertWaitingShipsToPendingVessels = (ships: WaitingShip[]): PendingVessel[] => {
  return ships.map(waitingShipToPendingVessel);
};

export const convertDashboardShipsToPendingVessels = (ships: DashboardShip[]): PendingVessel[] => {
  return ships.map(dashboardShipToPendingVessel);
};

// 預設的待分配船舶數據
export const defaultPendingVessels: PendingVessel[] = [
  {
    id: '623989/0013',
    vesselCode: '623989/0013',
    vesselName: '明亮7號',
    vesselNameEn: '',
    dimensions: '14m/20',
    agent: '1017-明亮運輸船業',
    eta: '114/08/18 16:00',
    purpose: '2/空船',
    vesselType: '工作船',
    imo: '#928110',
    cargoContent: '空船作業',
    contractFee: 250000,
    penaltyFee: 50000,
    priority: 'medium',
    estimatedDuration: 4,
    requirements: {
      specialFacilities: ['小型船舶']
    }
  },
  {
    id: '613029/0004',
    vesselCode: '613029/0004',
    vesselName: '斯里達邁',
    vesselNameEn: 'SERI DAMAI',
    dimensions: '293m/115466',
    agent: '1228-經偉船務公司',
    eta: '114/09/02 07:00',
    purpose: '4/卸非兩岸',
    vesselType: '液化天然氣',
    imo: '9896440',
    cargoContent: '液化天然氣 - 115466 噸',
    contractFee: 8500000,
    penaltyFee: 1200000,
    priority: 'high',
    estimatedDuration: 12,
    requirements: {
      minLength: 270,
      minWidth: 30,
      maxDraft: 15,
      specialFacilities: ['LNG卸載設備', '深水泊位']
    }
  },
  {
    id: '502553/0010',
    vesselCode: '502553/0010',
    vesselName: '嫚妮',
    vesselNameEn: 'AMANI',
    dimensions: '288m/102585',
    agent: '1228-經偉船務公司',
    eta: '114/09/06 07:00',
    purpose: '4/卸非兩岸',
    vesselType: '液化天然氣',
    imo: '9661869',
    cargoContent: '液化天然氣 - 102585 噸',
    contractFee: 7800000,
    penaltyFee: 1100000,
    priority: 'high',
    estimatedDuration: 12,
    requirements: {
      minLength: 260,
      minWidth: 30,
      maxDraft: 15,
      specialFacilities: ['LNG卸載設備', '深水泊位']
    }
  },
  {
    id: '291005/0008',
    vesselCode: '291005/0008',
    vesselName: '波克125',
    vesselNameEn: '',
    dimensions: '31m/272',
    agent: '8717-',
    eta: '114/09/10 11:00',
    purpose: '9/修護',
    vesselType: '自用遊艇',
    imo: '',
    cargoContent: '船舶修護',
    contractFee: 150000,
    penaltyFee: 25000,
    priority: 'low',
    estimatedDuration: 6,
    requirements: {
      specialFacilities: ['遊艇維修', '小型船舶']
    }
  }
];

// 驗證船舶數據完整性
export const validatePendingVessel = (vessel: Partial<PendingVessel>): boolean => {
  const required = ['id', 'vesselCode', 'vesselName', 'vesselType', 'priority', 'estimatedDuration'];
  return required.every(field => vessel[field as keyof PendingVessel] !== undefined);
};

// 格式化船舶顯示名稱
export const formatVesselDisplayName = (vessel: PendingVessel): string => {
  if (vessel.vesselNameEn) {
    return `${vessel.vesselName} (${vessel.vesselNameEn})`;
  }
  return vessel.vesselName;
};

// 獲取船舶類型圖標
export const getVesselTypeIcon = (vesselType: string): string => {
  if (vesselType.includes('液化天然氣')) return '🚢';
  if (vesselType.includes('貨櫃')) return '📦';
  if (vesselType.includes('工作船')) return '⚓';
  if (vesselType.includes('遊艇')) return '🛥️';
  return '🚢';
};

// 獲取優先級描述
export const getPriorityDescription = (priority: 'high' | 'medium' | 'low'): string => {
  switch (priority) {
    case 'high': return '高優先級 - 需要優先處理';
    case 'medium': return '中優先級 - 正常處理';
    case 'low': return '低優先級 - 可延後處理';
  }
};