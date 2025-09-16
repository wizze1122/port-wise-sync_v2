import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Users,
  Clock,
  AlertTriangle,
  CheckCircle,
  TrendingUp,
  Star,
  RefreshCw,
  UserCheck,
  UserX,
  BarChart3,
  Calendar,
  Package,
  Truck
} from "lucide-react";

// 類型定義
interface StaffMember {
  id: string;
  name: string;
  type: StaffType;
  shift: ShiftType;
  status: 'available' | 'busy';
  currentTask?: string;
  workloadLevel: number;
  efficiency: number;
  costPerHour: number;
}

interface StaffSchedule {
  staffId: string;
  staffName: string;
  tasks: ScheduleTask[];
}

interface ScheduleTask {
  id: string;
  title: string;
  start: number;
  duration: number;
  type: 'loading' | 'inspection' | 'maintenance' | 'transport';
  priority: 'high' | 'medium' | 'low';
}

interface WorkloadAnalysis {
  highWorkload: number;
  moderateWorkload: number;
  lowWorkload: number;
  averageWorkload: number;
}

type StaffType = 'crane_operator' | 'forklift_operator' | 'inspector' | 'supervisor' | 'maintenance';
type ShiftType = 'day' | 'night' | 'swing';

interface StaffManagementProps {
  className?: string;
  mode?: 'management' | 'schedule';
}

