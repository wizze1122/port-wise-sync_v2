// 人員管理服務

import {
  StaffType,
  StaffMember,
  StaffRequirement,
  StaffAssignment,
  StaffConflict,
  StaffSchedule,
  ShiftType,
  SkillLevel,
  StaffPerformance,
  WorkloadAnalysis
} from '@/types/staff';

// 船舶類型與人員需求映射表
const VESSEL_STAFF_REQUIREMENTS: Record<string, StaffRequirement> = {
  '液化天然氣-卸載作業': {
    vesselType: '液化天然氣',
    cargoType: '液化天然氣',
    operationType: '卸載作業',
    requiredStaff: {
      [StaffType.TALLY_SUPERVISOR]: 2,
      [StaffType.DOCK_SECURITY]: 3,
      [StaffType.TALLY_CLERK_DOCKSIDE]: 1,
      [StaffType.CRANE_OPERATOR]: 0,
      [StaffType.TALLY_CLERK_SHIPSIDE]: 0,
      [StaffType.LASHING_WORKER]: 0,
      [StaffType.DOCK_MAN]: 2
    },
    duration: 8,
    priority: 'high',
    specialRequirements: ['LNG安全認證', '危險品處理認證']
  },
  '液化天然氣-裝載作業': {
    vesselType: '液化天然氣',
    cargoType: '液化天然氣',
    operationType: '裝載作業',
    requiredStaff: {
      [StaffType.TALLY_SUPERVISOR]: 2,
      [StaffType.DOCK_SECURITY]: 2,
      [StaffType.TALLY_CLERK_DOCKSIDE]: 1,
      [StaffType.CRANE_OPERATOR]: 0,
      [StaffType.TALLY_CLERK_SHIPSIDE]: 1,
      [StaffType.LASHING_WORKER]: 0,
      [StaffType.DOCK_MAN]: 2
    },
    duration: 6,
    priority: 'high',
    specialRequirements: ['LNG安全認證']
  },
  '貨櫃船-卸載作業': {
    vesselType: '貨櫃船',
    cargoType: '貨櫃',
    operationType: '卸載作業',
    requiredStaff: {
      [StaffType.CRANE_OPERATOR]: 3,
      [StaffType.TALLY_SUPERVISOR]: 1,
      [StaffType.TALLY_CLERK_DOCKSIDE]: 2,
      [StaffType.TALLY_CLERK_SHIPSIDE]: 1,
      [StaffType.LASHING_WORKER]: 4,
      [StaffType.DOCK_SECURITY]: 1,
      [StaffType.DOCK_MAN]: 6
    },
    duration: 12,
    priority: 'medium'
  },
  '貨櫃船-裝載作業': {
    vesselType: '貨櫃船',
    cargoType: '貨櫃',
    operationType: '裝載作業',
    requiredStaff: {
      [StaffType.CRANE_OPERATOR]: 3,
      [StaffType.TALLY_SUPERVISOR]: 1,
      [StaffType.TALLY_CLERK_DOCKSIDE]: 2,
      [StaffType.LASHING_WORKER]: 4,
      [StaffType.DOCK_SECURITY]: 1,
      [StaffType.DOCK_MAN]: 6,
      [StaffType.TALLY_CLERK_SHIPSIDE]: 0
    },
    duration: 10,
    priority: 'medium'
  },
  '工作船-維修作業': {
    vesselType: '工作船',
    cargoType: '維修設備',
    operationType: '維修作業',
    requiredStaff: {
      [StaffType.DOCK_SECURITY]: 1,
      [StaffType.DOCK_MAN]: 2,
      [StaffType.TALLY_SUPERVISOR]: 0,
      [StaffType.CRANE_OPERATOR]: 0,
      [StaffType.TALLY_CLERK_DOCKSIDE]: 0,
      [StaffType.TALLY_CLERK_SHIPSIDE]: 0,
      [StaffType.LASHING_WORKER]: 0
    },
    duration: 4,
    priority: 'low'
  },
  '遊艇-維修作業': {
    vesselType: '遊艇',
    cargoType: '無',
    operationType: '維修作業',
    requiredStaff: {
      [StaffType.DOCK_MAN]: 2,
      [StaffType.DOCK_SECURITY]: 1,
      [StaffType.TALLY_SUPERVISOR]: 0,
      [StaffType.CRANE_OPERATOR]: 0,
      [StaffType.TALLY_CLERK_DOCKSIDE]: 0,
      [StaffType.TALLY_CLERK_SHIPSIDE]: 0,
      [StaffType.LASHING_WORKER]: 0
    },
    duration: 6,
    priority: 'low'
  }
};

