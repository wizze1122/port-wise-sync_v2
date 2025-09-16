import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Bell,
  User,
  ChevronDown,
  Calendar,
  Clock,
  Target,
  Ship,
  FileDown,
  Edit3,
  Save,
  MapPin,
  DollarSign
} from "lucide-react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

const ShippingScheduleDashboard = () => {
  const [pendingShips, setPendingShips] = useState([
    {
      id: 1,
      vesselCode: '623989/0013',
      berthCode: '8807',
      vesselName: '明亮7號',
      vesselNameEn: '',
      dimensions: '14m/20',
      agent: '1017-明亮運輸船業',
      eta: '114/08/18 16:00',
      purpose: '2/空船',
      vesselType: '工作船',
      route: '',
      imo: '#928110',
      cargoContent: '空船作業',
      contractFee: 250000,
      penaltyFee: 50000
    },
    {
      id: 2,
      vesselCode: '613533/0004',
      berthCode: '碼頭區',
      vesselName: '蘭尼斯特',
      vesselNameEn: 'LANNISTER',
      dimensions: '10m/7',
      agent: '8717-',
      eta: '114/09/01 08:00',
      purpose: '觀光',
      vesselType: '自用動力帆船',
      route: '',
      imo: '',
      cargoContent: '觀光船舶',
      contractFee: 80000,
      penaltyFee: 15000
    },
    {
      id: 3,
      vesselCode: '292206/0001',
      berthCode: '遊艇港',
      vesselName: '好帆',
      vesselNameEn: 'HOW FUN',
      dimensions: '12m/13',
      agent: '8717-',
      eta: '114/09/01 12:00',
      purpose: '觀光',
      vesselType: '遊艇',
      route: '',
      imo: '',
      cargoContent: '遊憩活動',
      contractFee: 120000,
      penaltyFee: 20000
    },
    {
      id: 4,
      vesselCode: '613029/0004',
      berthCode: '8201',
      vesselName: '斯里達邁',
      vesselNameEn: 'SERI DAMAI',
      dimensions: '293m/115466',
      agent: '1228-經偉船務公司',
      eta: '114/09/02 07:00',
      purpose: '4/卸非兩岸',
      vesselType: '液化天然氣',
      route: '',
      imo: '9896440',
      cargoContent: '液化天然氣 - 115466 噸',
      contractFee: 8500000,
      penaltyFee: 1200000
    },
    {
      id: 5,
      vesselCode: '502553/0010',
      berthCode: '8201',
      vesselName: '嫚妮',
      vesselNameEn: 'AMANI',
      dimensions: '288m/102585',
      agent: '1228-經偉船務公司',
      eta: '114/09/06 07:00',
      purpose: '4/卸非兩岸',
      vesselType: '液化天然氣',
      route: '',
      imo: '9661869',
      cargoContent: '液化天然氣 - 102585 噸',
      contractFee: 7800000,
      penaltyFee: 1100000
    },
    {
      id: 6,
      vesselCode: '626228/0002',
      berthCode: '8201',
      vesselName: '高威',
      vesselNameEn: 'CELSIUS GALWAY',
      dimensions: '299m/119063',
      agent: '1228-經偉船務公司',
      eta: '114/09/08 07:00',
      purpose: '4/卸非兩岸',
      vesselType: '液化天然氣',
      route: '',
      imo: '9958999',
      cargoContent: '液化天然氣 - 119063 噸',
      contractFee: 9200000,
      penaltyFee: 1350000
    },
    {
      id: 7,
      vesselCode: '628131/0001',
      berthCode: '8201',
      vesselName: '瑪央',
      vesselNameEn: 'PUTERI MAYANG',
      dimensions: '290m/110331',
      agent: '1988-海聯船務代理',
      eta: '114/09/09 07:30',
      purpose: '4/卸非兩岸',
      vesselType: '液化天然氣',
      route: '',
      imo: '9947615',
      cargoContent: '液化天然氣 - 110331 噸',
      contractFee: 8800000,
      penaltyFee: 1250000
    },
    {
      id: 8,
      vesselCode: '291005/0008',
      berthCode: '9號碼頭',
      vesselName: '波克125',
      vesselNameEn: '',
      dimensions: '31m/272',
      agent: '8717-',
      eta: '114/09/10 11:00',
      purpose: '9/修護',
      vesselType: '自用遊艇',
      route: '',
      imo: '',
      cargoContent: '船舶修護',
      contractFee: 150000,
      penaltyFee: 25000
    }
  ]);

  // Navigation to different scheduling periods
  const navigateToScheduling = (period: 'long' | 'medium' | 'short') => {
    switch (period) {
      case 'long':
        window.location.href = '/long-term';
        break;
      case 'medium':
        window.location.href = '/mid-term';
        break;
      case 'short':
        window.location.href = '/short-term';
        break;
    }
  };

  // 處理換行顯示的函數 - 將斜線替換為換行
  const renderWithLineBreaks = (text: string) => {
    return text.split('/').map((line, index) => (
      <div key={index}>{line}</div>
    ));
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('zh-TW', {
      style: 'currency',
      currency: 'USD'
    }).format(amount);
  };


  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-slate-800 p-6">
      {/* Top Navigation Bar */}
      <div className="bg-slate-800/70 backdrop-blur-sm border border-slate-600/50 rounded-lg mb-6 px-6 py-4">
        <div className="flex items-center justify-between">
          {/* Logo and Title */}
          <div className="flex items-center gap-4">
            <div className="bg-blue-600 rounded-lg p-2">
              <Ship className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-blue-100">航運排程儀表板</h1>
              <p className="text-sm text-blue-200/80">Shipping Schedule Dashboard</p>
            </div>
          </div>

          {/* Right side - Notifications and User */}
          <div className="flex items-center gap-4">
            {/* Notification Center */}
            <Button 
              variant="outline" 
              size="sm" 
              className="border-slate-600 text-slate-300 hover:bg-slate-700 relative"
            >
              <Bell className="w-4 h-4" />
              <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                3
              </span>
            </Button>

            {/* User Info Dropdown */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button 
                  variant="outline" 
                  className="border-slate-600 text-slate-300 hover:bg-slate-700"
                >
                  <User className="w-4 h-4 mr-2" />
                  管理員
                  <ChevronDown className="w-4 h-4 ml-2" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent className="bg-slate-800 border-slate-600">
                <DropdownMenuItem className="text-slate-200 hover:bg-slate-700">
                  帳戶設定
                </DropdownMenuItem>
                <DropdownMenuItem className="text-slate-200 hover:bg-slate-700">
                  登出
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="space-y-6">
        {/* Scheduling Period Quick Access Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Long-term Scheduling Card */}
          <Card 
            className="bg-gradient-to-br from-emerald-900/40 to-emerald-800/40 border-emerald-700/50 hover:from-emerald-800/50 hover:to-emerald-700/50 transition-all duration-300 cursor-pointer group"
            onClick={() => navigateToScheduling('long')}
          >
            <CardHeader className="pb-3">
              <div className="flex items-center gap-3">
                <div className="bg-emerald-600 rounded-lg p-2 group-hover:bg-emerald-500 transition-colors">
                  <Calendar className="w-5 h-5 text-white" />
                </div>
                <CardTitle className="text-emerald-100">長期安排</CardTitle>
              </div>
            </CardHeader>
            <CardContent>
              <p className="text-emerald-200/80 text-sm mb-2">(3天 - 1週)</p>
              <p className="text-emerald-100/90 text-sm">策略性規劃與風險預測</p>
            </CardContent>
          </Card>

          {/* Medium-term Scheduling Card */}
          <Card 
            className="bg-gradient-to-br from-blue-900/40 to-blue-800/40 border-blue-700/50 hover:from-blue-800/50 hover:to-blue-700/50 transition-all duration-300 cursor-pointer group"
            onClick={() => navigateToScheduling('medium')}
          >
            <CardHeader className="pb-3">
              <div className="flex items-center gap-3">
                <div className="bg-blue-600 rounded-lg p-2 group-hover:bg-blue-500 transition-colors">
                  <Clock className="w-5 h-5 text-white" />
                </div>
                <CardTitle className="text-blue-100">中期安排</CardTitle>
              </div>
            </CardHeader>
            <CardContent>
              <p className="text-blue-200/80 text-sm mb-2">(1天 - 3天)</p>
              <p className="text-blue-100/90 text-sm">港口泊位與進港船隻協調</p>
            </CardContent>
          </Card>

          {/* Short-term Scheduling Card */}
          <Card 
            className="bg-gradient-to-br from-orange-900/40 to-orange-800/40 border-orange-700/50 hover:from-orange-800/50 hover:to-orange-700/50 transition-all duration-300 cursor-pointer group"
            onClick={() => navigateToScheduling('short')}
          >
            <CardHeader className="pb-3">
              <div className="flex items-center gap-3">
                <div className="bg-orange-600 rounded-lg p-2 group-hover:bg-orange-500 transition-colors">
                  <Target className="w-5 h-5 text-white" />
                </div>
                <CardTitle className="text-orange-100">短期安排</CardTitle>
              </div>
            </CardHeader>
            <CardContent>
              <p className="text-orange-200/80 text-sm mb-2">(1天內)</p>
              <p className="text-orange-100/90 text-sm">即時作業指派與現場監控</p>
            </CardContent>
          </Card>

        </div>

        {/* Pending Shipments List */}
        <Card className="bg-slate-800/50 backdrop-blur-sm border-slate-600/50">
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="text-blue-100 flex items-center gap-2">
                <Ship className="w-5 h-5" />
                待安排船舶列表
              </CardTitle>
              
              {/* Action Buttons */}
              <div className="flex gap-2">
                <Button 
                  variant="outline" 
                  size="sm"
                  className="border-slate-600 text-slate-300 hover:bg-slate-700"
                >
                  <FileDown className="w-4 h-4 mr-2" />
                  匯入資料
                </Button>
                <Button 
                  variant="outline" 
                  size="sm"
                  className="border-slate-600 text-slate-300 hover:bg-slate-700"
                >
                  <Edit3 className="w-4 h-4 mr-2" />
                  手動維護
                </Button>
                <Button 
                  variant="default" 
                  size="sm"
                  className="bg-blue-600 hover:bg-blue-700"
                >
                  <Save className="w-4 h-4 mr-2" />
                  儲存列表
                </Button>
              </div>
            </div>
          </CardHeader>
          
          <CardContent>
            <div className="rounded-lg border border-slate-600/50 overflow-hidden">
              <Table>
                <TableHeader>
                  <TableRow className="border-slate-600/50 bg-slate-700/30">
                    <TableHead className="text-slate-300 font-medium">序號</TableHead>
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
                    <TableHead className="text-slate-300 font-medium">ETA</TableHead>
                    <TableHead className="text-slate-300 font-medium">
                      <div>進出港口</div>
                      <div>目的</div>
                    </TableHead>
                    <TableHead className="text-slate-300 font-medium">
                      <div>船舶種類</div>
                      <div>航線</div>
                    </TableHead>
                    <TableHead className="text-slate-300 font-medium">IMO</TableHead>
                    <TableHead className="text-slate-300 font-medium">預估裝卸量</TableHead>
                    <TableHead className="text-slate-300 font-medium">承攬費用</TableHead>
                    <TableHead className="text-slate-300 font-medium">延滯費用</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {pendingShips.map((ship) => (
                    <TableRow
                      key={ship.id}
                      className="border-slate-600/30 hover:bg-slate-700/20 transition-colors"
                    >
                      <TableCell className="text-slate-200">{ship.id}</TableCell>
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
                        {ship.agent}
                      </TableCell>
                      <TableCell className="text-slate-200">
                        <div className="flex flex-col gap-1">
                          <span className="text-sm font-mono">{ship.eta}</span>
                          <Badge
                            variant="outline"
                            className="text-xs border-yellow-600 text-yellow-400 w-fit"
                          >
                            即將到港
                          </Badge>
                        </div>
                      </TableCell>
                      <TableCell className="text-slate-200 text-sm">
                        {renderWithLineBreaks(ship.purpose)}
                      </TableCell>
                      <TableCell className="text-slate-200 text-sm">
                        <div>
                          <div>{ship.vesselType}</div>
                          {ship.route && (
                            <div className="text-xs text-slate-400">{ship.route}</div>
                          )}
                        </div>
                      </TableCell>
                      <TableCell className="text-slate-200 font-mono text-sm">
                        {ship.imo}
                      </TableCell>
                      <TableCell className="text-slate-200 text-sm">
                        {ship.cargoContent}
                      </TableCell>
                      <TableCell className="text-slate-200">
                        <div className="flex items-center gap-1 text-green-400">
                          <DollarSign className="w-4 h-4" />
                          {formatCurrency(ship.contractFee)}
                        </div>
                      </TableCell>
                      <TableCell className="text-slate-200">
                        <div className="flex items-center gap-1 text-red-400">
                          <DollarSign className="w-4 h-4" />
                          {formatCurrency(ship.penaltyFee)}
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>

            {/* Summary Statistics */}
            <div className="mt-4 grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="bg-slate-700/30 rounded-lg p-3">
                <div className="text-slate-400 text-xs mb-1">總船舶數</div>
                <div className="text-slate-100 text-lg font-bold">{pendingShips.length}</div>
              </div>
              <div className="bg-slate-700/30 rounded-lg p-3">
                <div className="text-slate-400 text-xs mb-1">總承包費用</div>
                <div className="text-green-400 text-lg font-bold">
                  {formatCurrency(pendingShips.reduce((sum, ship) => sum + ship.contractFee, 0))}
                </div>
              </div>
              <div className="bg-slate-700/30 rounded-lg p-3">
                <div className="text-slate-400 text-xs mb-1">潛在違約費用</div>
                <div className="text-red-400 text-lg font-bold">
                  {formatCurrency(pendingShips.reduce((sum, ship) => sum + ship.penaltyFee, 0))}
                </div>
              </div>
              <div className="bg-slate-700/30 rounded-lg p-3">
                <div className="text-slate-400 text-xs mb-1">平均貨載</div>
                <div className="text-blue-400 text-lg font-bold">2,500 TEU</div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default ShippingScheduleDashboard;