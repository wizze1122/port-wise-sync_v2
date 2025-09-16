// 排程管理服務

import { ScheduleTask } from '@/components/scheduling/GanttChart';
import { WeatherData } from '@/types/weather';
import { BerthInfo } from '@/types/berth';

// 船舶基本資訊
export interface VesselInfo {
  id: string;
  code: string;
  name: string;
  nameEn?: string;
  type: string;
  imo?: string;
  dimensions: string;
  agent: string;
  eta: string;
  purpose: string;
  cargo: string;
  priority: 'high' | 'medium' | 'low';
}

// 排程衝突檢測結果
export interface ScheduleConflict {
  type: 'berth_conflict' | 'weather_conflict' | 'resource_conflict';
  severity: 'high' | 'medium' | 'low';
  tasks: ScheduleTask[];
  description: string;
  suggestions: string[];
}

// 排程優化建議
export interface ScheduleSuggestion {
  taskId: string;
  type: 'reschedule' | 'relocate' | 'split' | 'cancel';
  reason: string;
  newSchedule?: {
    startTime: number;
    duration: number;
    day: number;
    berthId?: string;
  };
  expectedBenefit: string;
  priority: number;
}

// 模擬船舶資料
const mockVessels: VesselInfo[] = [
  {
    id: '623989/0013',
    code: '623989/0013',
    name: '明亮7號',
    nameEn: '',
    type: '工作船',
    imo: '#928110',
    dimensions: '14m/20',
    agent: '1017-明亮運輸船業',
    eta: '114/08/18 16:00',
    purpose: '2/空船',
    cargo: '空船作業',
    priority: 'medium'
  },
  {
    id: '613029/0004',
    code: '613029/0004',
    name: '斯里達邁',
    nameEn: 'SERI DAMAI',
    type: '液化天然氣',
    imo: '9896440',
    dimensions: '293m/115466',
    agent: '1228-經偉船務公司',
    eta: '114/09/02 07:00',
    purpose: '4/卸非兩岸',
    cargo: '液化天然氣 - 115466 噸',
    priority: 'high'
  },
  {
    id: '502553/0010',
    code: '502553/0010',
    name: '嫚妮',
    nameEn: 'AMANI',
    type: '液化天然氣',
    imo: '9661869',
    dimensions: '288m/102585',
    agent: '1228-經偉船務公司',
    eta: '114/09/06 07:00',
    purpose: '4/卸非兩岸',
    cargo: '液化天然氣 - 102585 噸',
    priority: 'high'
  },
  {
    id: '626228/0002',
    code: '626228/0002',
    name: '高威',
    nameEn: 'CELSIUS GALWAY',
    type: '液化天然氣',
    imo: '9958999',
    dimensions: '299m/119063',
    agent: '1228-經偉船務公司',
    eta: '114/09/08 07:00',
    purpose: '4/卸非兩岸',
    cargo: '液化天然氣 - 119063 噸',
    priority: 'high'
  },
  {
    id: '628131/0001',
    code: '628131/0001',
    name: '瑪央',
    nameEn: 'PUTERI MAYANG',
    type: '液化天然氣',
    imo: '9947615',
    dimensions: '290m/110331',
    agent: '1988-海聯船務代理',
    eta: '114/09/09 07:30',
    purpose: '4/卸非兩岸',
    cargo: '液化天然氣 - 110331 噸',
    priority: 'high'
  }
];