// 模擬人員數據
const mockStaffMembers: StaffMember[] = [
  // 吊車司機
  ...Array.from({ length: 8 }, (_, i) => ({
    id: `crane-${i + 1}`,
    name: `吊車司機${i + 1}號`,
    employeeId: `CR${String(i + 1).padStart(3, '0')}`,
    type: StaffType.CRANE_OPERATOR,
    shift: ['day', 'night', 'swing'][i % 3] as ShiftType,
    skillLevel: [SkillLevel.INTERMEDIATE, SkillLevel.ADVANCED, SkillLevel.EXPERT][Math.floor(i / 3)] || SkillLevel.INTERMEDIATE,
    certifications: ['吊車操作證', '重機械操作證'],
    isAvailable: Math.random() > 0.2,
    hourlyRate: 800 + i * 50,
    overtimeRate: 1200 + i * 75,
    efficiency: 75 + Math.floor(Math.random() * 20),
    lastUpdated: new Date().toISOString()
  })),

  // 理貨領班
  ...Array.from({ length: 4 }, (_, i) => ({
    id: `supervisor-${i + 1}`,
    name: `理貨領班${i + 1}號`,
    employeeId: `TS${String(i + 1).padStart(3, '0')}`,
    type: StaffType.TALLY_SUPERVISOR,
    shift: ['day', 'night'][i % 2] as ShiftType,
    skillLevel: [SkillLevel.ADVANCED, SkillLevel.EXPERT][i % 2],
    certifications: ['理貨主管證', '港務管理證', 'LNG安全認證'],
    isAvailable: Math.random() > 0.1,
    hourlyRate: 1200 + i * 100,
    overtimeRate: 1800 + i * 150,
    efficiency: 85 + Math.floor(Math.random() * 10),
    lastUpdated: new Date().toISOString()
  })),

  // 理貨人員（船邊）
  ...Array.from({ length: 6 }, (_, i) => ({
    id: `clerk-dock-${i + 1}`,
    name: `理貨員(船邊)${i + 1}號`,
    employeeId: `CD${String(i + 1).padStart(3, '0')}`,
    type: StaffType.TALLY_CLERK_DOCKSIDE,
    shift: ['day', 'night', 'swing'][i % 3] as ShiftType,
    skillLevel: [SkillLevel.INTERMEDIATE, SkillLevel.ADVANCED][i % 2],
    certifications: ['理貨證', 'LNG安全認證'],
    isAvailable: Math.random() > 0.15,
    hourlyRate: 600 + i * 50,
    overtimeRate: 900 + i * 75,
    efficiency: 70 + Math.floor(Math.random() * 25),
    lastUpdated: new Date().toISOString()
  })),

  // 理貨人員（船上）
  ...Array.from({ length: 4 }, (_, i) => ({
    id: `clerk-ship-${i + 1}`,
    name: `理貨員(船上)${i + 1}號`,
    employeeId: `CS${String(i + 1).padStart(3, '0')}`,
    type: StaffType.TALLY_CLERK_SHIPSIDE,
    shift: ['day', 'night'][i % 2] as ShiftType,
    skillLevel: [SkillLevel.INTERMEDIATE, SkillLevel.ADVANCED][i % 2],
    certifications: ['理貨證', '船舶安全證'],
    isAvailable: Math.random() > 0.2,
    hourlyRate: 650 + i * 50,
    overtimeRate: 975 + i * 75,
    efficiency: 75 + Math.floor(Math.random() * 20),
    lastUpdated: new Date().toISOString()
  })),

  // Lashing工人
  ...Array.from({ length: 10 }, (_, i) => ({
    id: `lashing-${i + 1}`,
    name: `Lashing工人${i + 1}號`,
    employeeId: `LW${String(i + 1).padStart(3, '0')}`,
    type: StaffType.LASHING_WORKER,
    shift: ['day', 'night', 'swing'][i % 3] as ShiftType,
    skillLevel: [SkillLevel.BEGINNER, SkillLevel.INTERMEDIATE, SkillLevel.ADVANCED][i % 3],
    certifications: ['繫固作業證', '高空作業證'],
    isAvailable: Math.random() > 0.25,
    hourlyRate: 500 + i * 30,
    overtimeRate: 750 + i * 45,
    efficiency: 65 + Math.floor(Math.random() * 25),
    lastUpdated: new Date().toISOString()
  })),

  // Dock Security
  ...Array.from({ length: 8 }, (_, i) => ({
    id: `security-${i + 1}`,
    name: `港區警衛${i + 1}號`,
    employeeId: `DS${String(i + 1).padStart(3, '0')}`,
    type: StaffType.DOCK_SECURITY,
    shift: ['day', 'night', 'swing'][i % 3] as ShiftType,
    skillLevel: [SkillLevel.INTERMEDIATE, SkillLevel.ADVANCED][i % 2],
    certifications: ['保安證', 'LNG安全認證', '危險品處理認證'],
    isAvailable: Math.random() > 0.1,
    hourlyRate: 550 + i * 40,
    overtimeRate: 825 + i * 60,
    efficiency: 80 + Math.floor(Math.random() * 15),
    lastUpdated: new Date().toISOString()
  })),

  // Dock Man
  ...Array.from({ length: 15 }, (_, i) => ({
    id: `dock-man-${i + 1}`,
    name: `碼頭工人${i + 1}號`,
    employeeId: `DM${String(i + 1).padStart(3, '0')}`,
    type: StaffType.DOCK_MAN,
    shift: ['day', 'night', 'swing'][i % 3] as ShiftType,
    skillLevel: [SkillLevel.BEGINNER, SkillLevel.INTERMEDIATE, SkillLevel.ADVANCED][i % 3],
    certifications: ['碼頭作業證'],
    isAvailable: Math.random() > 0.3,
    hourlyRate: 450 + i * 25,
    overtimeRate: 675 + i * 37.5,
    efficiency: 60 + Math.floor(Math.random() * 30),
    lastUpdated: new Date().toISOString()
  }))
];

