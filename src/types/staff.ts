// 人員管理系統類型定義

// 人員類型枚舉 - 根據需求文檔的7種作業人員類型
export enum StaffType {
  CRANE_OPERATOR = 'crane_operator',           // 吊車司機
  TALLY_SUPERVISOR = 'tally_supervisor',       // 理貨領班
  TALLY_CLERK_SHIPSIDE = 'tally_clerk_shipside', // 理貨人員（船上）
  TALLY_CLERK_DOCKSIDE = 'tally_clerk_dockside', // 理貨人員（船邊）
  LASHING_WORKER = 'lashing_worker',           // 解Lashing工人
  DOCK_SECURITY = 'dock_security',             // Dock Security
  DOCK_MAN = 'dock_man'                        // dock man
}

// 人員班次類型
export type ShiftType = 'day' | 'night' | 'swing';

// 人員技能等級
export enum SkillLevel {
  BEGINNER = 'beginner',
  INTERMEDIATE = 'intermediate',
  ADVANCED = 'advanced',
  EXPERT = 'expert'
}

// 人員基本資訊
export interface StaffMember {
  id: string;
  name: string;
  employeeId: string;
  type: StaffType;
  shift: ShiftType;
  skillLevel: SkillLevel;
  certifications: string[];

  // 可用性狀態
  isAvailable: boolean;
  currentAssignment?: string; // 當前分配的任務ID

  // 成本資訊
  hourlyRate: number;
  overtimeRate: number;

  // 聯絡資訊
  phone?: string;
  email?: string;

  // 統計資訊
  totalWorkHours?: number;
  efficiency?: number; // 效率評分 (0-100)

  lastUpdated: string;
}

// 人員排程記錄
export interface StaffSchedule {
  id: string;
  staffId: string;
  taskId: string;
  vesselId: string;
  vesselName: string;

  // 時間資訊
  startTime: string; // ISO 8601 format
  endTime: string;
  duration: number; // 小時數

  // 作業資訊
  operationType: 'arrival' | 'loading' | 'unloading' | 'departure' | 'maintenance' | 'inspection';
  berthId: string;

  // 狀態
  status: 'scheduled' | 'in_progress' | 'completed' | 'cancelled' | 'delayed';
  actualStartTime?: string;
  actualEndTime?: string;

  // 成本計算
  regularHours: number;
  overtimeHours: number;
  totalCost: number;

  // 備註
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

// 人員需求定義
export interface StaffRequirement {
  vesselType: string;
  cargoType: string;
  operationType: string;
  requiredStaff: Record<StaffType, number>;
  duration: number; // 預估作業時間（小時）
  priority: 'high' | 'medium' | 'low';
  specialRequirements?: string[];
}

// 人員分配結果
export interface StaffAssignment {
  id: string;
  taskId: string;
  vesselId: string;
  vesselName: string;
  berthId: string;

  // 分配的人員
  assignedStaff: StaffMember[];

  // 時間安排
  scheduledStart: string;
  scheduledEnd: string;
  estimatedDuration: number;

  // 成本預估
  estimatedCost: number;
  breakdown: {
    regularCost: number;
    overtimeCost: number;
    totalStaffHours: number;
  };

  // 狀態和風險
  status: 'pending' | 'confirmed' | 'in_progress' | 'completed';
  conflicts: StaffConflict[];
  riskLevel: 'low' | 'medium' | 'high';

  createdAt: string;
  updatedAt: string;
}

// 人員衝突類型
export interface StaffConflict {
  type: 'schedule_overlap' | 'skill_mismatch' | 'unavailable' | 'overtime_limit';
  severity: 'low' | 'medium' | 'high';
  staffId: string;
  conflictingTaskId?: string;
  description: string;
  suggestions: string[];
  autoResolvable: boolean;
}

// 班次安排
export interface ShiftPlan {
  date: string;
  shifts: {
    day: {
      startTime: string;
      endTime: string;
      staff: StaffMember[];
      workload: number; // 工作負荷百分比
    };
    night: {
      startTime: string;
      endTime: string;
      staff: StaffMember[];
      workload: number;
    };
    swing: {
      startTime: string;
      endTime: string;
      staff: StaffMember[];
      workload: number;
    };
  };
  totalStaffCount: number;
  averageUtilization: number;
}

// 人員績效統計
export interface StaffPerformance {
  staffId: string;
  period: {
    startDate: string;
    endDate: string;
  };

  // 工作統計
  totalTasks: number;
  completedTasks: number;
  totalHours: number;
  overtimeHours: number;

  // 效率指標
  averageTaskDuration: number;
  efficiencyScore: number; // 0-100
  qualityScore: number; // 0-100
  reliabilityScore: number; // 0-100

  // 成本效益
  totalEarnings: number;
  costPerHour: number;
  revenueGenerated: number;

  // 問題記錄
  conflicts: number;
  delays: number;
  complaints: number;

  // 綜合評分
  overallRating: number; // 0-5 stars

  lastUpdated: string;
}

// 人員可用性狀態
export interface StaffAvailability {
  staffId: string;
  date: string;

  // 時間段可用性
  timeSlots: {
    startTime: string;
    endTime: string;
    isAvailable: boolean;
    reason?: string; // 如果不可用的原因
  }[];

  // 總體狀態
  dayStatus: 'available' | 'partially_available' | 'unavailable';
  maxConsecutiveHours: number;

  // 限制條件
  restrictions: {
    maxHours?: number;
    noOvertimeAllowed?: boolean;
    preferredShift?: ShiftType;
    skillLimitations?: string[];
  };

  updatedAt: string;
}

// 人員配置優化建議
export interface StaffOptimization {
  taskId: string;
  currentAssignment: StaffAssignment;
  suggestions: {
    type: 'reduce_cost' | 'improve_efficiency' | 'resolve_conflict' | 'balance_workload';
    description: string;
    proposedChanges: {
      staffChanges?: {
        remove: string[];
        add: string[];
      };
      timeChanges?: {
        newStartTime: string;
        newDuration: number;
      };
    };
    expectedBenefits: {
      costSaving?: number;
      efficiencyGain?: number;
      conflictResolution?: boolean;
    };
    feasibilityScore: number; // 0-100
  }[];
  priority: number;
  estimatedImpact: 'low' | 'medium' | 'high';
}

// 人員工作負荷分析
export interface WorkloadAnalysis {
  period: {
    startDate: string;
    endDate: string;
  };

  // 按人員類型分析
  byStaffType: Record<StaffType, {
    totalStaff: number;
    averageHours: number;
    utilizationRate: number;
    overtimeRate: number;
    shortage: boolean;
    recommendedIncrease?: number;
  }>;

  // 按時間分析
  byTimeSlot: {
    hour: number;
    totalDemand: number;
    availableStaff: number;
    utilizationRate: number;
    bottleneck: boolean;
  }[];

  // 總體指標
  overall: {
    totalDemandHours: number;
    totalAvailableHours: number;
    averageUtilization: number;
    peakDemandTime: string;
    bottleneckTypes: StaffType[];
  };

  // 改善建議
  recommendations: {
    type: 'hire_more' | 'redistribute' | 'schedule_adjustment' | 'cross_training';
    staffType: StaffType;
    description: string;
    priority: 'high' | 'medium' | 'low';
    estimatedCost?: number;
    expectedBenefit: string;
  }[];

  generatedAt: string;
}