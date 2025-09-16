import React, { useState, useRef } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Anchor,
  Ship,
  Clock,
  CloudRain,
  Wind,
  AlertTriangle,
  CheckCircle,
  Timer,
  Waves,
  Calendar,
  ArrowRight,
  Home,
  BarChart3,
  ArrowUpDown
} from "lucide-react";

// 導入新的泊位管理組件和類型
import BerthStatusCard from './BerthStatusCard';
import PortRealtimeInfo from './PortRealtimeInfo';
import { PortId, BerthStatus } from '@/types/berth';
import {
  getBerthsByPort,
  assignVesselToBerth,
  updateBerthStatus
} from '@/lib/berth-management';

interface WaitingShip {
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


interface ScheduleTask {
  id: string;
  shipName: string;
  berthId: string;
  startTime: number; // hours from now
  duration: number; // hours
  type: 'unloading' | 'loading' | 'maintenance';
  status: 'scheduled' | 'in_progress' | 'completed';
}

interface WeatherData {
  day: number; // 0, 1, 2 for three days
  hour: number;
  windSpeed: number;
  rainfall: number;
  waveHeight: number;
  riskLevel: 'safe' | 'warning' | 'danger';
}

type RiskLevel = 'safe' | 'warning' | 'danger';

const calculateRiskLevel = (windSpeed: number, rainfall: number): RiskLevel => {
  if (windSpeed > 15 || rainfall > 20) return 'danger';
  if (windSpeed > 10 || rainfall > 10) return 'warning';
  return 'safe';
};

const MidTermScheduling = () => {
  const [draggedShip, setDraggedShip] = useState<WaitingShip | null>(null);
  const [hoveredBerth, setHoveredBerth] = useState<string | null>(null);
  const [selectedPort, setSelectedPort] = useState<PortId>('kaohsiung');
  const dragCounter = useRef(0);

  const [waitingShips, setWaitingShips] = useState<WaitingShip[]>([
    {
      id: '1',
      vesselCode: '623989/0013',
      vesselName: '明亮7號',
      vesselNameEn: '',
      berthCode: '8807',
      dimensions: '14m/20',
      agent: '1017-/明亮運輸船業',
      purpose: '2/空船',
      vesselType: '工作船',
      imo: '#928110',
      cargo: '空船作業',
      waitingTime: '2小時',
      priority: 'high'
    },
    {
      id: '2',
      vesselCode: '613029/0004',
      vesselName: '斯里達邁',
      vesselNameEn: 'SERI DAMAI',
      berthCode: '8201',
      dimensions: '293m/115466',
      agent: '1228-/經偉船務公司',
      purpose: '4/卸非兩岸',
      vesselType: '液化天然氣',
      imo: '9896440',
      cargo: '液化天然氣 - 115466 噸',
      waitingTime: '4小時',
      priority: 'medium'
    },
    {
      id: '3',
      vesselCode: '502553/0010',
      vesselName: '嫚妮',
      vesselNameEn: 'AMANI',
      berthCode: '8201',
      dimensions: '288m/102585',
      agent: '1228-/經偉船務公司',
      purpose: '4/卸非兩岸',
      vesselType: '液化天然氣',
      imo: '9661869',
      cargo: '液化天然氣 - 102585 噸',
      waitingTime: '1小時',
      priority: 'high'
    },
    {
      id: '4',
      vesselCode: '291005/0008',
      vesselName: '高威',
      vesselNameEn: 'CELSIUS GALWAY',
      berthCode: '8201',
      dimensions: '288m/102585',
      agent: '1228-/經偉船務公司',
      purpose: '4/卸非兩岸',
      vesselType: '液化天然氣',
      imo: '9958999',
      cargo: '液化天然氣 - 102585 噸',
      waitingTime: '6小時',
      priority: 'low'
    },
    {
      id: '5',
      vesselCode: '458721/0007',
      vesselName: '海洋之星',
      vesselNameEn: 'OCEAN STAR',
      berthCode: '8203',
      dimensions: '245m/85000',
      agent: '1150-/長榮海運',
      purpose: '1/裝貨',
      vesselType: '貨櫃船',
      imo: '9654321',
      cargo: '貨櫃 - 2500 TEU',
      waitingTime: '3小時',
      priority: 'medium'
    },
    {
      id: '6',
      vesselCode: '789456/0012',
      vesselName: '龍騰號',
      vesselNameEn: 'DRAGON RISE',
      berthCode: '8805',
      dimensions: '180m/45000',
      agent: '1089-/陽明海運',
      purpose: '3/卸裝',
      vesselType: '散貨船',
      imo: '9123456',
      cargo: '煤炭/鐵砂 - 45000 噸',
      waitingTime: '5小時',
      priority: 'high'
    }
  ]);

  // 使用新的泊位管理系統獲取泊位數據
  const berthStatuses = getBerthsByPort(selectedPort);

  const [scheduledTasks, setScheduledTasks] = useState<ScheduleTask[]>([
    { id: 'task-1', shipName: 'COSCO SHIPPING', berthId: 'berth-1', startTime: 2, duration: 6, type: 'unloading', status: 'in_progress' },
    { id: 'task-2', shipName: 'HAPAG LLOYD', berthId: 'berth-4', startTime: 8, duration: 4, type: 'loading', status: 'scheduled' }
  ]);

  // 三天天氣資料 (9/11-9/13) - 每天24小時 
  const weatherData: WeatherData[] = [
    // 第一天 (9/11) - 上午好天氣，下午有風雨
    ...Array.from({ length: 24 }, (_, hour) => {
      const windSpeed = hour < 12 ? 8 + Math.sin(hour / 3) * 3 : 15 + Math.sin(hour / 2) * 8;
      const rainfall = hour < 12 ? 0 : hour < 18 ? (hour - 12) * 3 : Math.max(0, 20 - (hour - 18) * 2);
      return {
        day: 0,
        hour,
        windSpeed,
        rainfall,
        waveHeight: hour < 12 ? 0.5 + Math.sin(hour / 4) * 0.3 : 1.2 + Math.sin(hour / 3) * 0.8,
        riskLevel: calculateRiskLevel(windSpeed, rainfall)
      };
    }),
    
    // 第二天 (9/12) - 整日多雲有風
    ...Array.from({ length: 24 }, (_, hour) => {
      const windSpeed = 12 + Math.sin(hour / 4) * 6;
      const rainfall = Math.max(0, 5 + Math.sin(hour / 6) * 8);
      return {
        day: 1,
        hour,
        windSpeed,
        rainfall,
        waveHeight: 0.8 + Math.sin(hour / 5) * 0.5,
        riskLevel: calculateRiskLevel(windSpeed, rainfall)
      };
    }),
    
    // 第三天 (9/13) - 早上有雨，下午轉晴
    ...Array.from({ length: 24 }, (_, hour) => {
      const windSpeed = hour < 10 ? 18 + Math.sin(hour / 2) * 5 : 10 + Math.sin(hour / 4) * 4;
      const rainfall = hour < 10 ? 15 + Math.sin(hour / 3) * 10 : Math.max(0, (10 - hour) * 2);
      return {
        day: 2,
        hour,
        windSpeed,
        rainfall,
        waveHeight: hour < 10 ? 1.5 + Math.sin(hour / 2) * 0.7 : 0.6 + Math.sin(hour / 6) * 0.4,
        riskLevel: calculateRiskLevel(windSpeed, rainfall)
      };
    })
  ];

  const handleDragStart = (ship: WaitingShip) => {
    setDraggedShip(ship);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleDragEnter = (e: React.DragEvent, berthId: string) => {
    e.preventDefault();
    dragCounter.current++;
    setHoveredBerth(berthId);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    dragCounter.current--;
    if (dragCounter.current === 0) {
      setHoveredBerth(null);
    }
  };

  const handleDrop = async (e: React.DragEvent, berthId: string) => {
    e.preventDefault();
    dragCounter.current = 0;
    setHoveredBerth(null);

    if (draggedShip) {
      // 使用新的泊位分配邏輯
      const result = await assignVesselToBerth(
        draggedShip.id,
        draggedShip.vesselName,
        berthId,
        6 // 預設6小時作業時間
      );

      if (result.success) {
        const newTask: ScheduleTask = {
          id: `task-${Date.now()}`,
          shipName: draggedShip.vesselName,
          berthId,
          startTime: 1,
          duration: 6,
          type: 'unloading',
          status: 'scheduled'
        };
        setScheduledTasks(prev => [...prev, newTask]);

        // 從等待列表中移除已分配的船舶
        setWaitingShips(prev => prev.filter(ship => ship.id !== draggedShip.id));
      } else {
        console.error('泊位分配失敗:', result.error);
        // 可以在這裡添加錯誤提示
      }
    }
    setDraggedShip(null);
  };

  const getPriorityColor = (priority: 'high' | 'medium' | 'low') => {
    switch (priority) {
      case 'high': return 'border-red-500 text-red-400';
      case 'medium': return 'border-yellow-500 text-yellow-400';
      case 'low': return 'border-green-500 text-green-400';
    }
  };


  const getRiskLevelColor = (riskLevel: string) => {
    switch (riskLevel) {
      case 'safe': return 'bg-green-500';
      case 'warning': return 'bg-yellow-500';
      case 'danger': return 'bg-red-500';
      default: return 'bg-gray-500';
    }
  };

  // 獲取某天某小時的天氣數據
  const getWeatherAtTime = (day: number, hour: number): WeatherData | undefined => {
    return weatherData.find(w => w.day === day && w.hour === hour);
  };

  // 更新船隻優先級
  const updateShipPriority = (shipId: string, newPriority: 'high' | 'medium' | 'low') => {
    setWaitingShips(prev => prev.map(ship =>
      ship.id === shipId ? { ...ship, priority: newPriority } : ship
    ));
  };

  // 按優先級排序船隻
  const sortedWaitingShips = [...waitingShips].sort((a, b) => {
    const priorityOrder = { 'high': 0, 'medium': 1, 'low': 2 };
    return priorityOrder[a.priority] - priorityOrder[b.priority];
  });

  // 處理換行顯示的函數
  const renderWithLineBreaks = (text: string) => {
    return text.split('/').map((line, index) => (
      <div key={index}>{line}</div>
    ));
  };

  // 切換港口
  const handlePortChange = (port: PortId) => {
    setSelectedPort(port);
  };

  // 處理泊位狀態變更
  const handleBerthStatusChange = async (berthId: string, status: BerthStatus) => {
    const result = await updateBerthStatus(berthId, status);
    if (result.success) {
      // 狀態更新成功，組件會自動重新渲染
      console.log('泊位狀態更新成功');
    } else {
      console.error('泊位狀態更新失敗:', result.error);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-900 via-blue-700 to-cyan-500 p-6">
      {/* Header */}
      <div className="mb-6 relative">
        <Button
          onClick={() => window.location.href = '/'}
          variant="outline"
          size="sm"
          className="absolute left-0 top-1/2 transform -translate-y-1/2 border-cyan-300/50 text-white bg-blue-800/50 hover:bg-blue-700/70 backdrop-blur-sm"
        >
          <Home className="w-4 h-4 mr-2" />
          首頁
        </Button>
        <div className="text-center">
          <h1 className="text-4xl font-bold text-white drop-shadow-lg mb-4">🌊 中期排程協調安排 (已更新)</h1>
          <p className="text-xl text-blue-50 drop-shadow">⛵ 24小時至72小時的港口泊位與進港船隻協調 (9/11-9/13) - 新增6艘船舶</p>
        </div>
      </div>

      <div className="space-y-6">
        {/* 第一列 - 港口即時資訊 */}
        <div className="grid grid-cols-1 gap-6">
          <PortRealtimeInfo
            selectedPortId={selectedPort}
            onPortChange={handlePortChange}
          />
        </div>

        {/* 第二列 - 泊位即時狀態 */}
        <div className="grid grid-cols-1 gap-6">

          {/* 泊位即時狀態網格 */}
          <Card className="bg-blue-900/40 backdrop-blur-md border-cyan-300/30 shadow-xl">
            <CardHeader>
              <CardTitle className="text-blue-100 flex items-center gap-2">
                <Anchor className="w-5 h-5" />
                泊位即時狀態
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                {berthStatuses.map((berth) => (
                  <div
                    key={berth.id}
                    onDragOver={handleDragOver}
                    onDragEnter={(e) => handleDragEnter(e, berth.id)}
                    onDragLeave={handleDragLeave}
                    onDrop={(e) => berth.status === 'available' ? handleDrop(e, berth.id) : e.preventDefault()}
                    className={`transition-all duration-200 ${
                      hoveredBerth === berth.id && berth.status === 'available'
                        ? 'ring-2 ring-blue-400 ring-opacity-75 transform scale-105'
                        : ''
                    } ${
                      berth.status === 'available'
                        ? 'cursor-pointer'
                        : 'cursor-not-allowed opacity-75'
                    }`}
                  >
                    <BerthStatusCard
                      berth={berth}
                      onStatusChange={handleBerthStatusChange}
                      showActions={true}
                    />
                  </div>
                ))}
              </div>

              {/* 拖拉提示 */}
              {draggedShip && (
                <div className="mt-4 p-4 bg-blue-600/20 border border-blue-400/30 rounded-lg">
                  <div className="flex items-center gap-2 text-blue-200">
                    <Ship className="w-4 h-4" />
                    <span className="text-sm">
                      正在拖拉: <strong>{draggedShip.vesselName}</strong> - 拖拉到可用的泊位以進行分配
                    </span>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* 第二列 - 等待指派船隻 */}
        <div className="grid grid-cols-1 gap-6">
          {/* 等待指派船隻 */}
          <Card className="bg-blue-900/40 backdrop-blur-md border-cyan-300/30 shadow-xl">
            <CardHeader>
              <CardTitle className="text-blue-100 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Ship className="w-5 h-5" />
                  等待指派船隻
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <ArrowUpDown className="w-4 h-4" />
                  <span className="text-slate-300">按優先級排序：高 → 低</span>
                </div>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="rounded-lg border border-slate-600/50 overflow-hidden">
                <Table>
                  <TableHeader>
                    <TableRow className="border-slate-600/50 bg-slate-700/30">
                      <TableHead className="text-slate-300 font-medium">優先級</TableHead>
                      <TableHead className="text-slate-300 font-medium">
                        <div>船編</div>
                        <div>航次</div>
                      </TableHead>
                      <TableHead className="text-slate-300 font-medium">靠泊碼頭</TableHead>
                      <TableHead className="text-slate-300 font-medium">船名</TableHead>
                      <TableHead className="text-slate-300 font-medium">
                        <div>總長</div>
                        <div>噸位</div>
                      </TableHead>
                      <TableHead className="text-slate-300 font-medium">港代理</TableHead>
                      <TableHead className="text-slate-300 font-medium">進出港口目的</TableHead>
                      <TableHead className="text-slate-300 font-medium">
                        <div>船舶種類</div>
                        <div>航線</div>
                      </TableHead>
                      <TableHead className="text-slate-300 font-medium">IMO</TableHead>
                      <TableHead className="text-slate-300 font-medium">預估裝卸量</TableHead>
                      <TableHead className="text-slate-300 font-medium">等待時間</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {sortedWaitingShips.map((ship) => (
                      <TableRow
                        key={ship.id}
                        draggable
                        onDragStart={() => handleDragStart(ship)}
                        className="border-slate-600/30 hover:bg-slate-700/20 transition-colors cursor-move"
                      >
                        <TableCell className="text-slate-200">
                          <Select
                            value={ship.priority}
                            onValueChange={(value: 'high' | 'medium' | 'low') => updateShipPriority(ship.id, value)}
                          >
                            <SelectTrigger className={`w-24 h-8 ${getPriorityColor(ship.priority)} border-current bg-transparent text-xs`}>
                              <SelectValue>
                                {ship.priority === 'high' ? '高優先' : ship.priority === 'medium' ? '中優先' : '低優先'}
                              </SelectValue>
                            </SelectTrigger>
                            <SelectContent className="bg-slate-800 border-slate-600">
                              <SelectItem value="high" className="text-red-400">高優先</SelectItem>
                              <SelectItem value="medium" className="text-yellow-400">中優先</SelectItem>
                              <SelectItem value="low" className="text-green-400">低優先</SelectItem>
                            </SelectContent>
                          </Select>
                        </TableCell>
                        <TableCell className="text-slate-200 font-mono text-sm">
                          {renderWithLineBreaks(ship.vesselCode)}
                        </TableCell>
                        <TableCell className="text-slate-200 text-sm">
                          {ship.berthCode}
                        </TableCell>
                        <TableCell className="text-slate-200 font-medium">
                          <div>
                            <div>{ship.vesselName}</div>
                            {ship.vesselNameEn && (
                              <div className="text-xs text-slate-400 font-mono">
                                {ship.vesselNameEn}
                              </div>
                            )}
                          </div>
                        </TableCell>
                        <TableCell className="text-slate-200 text-sm font-mono">
                          {renderWithLineBreaks(ship.dimensions)}
                        </TableCell>
                        <TableCell className="text-slate-200 text-sm">
                          {renderWithLineBreaks(ship.agent)}
                        </TableCell>
                        <TableCell className="text-slate-200 text-sm">
                          {renderWithLineBreaks(ship.purpose)}
                        </TableCell>
                        <TableCell className="text-slate-200 text-sm">
                          <div>
                            <div>{ship.vesselType}</div>
                          </div>
                        </TableCell>
                        <TableCell className="text-slate-200 font-mono text-sm">
                          {ship.imo}
                        </TableCell>
                        <TableCell className="text-slate-200 text-sm">
                          {ship.cargo}
                        </TableCell>
                        <TableCell className="text-slate-200">
                          <div className="flex items-center gap-1 text-slate-500">
                            <Timer className="w-3 h-3" />
                            {ship.waitingTime}
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* 第三列 - 船隻排程甘特圖 */}
        <div className="grid grid-cols-1 gap-6">
          {/* 船隻排程甘特圖 */}
          <Card className="bg-blue-900/40 backdrop-blur-md border-cyan-300/30 shadow-xl">
            <CardHeader>
              <CardTitle className="text-blue-100 flex items-center gap-2">
                <Calendar className="w-5 h-5" />
                船隻排程甘特圖 (重新設計)
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {/* 表格区域 */}
                <div className="relative overflow-x-auto">
                  <div className="grid grid-cols-4 gap-2 text-base text-slate-400 mb-4">
                    <div className="col-span-1 text-slate-300 font-medium">船隻</div>
                    {['09/11', '09/12', '09/13'].map((date) => (
                      <div key={date} className="text-center font-medium">
                        {date}
                      </div>
                    ))}
                  </div>

                  {/* 建立船隻排程資料結構 */}
                  {(() => {
                    // 直接使用等待船隻資料建立排程
                    const shipScheduleData = [];

                    // 如果沒有現有排程，顯示等待船隻的預設排程
                    if (shipScheduleData.length === 0) {
                      sortedWaitingShips.forEach((ship, shipIndex) => {
                        // 為每艘船生成作業排程，仿照長期排程的做法
                        const schedules = [];

                        // 仿照長期排程，為每艘船分配特定的天數和時段
                        switch (shipIndex) {
                          case 0: // 明亮7號 - 工作船，空船
                            schedules.push({ day: 0, start: 8, duration: 6, type: '裝載', status: 'normal' });
                            break;
                          case 1: // 斯里達邁 - LNG船，卸載
                            schedules.push({ day: 0, start: 10, duration: 8, type: '卸載', status: 'warning' });
                            schedules.push({ day: 1, start: 14, duration: 4, type: '離港', status: 'normal' });
                            break;
                          case 2: // 嫚妮 - LNG船，卸載
                            schedules.push({ day: 1, start: 6, duration: 12, type: '卸載', status: 'critical' });
                            break;
                          case 3: // 高威 - LNG船，卸載
                            schedules.push({ day: 2, start: 7, duration: 8, type: '卸載', status: 'normal' });
                            break;
                          case 4: // 海洋之星 - 貨櫃船，裝載
                            schedules.push({ day: 0, start: 16, duration: 8, type: '裝載', status: 'warning' });
                            schedules.push({ day: 1, start: 20, duration: 4, type: '離港', status: 'normal' });
                            break;
                          case 5: // 龍騰號 - 散貨船，卸裝
                            schedules.push({ day: 2, start: 15, duration: 6, type: '卸載', status: 'critical' });
                            schedules.push({ day: 2, start: 21, duration: 2, type: '裝載', status: 'warning' });
                            break;
                        }

                        shipScheduleData.push({
                          vesselName: ship.vesselName,
                          vesselNameEn: ship.vesselNameEn,
                          vesselCode: ship.vesselCode,
                          berthCode: ship.berthCode,
                          imo: ship.imo,
                          schedule: schedules,
                          priority: ship.priority
                        });
                      });
                    }

                    return shipScheduleData.map((ship, idx) => (
                      <div key={idx} className="grid grid-cols-4 gap-2 items-center">
                        <div className="col-span-1">
                          <div className="w-40 pr-4">
                            <div className="text-base font-medium text-slate-300">{ship.berthCode || `泊位${idx + 1}`}</div>
                            <div className="text-sm text-slate-400">
                              {ship.vesselName}
                              {ship.vesselNameEn && (
                                <div className="text-xs text-slate-500 font-mono">
                                  {ship.vesselNameEn}
                                </div>
                              )}
                            </div>
                          </div>
                        </div>
                        
                        {[0, 1, 2].map((dayIdx) => {
                          const daySchedules = ship.schedule.filter((s: any) => s.day === dayIdx);
                          return (
                            <div key={dayIdx} className="h-12 relative bg-slate-800/30 rounded">
                              {daySchedules.length > 0 ? (
                                <div className="flex gap-1 h-full p-1">
                                  {daySchedules.map((schedule: any, idx: number) => (
                                    <div
                                      key={idx}
                                      className={`rounded text-center flex items-center justify-center text-white text-xs font-medium opacity-80 hover:opacity-100 cursor-pointer transition-all hover:scale-105 ${
                                        schedule.status === 'critical' ? 'bg-red-500 shadow-red-500/50' :
                                        schedule.status === 'warning' ? 'bg-yellow-500 shadow-yellow-500/50' : 'bg-blue-500 shadow-blue-500/50'
                                      } shadow-lg`}
                                      title={`${schedule.type}\n時間: ${schedule.start}:00-${schedule.start + schedule.duration}:00\n時長: ${schedule.duration}小時`}
                                      style={{
                                        flex: schedule.duration,
                                        fontSize: daySchedules.length > 3 ? '9px' : '11px',
                                        minWidth: '30px'
                                      }}
                                    >
                                      <div className="text-center">
                                        <div>{schedule.type}</div>
                                        <div className="text-[8px] opacity-75">{schedule.duration}h</div>
                                      </div>
                                    </div>
                                  ))}
                                </div>
                              ) : (
                                <div className="h-full bg-slate-700/20 rounded flex items-center justify-center text-xs text-slate-500">
                                  無排程
                                </div>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    ));
                  })()}
                </div>

                {/* 圖例和統計 */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4 text-sm text-slate-400">
                    <div className="flex items-center gap-1">
                      <div className="w-3 h-3 bg-blue-500 rounded"></div>
                      <span>正常作業</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <div className="w-3 h-3 bg-yellow-500 rounded"></div>
                      <span>需注意</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <div className="w-3 h-3 bg-red-500 rounded"></div>
                      <span>高優先級</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <div className="w-3 h-3 bg-slate-700 rounded"></div>
                      <span>無排程</span>
                    </div>
                  </div>
                  <div className="text-xs text-slate-500">
                    顯示 {sortedWaitingShips.length} 艘船舶的3日作業排程 (已更新)
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* 第四列 - 天氣預報和氣象預警 */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* 未來三天天氣預報 */}
          <Card className="bg-blue-900/40 backdrop-blur-md border-cyan-300/30 shadow-xl">
            <CardHeader>
              <CardTitle className="text-blue-100 flex items-center gap-2">
                <CloudRain className="w-5 h-5" />
                未來三天天氣預報與風險分析
              </CardTitle>
            </CardHeader>
            <CardContent>
              {/* 三天對比表格 */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                {[0, 1, 2].map(day => {
                  const dayNames = ['今日 (9/11)', '明日 (9/12)', '後日 (9/13)'];
                  const dayWeather = weatherData.filter(w => w.day === day);
                  const avgWind = dayWeather.reduce((sum, w) => sum + w.windSpeed, 0) / dayWeather.length;
                  const avgRain = dayWeather.reduce((sum, w) => sum + w.rainfall, 0) / dayWeather.length;
                  const maxWave = Math.max(...dayWeather.map(w => w.waveHeight));
                  const dangerHours = dayWeather.filter(w => w.riskLevel === 'danger').length;
                  const warningHours = dayWeather.filter(w => w.riskLevel === 'warning').length;
                  
                  return (
                    <div key={day} className="bg-slate-700/30 rounded-lg p-4">
                      <h4 className="text-slate-300 font-medium mb-3">{dayNames[day]}</h4>
                      <div className="space-y-2 text-sm">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <Wind className="w-4 h-4 text-blue-400" />
                            <span className="text-slate-400">平均風速</span>
                          </div>
                          <span className="text-slate-200">{avgWind.toFixed(1)} 節</span>
                        </div>
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <CloudRain className="w-4 h-4 text-blue-400" />
                            <span className="text-slate-400">平均降雨</span>
                          </div>
                          <span className="text-slate-200">{avgRain.toFixed(1)} mm</span>
                        </div>
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <Waves className="w-4 h-4 text-blue-400" />
                            <span className="text-slate-400">最大浪高</span>
                          </div>
                          <span className="text-slate-200">{maxWave.toFixed(1)} m</span>
                        </div>
                        
                        {/* 風險時段統計 */}
                        <div className="mt-3 pt-3 border-t border-slate-600/30">
                          <div className="text-base text-slate-400 mb-2">風險時段統計</div>
                          <div className="flex gap-2">
                            {dangerHours > 0 && (
                              <Badge className="bg-red-600 text-xs">
                                危險 {dangerHours}hr
                              </Badge>
                            )}
                            {warningHours > 0 && (
                              <Badge className="bg-yellow-600 text-xs">
                                警告 {warningHours}hr
                              </Badge>
                            )}
                            {dangerHours === 0 && warningHours === 0 && (
                              <Badge className="bg-green-600 text-xs">
                                全日安全
                              </Badge>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* 72小時風險趨勢圖 */}
              <div className="bg-slate-700/20 rounded-lg p-4">
                <h4 className="text-slate-300 font-medium mb-3">72小時作業風險趨勢</h4>
                <div className="flex items-end justify-center h-20 gap-1">
                  {Array.from({ length: 72 }, (_, hour) => {
                    const day = Math.floor(hour / 24);
                    const hourOfDay = hour % 24;
                    const weather = getWeatherAtTime(day, hourOfDay);
                    const riskHeight = weather?.riskLevel === 'danger' ? 80 : 
                                     weather?.riskLevel === 'warning' ? 50 : 20;
                    
                    return (
                      <div
                        key={hour}
                        className={`w-1 rounded-t ${getRiskLevelColor(weather?.riskLevel || 'safe')} opacity-80`}
                        style={{ height: `${riskHeight}%` }}
                        title={`第${day + 1}天 ${hourOfDay}:00 - ${weather?.riskLevel === 'danger' ? '危險' : weather?.riskLevel === 'warning' ? '警告' : '安全'}`}
                      />
                    );
                  })}
                </div>
                <div className="flex justify-between text-base text-slate-500 mt-2">
                  <span>9/11 00:00</span>
                  <span>9/12 00:00</span>
                  <span>9/13 00:00</span>
                  <span>9/14 00:00</span>
                </div>
              </div>
              
              {/* 圖例 */}
              <div className="flex items-center justify-center gap-6 mt-4 text-base text-slate-400">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 bg-green-500 rounded"></div>
                  <span>安全</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 bg-yellow-500 rounded"></div>
                  <span>警告</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 bg-red-500 rounded"></div>
                  <span>危險</span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* 氣象預警系統 */}
          <Card className="bg-blue-900/40 backdrop-blur-md border-cyan-300/30 shadow-xl">
            <CardHeader>
              <CardTitle className="text-blue-100 flex items-center gap-2">
                <AlertTriangle className="w-5 h-5" />
                氣象預警系統
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div className="flex items-center justify-between p-3 bg-red-500/10 border border-red-500/30 rounded-lg">
                  <div>
                    <h4 className="text-red-400 font-medium">高風險警告</h4>
                    <p className="text-base text-slate-400">9/13 06:00-10:00 強風暴雨</p>
                  </div>
                  <AlertTriangle className="w-5 h-5 text-red-400" />
                </div>
                
                <div className="flex items-center justify-between p-3 bg-yellow-500/10 border border-yellow-500/30 rounded-lg">
                  <div>
                    <h4 className="text-yellow-400 font-medium">中度警告</h4>
                    <p className="text-base text-slate-400">9/11 14:00-17:00 風力增強</p>
                  </div>
                  <Wind className="w-5 h-5 text-yellow-400" />
                </div>
                
                <div className="flex items-center justify-between p-3 bg-green-500/10 border border-green-500/30 rounded-lg">
                  <div>
                    <h4 className="text-green-400 font-medium">作業建議</h4>
                    <p className="text-base text-slate-400">9/12 全日和9/13下午適合戶外作業</p>
                  </div>
                  <CheckCircle className="w-5 h-5 text-green-400" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* 第四列 - 中期風險評估 */}
        <div className="grid grid-cols-1 gap-6">
          <Card className="bg-blue-900/40 backdrop-blur-md border-cyan-300/30 shadow-xl">
            <CardHeader>
              <CardTitle className="text-blue-100 flex items-center gap-2">
                <BarChart3 className="w-5 h-5" />
                中期風險評估
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                {/* 財務趨勢分析圖表 */}
                <div>
                  <div className="bg-slate-700/30 rounded-lg p-4 h-full">
                    <div className="text-base text-slate-300 font-medium mb-3">財務趨勢分析</div>
                    <div className="grid grid-cols-3 gap-2 text-base text-slate-400 mb-4">
                      {['9/11', '9/12', '9/13'].map((date) => (
                        <div key={date} className="text-center font-medium">
                          {date}
                        </div>
                      ))}
                    </div>

                    {/* 收益預測曲線圖 */}
                    <div className="relative h-32 bg-slate-800/50 rounded-lg p-4 mb-4">
                      <div className="absolute inset-4">
                        {/* 網格線 */}
                        <div className="absolute inset-0">
                          {[0, 25, 50, 75, 100].map(percent => (
                            <div
                              key={percent}
                              className="absolute w-full h-px bg-slate-600/30"
                              style={{ bottom: `${percent}%` }}
                            />
                          ))}
                        </div>

                        {/* 收益曲線 */}
                        <svg className="w-full h-full">
                          <defs>
                            <linearGradient id="midRevenueGradient" x1="0%" y1="0%" x2="0%" y2="100%">
                              <stop offset="0%" style={{ stopColor: '#10b981', stopOpacity: 0.8 }} />
                              <stop offset="50%" style={{ stopColor: '#f59e0b', stopOpacity: 0.6 }} />
                              <stop offset="100%" style={{ stopColor: '#ef4444', stopOpacity: 0.4 }} />
                            </linearGradient>
                          </defs>

                          {/* 模擬3天的收益數據點和線條 */}
                          {[
                            { x: 16.7, y: 25, revenue: 142000 },
                            { x: 50, y: 65, revenue: 125000 },
                            { x: 83.3, y: 40, revenue: 85000 }
                          ].map((point, idx) => {
                            const nextPoint = [
                              { x: 16.7, y: 25, revenue: 142000 },
                              { x: 50, y: 65, revenue: 125000 },
                              { x: 83.3, y: 40, revenue: 85000 }
                            ][idx + 1];

                            return (
                              <g key={idx}>
                                {nextPoint && (
                                  <line
                                    x1={`${point.x}%`}
                                    y1={`${point.y}%`}
                                    x2={`${nextPoint.x}%`}
                                    y2={`${nextPoint.y}%`}
                                    stroke="url(#midRevenueGradient)"
                                    strokeWidth="3"
                                    strokeLinecap="round"
                                  />
                                )}
                                <circle
                                  cx={`${point.x}%`}
                                  cy={`${point.y}%`}
                                  r="4"
                                  fill="#10b981"
                                  className="drop-shadow-sm"
                                />
                              </g>
                            );
                          })}
                        </svg>

                        {/* Y軸標籤 */}
                        <div className="absolute left-0 top-0 bottom-0 w-12 flex flex-col justify-between text-xs text-slate-500 -ml-12">
                          <span>160K</span>
                          <span>120K</span>
                          <span>80K</span>
                          <span>40K</span>
                          <span>0K</span>
                        </div>
                      </div>
                    </div>

                    {/* 成本預測曲線圖 */}
                    <div className="relative h-24 bg-slate-800/50 rounded-lg p-4">
                      <div className="absolute inset-4">
                        <svg className="w-full h-full">
                          <defs>
                            <linearGradient id="midCostGradient" x1="0%" y1="0%" x2="0%" y2="100%">
                              <stop offset="0%" style={{ stopColor: '#f97316', stopOpacity: 0.9 }} />
                              <stop offset="100%" style={{ stopColor: '#dc2626', stopOpacity: 0.7 }} />
                            </linearGradient>
                          </defs>

                          {/* 模擬3天的成本數據點和線條 */}
                          {[
                            { x: 16.7, y: 70, cost: 95000 },
                            { x: 50, y: 55, cost: 108000 },
                            { x: 83.3, y: 25, cost: 135000 }
                          ].map((point, idx) => {
                            const nextPoint = [
                              { x: 16.7, y: 70, cost: 95000 },
                              { x: 50, y: 55, cost: 108000 },
                              { x: 83.3, y: 25, cost: 135000 }
                            ][idx + 1];

                            return (
                              <g key={idx}>
                                {nextPoint && (
                                  <line
                                    x1={`${point.x}%`}
                                    y1={`${point.y}%`}
                                    x2={`${nextPoint.x}%`}
                                    y2={`${nextPoint.y}%`}
                                    stroke="url(#midCostGradient)"
                                    strokeWidth="2"
                                    strokeLinecap="round"
                                  />
                                )}
                                <circle
                                  cx={`${point.x}%`}
                                  cy={`${point.y}%`}
                                  r="3"
                                  fill="#f97316"
                                  className="drop-shadow-sm"
                                />
                              </g>
                            );
                          })}
                        </svg>
                      </div>
                    </div>

                    {/* 圖例 */}
                    <div className="flex items-center gap-4 text-base text-slate-400 mt-4">
                      <div className="flex items-center gap-1">
                        <div className="w-3 h-3 bg-emerald-500 rounded-full"></div>
                        <span>預期收益趨勢</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <div className="w-3 h-3 bg-orange-500 rounded-full"></div>
                        <span>預期成本趨勢</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* 延滯相關財務分析 */}
                <div className="space-y-4">
                  <div className="text-lg text-slate-300 font-medium mb-4">延滯風險財務評估 (3日)</div>

                  {/* 延滯統計卡片 */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {/* 預期作業延滯 */}
                    <div className="bg-slate-700/30 rounded-lg p-4">
                      <div className="text-sm text-slate-400 mb-2">預期作業延滯</div>
                      <div className="text-2xl font-bold text-red-400 mb-1">1天</div>
                      <div className="text-xs text-slate-500">
                        高風險: 1天 (9/13) | 中風險: 0天
                      </div>
                    </div>

                    {/* 預期延滯衍生費用 */}
                    <div className="bg-slate-700/30 rounded-lg p-4">
                      <div className="text-sm text-slate-400 mb-2">預期延滯衍生費用</div>
                      <div className="text-2xl font-bold text-orange-400 mb-1">$65K</div>
                      <div className="text-xs text-slate-500">
                        平均延滯成本: $65K/天
                      </div>
                    </div>

                    {/* 預期作業費用 */}
                    <div className="bg-slate-700/30 rounded-lg p-4">
                      <div className="text-sm text-slate-400 mb-2">預期作業費用</div>
                      <div className="text-2xl font-bold text-blue-400 mb-1">$1.04M</div>
                      <div className="text-xs text-slate-500">
                        基準成本: $945K (增加率: +10%)
                      </div>
                    </div>
                  </div>

                  {/* 延滯時間和最大費用 */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {/* 預期可能延滯時間 */}
                    <div className="bg-slate-700/30 rounded-lg p-4">
                      <div className="text-base text-slate-300 font-medium mb-3">預期可能延滯時間</div>
                      <div className="space-y-3">
                        <div className="flex items-center justify-between">
                          <div className="text-sm text-slate-400">09/11</div>
                          <div className="flex items-center gap-2">
                            <span className="text-sm font-medium text-green-400">0小時</span>
                            <div className="w-2 h-2 rounded-full bg-green-500"></div>
                          </div>
                        </div>
                        <div className="flex items-center justify-between">
                          <div className="text-sm text-slate-400">09/12</div>
                          <div className="flex items-center gap-2">
                            <span className="text-sm font-medium text-blue-400">2小時</span>
                            <div className="w-2 h-2 rounded-full bg-blue-500"></div>
                          </div>
                        </div>
                        <div className="flex items-center justify-between">
                          <div className="text-sm text-slate-400">09/13</div>
                          <div className="flex items-center gap-2">
                            <span className="text-sm font-medium text-red-400">8小時</span>
                            <div className="w-2 h-2 rounded-full bg-red-500"></div>
                          </div>
                        </div>
                      </div>
                      <div className="mt-4 pt-3 border-t border-slate-600">
                        <div className="text-sm text-slate-400">
                          總延滯時間: <span className="text-red-400 font-medium">10小時</span>
                        </div>
                      </div>
                    </div>

                    {/* 最大可能延滯衍生費用 */}
                    <div className="bg-slate-700/30 rounded-lg p-4">
                      <div className="text-base text-slate-300 font-medium mb-3">最大可能延滯衍生費用</div>
                      <div className="space-y-4">
                        {/* 最壞情況預估 */}
                        <div className="bg-red-500/10 border border-red-500/30 rounded-lg p-3">
                          <div className="text-sm text-red-400 font-medium mb-2">最壞情況 (99%信賴區間)</div>
                          <div className="text-xl font-bold text-red-400">$128K</div>
                        </div>

                        {/* 可能情況預估 */}
                        <div className="bg-yellow-500/10 border border-yellow-500/30 rounded-lg p-3">
                          <div className="text-sm text-yellow-400 font-medium mb-2">可能情況 (80%信賴區間)</div>
                          <div className="text-xl font-bold text-yellow-400">$85K</div>
                        </div>

                        {/* 樂觀情況預估 */}
                        <div className="bg-green-500/10 border border-green-500/30 rounded-lg p-3">
                          <div className="text-sm text-green-400 font-medium mb-2">樂觀情況 (50%信賴區間)</div>
                          <div className="text-xl font-bold text-green-400">$45K</div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* 建議行動 */}
                  <div className="bg-slate-700/30 rounded-lg p-4">
                    <div className="text-base text-slate-300 font-medium mb-3">風險緩解建議</div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <div className="text-sm text-slate-400 font-medium">即時行動</div>
                        <div className="space-y-1">
                          <div className="flex items-center gap-2 text-sm text-slate-400">
                            <div className="w-2 h-2 rounded-full bg-red-400"></div>
                            9/13上午暫停高風險作業
                          </div>
                          <div className="flex items-center gap-2 text-sm text-slate-400">
                            <div className="w-2 h-2 rounded-full bg-yellow-400"></div>
                            提前完成9/12重點任務
                          </div>
                          <div className="flex items-center gap-2 text-sm text-slate-400">
                            <div className="w-2 h-2 rounded-full bg-blue-400"></div>
                            調整人力配置至關鍵作業
                          </div>
                        </div>
                      </div>
                      <div className="space-y-2">
                        <div className="text-sm text-slate-400 font-medium">中期優化</div>
                        <div className="space-y-1">
                          <div className="flex items-center gap-2 text-sm text-slate-400">
                            <div className="w-2 h-2 rounded-full bg-emerald-400"></div>
                            建立氣象早期預警
                          </div>
                          <div className="flex items-center gap-2 text-sm text-slate-400">
                            <div className="w-2 h-2 rounded-full bg-purple-400"></div>
                            評估備用作業方案
                          </div>
                          <div className="flex items-center gap-2 text-sm text-slate-400">
                            <div className="w-2 h-2 rounded-full bg-orange-400"></div>
                            增強設備應急能力
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default MidTermScheduling;
