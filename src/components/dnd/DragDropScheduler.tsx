import React, { useState, useRef, DragEvent } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription } from "@/components/ui/alert";
import {
  Ship,
  Anchor,
  MapPin,
  Clock,
  AlertTriangle,
  CheckCircle,
  GripVertical,
  Trash2,
  Edit
} from "lucide-react";
import { BerthInfo, PortId } from '@/types/berth';
import { assignVesselToBerth, releaseBerth, getBerthsByPort } from '@/lib/berth-management';

// 待分配船舶資料結構
export interface PendingVessel {
  id: string;
  vesselCode: string;
  vesselName: string;
  vesselNameEn?: string;
  dimensions: string;
  agent: string;
  eta: string;
  purpose: string;
  vesselType: string;
  imo?: string;
  cargoContent: string;
  contractFee: number;
  penaltyFee: number;
  priority: 'high' | 'medium' | 'low';
  estimatedDuration: number; // 預估作業時間（小時）
  requirements?: {
    minLength?: number;
    minWidth?: number;
    maxDraft?: number;
    specialFacilities?: string[];
  };
}

// 拖拉操作結果
interface DragResult {
  success: boolean;
  message: string;
  scheduleId?: string;
}

// 拖拉狀態
interface DragState {
  isDragging: boolean;
  draggedVessel: PendingVessel | null;
  dropTargetBerth: string | null;
  isValidDrop: boolean;
}

interface DragDropSchedulerProps {
  portId: PortId;
  pendingVessels: PendingVessel[];
  onVesselAssigned?: (vesselId: string, berthId: string) => void;
  onScheduleUpdate?: () => void;
  showWeatherWarnings?: boolean;
}

