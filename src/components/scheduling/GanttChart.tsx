import React, { useState, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import {
  Calendar,
  Clock,
  Ship,
  MapPin,
  AlertTriangle,
  CheckCircle,
  Anchor,
  Settings,
  ZoomIn,
  ZoomOut
} from "lucide-react";

// 排程任務類型定義
export interface ScheduleTask {
  id: string;
  vesselId: string;
  vesselName: string;
  vesselNameEn?: string;
  vesselCode: string;
  berthId: string;
  berthName: string;
  startTime: number; // 小時 (0-23)
  duration: number;  // 持續時間（小時）
  day: number;       // 第幾天 (0-6)
  type: 'arrival' | 'loading' | 'unloading' | 'departure' | 'maintenance' | 'inspection';
  status: 'scheduled' | 'in_progress' | 'completed' | 'delayed' | 'cancelled';
  priority: 'high' | 'medium' | 'low';
  weatherRisk?: 'safe' | 'warning' | 'danger';
  estimatedCost?: number;
  actualCost?: number;
  cargo?: string;
  notes?: string;
}

export interface GanttChartProps {
  tasks: ScheduleTask[];
  startDate?: Date;
  showWeatherRisk?: boolean;
  onTaskClick?: (task: ScheduleTask) => void;
  onTaskUpdate?: (taskId: string, updates: Partial<ScheduleTask>) => void;
  compact?: boolean;
}

const GanttChart: React.FC<GanttChartProps> = ({
  tasks,
  startDate = new Date(),
  showWeatherRisk = true,
  onTaskClick,
  onTaskUpdate,
  compact = false
}) => {
  const [zoomLevel, setZoomLevel] = useState(1);
  const [selectedTask, setSelectedTask] = useState<string | null>(null);

  // 生成7天日期
  const dateRange = useMemo(() => {
    const dates = [];
    for (let i = 0; i < 7; i++) {
      const date = new Date(startDate);
      date.setDate(date.getDate() + i);
      dates.push(date);
    }
    return dates;
  }, [startDate]);

  // 獲取任務顏色
  const getTaskColor = (task: ScheduleTask): string => {
    // 天氣風險優先
    if (showWeatherRisk && task.weatherRisk) {
      switch (task.weatherRisk) {
        case 'danger': return 'bg-red-500/80 border-red-400';
        case 'warning': return 'bg-yellow-500/80 border-yellow-400';
        case 'safe': return 'bg-green-500/80 border-green-400';
      }
    }

    // 狀態顏色
    switch (task.status) {
      case 'completed': return 'bg-emerald-500/80 border-emerald-400';
      case 'in_progress': return 'bg-blue-500/80 border-blue-400';
      case 'delayed': return 'bg-orange-500/80 border-orange-400';
      case 'cancelled': return 'bg-gray-500/80 border-gray-400';
      default:
        // 優先級顏色
        switch (task.priority) {
          case 'high': return 'bg-purple-500/80 border-purple-400';
          case 'medium': return 'bg-cyan-500/80 border-cyan-400';
          case 'low': return 'bg-slate-500/80 border-slate-400';
          default: return 'bg-blue-500/80 border-blue-400';
        }
    }
  };

  // 獲取任務類型圖標
  const getTaskTypeIcon = (type: ScheduleTask['type']) => {
    const iconProps = { className: "w-3 h-3" };

    switch (type) {
      case 'arrival': return <Anchor {...iconProps} />;
      case 'loading': return <Ship {...iconProps} />;
      case 'unloading': return <Ship {...iconProps} />;
      case 'departure': return <Anchor {...iconProps} />;
      case 'maintenance': return <Settings {...iconProps} />;
      case 'inspection': return <CheckCircle {...iconProps} />;
      default: return <Clock {...iconProps} />;
    }
  };

  // 獲取狀態標籤
  const getStatusLabel = (status: ScheduleTask['status']): string => {
    const labels = {
      scheduled: '已排程',
      in_progress: '進行中',
      completed: '已完成',
      delayed: '延誤',
      cancelled: '取消'
    };
    return labels[status];
  };

  // 獲取任務類型標籤
  const getTypeLabel = (type: ScheduleTask['type']): string => {
    const labels = {
      arrival: '進港',
      loading: '裝載',
      unloading: '卸載',
      departure: '離港',
      maintenance: '維護',
      inspection: '檢查'
    };
    return labels[type];
  };

  // 處理任務點擊
  const handleTaskClick = (task: ScheduleTask) => {
    setSelectedTask(task.id === selectedTask ? null : task.id);
    onTaskClick?.(task);
  };

  // 按泊位分組任務
  const tasksByBerth = useMemo(() => {
    const grouped: Record<string, ScheduleTask[]> = {};

    tasks.forEach(task => {
      if (!grouped[task.berthId]) {
        grouped[task.berthId] = [];
      }
      grouped[task.berthId].push(task);
    });

    // 排序任務
    Object.values(grouped).forEach(berthTasks => {
      berthTasks.sort((a, b) => {
        if (a.day !== b.day) return a.day - b.day;
        return a.startTime - b.startTime;
      });
    });

    return grouped;
  }, [tasks]);

  // 計算任務寬度和位置
  const getTaskStyle = (task: ScheduleTask) => {
    const hourWidth = (100 / 24) * zoomLevel; // 每小時的寬度百分比
    const left = task.startTime * hourWidth;
    const width = task.duration * hourWidth;

    return {
      left: `${left}%`,
      width: `${Math.max(width, hourWidth * 0.5)}%`, // 最小寬度半小時
      zIndex: selectedTask === task.id ? 10 : 1
    };
  };

  const berths = Object.keys(tasksByBerth).sort();

  return (
    <TooltipProvider>
      <Card className="bg-slate-800/50 backdrop-blur-sm border-slate-600/50">
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="text-slate-200 flex items-center gap-2">
              <Calendar className="w-5 h-5" />
              排程甘特圖
            </CardTitle>

            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setZoomLevel(Math.max(0.5, zoomLevel - 0.25))}
                className="border-slate-600 text-slate-300 hover:bg-slate-700"
              >
                <ZoomOut className="w-4 h-4" />
              </Button>
              <span className="text-sm text-slate-400">{Math.round(zoomLevel * 100)}%</span>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setZoomLevel(Math.min(2, zoomLevel + 0.25))}
                className="border-slate-600 text-slate-300 hover:bg-slate-700"
              >
                <ZoomIn className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </CardHeader>

        <CardContent>
          <div className="space-y-4">
            {/* 日期標題列 */}
            <div className="grid grid-cols-8 gap-2 mb-4">
              <div className="font-medium text-slate-300">泊位</div>
              {dateRange.map((date, index) => (
                <div key={index} className="text-center">
                  <div className="text-sm font-medium text-slate-300">
                    {date.toLocaleDateString('zh-TW', { month: '2-digit', day: '2-digit' })}
                  </div>
                  <div className="text-xs text-slate-400">
                    {date.toLocaleDateString('zh-TW', { weekday: 'short' })}
                  </div>
                </div>
              ))}
            </div>

            {/* 甘特圖主體 */}
            <div className="space-y-3">
              {berths.map((berthId) => {
                const berthTasks = tasksByBerth[berthId];
                const berthName = berthTasks[0]?.berthName || berthId;

                return (
                  <div key={berthId} className="grid grid-cols-8 gap-2 items-center">
                    {/* 泊位名稱 */}
                    <div className="flex items-center gap-2 text-sm">
                      <MapPin className="w-4 h-4 text-slate-400" />
                      <div>
                        <div className="font-medium text-slate-300">{berthName}</div>
                        <div className="text-xs text-slate-500">{berthId}</div>
                      </div>
                    </div>

                    {/* 7天時間軸 */}
                    {dateRange.map((date, dayIndex) => {
                      const dayTasks = berthTasks.filter(task => task.day === dayIndex);

                      return (
                        <div key={dayIndex} className="relative h-12 bg-slate-700/20 rounded-lg overflow-hidden">
                          {/* 24小時網格 */}
                          <div className="absolute inset-0 flex">
                            {Array.from({ length: 24 }, (_, hour) => (
                              <div
                                key={hour}
                                className="flex-1 border-r border-slate-600/20 last:border-r-0"
                                style={{ minWidth: `${100 / 24 * zoomLevel}%` }}
                              />
                            ))}
                          </div>

                          {/* 任務塊 */}
                          {dayTasks.map((task) => (
                            <Tooltip key={task.id}>
                              <TooltipTrigger asChild>
                                <div
                                  className={`absolute top-1 h-10 rounded border-2 cursor-pointer transition-all duration-200 hover:scale-105 ${
                                    getTaskColor(task)
                                  } ${
                                    selectedTask === task.id ? 'ring-2 ring-white/50 scale-105' : ''
                                  }`}
                                  style={getTaskStyle(task)}
                                  onClick={() => handleTaskClick(task)}
                                >
                                  <div className="h-full flex items-center justify-center text-white text-xs font-medium px-2">
                                    <div className="flex items-center gap-1 truncate">
                                      {getTaskTypeIcon(task.type)}
                                      <span className="truncate">
                                        {compact ? task.vesselName.slice(0, 6) : task.vesselName}
                                      </span>
                                    </div>
                                  </div>

                                  {/* 風險指示器 */}
                                  {showWeatherRisk && task.weatherRisk === 'danger' && (
                                    <div className="absolute -top-1 -right-1 w-3 h-3 bg-red-500 rounded-full flex items-center justify-center">
                                      <AlertTriangle className="w-2 h-2 text-white" />
                                    </div>
                                  )}
                                </div>
                              </TooltipTrigger>

                              <TooltipContent side="top" className="bg-slate-800 border-slate-600 max-w-sm">
                                <div className="space-y-2">
                                  <div className="flex items-center gap-2">
                                    <Ship className="w-4 h-4 text-blue-400" />
                                    <div>
                                      <div className="font-medium text-slate-200">{task.vesselName}</div>
                                      {task.vesselNameEn && (
                                        <div className="text-xs text-slate-400">{task.vesselNameEn}</div>
                                      )}
                                    </div>
                                  </div>

                                  <div className="grid grid-cols-2 gap-2 text-sm">
                                    <div className="text-slate-400">作業類型:</div>
                                    <div className="text-slate-200">{getTypeLabel(task.type)}</div>

                                    <div className="text-slate-400">時間:</div>
                                    <div className="text-slate-200">
                                      {task.startTime}:00 - {task.startTime + task.duration}:00
                                    </div>

                                    <div className="text-slate-400">狀態:</div>
                                    <div className="text-slate-200">{getStatusLabel(task.status)}</div>

                                    <div className="text-slate-400">優先級:</div>
                                    <Badge className={
                                      task.priority === 'high' ? 'bg-red-500/20 text-red-400' :
                                      task.priority === 'medium' ? 'bg-yellow-500/20 text-yellow-400' :
                                      'bg-green-500/20 text-green-400'
                                    }>
                                      {task.priority === 'high' ? '高' : task.priority === 'medium' ? '中' : '低'}
                                    </Badge>
                                  </div>

                                  {task.weatherRisk && showWeatherRisk && (
                                    <div className="flex items-center gap-2">
                                      <AlertTriangle className="w-4 h-4 text-yellow-400" />
                                      <span className="text-sm text-slate-300">
                                        天氣風險: {task.weatherRisk === 'safe' ? '安全' : task.weatherRisk === 'warning' ? '警告' : '危險'}
                                      </span>
                                    </div>
                                  )}

                                  {task.cargo && (
                                    <div className="text-xs text-slate-400">
                                      貨物: {task.cargo}
                                    </div>
                                  )}

                                  {task.notes && (
                                    <div className="text-xs text-slate-400 border-t border-slate-600 pt-2">
                                      {task.notes}
                                    </div>
                                  )}
                                </div>
                              </TooltipContent>
                            </Tooltip>
                          ))}

                          {/* 當前時間指示線（僅今天） */}
                          {dayIndex === 0 && (
                            <div
                              className="absolute top-0 bottom-0 w-0.5 bg-red-400 z-20"
                              style={{
                                left: `${(new Date().getHours() * (100 / 24) * zoomLevel)}%`
                              }}
                            />
                          )}
                        </div>
                      );
                    })}
                  </div>
                );
              })}
            </div>

            {/* 圖例 */}
            <div className="border-t border-slate-600/50 pt-4">
              <div className="flex flex-wrap gap-4 text-sm">
                <div className="flex items-center gap-1">
                  <div className="w-3 h-3 bg-blue-500/80 rounded"></div>
                  <span className="text-slate-400">已排程</span>
                </div>
                <div className="flex items-center gap-1">
                  <div className="w-3 h-3 bg-emerald-500/80 rounded"></div>
                  <span className="text-slate-400">已完成</span>
                </div>
                <div className="flex items-center gap-1">
                  <div className="w-3 h-3 bg-orange-500/80 rounded"></div>
                  <span className="text-slate-400">延誤</span>
                </div>
                {showWeatherRisk && (
                  <>
                    <div className="flex items-center gap-1">
                      <div className="w-3 h-3 bg-green-500/80 rounded"></div>
                      <span className="text-slate-400">天氣安全</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <div className="w-3 h-3 bg-yellow-500/80 rounded"></div>
                      <span className="text-slate-400">天氣警告</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <div className="w-3 h-3 bg-red-500/80 rounded"></div>
                      <span className="text-slate-400">天氣危險</span>
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </TooltipProvider>
  );
};

export default GanttChart;