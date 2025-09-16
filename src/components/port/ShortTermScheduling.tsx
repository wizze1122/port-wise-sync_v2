import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Clock,
  AlertTriangle,
  Command,
  RefreshCw,
  Send,
  Zap,
  CloudRain,
  Wind,
  CheckCircle,
  Ship,
  Truck,
  Users,
  Package,
  Home,
  Calendar
} from "lucide-react";
import { useToast } from "@/components/ui/use-toast";

const ShortTermScheduling = () => {
  const { toast } = useToast();
  const [currentTime, setCurrentTime] = useState(new Date());
  const [isAdaptiveMode, setIsAdaptiveMode] = useState(false);
  const [hasChanges, setHasChanges] = useState(false);
  const [selectedTask, setSelectedTask] = useState(null);
  const [isProcessingReschedule, setIsProcessingReschedule] = useState(false);

  // 模擬當前時間更新
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 30000);
    return () => clearInterval(timer);
  }, []);

  // 模擬作業任務資料
  const [tasks, setTasks] = useState([
    {
      id: 1,
      berthName: 'CY-1 泊位',
      vesselName: 'EVER GOLDEN',
      vesselNameEn: 'EVER GOLDEN',
      vesselCode: '623989/n0013',
      dimensions: '334m / 141,000GT',
      imo: '9508671',
      operations: [
        { id: 'op1', name: '靠泊', type: 'docking', status: 'completed', start: 6, duration: 2, team: 'A組', originalStart: 6 },
        { id: 'op2', name: '卸貨', type: 'unloading', status: 'in_progress', start: 8, duration: 6, team: 'B組', originalStart: 8 },
        { id: 'op3', name: '檢驗', type: 'inspection', status: 'pending', start: 14, duration: 2, team: 'C組', originalStart: 14 },
        { id: 'op4', name: '離泊', type: 'departure', status: 'pending', start: 16, duration: 1, team: 'A組', originalStart: 16 }
      ]
    },
    {
      id: 2,
      berthName: 'CT-2 泊位',
      vesselName: 'MSC LORETO',
      vesselNameEn: 'MSC LORETO',
      vesselCode: '567234/m0021',
      dimensions: '400m / 165,000GT',
      imo: '9774502',
      operations: [
        { id: 'op5', name: '靠泊', type: 'docking', status: 'completed', start: 7, duration: 2, team: 'B組', originalStart: 7 },
        { id: 'op6', name: '裝貨', type: 'loading', status: 'delayed', start: 10, duration: 8, team: 'A組', originalStart: 9 },
        { id: 'op7', name: '離泊', type: 'departure', status: 'pending', start: 18, duration: 1, team: 'B組', originalStart: 17 }
      ]
    },
    {
      id: 3,
      berthName: 'CT-3 泊位',
      vesselName: '台北輪',
      vesselCode: '789456/t0033',
      dimensions: '180m / 25,000GT',
      imo: '9123456',
      operations: [
        { id: 'op8', name: '維護', type: 'maintenance', status: 'pending', start: 20, duration: 4, team: 'C組', originalStart: 20 }
      ]
    }
  ]);

  // 天氣疊加層資料
  const [weatherOverlay] = useState([
    { type: 'rain', intensity: 'light', start: 10, duration: 3 },
    { type: 'wind', intensity: 'moderate', start: 15, duration: 2 }
  ]);

  // 風險評估資料
  const [risks] = useState([
    { id: 1, level: 'warning', message: 'CT-2泊位裝貨作業延遲1小時', time: '08:30' },
    { id: 2, level: 'info', message: '下午有輕度降雨預警', time: '10:00' },
    { id: 3, level: 'warning', message: '晚間風力增強，注意離泊安全', time: '15:00' }
  ]);

  // 人員列表資料
  const [staffList] = useState([
    {
      id: 'ST001',
      name: '張志明',
      team: '裝卸組',
      shift: '日班',
      status: '執勤中',
      workHours: '6.5 / 8',
      skills: ['裝卸', '檢查'],
      currentTask: '卸貨作業',
      schedule: [
        { id: 'task1', name: '協助靠泊', start: 6, duration: 2, status: 'completed', vessel: 'EVER GOLDEN' },
        { id: 'task2', name: '卸貨作業', start: 8, duration: 6, status: 'in_progress', vessel: 'EVER GOLDEN' },
        { id: 'task3', name: '檢驗協助', start: 14, duration: 2, status: 'pending', vessel: 'EVER GOLDEN' }
      ]
    },
    {
      id: 'ST002',
      name: '李小華',
      team: '檢查組',
      shift: '中班',
      status: '待命中',
      workHours: '4 / 8',
      skills: ['檢查'],
      currentTask: '待命',
      schedule: [
        { id: 'task4', name: '貨物檢驗', start: 14, duration: 2, status: 'pending', vessel: 'EVER GOLDEN' },
        { id: 'task5', name: '文件審核', start: 16, duration: 2, status: 'pending', vessel: 'MSC LORETO' },
        { id: 'task6', name: '最終檢查', start: 18, duration: 1, status: 'pending', vessel: 'MSC LORETO' }
      ]
    },
    {
      id: 'ST003',
      name: '王大明',
      team: '機械組',
      shift: '日班',
      status: '作業中',
      workHours: '7 / 8',
      skills: ['機械維修', '設備操作'],
      currentTask: '裝貨設備操作',
      schedule: [
        { id: 'task7', name: '協助靠泊', start: 7, duration: 2, status: 'completed', vessel: 'MSC LORETO' },
        { id: 'task8', name: '裝貨操作', start: 10, duration: 8, status: 'in_progress', vessel: 'MSC LORETO' },
        { id: 'task9', name: '協助離泊', start: 18, duration: 1, status: 'pending', vessel: 'MSC LORETO' }
      ]
    },
    {
      id: 'ST004',
      name: '陳美玲',
      team: '監督組',
      shift: '日班',
      status: '巡檢中',
      workHours: '5 / 8',
      skills: ['安全監督', '品質檢查'],
      currentTask: '現場監督',
      schedule: [
        { id: 'task10', name: '晨會', start: 6, duration: 1, status: 'completed', vessel: null },
        { id: 'task11', name: '現場監督', start: 7, duration: 10, status: 'in_progress', vessel: 'All' },
        { id: 'task12', name: '離泊監督', start: 17, duration: 2, status: 'pending', vessel: 'All' }
      ]
    },
    {
      id: 'ST005',
      name: '林志偉',
      team: '維修組',
      shift: '夜班',
      status: '準備中',
      workHours: '0 / 8',
      skills: ['設備維修', '電氣檢查'],
      currentTask: '準備夜班作業',
      schedule: [
        { id: 'task13', name: '設備維護', start: 20, duration: 4, status: 'pending', vessel: '台北輪' },
        { id: 'task14', name: '夜間巡檢', start: 6, duration: 2, status: 'pending', vessel: null }
      ]
    }
  ]);

  // 輔助函數：取得作業類型圖標
  const getOperationIcon = (type: string) => {
    switch (type) {
      case 'docking': return Ship;
      case 'unloading': return Truck;
      case 'loading': return Package;
      case 'inspection': return CheckCircle;
      case 'departure': return Ship;
      case 'maintenance': return Users;
      default: return Package;
    }
  };

  // 輔助函數：取得狀態顏色
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed': return 'bg-green-500 text-white';
      case 'in_progress': return 'bg-blue-500 text-white';
      case 'delayed': return 'bg-orange-500 text-white';
      case 'conflict': return 'bg-red-500 text-white';
      default: return 'bg-slate-600 text-white';
    }
  };

  // 輔助函數：取得天氣疊加層樣式
  const getWeatherOverlayStyle = (type: string, intensity: string) => {
    if (type === 'rain') {
      return intensity === 'light'
        ? 'bg-blue-400/20 border-t-2 border-blue-400'
        : 'bg-blue-600/30 border-t-2 border-blue-600';
    }
    return intensity === 'moderate'
      ? 'bg-yellow-400/20 border-t-2 border-yellow-400'
      : 'bg-orange-600/30 border-t-2 border-orange-600';
  };

  // 輔助函數：取得當前時間位置
  const getCurrentTimePosition = () => {
    const now = new Date();
    const currentHour = now.getHours() + now.getMinutes() / 60;
    if (currentHour < 6) return 0;
    if (currentHour > 24) return 100;
    return ((currentHour - 6) / 18) * 100;
  };

  // 輔助函數：處理換行顯示
  const renderWithLineBreaks = (text: string) => {
    return text.split('/').map((part, index) => (
      <span key={index}>
        {part}
        {index < text.split('/').length - 1 && <br />}
      </span>
    ));
  };

  // 檢測作業與天氣事件的衝突
  const checkWeatherConflicts = (operation: any) => {
    const operationEnd = operation.start + operation.duration;

    for (const weather of weatherOverlay) {
      const weatherEnd = weather.start + weather.duration;

      // 檢查時間段是否重疊
      if (operation.start < weatherEnd && operationEnd > weather.start) {
        return {
          hasConflict: true,
          weatherEvent: weather,
          recommendedDelay: weatherEnd - operation.start
        };
      }
    }

    return { hasConflict: false };
  };

  // 排程試算功能
  const handleScheduleCalculation = () => {
    setIsProcessingReschedule(true);

    setTimeout(() => {
      const updatedTasks = tasks.map(berth => {
        const updatedOperations = [...berth.operations];
        let cumulativeDelay = 0;

        for (let i = 0; i < updatedOperations.length; i++) {
          const operation = updatedOperations[i];
          const conflict = checkWeatherConflicts(operation);

          if (conflict.hasConflict && operation.status !== 'completed') {
            // 記錄原始時間
            if (!operation.originalStart) {
              operation.originalStart = operation.start;
            }

            // 計算延後時間
            const delayNeeded = Math.max(conflict.recommendedDelay, cumulativeDelay);
            operation.start = operation.originalStart + delayNeeded;
            operation.status = 'delayed';
            cumulativeDelay = delayNeeded;

            // 調整後續作業
            for (let j = i + 1; j < updatedOperations.length; j++) {
              if (updatedOperations[j].status !== 'completed') {
                if (!updatedOperations[j].originalStart) {
                  updatedOperations[j].originalStart = updatedOperations[j].start;
                }
                updatedOperations[j].start = updatedOperations[j].originalStart + cumulativeDelay;
                if (updatedOperations[j].status !== 'delayed') {
                  updatedOperations[j].status = 'delayed';
                }
              }
            }
          } else if (cumulativeDelay > 0 && operation.status !== 'completed') {
            // 即使沒有衝突，也要因為前面作業的延後而調整
            if (!operation.originalStart) {
              operation.originalStart = operation.start;
            }
            operation.start = operation.originalStart + cumulativeDelay;
            if (operation.status !== 'delayed') {
              operation.status = 'delayed';
            }
          }
        }

        return {
          ...berth,
          operations: updatedOperations
        };
      });

      setTasks(updatedTasks);
      setIsProcessingReschedule(false);

      toast({
        title: "排程試算完成",
        description: "已自動調整與天氣事件衝突的作業時程",
      });
    }, 2000); // 模擬計算時間
  };

  // 重置排程到原始狀態
  const handleResetSchedule = () => {
    const resetTasks = tasks.map(berth => ({
      ...berth,
      operations: berth.operations.map(operation => ({
        ...operation,
        start: operation.originalStart || operation.start,
        status: operation.status === 'delayed' && operation.originalStart
          ? (operation.start <= new Date().getHours() ? 'completed' : 'pending')
          : operation.status,
        originalStart: undefined
      }))
    }));

    setTasks(resetTasks);
    toast({
      title: "排程已重置",
      description: "已恢復到原始排程狀態",
    });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-cyan-900 p-6">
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
          <h1 className="text-4xl font-bold text-white drop-shadow-lg mb-4">短期排程即時調度</h1>
          <p className="text-xl text-blue-50 drop-shadow">24小時內港口泊位即時作業協調與調度 ({currentTime.toLocaleDateString()})</p>
        </div>
      </div>

      <Tabs defaultValue="schedule" className="space-y-6">
        <TabsList className="w-full bg-blue-900/40 backdrop-blur-md mb-6">
          <TabsTrigger value="schedule" className="flex-1">泊位排程</TabsTrigger>
          <TabsTrigger value="staff" className="flex-1">人員管理</TabsTrigger>
        </TabsList>

        <TabsContent value="schedule">
          <div className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
              {/* 左側控制面板 */}
              <div className="lg:col-span-1">
                <Card className="bg-blue-900/40 backdrop-blur-md border-blue-300/30 shadow-xl">
                  <div className="space-y-4 p-6">
                    {/* 即時狀態 */}
                    <div>
                      <CardTitle className="text-blue-100 flex items-center gap-2 mb-4">
                        <Command className="w-5 h-5" />
                        排程調度
                      </CardTitle>
                      <div className="space-y-4">
                        <div className="p-3 bg-slate-700/30 rounded-lg">
                          <div className="text-sm text-slate-300 font-medium mb-2">當前時間</div>
                          <div className="text-lg font-mono text-white">
                            {currentTime.toLocaleTimeString()}
                          </div>
                        </div>

                        <div className="space-y-2">
                          <Button
                            onClick={() => {
                              toast({
                                title: "資料已更新",
                                description: "已獲取最新的現場作業狀態",
                              });
                            }}
                            className="w-full bg-blue-600 hover:bg-blue-700"
                          >
                            <RefreshCw className="w-4 h-4 mr-2" />
                            更新資料
                          </Button>
                          <Button
                            onClick={handleScheduleCalculation}
                            variant="outline"
                            className="w-full border-green-600 text-green-400 hover:bg-green-600/20"
                            disabled={isProcessingReschedule}
                          >
                            {isProcessingReschedule ? (
                              <>
                                <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
                                計算中...
                              </>
                            ) : (
                              <>
                                <Zap className="w-4 h-4 mr-2" />
                                排程試算
                              </>
                            )}
                          </Button>
                          <Button
                            onClick={() => {
                              toast({
                                title: "指令已發布",
                                description: "作業調度指令已成功發送至現場作業人員",
                              });
                            }}
                            variant="outline"
                            className="w-full border-orange-600 text-orange-400 hover:bg-orange-600/20"
                          >
                            <Send className="w-4 h-4 mr-2" />
                            發布指令
                          </Button>
                          <Button
                            onClick={handleResetSchedule}
                            variant="outline"
                            className="w-full border-slate-600 text-slate-400 hover:bg-slate-600/20"
                          >
                            <RefreshCw className="w-4 h-4 mr-2" />
                            重置排程
                          </Button>
                        </div>
                      </div>
                    </div>

                    {/* 風險評估 */}
                    <div>
                      <CardTitle className="text-blue-100 flex items-center gap-2 mb-4">
                        <AlertTriangle className="w-5 h-5" />
                        風險評估
                      </CardTitle>
                      <div className="space-y-3">
                        {risks.map((risk) => (
                          <div
                            key={risk.id}
                            className={`p-3 rounded-lg border ${
                              risk.level === 'warning'
                                ? 'border-yellow-500 bg-yellow-500/10 text-yellow-400'
                                : 'border-blue-500 bg-blue-500/10 text-blue-400'
                            }`}
                          >
                            <div className="text-sm font-medium mb-1">{risk.message}</div>
                            <div className="text-xs opacity-70">時間: {risk.time}</div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </Card>
              </div>

              {/* 主要甘特圖區域 */}
              <div className="lg:col-span-3">
                <Card className="bg-blue-900/40 backdrop-blur-md border-blue-300/30 shadow-xl">
                  <CardHeader>
                    <CardTitle className="text-blue-100 flex items-center gap-2">
                      <Clock className="w-5 h-5" />
                      泊位即時作業排程
                    </CardTitle>
                    <div className="flex items-center gap-4 text-base text-slate-400">
                      <div className="flex items-center gap-2">
                        <div className="w-3 h-3 bg-green-500 rounded"></div>
                        <span>已完成</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <div className="w-3 h-3 bg-blue-500 rounded"></div>
                        <span>進行中</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <div className="w-3 h-3 bg-slate-600 rounded"></div>
                        <span>待辦</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <div className="w-3 h-3 bg-red-500 rounded"></div>
                        <span>衝突</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <div className="w-3 h-3 bg-orange-500 rounded border border-orange-300"></div>
                        <span>已延後</span>
                      </div>
                    </div>
                  </CardHeader>

                  <CardContent>
                    {/* 時間軸標題 - 6:00-24:00 */}
                    <div className="mb-4">
                      <div className="flex items-center relative">
                        <div className="w-40"></div>
                        <div className="flex-1 flex">
                          {Array.from({length: 18}, (_, i) => {
                            const hour = i + 6;
                            return (
                              <div key={hour} className="flex-1 text-center text-sm text-slate-400 border-l border-slate-600/30">
                                {hour.toString().padStart(2, '0')}:00
                              </div>
                            );
                          })}
                        </div>
                      </div>

                      {/* 天氣疊加層指示 */}
                      <div className="flex items-center mt-2">
                        <div className="w-40 text-sm text-slate-400">天氣狀況</div>
                        <div className="flex-1 flex relative">
                          {weatherOverlay.map((weather, idx) => (
                            <div
                              key={idx}
                              className={`absolute h-4 ${getWeatherOverlayStyle(weather.type, weather.intensity)} rounded flex items-center justify-center`}
                              style={{
                                left: `${((weather.start - 6) / 18) * 100}%`,
                                width: `${(weather.duration / 18) * 100}%`
                              }}
                            >
                              <span className="text-xs flex items-center gap-1">
                                {weather.type === 'rain' ? <CloudRain className="w-3 h-3" /> : <Wind className="w-3 h-3" />}
                                {weather.type === 'rain' ? '雨' : '風'}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>

                    {/* 甘特圖主體 */}
                    <div className="space-y-4">
                      {tasks.map((berth) => (
                        <div key={berth.id} className="relative">
                          {/* 泊位資訊 */}
                          <div className="flex items-center">
                            <div className="w-40 pr-4">
                              <div className="text-base font-medium text-slate-300">{berth.berthName}</div>
                              <div className="text-sm text-slate-400">
                                {berth.vesselName}
                                {berth.vesselNameEn && (
                                  <div className="text-xs text-slate-500 font-mono">
                                    {berth.vesselNameEn}
                                  </div>
                                )}
                              </div>
                              <div className="text-xs text-slate-500">
                                <div>傳編: {renderWithLineBreaks(berth.vesselCode)}</div>
                                <div>總長/噸位: {berth.dimensions}</div>
                                {berth.imo && <div>IMO: {berth.imo}</div>}
                              </div>
                            </div>

                            {/* 作業時間軸 */}
                            <div className="flex-1 relative h-12 bg-slate-700/20 rounded">
                              {/* 現在時間指示線 */}
                              <div
                                className="absolute top-0 bottom-0 w-0.5 bg-red-500 z-20"
                                style={{ left: `${getCurrentTimePosition()}%` }}
                              >
                                <div className="absolute -top-2 -left-2 w-4 h-4 bg-red-500 rounded-full flex items-center justify-center">
                                  <div className="w-2 h-2 bg-white rounded-full"></div>
                                </div>
                              </div>

                              {/* 作業區塊 */}
                              {berth.operations.map((operation) => {
                                const Icon = getOperationIcon(operation.type);
                                const isDelayed = operation.status === 'delayed';
                                const isProcessing = isProcessingReschedule &&
                                  berth.id === 1 &&
                                  ['op2', 'op3', 'op4'].includes(operation.id);

                                let transformX = 0;
                                if (isProcessing) {
                                  if (operation.id === 'op2') transformX = 11.11;
                                  if (operation.id === 'op3') transformX = 11.11;
                                  if (operation.id === 'op4') transformX = 11.11;
                                }

                                return (
                                  <div
                                    key={operation.id}
                                    className={`absolute top-1 bottom-1 rounded-md ${getStatusColor(operation.status)}
                                      flex items-center justify-center cursor-pointer hover:opacity-90
                                      text-xs font-medium px-2 ${
                                        isProcessing
                                          ? 'transition-all duration-1500 ease-in-out transform'
                                          : 'transition-opacity'
                                      } ${
                                        isDelayed ? 'shadow-lg ring-2 ring-orange-300 ring-opacity-50' : ''
                                      }`}
                                    style={{
                                      left: `${((operation.start - 6) / 18) * 100}%`,
                                      width: `${(operation.duration / 18) * 100}%`,
                                      ...(isProcessing && {
                                        transform: `translateX(${transformX}%)`,
                                        zIndex: 10
                                      })
                                    }}
                                    title={`${operation.name} - ${operation.team} (${operation.start}:00-${operation.start + operation.duration}:00)${
                                      isDelayed && operation.originalStart
                                        ? ` (原定: ${operation.originalStart}:00)`
                                        : ''
                                    }`}
                                  >
                                    <Icon className="w-3 h-3 mr-1" />
                                    <span className="truncate">
                                      {operation.name}
                                      {isDelayed && (
                                        <span className="ml-1 text-orange-200">⏰</span>
                                      )}
                                    </span>
                                    {isProcessing && (
                                      <div className="absolute -top-1 -right-1">
                                        <RefreshCw className="w-3 h-3 animate-spin text-yellow-400" />
                                      </div>
                                    )}
                                  </div>
                                );
                              })}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>
          </div>
        </TabsContent>

        <TabsContent value="staff">
          <div className="space-y-6">
            {/* 人員管理控制面板 */}
            <Card className="bg-blue-900/40 backdrop-blur-md border-blue-300/30 shadow-xl">
              <CardHeader>
                <CardTitle className="text-blue-100 flex items-center gap-2">
                  <Users className="w-5 h-5" />
                  人員管理總覽
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                  {staffList.map((staff) => (
                    <div key={staff.id} className="bg-slate-700/30 rounded-lg p-3">
                      <div className="flex items-center justify-between mb-2">
                        <div className="text-sm font-medium text-slate-200">{staff.name}</div>
                        <div className={`w-2 h-2 rounded-full ${
                          staff.status === '執勤中' || staff.status === '作業中' || staff.status === '巡檢中'
                            ? 'bg-green-500'
                            : staff.status === '待命中' || staff.status === '準備中'
                            ? 'bg-yellow-500'
                            : 'bg-slate-500'
                        }`}></div>
                      </div>
                      <div className="text-xs text-slate-400 mb-1">{staff.id} · {staff.team}</div>
                      <div className="text-xs text-slate-400 mb-2">{staff.shift}</div>
                      <div className="text-xs text-slate-300">{staff.currentTask}</div>
                      <div className="text-xs text-slate-500 mt-1">{staff.workHours} 小時</div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* 人員作業排程甘特圖 */}
            <Card className="bg-blue-900/40 backdrop-blur-md border-blue-300/30 shadow-xl">
              <CardHeader>
                <CardTitle className="text-blue-100 flex items-center gap-2">
                  <Calendar className="w-5 h-5" />
                  人員作業排程表
                </CardTitle>
                <div className="flex items-center gap-4 text-base text-slate-400">
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 bg-green-500 rounded"></div>
                    <span>已完成</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 bg-blue-500 rounded"></div>
                    <span>進行中</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 bg-slate-600 rounded"></div>
                    <span>待辦</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 bg-orange-500 rounded"></div>
                    <span>休息</span>
                  </div>
                </div>
              </CardHeader>

              <CardContent>
                {/* 時間軸標題 */}
                <div className="mb-4">
                  <div className="flex items-center relative">
                    <div className="w-48"></div>
                    <div className="flex-1 flex">
                      {Array.from({length: 18}, (_, i) => {
                        const hour = i + 6;
                        return (
                          <div key={hour} className="flex-1 text-center text-sm text-slate-400 border-l border-slate-600/30">
                            {hour.toString().padStart(2, '0')}:00
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>

                {/* 人員排程甘特圖 */}
                <div className="space-y-4">
                  {staffList.map((staff) => (
                    <div key={staff.id} className="relative">
                      {/* 人員資訊 */}
                      <div className="flex items-center">
                        <div className="w-48 pr-4">
                          <div className="text-base font-medium text-slate-300">{staff.name}</div>
                          <div className="text-sm text-slate-400">
                            {staff.id} · {staff.team}
                          </div>
                          <div className="text-xs text-slate-500">
                            <Badge className={`text-xs ${
                              staff.shift === '日班'
                                ? 'bg-yellow-500/20 text-yellow-400 border-yellow-400/50'
                                : staff.shift === '中班'
                                ? 'bg-blue-500/20 text-blue-400 border-blue-400/50'
                                : 'bg-purple-500/20 text-purple-400 border-purple-400/50'
                            }`}>
                              {staff.shift}
                            </Badge>
                          </div>
                        </div>

                        {/* 作業時間軸 */}
                        <div className="flex-1 relative h-12 bg-slate-700/20 rounded">

                          {/* 作業區塊 */}
                          {staff.schedule.map((task) => {
                            const getTaskColor = (status: string, taskName: string) => {
                              if (taskName.includes('休息')) return 'bg-orange-500 text-white';
                              switch (status) {
                                case 'completed': return 'bg-green-500 text-white';
                                case 'in_progress': return 'bg-blue-500 text-white';
                                default: return 'bg-slate-600 text-white';
                              }
                            };

                            return (
                              <div
                                key={task.id}
                                className={`absolute top-1 bottom-1 rounded-md ${getTaskColor(task.status, task.name)}
                                  flex items-center justify-center cursor-pointer hover:opacity-90
                                  text-xs font-medium px-2 transition-opacity`}
                                style={{
                                  left: `${((task.start - 6) / 18) * 100}%`,
                                  width: `${(task.duration / 18) * 100}%`
                                }}
                                title={`${task.name} - ${task.start}:00-${task.start + task.duration}:00${
                                  task.vessel ? ` (${task.vessel})` : ''
                                }`}
                              >
                                <span className="truncate">
                                  {task.name}
                                  {task.vessel && task.vessel !== 'All' && (
                                    <span className="ml-1 text-xs opacity-80">({task.vessel.split(' ')[0]})</span>
                                  )}
                                </span>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default ShortTermScheduling;