const DragDropScheduler: React.FC<DragDropSchedulerProps> = ({
  portId,
  pendingVessels,
  onVesselAssigned,
  onScheduleUpdate,
  showWeatherWarnings = true
}) => {
  const [berths, setBerths] = useState<BerthInfo[]>([]);
  const [dragState, setDragState] = useState<DragState>({
    isDragging: false,
    draggedVessel: null,
    dropTargetBerth: null,
    isValidDrop: false
  });
  const [operationResult, setOperationResult] = useState<DragResult | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  // 載入泊位資料
  React.useEffect(() => {
    const loadBerths = async () => {
      const berthList = getBerthsByPort(portId);
      setBerths(berthList);
    };
    loadBerths();
  }, [portId]);

  // 檢查船舶是否符合泊位要求
  const checkVesselCompatibility = (vessel: PendingVessel, berth: BerthInfo): boolean => {
    if (berth.status !== 'available') {
      return false;
    }

    if (berth.capacity && vessel.requirements) {
      const { minLength, minWidth, maxDraft } = vessel.requirements;

      if (minLength && berth.capacity.maxLength < minLength) return false;
      if (minWidth && berth.capacity.maxWidth < minWidth) return false;
      if (maxDraft && berth.capacity.maxDraft < maxDraft) return false;
    }

    // 檢查特殊設施需求
    if (vessel.requirements?.specialFacilities && berth.facilities) {
      for (const required of vessel.requirements.specialFacilities) {
        if (!berth.facilities.some(facility => facility.includes(required))) {
          return false;
        }
      }
    }

    return true;
  };

  // 獲取優先級顏色
  const getPriorityColor = (priority: PendingVessel['priority']): string => {
    switch (priority) {
      case 'high': return 'bg-red-500/20 text-red-400 border-red-400/50';
      case 'medium': return 'bg-yellow-500/20 text-yellow-400 border-yellow-400/50';
      case 'low': return 'bg-green-500/20 text-green-400 border-green-400/50';
    }
  };

  // 獲取泊位狀態顏色
  const getBerthStatusColor = (status: BerthInfo['status']): string => {
    switch (status) {
      case 'available': return 'bg-green-500/20 border-green-500/50';
      case 'occupied': return 'bg-red-500/20 border-red-500/50';
      case 'maintenance': return 'bg-yellow-500/20 border-yellow-500/50';
    }
  };

  // 開始拖拉
  const handleDragStart = (event: DragEvent<HTMLDivElement>, vessel: PendingVessel) => {
    event.dataTransfer.setData('text/plain', vessel.id);
    event.dataTransfer.effectAllowed = 'move';

    setDragState({
      isDragging: true,
      draggedVessel: vessel,
      dropTargetBerth: null,
      isValidDrop: false
    });
  };

  // 拖拉結束
  const handleDragEnd = () => {
    setDragState({
      isDragging: false,
      draggedVessel: null,
      dropTargetBerth: null,
      isValidDrop: false
    });
  };

  // 拖拉進入泊位
  const handleDragEnter = (event: DragEvent<HTMLDivElement>, berth: BerthInfo) => {
    event.preventDefault();

    if (dragState.draggedVessel) {
      const isValid = checkVesselCompatibility(dragState.draggedVessel, berth);
      setDragState(prev => ({
        ...prev,
        dropTargetBerth: berth.id,
        isValidDrop: isValid
      }));
    }
  };

  // 拖拉離開泊位
  const handleDragLeave = (event: DragEvent<HTMLDivElement>) => {
    // 只有當滑鼠真正離開元素時才重置狀態
    const rect = event.currentTarget.getBoundingClientRect();
    const x = event.clientX;
    const y = event.clientY;

    if (x < rect.left || x > rect.right || y < rect.top || y > rect.bottom) {
      setDragState(prev => ({
        ...prev,
        dropTargetBerth: null,
        isValidDrop: false
      }));
    }
  };

  // 拖拉懸停
  const handleDragOver = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    event.dataTransfer.dropEffect = dragState.isValidDrop ? 'move' : 'none';
  };

  // 放下
  const handleDrop = async (event: DragEvent<HTMLDivElement>, berth: BerthInfo) => {
    event.preventDefault();

    const vesselId = event.dataTransfer.getData('text/plain');
    const vessel = pendingVessels.find(v => v.id === vesselId);

    if (!vessel) {
      setOperationResult({
        success: false,
        message: '找不到對應的船舶資料'
      });
      return;
    }

    if (!checkVesselCompatibility(vessel, berth)) {
      setOperationResult({
        success: false,
        message: `船舶 ${vessel.vesselName} 不符合泊位 ${berth.name} 的要求`
      });
      return;
    }

    setIsLoading(true);

    try {
      // 執行分配操作
      const result = await assignVesselToBerth(
        vessel.id,
        vessel.vesselName,
        berth.id,
        vessel.estimatedDuration
      );

      if (result.success) {
        setOperationResult({
          success: true,
          message: `成功將 ${vessel.vesselName} 分配到 ${berth.name}`,
          scheduleId: `${vessel.id}-${berth.id}`
        });

        // 更新泊位列表
        const updatedBerths = getBerthsByPort(portId);
        setBerths(updatedBerths);

        // 通知父組件
        onVesselAssigned?.(vessel.id, berth.id);
        onScheduleUpdate?.();
      } else {
        setOperationResult({
          success: false,
          message: result.error || '分配失敗'
        });
      }
    } catch (error) {
      setOperationResult({
        success: false,
        message: error instanceof Error ? error.message : '分配過程中發生錯誤'
      });
    } finally {
      setIsLoading(false);
    }
  };

  // 手動釋放泊位
  const handleReleaseBerth = async (berth: BerthInfo) => {
    setIsLoading(true);

    try {
      const result = await releaseBerth(berth.id);

      if (result.success) {
        setOperationResult({
          success: true,
          message: `已釋放泊位 ${berth.name}`
        });

        // 更新泊位列表
        const updatedBerths = getBerthsByPort(portId);
        setBerths(updatedBerths);
        onScheduleUpdate?.();
      } else {
        setOperationResult({
          success: false,
          message: result.error || '釋放泊位失敗'
        });
      }
    } catch (error) {
      setOperationResult({
        success: false,
        message: '釋放泊位過程中發生錯誤'
      });
    } finally {
      setIsLoading(false);
    }
  };

  // 清除操作結果
  const clearOperationResult = () => {
    setOperationResult(null);
  };

  return (
    <div className="space-y-6">
      {/* 操作結果提示 */}
      {operationResult && (
        <Alert className={operationResult.success ?
          'bg-green-500/10 border-green-500/50' :
          'bg-red-500/10 border-red-500/50'
        }>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              {operationResult.success ?
                <CheckCircle className="w-4 h-4 text-green-400" /> :
                <AlertTriangle className="w-4 h-4 text-red-400" />
              }
              <AlertDescription className={operationResult.success ? 'text-green-400' : 'text-red-400'}>
                {operationResult.message}
              </AlertDescription>
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={clearOperationResult}
              className="h-6 w-6 p-0"
            >
              ✕
            </Button>
          </div>
        </Alert>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* 左側：待分配船舶列表 */}
        <Card className="bg-slate-800/50 backdrop-blur-sm border-slate-600/50">
          <CardHeader>
            <CardTitle className="text-slate-200 flex items-center gap-2">
              <Ship className="w-5 h-5" />
              待分配船舶 ({pendingVessels.length})
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {pendingVessels.map((vessel) => (
              <div
                key={vessel.id}
                draggable
                onDragStart={(e) => handleDragStart(e, vessel)}
                onDragEnd={handleDragEnd}
                className={`p-4 bg-slate-700/30 border border-slate-600/50 rounded-lg cursor-grab active:cursor-grabbing transition-all duration-200 hover:bg-slate-700/50 ${
                  dragState.draggedVessel?.id === vessel.id ? 'opacity-50 scale-95' : ''
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <GripVertical className="w-4 h-4 text-slate-400" />
                    <div>
                      <div className="font-medium text-slate-200">
                        {vessel.vesselName}
                      </div>
                      {vessel.vesselNameEn && (
                        <div className="text-xs text-slate-400 font-mono">
                          {vessel.vesselNameEn}
                        </div>
                      )}
                    </div>
                  </div>
                  <Badge className={getPriorityColor(vessel.priority)}>
                    {vessel.priority === 'high' ? '高' : vessel.priority === 'medium' ? '中' : '低'}
                  </Badge>
                </div>

                <div className="grid grid-cols-2 gap-2 text-sm text-slate-400">
                  <div>傳編: <span className="text-slate-300">{vessel.vesselCode}</span></div>
                  <div>船型: <span className="text-slate-300">{vessel.vesselType}</span></div>
                  <div>尺寸: <span className="text-slate-300">{vessel.dimensions}</span></div>
                  <div>ETA: <span className="text-slate-300">{vessel.eta}</span></div>
                </div>

                <div className="mt-2 text-xs text-slate-500">
                  {vessel.cargoContent}
                </div>

                <div className="mt-2 flex items-center gap-2 text-xs">
                  <Clock className="w-3 h-3 text-blue-400" />
                  <span className="text-slate-400">
                    預估作業時間: {vessel.estimatedDuration} 小時
                  </span>
                </div>
              </div>
            ))}

            {pendingVessels.length === 0 && (
              <div className="text-center py-8 text-slate-400">
                <Ship className="w-12 h-12 mx-auto mb-3 opacity-50" />
                <p>目前沒有待分配的船舶</p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* 右側：泊位狀態 */}
        <Card className="bg-slate-800/50 backdrop-blur-sm border-slate-600/50">
          <CardHeader>
            <CardTitle className="text-slate-200 flex items-center gap-2">
              <Anchor className="w-5 h-5" />
              泊位狀態 ({berths.length})
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {berths.map((berth) => (
              <div
                key={berth.id}
                onDragEnter={(e) => handleDragEnter(e, berth)}
                onDragLeave={handleDragLeave}
                onDragOver={handleDragOver}
                onDrop={(e) => handleDrop(e, berth)}
                className={`p-4 border-2 border-dashed rounded-lg transition-all duration-200 ${
                  dragState.dropTargetBerth === berth.id
                    ? dragState.isValidDrop
                      ? 'border-green-400 bg-green-400/10 scale-105'
                      : 'border-red-400 bg-red-400/10'
                    : getBerthStatusColor(berth.status) + ' hover:scale-102'
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <MapPin className="w-4 h-4 text-slate-400" />
                    <div>
                      <div className="font-medium text-slate-200">{berth.name}</div>
                      <div className="text-xs text-slate-500">{berth.id}</div>
                    </div>
                  </div>
                  <Badge variant="outline" className={
                    berth.status === 'available' ? 'text-green-400 border-green-400/50' :
                    berth.status === 'occupied' ? 'text-red-400 border-red-400/50' :
                    'text-yellow-400 border-yellow-400/50'
                  }>
                    {berth.status === 'available' ? '可用' :
                     berth.status === 'occupied' ? '佔用' : '維護'}
                  </Badge>
                </div>

                {berth.capacity && (
                  <div className="text-xs text-slate-400 mb-2">
                    容量: {berth.capacity.maxLength}m × {berth.capacity.maxWidth}m × {berth.capacity.maxDraft}m
                    ({berth.capacity.maxTonnage?.toLocaleString()}噸)
                  </div>
                )}

                {berth.facilities && berth.facilities.length > 0 && (
                  <div className="text-xs text-slate-500 mb-2">
                    設施: {berth.facilities.join(', ')}
                  </div>
                )}

                {berth.status === 'occupied' && berth.currentShip && (
                  <div className="bg-slate-800/50 rounded p-2 mb-2">
                    <div className="text-sm text-slate-300 mb-1">
                      當前船舶: {berth.currentShip}
                    </div>
                    {berth.estimatedCompletion && (
                      <div className="text-xs text-slate-400">
                        預計完成: {berth.estimatedCompletion}
                      </div>
                    )}
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleReleaseBerth(berth)}
                      disabled={isLoading}
                      className="mt-2 border-slate-600 text-slate-300 hover:bg-slate-700"
                    >
                      <Trash2 className="w-3 h-3 mr-1" />
                      釋放泊位
                    </Button>
                  </div>
                )}

                {berth.status === 'maintenance' && berth.estimatedCompletion && (
                  <div className="text-xs text-yellow-400">
                    維護完成時間: {berth.estimatedCompletion}
                  </div>
                )}

                {/* 拖拉提示 */}
                {dragState.isDragging && dragState.dropTargetBerth === berth.id && (
                  <div className={`text-center py-2 text-sm font-medium ${
                    dragState.isValidDrop ? 'text-green-400' : 'text-red-400'
                  }`}>
                    {dragState.isValidDrop ? '鬆開以分配到此泊位' : '此泊位不適用'}
                  </div>
                )}
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      {/* 操作說明 */}
      <Card className="bg-slate-800/30 backdrop-blur-sm border-slate-600/30">
        <CardContent className="pt-4">
          <div className="text-sm text-slate-400">
            <div className="font-medium text-slate-300 mb-2">操作說明:</div>
            <ul className="list-disc list-inside space-y-1">
              <li>將左側待分配船舶拖拉到右側可用的泊位</li>
              <li>系統會自動檢查船舶與泊位的相容性</li>
              <li>綠色邊框表示可以分配，紅色邊框表示不相容</li>
              <li>點擊「釋放泊位」可手動釋放佔用中的泊位</li>
            </ul>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default DragDropScheduler;