// 生成模擬排程任務
export const generateMockScheduleTasks = (
  vessels: VesselInfo[] = mockVessels,
  weatherData: WeatherData[] = []
): ScheduleTask[] => {
  const tasks: ScheduleTask[] = [];

  vessels.forEach((vessel, index) => {
    // 為每艘船生成多個任務
    const arrivalDay = Math.floor(index * 1.5) % 7;
    const arrivalTime = 6 + (index * 2) % 16; // 6-22點間

    // 進港任務
    const arrivalTask: ScheduleTask = {
      id: `${vessel.id}-arrival`,
      vesselId: vessel.id,
      vesselName: vessel.name,
      vesselNameEn: vessel.nameEn,
      vesselCode: vessel.code,
      berthId: vessel.type.includes('液化天然氣') ? 'kh-8201' : vessel.type.includes('工作船') ? 'kh-9001' : 'kh-dock-area',
      berthName: vessel.type.includes('液化天然氣') ? '8201號泊位' : vessel.type.includes('工作船') ? '9號碼頭' : '碼頭區',
      startTime: arrivalTime,
      duration: 2,
      day: arrivalDay,
      type: 'arrival',
      status: index < 2 ? 'completed' : index < 4 ? 'in_progress' : 'scheduled',
      priority: vessel.priority,
      cargo: vessel.cargo,
      estimatedCost: vessel.type.includes('液化天然氣') ? 50000 : 10000,
      notes: `預計 ${vessel.eta} 抵達`
    };

    // 主要作業任務（裝卸）
    const mainOperationTask: ScheduleTask = {
      id: `${vessel.id}-operation`,
      vesselId: vessel.id,
      vesselName: vessel.name,
      vesselNameEn: vessel.nameEn,
      vesselCode: vessel.code,
      berthId: arrivalTask.berthId,
      berthName: arrivalTask.berthName,
      startTime: arrivalTime + 2,
      duration: vessel.type.includes('液化天然氣') ? 12 : vessel.type.includes('工作船') ? 4 : 6,
      day: arrivalDay,
      type: vessel.purpose.includes('卸') ? 'unloading' : 'loading',
      status: index < 1 ? 'completed' : index < 3 ? 'in_progress' : 'scheduled',
      priority: vessel.priority,
      cargo: vessel.cargo,
      estimatedCost: vessel.type.includes('液化天然氣') ? 200000 : 30000
    };

    // 離港任務
    const departureDay = mainOperationTask.startTime + mainOperationTask.duration >= 24 ? arrivalDay + 1 : arrivalDay;
    const departureTime = (mainOperationTask.startTime + mainOperationTask.duration) % 24;

    const departureTask: ScheduleTask = {
      id: `${vessel.id}-departure`,
      vesselId: vessel.id,
      vesselName: vessel.name,
      vesselNameEn: vessel.nameEn,
      vesselCode: vessel.code,
      berthId: arrivalTask.berthId,
      berthName: arrivalTask.berthName,
      startTime: departureTime,
      duration: 1,
      day: departureDay,
      type: 'departure',
      status: index < 1 ? 'completed' : 'scheduled',
      priority: vessel.priority,
      estimatedCost: 5000
    };

    tasks.push(arrivalTask, mainOperationTask, departureTask);

    // 為高優先級船舶添加檢查任務
    if (vessel.priority === 'high' && vessel.type.includes('液化天然氣')) {
      const inspectionTask: ScheduleTask = {
        id: `${vessel.id}-inspection`,
        vesselId: vessel.id,
        vesselName: vessel.name,
        vesselNameEn: vessel.nameEn,
        vesselCode: vessel.code,
        berthId: arrivalTask.berthId,
        berthName: arrivalTask.berthName,
        startTime: arrivalTime + 1,
        duration: 1,
        day: arrivalDay,
        type: 'inspection',
        status: 'scheduled',
        priority: 'high',
        estimatedCost: 15000,
        notes: 'LNG 安全檢查'
      };

      tasks.push(inspectionTask);
    }
  });

  // 添加天氣風險評估
  if (weatherData.length > 0) {
    tasks.forEach(task => {
      const dayWeather = weatherData.find(w => {
        const weatherDay = new Date(w.date).getDay();
        const taskDay = task.day;
        return Math.abs(weatherDay - taskDay) <= 1; // 允許一天誤差
      });

      if (dayWeather) {
        task.weatherRisk = dayWeather.riskLevel;

        // 根據天氣調整狀態
        if (dayWeather.riskLevel === 'danger' && task.type !== 'inspection') {
          if (task.status === 'scheduled') {
            task.status = 'delayed';
            task.notes = (task.notes || '') + ' | 因天氣因素延誤';
          }
        }
      }
    });
  }

  return tasks;
};