const StaffManagement: React.FC<StaffManagementProps> = ({ className, mode = 'management' }) => {
  const [loading, setLoading] = useState(false);

  // 模擬人員資料
  const [staffData] = useState<StaffMember[]>([
    {
      id: 'ST001',
      name: '張志明',
      type: 'crane_operator',
      shift: 'day',
      status: 'available',
      currentTask: '貨櫃裝卸',
      workloadLevel: 85,
      efficiency: 92,
      costPerHour: 25
    },
    {
      id: 'ST002',
      name: '李小華',
      type: 'forklift_operator',
      shift: 'day',
      status: 'busy',
      currentTask: '貨物運輸',
      workloadLevel: 75,
      efficiency: 88,
      costPerHour: 20
    },
    {
      id: 'ST003',
      name: '王大明',
      type: 'inspector',
      shift: 'night',
      status: 'available',
      workloadLevel: 60,
      efficiency: 95,
      costPerHour: 30
    },
    {
      id: 'ST004',
      name: '陳美玲',
      type: 'supervisor',
      shift: 'day',
      status: 'busy',
      currentTask: '現場協調',
      workloadLevel: 90,
      efficiency: 85,
      costPerHour: 35
    },
    {
      id: 'ST005',
      name: '林建國',
      type: 'maintenance',
      shift: 'swing',
      status: 'available',
      workloadLevel: 45,
      efficiency: 87,
      costPerHour: 28
    },
    {
      id: 'ST006',
      name: '劉雅婷',
      type: 'crane_operator',
      shift: 'night',
      status: 'busy',
      currentTask: '夜間裝卸',
      workloadLevel: 70,
      efficiency: 89,
      costPerHour: 27
    }
  ]);

  // 人員排程資料
  const [staffSchedules] = useState<StaffSchedule[]>([
    {
      staffId: 'ST001',
      staffName: '張志明',
      tasks: [
        { id: 'T1', title: '貨櫃裝卸A', start: 8, duration: 2, type: 'loading', priority: 'high' },
        { id: 'T2', title: '設備檢查', start: 11, duration: 1, type: 'inspection', priority: 'medium' },
        { id: 'T3', title: '貨櫃裝卸B', start: 14, duration: 3, type: 'loading', priority: 'high' }
      ]
    },
    {
      staffId: 'ST002',
      staffName: '李小華',
      tasks: [
        { id: 'T4', title: '貨物運輸1', start: 9, duration: 2, type: 'transport', priority: 'medium' },
        { id: 'T5', title: '貨物運輸2', start: 13, duration: 2, type: 'transport', priority: 'medium' },
        { id: 'T6', title: '倉庫整理', start: 16, duration: 1, type: 'maintenance', priority: 'low' }
      ]
    },
    {
      staffId: 'ST003',
      staffName: '王大明',
      tasks: [
        { id: 'T7', title: '貨物檢查', start: 10, duration: 2, type: 'inspection', priority: 'high' },
        { id: 'T8', title: '文件審核', start: 15, duration: 1, type: 'inspection', priority: 'medium' }
      ]
    },
    {
      staffId: 'ST004',
      staffName: '陳美玲',
      tasks: [
        { id: 'T9', title: '現場協調', start: 8, duration: 8, type: 'inspection', priority: 'high' }
      ]
    },
    {
      staffId: 'ST005',
      staffName: '林建國',
      tasks: [
        { id: 'T10', title: '設備維修', start: 12, duration: 3, type: 'maintenance', priority: 'high' }
      ]
    }
  ]);

  const getStaffTypeLabel = (type: StaffType): string => {
    const labels: Record<StaffType, string> = {
      crane_operator: '吊車操作員',
      forklift_operator: '堆高機操作員',
      inspector: '檢查員',
      supervisor: '主管',
      maintenance: '維修人員'
    };
    return labels[type] || type;
  };

  const getStaffTypeBadgeClass = (type: StaffType): string => {
    switch (type) {
      case 'supervisor': return 'bg-purple-500/20 text-purple-400 border-purple-400/50';
      case 'crane_operator': return 'bg-blue-500/20 text-blue-400 border-blue-400/50';
      case 'forklift_operator': return 'bg-green-500/20 text-green-400 border-green-400/50';
      case 'inspector': return 'bg-yellow-500/20 text-yellow-400 border-yellow-400/50';
      case 'maintenance': return 'bg-red-500/20 text-red-400 border-red-400/50';
      default: return 'bg-gray-500/20 text-gray-400 border-gray-400/50';
    }
  };

  const getShiftBadgeClass = (shift: ShiftType): string => {
    switch (shift) {
      case 'day': return 'bg-yellow-500/20 text-yellow-400 border-yellow-400/50';
      case 'night': return 'bg-blue-500/20 text-blue-400 border-blue-400/50';
      case 'swing': return 'bg-green-500/20 text-green-400 border-green-400/50';
      default: return 'bg-gray-500/20 text-gray-400 border-gray-400/50';
    }
  };

  const getTaskIcon = (type: string) => {
    switch (type) {
      case 'loading': return Package;
      case 'transport': return Truck;
      case 'inspection': return CheckCircle;
      case 'maintenance': return AlertTriangle;
      default: return Clock;
    }
  };

  const getTaskColor = (priority: string) => {
    switch (priority) {
      case 'high': return 'bg-red-500';
      case 'medium': return 'bg-yellow-500';
      case 'low': return 'bg-green-500';
      default: return 'bg-gray-500';
    }
  };

  // 計算統計資料
  const totalStaff = staffData.length;
  const availableStaff = staffData.filter(s => s.status === 'available').length;
  const busyStaff = staffData.filter(s => s.status === 'busy').length;
  const avgEfficiency = Math.round(staffData.reduce((sum, s) => sum + s.efficiency, 0) / staffData.length);

  const workloadAnalysis: WorkloadAnalysis = {
    highWorkload: staffData.filter(s => s.workloadLevel >= 80).length,
    moderateWorkload: staffData.filter(s => s.workloadLevel >= 50 && s.workloadLevel < 80).length,
    lowWorkload: staffData.filter(s => s.workloadLevel < 50).length,
    averageWorkload: Math.round(staffData.reduce((sum, s) => sum + s.workloadLevel, 0) / staffData.length)
  };

  const handleRefresh = () => {
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
    }, 1000);
  };

  // 人員管理模式：顯示統計和人員列表
  if (mode === 'management') {
    return (
      <div className={`space-y-4 w-full ${className}`}>
        {/* 統計概覽卡片 */}
        <div className="grid grid-cols-2 gap-3">
          <div className="bg-slate-700/30 rounded-lg p-3">
            <div className="flex items-center justify-between mb-1">
              <div className="text-slate-400 text-xs">總人員</div>
              <Users className="w-4 h-4 text-blue-400" />
            </div>
            <div className="text-xl font-bold text-slate-200">{totalStaff}</div>
            <div className="text-xs text-slate-500">當前在職</div>
          </div>

          <div className="bg-slate-700/30 rounded-lg p-3">
            <div className="flex items-center justify-between mb-1">
              <div className="text-slate-400 text-xs">可用人員</div>
              <UserCheck className="w-4 h-4 text-green-400" />
            </div>
            <div className="text-xl font-bold text-green-400">{availableStaff}</div>
            <div className="text-xs text-slate-500">準備就緒</div>
          </div>

          <div className="bg-slate-700/30 rounded-lg p-3">
            <div className="flex items-center justify-between mb-1">
              <div className="text-slate-400 text-xs">忙碌人員</div>
              <UserX className="w-4 h-4 text-red-400" />
            </div>
            <div className="text-xl font-bold text-red-400">{busyStaff}</div>
            <div className="text-xs text-slate-500">執行中</div>
          </div>

          <div className="bg-slate-700/30 rounded-lg p-3">
            <div className="flex items-center justify-between mb-1">
              <div className="text-slate-400 text-xs">平均效率</div>
              <TrendingUp className="w-4 h-4 text-blue-400" />
            </div>
            <div className="text-xl font-bold text-blue-400">{avgEfficiency}%</div>
            <div className="text-xs text-slate-500">整體表現</div>
          </div>
        </div>

        {/* 工作負荷分析 */}
        <div className="grid grid-cols-2 gap-3">
          <div className="bg-slate-700/30 rounded-lg p-3">
            <div className="text-slate-400 text-xs mb-1">高負荷</div>
            <div className="text-xl font-bold text-red-400">{workloadAnalysis.highWorkload}</div>
            <div className="text-xs text-slate-500">≥80% 負荷</div>
          </div>

          <div className="bg-slate-700/30 rounded-lg p-3">
            <div className="text-slate-400 text-xs mb-1">適中負荷</div>
            <div className="text-xl font-bold text-yellow-400">{workloadAnalysis.moderateWorkload}</div>
            <div className="text-xs text-slate-500">50-79% 負荷</div>
          </div>

          <div className="bg-slate-700/30 rounded-lg p-3">
            <div className="text-slate-400 text-xs mb-1">低負荷</div>
            <div className="text-xl font-bold text-green-400">{workloadAnalysis.lowWorkload}</div>
            <div className="text-xs text-slate-500">＜50% 負荷</div>
          </div>

          <div className="bg-slate-700/30 rounded-lg p-3">
            <div className="text-slate-400 text-xs mb-1">平均負荷</div>
            <div className="text-xl font-bold text-blue-400">{workloadAnalysis.averageWorkload}%</div>
            <div className="text-xs text-slate-500">整體負荷</div>
          </div>
        </div>

        {/* 簡化人員列表 */}
        <div className="bg-slate-700/20 rounded-lg p-4">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-medium text-slate-200">人員列表</h3>
            <Button
              onClick={handleRefresh}
              size="sm"
              variant="outline"
              disabled={loading}
              className="border-slate-600 text-slate-300 hover:bg-slate-700 h-7 px-2"
            >
              <RefreshCw className={`w-3 h-3 mr-1 ${loading ? 'animate-spin' : ''}`} />
              刷新
            </Button>
          </div>
          <div className="space-y-2">
            {staffData.slice(0, 4).map((staff) => (
              <div key={staff.id} className="flex items-center justify-between py-2 px-3 bg-slate-600/30 rounded text-sm">
                <div className="flex items-center gap-3">
                  <span className="text-slate-200 font-medium">{staff.name}</span>
                  <Badge className={getStaffTypeBadgeClass(staff.type)}>
                    {getStaffTypeLabel(staff.type)}
                  </Badge>
                </div>
                <div className="flex items-center gap-2">
                  {staff.status === 'available' ? (
                    <span className="text-green-400 text-xs">可用</span>
                  ) : (
                    <span className="text-red-400 text-xs">忙碌</span>
                  )}
                  <span className="text-slate-400 text-xs">{staff.efficiency}%</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  // 排程模式：表格式甘特圖（類似泊位排程）
  return (
    <div className={`w-full ${className}`}>
      {/* 時間軸標題 - 8:00-20:00 */}
      <div className="mb-4">
        <div className="flex items-center relative">
          <div className="w-40"></div>
          <div className="flex-1 flex">
            {Array.from({length: 12}, (_, i) => {
              const hour = i + 8;
              return (
                <div key={hour} className="flex-1 text-center text-sm text-slate-400 border-l border-slate-600/30">
                  {hour.toString().padStart(2, '0')}:00
                </div>
              );
            })}
          </div>
        </div>

        {/* 工作班別指示 */}
        <div className="flex items-center mt-2">
          <div className="w-40 text-sm text-slate-400">工作班別</div>
          <div className="flex-1 flex relative">
            {/* 日班指示 */}
            <div
              className="absolute h-4 bg-yellow-500/20 border-t border-yellow-400 rounded flex items-center justify-center"
              style={{
                left: '0%',
                width: '50%'
              }}
            >
              <span className="text-xs text-yellow-400">日班 (8:00-16:00)</span>
            </div>
            {/* 夜班指示 */}
            <div
              className="absolute h-4 bg-blue-500/20 border-t border-blue-400 rounded flex items-center justify-center"
              style={{
                left: '50%',
                width: '33.33%'
              }}
            >
              <span className="text-xs text-blue-400">夜班 (16:00-20:00)</span>
            </div>
          </div>
        </div>
      </div>

      {/* 人員排程表主體 */}
      <div className="space-y-4">
        {staffSchedules.map((schedule) => {
          const staff = staffData.find(s => s.id === schedule.staffId);
          return (
            <div key={schedule.staffId} className="relative">
              {/* 人員資訊 */}
              <div className="flex items-center">
                <div className="w-40 pr-4">
                  <div className="text-base font-medium text-slate-300">{schedule.staffName}</div>
                  <div className="text-sm text-slate-400">
                    {staff && (
                      <>
                        <Badge className={getStaffTypeBadgeClass(staff.type)}>
                          {getStaffTypeLabel(staff.type)}
                        </Badge>
                        <div className="mt-1">
                          <Badge className={getShiftBadgeClass(staff.shift)}>
                            {staff.shift === 'day' ? '日班' : staff.shift === 'night' ? '夜班' : '輪班'}
                          </Badge>
                        </div>
                      </>
                    )}
                  </div>
                  <div className="text-xs text-slate-500 mt-1">
                    <div>員工編號: {schedule.staffId}</div>
                    {staff && (
                      <>
                        <div>效率: {staff.efficiency}%</div>
                        <div>負荷: {staff.workloadLevel}%</div>
                      </>
                    )}
                  </div>
                </div>

                {/* 工作時間軸 */}
                <div className="flex-1 relative h-12 bg-slate-700/20 rounded">
                  {/* 現在時間指示線 */}
                  <div
                    className="absolute top-0 bottom-0 w-0.5 bg-red-500 z-20"
                    style={{ left: `${((new Date().getHours() + new Date().getMinutes() / 60 - 8) / 12) * 100}%` }}
                  >
                    <div className="absolute -top-2 -left-2 w-4 h-4 bg-red-500 rounded-full flex items-center justify-center">
                      <div className="w-2 h-2 bg-white rounded-full"></div>
                    </div>
                  </div>

                  {/* 工作任務區塊 */}
                  {schedule.tasks.map((task) => {
                    const left = ((task.start - 8) / 12) * 100;
                    const width = (task.duration / 12) * 100;
                    const TaskIcon = getTaskIcon(task.type);

                    return (
                      <div
                        key={task.id}
                        className={`absolute h-10 top-1 rounded px-2 py-1 ${getTaskColor(task.priority)}
                        text-white text-xs flex items-center gap-1 cursor-pointer hover:opacity-90 transition-opacity border-2 border-transparent hover:border-white/30`}
                        style={{
                          left: `${left}%`,
                          width: `${width}%`,
                        }}
                        title={`${task.title}\n時間: ${task.start}:00-${task.start + task.duration}:00\n類型: ${task.type}\n優先級: ${task.priority}`}
                      >
                        <TaskIcon className="w-3 h-3 flex-shrink-0" />
                        <span className="truncate font-medium">{task.title}</span>
                        {task.priority === 'high' && (
                          <div className="absolute -top-1 -right-1 w-3 h-3 bg-red-600 rounded-full flex items-center justify-center">
                            <div className="w-1.5 h-1.5 bg-white rounded-full"></div>
                          </div>
                        )}
                      </div>
                    );
                  })}

                  {/* 休息時間指示 */}
                  <div className="absolute inset-0 pointer-events-none">
                    {Array.from({length: 12}, (_, i) => {
                      const hour = i + 8;
                      const isLunchTime = hour === 12;
                      if (isLunchTime) {
                        return (
                          <div
                            key={`break-${hour}`}
                            className="absolute top-0 bottom-0 bg-gray-500/10 border-l border-r border-gray-400/20"
                            style={{
                              left: `${(i / 12) * 100}%`,
                              width: `${(1 / 12) * 100}%`
                            }}
                          >
                            <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 text-gray-400 text-xs">
                              午休
                            </div>
                          </div>
                        );
                      }
                      return null;
                    })}
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* 圖例說明 */}
      <div className="mt-6 flex items-center gap-4 text-base text-slate-400">
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 bg-red-500 rounded"></div>
          <span>高優先級</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 bg-yellow-500 rounded"></div>
          <span>中優先級</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 bg-green-500 rounded"></div>
          <span>低優先級</span>
        </div>
        <div className="flex items-center gap-2">
          <Package className="w-4 h-4" />
          <span>裝卸作業</span>
        </div>
        <div className="flex items-center gap-2">
          <Truck className="w-4 h-4" />
          <span>運輸作業</span>
        </div>
        <div className="flex items-center gap-2">
          <CheckCircle className="w-4 h-4" />
          <span>檢查作業</span>
        </div>
        <div className="flex items-center gap-2">
          <AlertTriangle className="w-4 h-4" />
          <span>維修作業</span>
        </div>
      </div>
    </div>
  );
};

export default StaffManagement;