// 獲取船舶人員需求
export const getRequiredStaffForVessel = (
  vesselType: string,
  cargoType: string,
  operationType: string
): StaffRequirement | null => {
  const key = `${vesselType}-${operationType}`;
  return VESSEL_STAFF_REQUIREMENTS[key] || null;
};

// 推斷作業類型
export const inferOperationType = (purpose: string, vesselType: string): string => {
  if (purpose.includes('卸') || purpose.includes('unload')) {
    return '卸載作業';
  }
  if (purpose.includes('裝') || purpose.includes('load')) {
    return '裝載作業';
  }
  if (purpose.includes('修') || purpose.includes('維') || purpose.includes('repair') || purpose.includes('maintenance')) {
    return '維修作業';
  }
  if (purpose.includes('檢') || purpose.includes('inspection')) {
    return '檢驗作業';
  }

  // 根據船舶類型推斷
  if (vesselType.includes('液化天然氣')) {
    return purpose.includes('空船') ? '檢驗作業' : '卸載作業';
  }
  if (vesselType.includes('貨櫃')) {
    return '卸載作業';
  }
  if (vesselType.includes('工作船') || vesselType.includes('遊艇')) {
    return '維修作業';
  }

  return '卸載作業'; // 默認
};

// 獲取可用人員
export const getAvailableStaff = (
  staffType?: StaffType,
  shift?: ShiftType,
  startTime?: string,
  duration?: number
): StaffMember[] => {
  let filteredStaff = mockStaffMembers.filter(staff => staff.isAvailable);

  if (staffType) {
    filteredStaff = filteredStaff.filter(staff => staff.type === staffType);
  }

  if (shift) {
    filteredStaff = filteredStaff.filter(staff => staff.shift === shift);
  }

  // TODO: 添加時間衝突檢查邏輯

  return filteredStaff.sort((a, b) => b.efficiency! - a.efficiency!);
};

