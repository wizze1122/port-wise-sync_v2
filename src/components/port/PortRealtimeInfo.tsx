import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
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
  Maximize2,
  Minimize2,
  Info,
  Anchor
} from "lucide-react";
import { PortId } from '@/types/berth';
import { mockBerthData, calculatePortStatistics } from '@/lib/berth-management';

interface PortRealtimeInfoProps {
  selectedPortId: PortId;
  onPortChange: (portId: PortId) => void;
  className?: string;
}

const PortRealtimeInfo: React.FC<PortRealtimeInfoProps> = ({
  selectedPortId,
  onPortChange,
  className = ""
}) => {
  const [isExpanded, setIsExpanded] = useState(true); // 預設展開
  const [isFullscreen, setIsFullscreen] = useState(false);

  const port = mockBerthData[selectedPortId];
  const ports = Object.values(mockBerthData);
  const statistics = calculatePortStatistics(selectedPortId);

  const handleImageClick = () => {
    setIsFullscreen(!isFullscreen);
  };

  const toggleExpand = () => {
    setIsExpanded(!isExpanded);
  };

  const getStatusBadge = () => {
    if (statistics.occupied === statistics.totalBerths) {
      return <Badge variant="destructive" className="bg-red-600">滿載</Badge>;
    } else if (statistics.available >= statistics.totalBerths / 2) {
      return <Badge className="bg-green-600">良好</Badge>;
    } else {
      return <Badge variant="outline" className="border-orange-600 text-orange-400">繁忙</Badge>;
    }
  };

  const getUtilizationColor = (rate: number) => {
    if (rate >= 80) return 'text-red-400';
    if (rate >= 60) return 'text-orange-400';
    if (rate >= 40) return 'text-yellow-400';
    return 'text-green-400';
  };

  return (
    <>
      <Card className={`bg-gradient-to-br from-blue-900/20 to-slate-900/20 backdrop-blur-sm border-blue-700/30 ${className}`}>
        <CardHeader>
          <div className="flex items-center justify-between mb-4">
            <CardTitle className="text-blue-100 flex items-center gap-2">
              <Anchor className="w-5 h-5" />
              港口即時資訊
            </CardTitle>
            <div className="flex items-center gap-2">
              {getStatusBadge()}
              <button
                onClick={toggleExpand}
                className="p-1 rounded hover:bg-slate-700/50 text-slate-400 hover:text-slate-200 transition-colors"
                title={isExpanded ? "收合" : "展開"}
              >
                {isExpanded ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {/* 港口選擇器 */}
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <MapPin className="w-4 h-4 text-blue-400" />
              <span className="text-slate-200 text-sm font-medium">選擇港口</span>
            </div>
            <div className="flex-1 max-w-xs">
              <Select value={selectedPortId} onValueChange={onPortChange}>
                <SelectTrigger className="bg-slate-700 border-slate-600 text-slate-100">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="bg-slate-800 border-slate-600">
                  {ports.map((portOption) => (
                    <SelectItem
                      key={portOption.id}
                      value={portOption.id}
                      className="text-slate-200 hover:bg-slate-700 focus:bg-slate-700"
                    >
                      <div className="flex items-center gap-2">
                        <MapPin className="w-4 h-4" />
                        <span>{portOption.name}</span>
                        <span className="text-slate-400 text-sm">({portOption.nameEn})</span>
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardHeader>

        <CardContent>
          {/* 港口統計資訊 */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
            <div className="bg-slate-700/30 rounded-lg p-3">
              <div className="text-slate-400 text-xs mb-1">總泊位數</div>
              <div className="text-slate-100 text-xl font-bold">{statistics.totalBerths}</div>
            </div>

            <div className="bg-slate-700/30 rounded-lg p-3">
              <div className="text-slate-400 text-xs mb-1">可用泊位</div>
              <div className="flex items-center gap-2">
                <div className="text-green-400 text-xl font-bold">{statistics.available}</div>
                <Badge variant="outline" className="border-green-600 text-green-400 text-xs">
                  可用
                </Badge>
              </div>
            </div>

            <div className="bg-slate-700/30 rounded-lg p-3">
              <div className="text-slate-400 text-xs mb-1">佔用泊位</div>
              <div className="flex items-center gap-2">
                <div className="text-blue-400 text-xl font-bold">{statistics.occupied}</div>
                <Badge variant="destructive" className="bg-blue-600 hover:bg-blue-700 text-xs">
                  佔用
                </Badge>
              </div>
            </div>

            <div className="bg-slate-700/30 rounded-lg p-3">
              <div className="text-slate-400 text-xs mb-1">維護泊位</div>
              <div className="flex items-center gap-2">
                <div className="text-orange-400 text-xl font-bold">{statistics.maintenance}</div>
                <Badge variant="outline" className="border-orange-600 text-orange-400 text-xs">
                  維護
                </Badge>
              </div>
            </div>
          </div>

          {/* 使用率指標 */}
          <div className="mb-4 p-4 bg-slate-700/20 rounded-lg">
            <div className="flex items-center justify-between mb-2">
              <span className="text-slate-300 text-sm font-medium">泊位使用率</span>
              <span className={`font-bold ${getUtilizationColor(statistics.utilizationRate)}`}>
                {statistics.utilizationRate.toFixed(1)}%
              </span>
            </div>
            <div className="bg-slate-700 rounded-full h-2">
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

          {/* 港口即時狀況圖 */}
          {port.imageUrl && (
            <div className="relative">
              <div className="flex items-center gap-2 mb-3">
                <Info className="w-4 h-4 text-slate-400" />
                <span className="text-slate-300 text-sm font-medium">港口即時狀況圖</span>
                <span className="text-slate-400 text-xs">(點擊圖片可放大檢視)</span>
              </div>

              <div className="relative rounded-lg overflow-hidden bg-slate-800/50 border border-slate-600/30">
                <img
                  src={port.imageUrl}
                  alt={`${port.name}即時狀況圖`}
                  className={`w-full ${isExpanded ? 'h-auto max-h-[600px]' : 'h-auto max-h-[400px]'} object-contain cursor-zoom-in transition-all duration-300 hover:brightness-110`}
                  onClick={handleImageClick}
                  onError={(e) => {
                    const target = e.target as HTMLImageElement;
                    target.style.display = 'none';
                  }}
                />

                {/* 圖片上的資訊疊層 */}
                <div className="absolute top-3 left-3 bg-slate-900/90 backdrop-blur-sm px-3 py-2 rounded-lg">
                  <div className="text-slate-100 font-medium text-sm">{port.name}</div>
                  <div className="text-slate-300 text-xs">{port.nameEn}</div>
                </div>

                <div className="absolute top-3 right-3 bg-slate-900/90 backdrop-blur-sm px-3 py-2 rounded-lg">
                  <div className="text-slate-300 text-xs">即時狀況</div>
                  <div className="text-slate-100 text-sm font-medium">
                    {new Date().toLocaleString('zh-TW', {
                      month: '2-digit',
                      day: '2-digit',
                      hour: '2-digit',
                      minute: '2-digit'
                    })}
                  </div>
                </div>

                {/* 點擊放大提示 */}
                <div className="absolute bottom-3 right-3 bg-slate-900/90 backdrop-blur-sm px-3 py-1 rounded text-slate-300 text-xs">
                  <Maximize2 className="w-3 h-3 inline mr-1" />
                  點擊放大
                </div>
              </div>

              {/* 港口位置和營運狀態 - 預設顯示 */}
              <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="bg-slate-700/20 rounded-lg p-3">
                  <div className="text-slate-300 text-sm font-medium mb-2">港口位置</div>
                  <div className="text-slate-400 text-sm">
                    緯度: {port.location.lat}°N<br />
                    經度: {port.location.lng}°E
                  </div>
                </div>

                <div className="bg-slate-700/20 rounded-lg p-3">
                  <div className="text-slate-300 text-sm font-medium mb-2">營運狀態</div>
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
                    <span className="text-slate-400 text-sm">正常營運中</span>
                  </div>
                </div>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* 全螢幕圖片檢視 */}
      {isFullscreen && (
        <div
          className="fixed inset-0 bg-black/95 z-50 flex items-center justify-center p-4"
          onClick={handleImageClick}
        >
          <div className="relative max-w-full max-h-full">
            <img
              src={port.imageUrl}
              alt={`${port.name}即時狀況圖`}
              className="max-w-full max-h-full object-contain"
              onClick={(e) => e.stopPropagation()}
            />

            <div className="absolute top-4 left-4 bg-slate-900/90 backdrop-blur-sm px-4 py-2 rounded-lg">
              <div className="text-white font-medium">{port.name} - 即時狀況</div>
              <div className="text-slate-300 text-sm">{port.nameEn}</div>
            </div>

            <button
              onClick={handleImageClick}
              className="absolute top-4 right-4 bg-slate-900/90 backdrop-blur-sm p-2 rounded-lg text-white hover:bg-slate-800/90 transition-colors"
            >
              <Minimize2 className="w-5 h-5" />
            </button>

            <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 bg-slate-900/90 backdrop-blur-sm px-4 py-2 rounded-lg text-slate-300 text-sm">
              點擊空白處或右上角按鈕關閉
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default PortRealtimeInfo;