// 檢測排程衝突
export const detectScheduleConflicts = (tasks: ScheduleTask[]): ScheduleConflict[] => {
  const conflicts: ScheduleConflict[] = [];

  // 泊位衝突檢測
  const berthTasks = new Map<string, ScheduleTask[]>();
  tasks.forEach(task => {
    const key = `${task.berthId}-${task.day}`;
    if (!berthTasks.has(key)) {
      berthTasks.set(key, []);
    }
    berthTasks.get(key)!.push(task);
  });

  berthTasks.forEach((dayTasks, key) => {
    const [berthId] = key.split('-');

    // 檢查時間重疊
    for (let i = 0; i < dayTasks.length; i++) {
      for (let j = i + 1; j < dayTasks.length; j++) {
        const task1 = dayTasks[i];
        const task2 = dayTasks[j];

        const task1End = task1.startTime + task1.duration;
        const task2End = task2.startTime + task2.duration;

        // 檢查時間重疊
        if (
          (task1.startTime < task2End && task1End > task2.startTime) ||
          (task2.startTime < task1End && task2End > task1.startTime)
        ) {
          conflicts.push({
            type: 'berth_conflict',
            severity: 'high',
            tasks: [task1, task2],
            description: `泊位 ${berthId} 時間衝突`,
            suggestions: [
              '調整其中一個任務的時間',
              '將其中一個任務移到其他泊位',
              '縮短作業時間'
            ]
          });
        }
      }
    }
  });

  // 天氣衝突檢測
  const weatherConflicts = tasks.filter(task =>
    task.weatherRisk === 'danger' &&
    ['loading', 'unloading', 'arrival'].includes(task.type)
  );

  if (weatherConflicts.length > 0) {
    conflicts.push({
      type: 'weather_conflict',
      severity: 'high',
      tasks: weatherConflicts,
      description: '危險天氣條件影響作業',
      suggestions: [
        '延後到天氣改善時執行',
        '調整到室內作業區',
        '增加安全防護措施'
      ]
    });
  }

  return conflicts;
};

// 生成排程優化建議
export const generateScheduleSuggestions = (
  tasks: ScheduleTask[],
  conflicts: ScheduleConflict[],
  weatherData: WeatherData[] = []
): ScheduleSuggestion[] => {
  const suggestions: ScheduleSuggestion[] = [];

  // 處理泊位衝突
  conflicts.forEach(conflict => {
    if (conflict.type === 'berth_conflict') {
      conflict.tasks.forEach((task, index) => {
        if (index > 0) { // 保留第一個任務，調整後續任務
          const suggestion: ScheduleSuggestion = {
            taskId: task.id,
            type: 'reschedule',
            reason: '解決泊位時間衝突',
            newSchedule: {
              startTime: Math.max(0, task.startTime - 4), // 提前4小時
              duration: task.duration,
              day: task.day
            },
            expectedBenefit: '避免作業衝突，提高效率',
            priority: task.priority === 'high' ? 3 : task.priority === 'medium' ? 2 : 1
          };

          // 如果提前時間不夠，考慮延後到下一天
          if (suggestion.newSchedule!.startTime < 0) {
            suggestion.newSchedule = {
              startTime: task.startTime,
              duration: task.duration,
              day: Math.min(6, task.day + 1)
            };
            suggestion.reason = '調整到下一天以避免衝突';
          }

          suggestions.push(suggestion);
        }
      });
    }

    if (conflict.type === 'weather_conflict') {
      conflict.tasks.forEach(task => {
        // 找到最近的安全天氣時段
        const safeDays = weatherData
          .map((weather, index) => ({ weather, day: index }))
          .filter(({ weather }) => weather.riskLevel === 'safe');

        if (safeDays.length > 0) {
          const nearestSafeDay = safeDays.reduce((closest, current) => {
            const closestDiff = Math.abs(closest.day - task.day);
            const currentDiff = Math.abs(current.day - task.day);
            return currentDiff < closestDiff ? current : closest;
          });

          suggestions.push({
            taskId: task.id,
            type: 'reschedule',
            reason: `避開危險天氣（${nearestSafeDay.weather.weather}）`,
            newSchedule: {
              startTime: task.startTime,
              duration: task.duration,
              day: nearestSafeDay.day
            },
            expectedBenefit: '確保作業安全，避免天氣延誤',
            priority: 5
          });
        }
      });
    }
  });

  // 優化建議：合併短時間任務
  const shortTasks = tasks.filter(task => task.duration <= 2 && task.type !== 'departure');
  const tasksByVessel = new Map<string, ScheduleTask[]>();

  shortTasks.forEach(task => {
    if (!tasksByVessel.has(task.vesselId)) {
      tasksByVessel.set(task.vesselId, []);
    }
    tasksByVessel.get(task.vesselId)!.push(task);
  });

  tasksByVessel.forEach((vesselTasks) => {
    if (vesselTasks.length > 1) {
      // 建議合併同一天的短任務
      const sameDayTasks = vesselTasks.filter(task =>
        vesselTasks.some(other => other.day === task.day && other.id !== task.id)
      );

      sameDayTasks.forEach(task => {
        suggestions.push({
          taskId: task.id,
          type: 'split',
          reason: '合併短時間作業以提高效率',
          expectedBenefit: '減少船舶等待時間，提高泊位利用率',
          priority: 2
        });
      });
    }
  });

  // 按優先級排序
  return suggestions.sort((a, b) => b.priority - a.priority);
};