// 分配人員到任務
export const assignStaffToTask = async (
  taskId: string,
  vesselId: string,
  vesselName: string,
  vesselType: string,
  cargoType: string,
  operationType: string,
  berthId: string,
  startTime: string,
  duration: number
): Promise<StaffAssignment> => {
  // 獲取人員需求
  const operationKey = inferOperationType(operationType, vesselType);
  const requirement = getRequiredStaffForVessel(vesselType, cargoType, operationKey);

  if (!requirement) {
    throw new Error(`無法找到 ${vesselType} - ${operationKey} 的人員需求配置`);
  }

  // 分配人員
  const assignedStaff: StaffMember[] = [];
  const conflicts: StaffConflict[] = [];
  let totalCost = 0;

  for (const [staffTypeKey, requiredCount] of Object.entries(requirement.requiredStaff)) {
    const staffType = staffTypeKey as StaffType;

    if (requiredCount > 0) {
      const availableStaff = getAvailableStaff(staffType);

      if (availableStaff.length < requiredCount) {
        conflicts.push({
          type: 'unavailable',
          severity: 'high',
          staffId: '',
          description: `${staffType} 人員不足，需要 ${requiredCount} 人，但只有 ${availableStaff.length} 人可用`,
          suggestions: [
            '調用其他班次人員',
            '延後作業時間',
            '分階段進行作業',
            '考慮外包部分工作'
          ],
          autoResolvable: false
        });
      }

      // 選擇效率最高的人員
      const selectedStaff = availableStaff.slice(0, requiredCount);
      assignedStaff.push(...selectedStaff);

      // 計算成本
      selectedStaff.forEach(staff => {
        const regularHours = Math.min(duration, 8);
        const overtimeHours = Math.max(0, duration - 8);
        const staffCost = (regularHours * staff.hourlyRate) + (overtimeHours * staff.overtimeRate);
        totalCost += staffCost;
      });
    }
  }

  // 檢查特殊要求
  if (requirement.specialRequirements) {
    requirement.specialRequirements.forEach(req => {
      const qualifiedStaff = assignedStaff.filter(staff =>
        staff.certifications.includes(req)
      );

      if (qualifiedStaff.length === 0) {
        conflicts.push({
          type: 'skill_mismatch',
          severity: 'high',
          staffId: '',
          description: `沒有具備 ${req} 認證的人員`,
          suggestions: [
            '尋找具備認證的替代人員',
            '安排緊急培訓',
            '延後作業直到有合格人員'
          ],
          autoResolvable: false
        });
      }
    });
  }

  const endTime = new Date(new Date(startTime).getTime() + duration * 60 * 60 * 1000);

  const assignment: StaffAssignment = {
    id: `assignment-${Date.now()}`,
    taskId,
    vesselId,
    vesselName,
    berthId,
    assignedStaff,
    scheduledStart: startTime,
    scheduledEnd: endTime.toISOString(),
    estimatedDuration: duration,
    estimatedCost: totalCost,
    breakdown: {
      regularCost: totalCost * 0.7, // 簡化計算
      overtimeCost: totalCost * 0.3,
      totalStaffHours: assignedStaff.length * duration
    },
    status: conflicts.length > 0 ? 'pending' : 'confirmed',
    conflicts,
    riskLevel: conflicts.some(c => c.severity === 'high') ? 'high' :
               conflicts.some(c => c.severity === 'medium') ? 'medium' : 'low',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };

  return assignment;
};

