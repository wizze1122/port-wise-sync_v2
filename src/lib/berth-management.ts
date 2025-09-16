// 泊位狀態管理邏輯

import { BerthInfo, PortConfig, PortId, BerthStatus, BerthStatistics } from '@/types/berth';

// 模擬泊位數據
export const mockBerthData: Record<PortId, PortConfig> = {
  kaohsiung: {
    id: 'kaohsiung',
    name: '高雄港',
    nameEn: 'Kaohsiung Port',
    location: { lat: 22.6163, lng: 120.2999 },
    imageUrl: '/port.png',
    totalBerths: 12,
    availableBerths: 0,
    occupiedBerths: 0,
    maintenanceBerths: 0,
    berths: [
      {
        id: 'kh-8201',
        name: '8201號泊位',
        portId: 'kaohsiung',
        status: 'occupied',
        currentShip: '斯里達邁 (SERI DAMAI)',
        currentShipId: '613029/0004',
        estimatedCompletion: '114/09/05 15:00',
        capacity: {
          maxLength: 300,
          maxWidth: 50,
          maxDraft: 15,
          maxTonnage: 120000
        },
        facilities: ['LNG卸載設備', '深水泊位', '24小時作業']
      },
      {
        id: 'kh-8202',
        name: '8202號泊位',
        portId: 'kaohsiung',
        status: 'available',
        capacity: {
          maxLength: 280,
          maxWidth: 45,
          maxDraft: 14,
          maxTonnage: 100000
        },
        facilities: ['LNG卸載設備', '深水泊位']
      },
      {
        id: 'kh-8203',
        name: '8203號泊位',
        portId: 'kaohsiung',
        status: 'maintenance',
        estimatedCompletion: '114/09/15 08:00',
        capacity: {
          maxLength: 250,
          maxWidth: 40,
          maxDraft: 12,
          maxTonnage: 80000
        },
        facilities: ['貨櫃裝卸設備', '倉庫設施']
      },
      {
        id: 'kh-9001',
        name: '9號碼頭',
        portId: 'kaohsiung',
        status: 'occupied',
        currentShip: '波克125',
        currentShipId: '291005/0008',
        estimatedCompletion: '114/09/12 16:00',
        capacity: {
          maxLength: 50,
          maxWidth: 15,
          maxDraft: 5,
          maxTonnage: 500
        },
        facilities: ['遊艇維修', '小型船舶']
      },
      {
        id: 'kh-dock-area',
        name: '碼頭區',
        portId: 'kaohsiung',
        status: 'available',
        capacity: {
          maxLength: 30,
          maxWidth: 10,
          maxDraft: 3,
          maxTonnage: 100
        },
        facilities: ['觀光船泊位', '短期停靠']
      }
    ]
  },
  taipei: {
    id: 'taipei',
    name: '台北港',
    nameEn: 'Taipei Port',
    location: { lat: 25.1776, lng: 121.3951 },
    imageUrl: '/port_taipei.png',
    totalBerths: 8,
    availableBerths: 0,
    occupiedBerths: 0,
    maintenanceBerths: 0,
    berths: [
      {
        id: 'tp-b001',
        name: 'B1號泊位',
        portId: 'taipei',
        status: 'available',
        capacity: {
          maxLength: 200,
          maxWidth: 35,
          maxDraft: 12,
          maxTonnage: 50000
        },
        facilities: ['貨櫃裝卸', '倉儲設施']
      },
      {
        id: 'tp-b002',
        name: 'B2號泊位',
        portId: 'taipei',
        status: 'occupied',
        currentShip: '台北快輪',
        estimatedCompletion: '114/09/10 14:00',
        capacity: {
          maxLength: 180,
          maxWidth: 30,
          maxDraft: 10,
          maxTonnage: 40000
        },
        facilities: ['客運服務', '貨運裝卸']
      },
      {
        id: 'tp-marina',
        name: '遊艇港',
        portId: 'taipei',
        status: 'occupied',
        currentShip: '好帆 (HOW FUN)',
        currentShipId: '292206/0001',
        estimatedCompletion: '114/09/02 18:00',
        capacity: {
          maxLength: 25,
          maxWidth: 8,
          maxDraft: 3,
          maxTonnage: 50
        },
        facilities: ['遊艇服務', '觀光設施']
      }
    ]
  },
  keelung: {
    id: 'keelung',
    name: '基隆港',
    nameEn: 'Keelung Port',
    location: { lat: 25.1350, lng: 121.7336 },
    imageUrl: '/port_g.png',
    totalBerths: 10,
    availableBerths: 0,
    occupiedBerths: 0,
    maintenanceBerths: 0,
    berths: [
      {
        id: 'kl-east1',
        name: '東岸碼頭1號',
        portId: 'keelung',
        status: 'available',
        capacity: {
          maxLength: 220,
          maxWidth: 40,
          maxDraft: 13,
          maxTonnage: 60000
        },
        facilities: ['貨櫃裝卸', '冷凍倉庫']
      },
      {
        id: 'kl-west2',
        name: '西岸碼頭2號',
        portId: 'keelung',
        status: 'maintenance',
        estimatedCompletion: '114/09/20 10:00',
        capacity: {
          maxLength: 180,
          maxWidth: 32,
          maxDraft: 11,
          maxTonnage: 45000
        },
        facilities: ['散裝貨裝卸', '倉儲設施']
      },
      {
        id: 'kl-passenger',
        name: '客運碼頭',
        portId: 'keelung',
        status: 'occupied',
        currentShip: '麗星郵輪',
        estimatedCompletion: '114/09/08 20:00',
        capacity: {
          maxLength: 250,
          maxWidth: 35,
          maxDraft: 9,
          maxTonnage: 70000
        },
        facilities: ['旅客服務', '大型郵輪']
      }
    ]
  }
};