// 應用排程建議
export const applyScheduleSuggestion = (
  tasks: ScheduleTask[],
  suggestion: ScheduleSuggestion
): ScheduleTask[] => {
  return tasks.map(task => {
    if (task.id === suggestion.taskId) {
      const updatedTask = { ...task };

      if (suggestion.newSchedule) {
        updatedTask.startTime = suggestion.newSchedule.startTime;
        updatedTask.duration = suggestion.newSchedule.duration;
        updatedTask.day = suggestion.newSchedule.day;

        if (suggestion.newSchedule.berthId) {
          updatedTask.berthId = suggestion.newSchedule.berthId;
        }
      }

      // 添加建議應用的備註
      updatedTask.notes = (updatedTask.notes || '') + ` | 已應用建議: ${suggestion.reason}`;

      return updatedTask;
    }
    return task;
  });
};

// 計算排程效率指標
export interface ScheduleMetrics {
  totalTasks: number;
  completedTasks: number;
  delayedTasks: number;
  conflictTasks: number;
  berthUtilization: number;
  averageWaitTime: number;
  weatherRiskTasks: number;
  estimatedTotalCost: number;
  actualTotalCost: number;
  efficiencyScore: number;
}

export const calculateScheduleMetrics = (
  tasks: ScheduleTask[],
  conflicts: ScheduleConflict[]
): ScheduleMetrics => {
  const totalTasks = tasks.length;
  const completedTasks = tasks.filter(t => t.status === 'completed').length;
  const delayedTasks = tasks.filter(t => t.status === 'delayed').length;
  const conflictTasks = new Set(conflicts.flatMap(c => c.tasks.map(t => t.id))).size;
  const weatherRiskTasks = tasks.filter(t => t.weatherRisk === 'danger' || t.weatherRisk === 'warning').length;

  const estimatedTotalCost = tasks.reduce((sum, t) => sum + (t.estimatedCost || 0), 0);
  const actualTotalCost = tasks
    .filter(t => t.actualCost !== undefined)
    .reduce((sum, t) => sum + (t.actualCost || 0), 0);

  // 簡化的效率評分
  const completionRate = completedTasks / totalTasks;
  const conflictPenalty = conflictTasks / totalTasks;
  const weatherRiskPenalty = weatherRiskTasks / totalTasks;

  const efficiencyScore = Math.max(0,
    (completionRate * 100) - (conflictPenalty * 30) - (weatherRiskPenalty * 20)
  );

  return {
    totalTasks,
    completedTasks,
    delayedTasks,
    conflictTasks,
    berthUtilization: 75, // 模擬值
    averageWaitTime: 2.5, // 模擬值（小時）
    weatherRiskTasks,
    estimatedTotalCost,
    actualTotalCost,
    efficiencyScore: Math.round(efficiencyScore)
  };
};