// 獲取人員工作負荷分析
export const analyzeWorkload = (
  startDate: string,
  endDate: string
): WorkloadAnalysis => {
  const period = { startDate, endDate };

  // 按人員類型分析
  const byStaffType: Record<StaffType, any> = {} as any;

  Object.values(StaffType).forEach(staffType => {
    const staffOfType = mockStaffMembers.filter(staff => staff.type === staffType);
    const totalStaff = staffOfType.length;
    const availableStaff = staffOfType.filter(staff => staff.isAvailable).length;

    // 模擬工作負荷數據
    const averageHours = 6 + Math.random() * 4; // 6-10 小時
    const utilizationRate = (availableStaff / totalStaff) * (0.6 + Math.random() * 0.3);
    const overtimeRate = Math.random() * 0.2; // 0-20% 加班率

    byStaffType[staffType] = {
      totalStaff,
      averageHours,
      utilizationRate,
      overtimeRate,
      shortage: utilizationRate > 0.85,
      recommendedIncrease: utilizationRate > 0.9 ? Math.ceil(totalStaff * 0.2) : undefined
    };
  });

  // 按時間分析
  const byTimeSlot = Array.from({ length: 24 }, (_, hour) => {
    const demand = Math.max(0, 20 + Math.sin((hour - 8) * Math.PI / 8) * 15 + (Math.random() - 0.5) * 10);
    const available = 50 + Math.sin((hour - 10) * Math.PI / 6) * 10;

    return {
      hour,
      totalDemand: Math.round(demand),
      availableStaff: Math.round(available),
      utilizationRate: Math.min(1, demand / available),
      bottleneck: demand > available * 0.9
    };
  });

  // 找出瓶頸時段
  const bottleneckHours = byTimeSlot.filter(slot => slot.bottleneck);
  const peakDemandTime = byTimeSlot.reduce((max, current) =>
    current.totalDemand > max.totalDemand ? current : max
  );

  // 找出瓶頸人員類型
  const bottleneckTypes = Object.entries(byStaffType)
    .filter(([_, data]) => data.utilizationRate > 0.85)
    .map(([type]) => type as StaffType);

  const analysis: WorkloadAnalysis = {
    period,
    byStaffType,
    byTimeSlot,
    overall: {
      totalDemandHours: byTimeSlot.reduce((sum, slot) => sum + slot.totalDemand, 0),
      totalAvailableHours: byTimeSlot.reduce((sum, slot) => sum + slot.availableStaff, 0),
      averageUtilization: byTimeSlot.reduce((sum, slot) => sum + slot.utilizationRate, 0) / 24,
      peakDemandTime: `${peakDemandTime.hour}:00`,
      bottleneckTypes
    },
    recommendations: [],
    generatedAt: new Date().toISOString()
  };

  // 生成改善建議
  bottleneckTypes.forEach(staffType => {
    const data = byStaffType[staffType];
    if (data.shortage) {
      analysis.recommendations.push({
        type: 'hire_more',
        staffType,
        description: `${staffType} 人員使用率過高 (${Math.round(data.utilizationRate * 100)}%)，建議增聘人員`,
        priority: data.utilizationRate > 0.95 ? 'high' : 'medium',
        estimatedCost: data.recommendedIncrease ? data.recommendedIncrease * 50000 : undefined,
        expectedBenefit: '降低人員壓力，提高作業效率，減少延誤風險'
      });
    }
  });

  if (bottleneckHours.length > 0) {
    analysis.recommendations.push({
      type: 'schedule_adjustment',
      staffType: StaffType.DOCK_MAN, // 一般建議
      description: `${bottleneckHours.map(h => h.hour).join(', ')} 時段人力需求過高，建議調整排程`,
      priority: 'medium',
      expectedBenefit: '平衡工作負荷，避免特定時段人力短缺'
    });
  }

  return analysis;
};

// 獲取人員績效統計
export const getStaffPerformance = (
  staffId: string,
  startDate: string,
  endDate: string
): StaffPerformance => {
  const staff = mockStaffMembers.find(s => s.id === staffId);

  if (!staff) {
    throw new Error(`找不到 ID 為 ${staffId} 的人員`);
  }

  // 模擬績效數據
  const totalTasks = Math.floor(Math.random() * 50) + 20;
  const completedTasks = Math.floor(totalTasks * (0.8 + Math.random() * 0.15));
  const totalHours = totalTasks * (6 + Math.random() * 4);
  const overtimeHours = totalHours * (Math.random() * 0.2);

  return {
    staffId,
    period: { startDate, endDate },
    totalTasks,
    completedTasks,
    totalHours: Math.round(totalHours),
    overtimeHours: Math.round(overtimeHours),
    averageTaskDuration: totalHours / totalTasks,
    efficiencyScore: staff.efficiency || 75,
    qualityScore: 70 + Math.floor(Math.random() * 25),
    reliabilityScore: 80 + Math.floor(Math.random() * 15),
    totalEarnings: Math.round(totalHours * staff.hourlyRate + overtimeHours * (staff.overtimeRate - staff.hourlyRate)),
    costPerHour: staff.hourlyRate,
    revenueGenerated: Math.round(totalHours * staff.hourlyRate * 2.5), // 假設收益率
    conflicts: Math.floor(Math.random() * 5),
    delays: Math.floor(Math.random() * 3),
    complaints: Math.floor(Math.random() * 2),
    overallRating: Math.min(5, 3 + (staff.efficiency || 75) / 25),
    lastUpdated: new Date().toISOString()
  };
};

// 獲取所有人員列表
export const getAllStaff = (): StaffMember[] => {
  return [...mockStaffMembers];
};

// 獲取特定類型人員
export const getStaffByType = (staffType: StaffType): StaffMember[] => {
  return mockStaffMembers.filter(staff => staff.type === staffType);
};

// 更新人員狀態
export const updateStaffAvailability = (staffId: string, isAvailable: boolean): boolean => {
  const staffIndex = mockStaffMembers.findIndex(staff => staff.id === staffId);
  if (staffIndex !== -1) {
    mockStaffMembers[staffIndex].isAvailable = isAvailable;
    mockStaffMembers[staffIndex].lastUpdated = new Date().toISOString();
    return true;
  }
  return false;
};