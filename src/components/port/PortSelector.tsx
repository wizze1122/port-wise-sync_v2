import React from 'react';
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  MapPin,
  Anchor,
  Activity,
  Clock
} from "lucide-react";
import { PortId, PortConfig, BerthStatistics } from '@/types/berth';
import { mockBerthData, calculatePortStatistics } from '@/lib/berth-management';

interface PortSelectorProps {
  selectedPortId: PortId;
  onPortChange: (portId: PortId) => void;
  showStatistics?: boolean;
}

const PortSelector: React.FC<PortSelectorProps> = ({
  selectedPortId,
  onPortChange,
  showStatistics = true
}) => {
  const ports = Object.values(mockBerthData);
  const selectedPort = mockBerthData[selectedPortId];
  const statistics = calculatePortStatistics(selectedPortId);

  const getUtilizationColor = (rate: number) => {
    if (rate >= 80) return 'text-red-400';
    if (rate >= 60) return 'text-orange-400';
    if (rate >= 40) return 'text-yellow-400';
    return 'text-green-400';
  };

  return (
    <div className="space-y-4">
      {/* 港口選擇器 */}
      <Card className="bg-slate-800/50 backdrop-blur-sm border-slate-600/50">
        <CardContent className="p-4">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <Anchor className="w-5 h-5 text-blue-400" />
              <span className="text-slate-200 font-medium">選擇港口</span>
            </div>
            <div className="flex-1 max-w-xs">
              <Select value={selectedPortId} onValueChange={onPortChange}>
                <SelectTrigger className="bg-slate-700 border-slate-600 text-slate-100">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="bg-slate-800 border-slate-600">
                  {ports.map((port) => (
                    <SelectItem
                      key={port.id}
                      value={port.id}
                      className="text-slate-200 hover:bg-slate-700 focus:bg-slate-700"
                    >
                      <div className="flex items-center gap-2">
                        <MapPin className="w-4 h-4" />
                        <span>{port.name}</span>
                        <span className="text-slate-400 text-sm">({port.nameEn})</span>
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* 港口統計資訊 */}
      {showStatistics && selectedPort && (
        <Card className="bg-gradient-to-r from-blue-900/20 to-slate-900/20 backdrop-blur-sm border-blue-700/30">
          <CardContent className="p-4">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <Activity className="w-5 h-5 text-blue-400" />
                <h3 className="text-slate-100 font-medium">{selectedPort.name} 泊位概況</h3>
              </div>
              <div className="flex items-center gap-1 text-slate-400 text-sm">
                <Clock className="w-4 h-4" />
                <span>即時狀態</span>
              </div>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {/* 總泊位數 */}
              <div className="bg-slate-700/30 rounded-lg p-3">
                <div className="text-slate-400 text-xs mb-1">總泊位數</div>
                <div className="text-slate-100 text-xl font-bold">{statistics.totalBerths}</div>
              </div>

              {/* 可用泊位 */}
              <div className="bg-slate-700/30 rounded-lg p-3">
                <div className="text-slate-400 text-xs mb-1">可用泊位</div>
                <div className="flex items-center gap-2">
                  <div className="text-green-400 text-xl font-bold">{statistics.available}</div>
                  <Badge variant="outline" className="border-green-600 text-green-400">
                    可用
                  </Badge>
                </div>
              </div>

              {/* 佔用泊位 */}
              <div className="bg-slate-700/30 rounded-lg p-3">
                <div className="text-slate-400 text-xs mb-1">佔用泊位</div>
                <div className="flex items-center gap-2">
                  <div className="text-blue-400 text-xl font-bold">{statistics.occupied}</div>
                  <Badge variant="destructive" className="bg-blue-600 hover:bg-blue-700">
                    佔用
                  </Badge>
                </div>
              </div>

              {/* 維護泊位 */}
              <div className="bg-slate-700/30 rounded-lg p-3">
                <div className="text-slate-400 text-xs mb-1">維護泊位</div>
                <div className="flex items-center gap-2">
                  <div className="text-orange-400 text-xl font-bold">{statistics.maintenance}</div>
                  <Badge variant="outline" className="border-orange-600 text-orange-400">
                    維護
                  </Badge>
                </div>
              </div>
            </div>

            {/* 使用率指標 */}
            <div className="mt-4 pt-4 border-t border-slate-600/30">
              <div className="flex items-center justify-between">
                <span className="text-slate-300 text-sm">泊位使用率</span>
                <span className={`font-bold ${getUtilizationColor(statistics.utilizationRate)}`}>
                  {statistics.utilizationRate.toFixed(1)}%
                </span>
              </div>
              <div className="mt-2 bg-slate-700 rounded-full h-2">
                <div
                  className={`h-2 rounded-full transition-all duration-500 ${
                    statistics.utilizationRate >= 80
                      ? 'bg-red-500'
                      : statistics.utilizationRate >= 60
                      ? 'bg-orange-500'
                      : statistics.utilizationRate >= 40
                      ? 'bg-yellow-500'
                      : 'bg-green-500'
                  }`}
                  style={{ width: `${Math.min(statistics.utilizationRate, 100)}%` }}
                />
              </div>
            </div>

            {/* 港口即時資訊 */}
            {selectedPort.imageUrl && (
              <div className="mt-4 pt-4 border-t border-slate-600/30">
                <div className="text-slate-300 text-sm mb-2">港口即時資訊</div>
                <div className="relative rounded-lg overflow-hidden bg-slate-700/30">
                  <img
                    src={selectedPort.imageUrl}
                    alt={`${selectedPort.name}即時資訊圖`}
                    className="w-full h-auto object-contain opacity-90 hover:opacity-100 transition-opacity cursor-zoom-in"
                    onError={(e) => {
                      const target = e.target as HTMLImageElement;
                      target.style.display = 'none';
                    }}
                    onClick={(e) => {
                      const target = e.target as HTMLImageElement;
                      if (target.style.position === 'fixed') {
                        // 關閉全螢幕模式
                        target.style.position = '';
                        target.style.top = '';
                        target.style.left = '';
                        target.style.width = '';
                        target.style.height = '';
                        target.style.zIndex = '';
                        target.style.background = '';
                        target.style.cursor = 'zoom-in';
                        target.style.objectFit = 'contain';
                      } else {
                        // 開啟全螢幕模式
                        target.style.position = 'fixed';
                        target.style.top = '0';
                        target.style.left = '0';
                        target.style.width = '100vw';
                        target.style.height = '100vh';
                        target.style.zIndex = '9999';
                        target.style.background = 'rgba(0, 0, 0, 0.9)';
                        target.style.cursor = 'zoom-out';
                        target.style.objectFit = 'contain';
                      }
                    }}
                  />
                  <div className="absolute top-2 left-2 bg-slate-900/80 px-2 py-1 rounded text-slate-200 text-sm font-medium">
                    {selectedPort.name} - 即時狀況
                  </div>
                  <div className="absolute top-2 right-2 bg-slate-900/80 px-2 py-1 rounded text-slate-300 text-xs">
                    點擊放大
                  </div>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default PortSelector;