// 計算港口統計數據
export const calculatePortStatistics = (portId: PortId): BerthStatistics => {
  const port = mockBerthData[portId];
  const available = port.berths.filter(b => b.status === 'available').length;
  const occupied = port.berths.filter(b => b.status === 'occupied').length;
  const maintenance = port.berths.filter(b => b.status === 'maintenance').length;

  return {
    portId,
    totalBerths: port.berths.length,
    available,
    occupied,
    maintenance,
    utilizationRate: (occupied / port.berths.length) * 100,
    averageOccupancyTime: 12, // 模擬數據：平均12小時
    lastUpdated: new Date().toISOString()
  };
};

// 更新泊位狀態
export const updateBerthStatus = async (
  berthId: string,
  status: BerthStatus,
  additionalData?: {
    currentShip?: string;
    currentShipId?: string;
    estimatedCompletion?: string;
  }
): Promise<{ success: boolean; error?: string }> => {
  try {
    // 在實際應用中，這裡會是API調用
    // 目前先更新本地數據
    for (const portId of Object.keys(mockBerthData) as PortId[]) {
      const berth = mockBerthData[portId].berths.find(b => b.id === berthId);
      if (berth) {
        berth.status = status;
        berth.lastUpdated = new Date().toISOString();

        if (additionalData) {
          if (additionalData.currentShip !== undefined) {
            berth.currentShip = additionalData.currentShip;
          }
          if (additionalData.currentShipId !== undefined) {
            berth.currentShipId = additionalData.currentShipId;
          }
          if (additionalData.estimatedCompletion !== undefined) {
            berth.estimatedCompletion = additionalData.estimatedCompletion;
          }
        }

        // 如果設為可用狀態，清除當前船舶信息
        if (status === 'available') {
          berth.currentShip = undefined;
          berth.currentShipId = undefined;
          berth.estimatedCompletion = undefined;
        }

        return { success: true };
      }
    }

    return { success: false, error: '找不到指定的泊位' };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : '更新泊位狀態失敗'
    };
  }
};

// 分配船舶到泊位
export const assignVesselToBerth = async (
  vesselId: string,
  vesselName: string,
  berthId: string,
  estimatedDuration: number = 8 // 預設8小時
): Promise<{ success: boolean; error?: string }> => {
  try {
    // 檢查泊位是否可用
    let targetBerth: BerthInfo | undefined;
    for (const portId of Object.keys(mockBerthData) as PortId[]) {
      targetBerth = mockBerthData[portId].berths.find(b => b.id === berthId);
      if (targetBerth) break;
    }

    if (!targetBerth) {
      return { success: false, error: '找不到指定的泊位' };
    }

    if (targetBerth.status !== 'available') {
      return { success: false, error: '泊位當前不可用' };
    }

    // 計算預計完成時間
    const estimatedCompletion = new Date(Date.now() + estimatedDuration * 60 * 60 * 1000);
    const completionString = `${estimatedCompletion.getFullYear() - 1911}/${String(estimatedCompletion.getMonth() + 1).padStart(2, '0')}/${String(estimatedCompletion.getDate()).padStart(2, '0')} ${String(estimatedCompletion.getHours()).padStart(2, '0')}:${String(estimatedCompletion.getMinutes()).padStart(2, '0')}`;

    // 更新泊位狀態
    return await updateBerthStatus(berthId, 'occupied', {
      currentShip: vesselName,
      currentShipId: vesselId,
      estimatedCompletion: completionString
    });

  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : '分配船舶到泊位失敗'
    };
  }
};

// 釋放泊位
export const releaseBerth = async (berthId: string): Promise<{ success: boolean; error?: string }> => {
  return await updateBerthStatus(berthId, 'available');
};

// 設置泊位維護
export const setBerthMaintenance = async (
  berthId: string,
  estimatedCompletion: string
): Promise<{ success: boolean; error?: string }> => {
  return await updateBerthStatus(berthId, 'maintenance', {
    estimatedCompletion,
    currentShip: undefined,
    currentShipId: undefined
  });
};

// 獲取指定港口的泊位列表
export const getBerthsByPort = (portId: PortId): BerthInfo[] => {
  return mockBerthData[portId]?.berths || [];
};

// 獲取港口配置
export const getPortConfig = (portId: PortId): PortConfig | undefined => {
  return mockBerthData[portId];
};

// 搜索可用泊位
export const findAvailableBerths = (
  portId?: PortId,
  minLength?: number,
  minTonnage?: number
): BerthInfo[] => {
  let berths: BerthInfo[] = [];

  if (portId) {
    berths = getBerthsByPort(portId);
  } else {
    // 搜索所有港口
    berths = Object.values(mockBerthData).flatMap(port => port.berths);
  }

  return berths.filter(berth => {
    if (berth.status !== 'available') return false;
    if (minLength && berth.capacity && berth.capacity.maxLength < minLength) return false;
    if (minTonnage && berth.capacity && berth.capacity.maxTonnage < minTonnage) return false;
    return true;
  });
};