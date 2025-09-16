import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Ship,
  Clock,
  Settings,
  CheckCircle,
  AlertTriangle,
  Wrench,
  Info
} from "lucide-react";
import { BerthInfo, BerthStatus } from '@/types/berth';

interface BerthStatusCardProps {
  berth: BerthInfo;
  onStatusChange?: (berthId: string, status: BerthStatus) => void;
  showActions?: boolean;
}

const BerthStatusCard: React.FC<BerthStatusCardProps> = ({
  berth,
  onStatusChange,
  showActions = false
}) => {
  const getStatusIcon = (status: BerthStatus) => {
    switch (status) {
      case 'available':
        return <CheckCircle className="w-4 h-4 text-green-500" />;
      case 'occupied':
        return <Ship className="w-4 h-4 text-blue-500" />;
      case 'maintenance':
        return <Wrench className="w-4 h-4 text-orange-500" />;
      default:
        return <AlertTriangle className="w-4 h-4 text-gray-500" />;
    }
  };

  const getStatusBadge = (status: BerthStatus) => {
    const statusMap = {
      available: { label: '可用', variant: 'default' as const, className: 'bg-green-600 hover:bg-green-700' },
      occupied: { label: '佔用中', variant: 'destructive' as const, className: 'bg-blue-600 hover:bg-blue-700' },
      maintenance: { label: '維護中', variant: 'outline' as const, className: 'border-orange-600 text-orange-400' }
    };

    const config = statusMap[status];
    return (
      <Badge variant={config.variant} className={config.className}>
        {getStatusIcon(status)}
        <span className="ml-1">{config.label}</span>
      </Badge>
    );
  };

  const getCardBackground = (status: BerthStatus) => {
    switch (status) {
      case 'available':
        return 'bg-gradient-to-br from-green-900/20 to-green-800/20 border-green-700/50';
      case 'occupied':
        return 'bg-gradient-to-br from-blue-900/20 to-blue-800/20 border-blue-700/50';
      case 'maintenance':
        return 'bg-gradient-to-br from-orange-900/20 to-orange-800/20 border-orange-700/50';
      default:
        return 'bg-slate-800/50 border-slate-600/50';
    }
  };

  const handleStatusChange = (newStatus: BerthStatus) => {
    if (onStatusChange) {
      onStatusChange(berth.id, newStatus);
    }
  };

  return (
    <Card className={`${getCardBackground(berth.status)} backdrop-blur-sm transition-all duration-300 hover:shadow-lg`}>
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-slate-100 text-sm font-medium">
            {berth.name}
          </CardTitle>
          {getStatusBadge(berth.status)}
        </div>
      </CardHeader>

      <CardContent className="space-y-3">
        {/* 當前使用情況 */}
        {berth.status === 'occupied' && berth.currentShip && (
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <Ship className="w-4 h-4 text-blue-400" />
              <span className="text-slate-200 text-sm font-medium">當前船舶</span>
            </div>
            <div className="ml-6">
              <p className="text-slate-100 font-medium">{berth.currentShip}</p>
              {berth.currentShipId && (
                <p className="text-slate-400 text-xs font-mono">{berth.currentShipId}</p>
              )}
            </div>
          </div>
        )}

        {/* 預計完成時間 */}
        {berth.estimatedCompletion && (
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-slate-400" />
              <span className="text-slate-200 text-sm">預計完成</span>
            </div>
            <div className="ml-6">
              <p className="text-slate-100 font-mono text-sm">{berth.estimatedCompletion}</p>
            </div>
          </div>
        )}

        {/* 泊位容量信息 */}
        {berth.capacity && (
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <Info className="w-4 h-4 text-slate-400" />
              <span className="text-slate-200 text-sm">容量規格</span>
            </div>
            <div className="ml-6 grid grid-cols-2 gap-2 text-xs">
              <div className="text-slate-300">
                長度: <span className="text-slate-100 font-mono">{berth.capacity.maxLength}m</span>
              </div>
              <div className="text-slate-300">
                噸位: <span className="text-slate-100 font-mono">{berth.capacity.maxTonnage?.toLocaleString()}t</span>
              </div>
              <div className="text-slate-300">
                寬度: <span className="text-slate-100 font-mono">{berth.capacity.maxWidth}m</span>
              </div>
              <div className="text-slate-300">
                吃水: <span className="text-slate-100 font-mono">{berth.capacity.maxDraft}m</span>
              </div>
            </div>
          </div>
        )}

        {/* 設施信息 */}
        {berth.facilities && berth.facilities.length > 0 && (
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <Settings className="w-4 h-4 text-slate-400" />
              <span className="text-slate-200 text-sm">可用設施</span>
            </div>
            <div className="ml-6">
              <div className="flex flex-wrap gap-1">
                {berth.facilities.map((facility, index) => (
                  <Badge
                    key={index}
                    variant="outline"
                    className="text-xs border-slate-600 text-slate-300 bg-slate-700/50"
                  >
                    {facility}
                  </Badge>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* 操作按鈕 */}
        {showActions && (
          <div className="pt-2 space-y-2">
            <div className="text-slate-300 text-xs mb-2">快速操作</div>
            <div className="flex flex-wrap gap-2">
              {berth.status !== 'available' && (
                <Button
                  size="sm"
                  variant="outline"
                  className="text-xs border-green-600 text-green-400 hover:bg-green-600/20"
                  onClick={() => handleStatusChange('available')}
                >
                  設為可用
                </Button>
              )}
              {berth.status !== 'maintenance' && (
                <Button
                  size="sm"
                  variant="outline"
                  className="text-xs border-orange-600 text-orange-400 hover:bg-orange-600/20"
                  onClick={() => handleStatusChange('maintenance')}
                >
                  進入維護
                </Button>
              )}
            </div>
          </div>
        )}

        {/* 最後更新時間 */}
        {berth.lastUpdated && (
          <div className="pt-2 border-t border-slate-600/30">
            <p className="text-slate-400 text-xs">
              更新: {new Date(berth.lastUpdated).toLocaleString('zh-TW', {
                month: '2-digit',
                day: '2-digit',
                hour: '2-digit',
                minute: '2-digit'
              })}
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default BerthStatusCard;