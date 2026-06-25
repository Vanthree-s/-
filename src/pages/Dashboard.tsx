import { useEffect, useState } from 'react';
import { useAssetStore } from '../stores/assetStore';
import { Package, Laptop, HardDrive, CheckCircle, Clock, Wrench, Building2 } from 'lucide-react';
import { formatPrice } from '../lib/format';

export default function Dashboard() {
  const { stats, fetchStats } = useAssetStore();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats().finally(() => setLoading(false));
  }, [fetchStats]);

  const statCards = [
    { label: '资产总数', value: stats?.total || 0, icon: Package, color: 'from-teal-500 to-teal-600', bgColor: 'bg-teal-50', textColor: 'text-teal-600' },
    { label: '固定资产', value: stats?.fixedCount || 0, icon: Laptop, color: 'from-sky-500 to-sky-600', bgColor: 'bg-sky-50', textColor: 'text-sky-600' },
    { label: '非固定资产', value: stats?.nonFixedCount || 0, icon: HardDrive, color: 'from-amber-500 to-amber-600', bgColor: 'bg-amber-50', textColor: 'text-amber-600' },
    { label: '使用中', value: stats?.inUseCount || 0, icon: CheckCircle, color: 'from-emerald-500 to-emerald-600', bgColor: 'bg-emerald-50', textColor: 'text-emerald-600' },
    { label: '闲置', value: stats?.idleCount || 0, icon: Clock, color: 'from-slate-500 to-slate-600', bgColor: 'bg-slate-50', textColor: 'text-slate-600' },
    { label: '维修中', value: stats?.repairCount || 0, icon: Wrench, color: 'from-orange-500 to-orange-600', bgColor: 'bg-orange-50', textColor: 'text-orange-600' },
  ];

  if (loading) {
    return (
      <div className="animate-pulse space-y-4 sm:space-y-6">
        <div className="h-7 w-36 sm:h-8 sm:w-48 bg-slate-200 rounded"></div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
          {[1, 2, 3, 4, 5, 6].map(i => (
            <div key={i} className="h-28 sm:h-32 bg-slate-200 rounded-xl"></div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4 sm:space-y-6">
      <div>
        <h1 className="text-xl sm:text-2xl font-bold text-slate-900">数据概览</h1>
        <p className="text-sm sm:text-base text-slate-500 mt-1">实时掌握资产整体状况</p>
      </div>

      {/* 统计卡片 - 移动端单列，平板双列，桌面三列 */}
      <div className="grid grid-cols-1 xs:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-6">
        {statCards.map((card, index) => {
          const Icon = card.icon;
          return (
            <div
              key={index}
              className="bg-white rounded-xl p-4 sm:p-6 shadow-sm border border-slate-100 hover:shadow-md transition-shadow duration-300"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-xs sm:text-sm text-slate-500 font-medium truncate">{card.label}</p>
                  <p className="text-2xl sm:text-3xl font-bold text-slate-900 mt-1 sm:mt-2">{card.value}</p>
                </div>
                <div className={`p-2 sm:p-3 rounded-xl shrink-0 ${card.bgColor}`}>
                  <Icon className={`w-5 h-5 sm:w-6 sm:h-6 ${card.textColor}`} />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* 图表区域 - 移动端单列堆叠，桌面双列 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
        <div className="bg-white rounded-xl p-4 sm:p-6 shadow-sm border border-slate-100">
          <h3 className="text-base sm:text-lg font-semibold text-slate-900 mb-3 sm:mb-4">按公司代码分布</h3>
          <div className="space-y-3 sm:space-y-4">
            {stats?.byCompany?.map((item: any, index: number) => (
              <div key={index}>
                <div className="flex justify-between text-xs sm:text-sm mb-1">
                  <span className="text-slate-600 flex items-center gap-1 sm:gap-2 min-w-0">
                    <Building2 className="w-3 h-3 sm:w-4 sm:h-4 shrink-0" />
                    <span className="truncate">{item.company_code}</span>
                  </span>
                  <span className="font-medium text-slate-900 shrink-0 ml-2">{item.count} 台</span>
                </div>
                <div className="h-1.5 sm:h-2 bg-slate-100 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-teal-500 to-teal-600 rounded-full transition-all duration-500"
                    style={{ width: `${(item.count / (stats?.total || 1)) * 100}%` }}
                  ></div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-xl p-4 sm:p-6 shadow-sm border border-slate-100">
          <h3 className="text-base sm:text-lg font-semibold text-slate-900 mb-3 sm:mb-4">资产状态分布</h3>
          <div className="space-y-3 sm:space-y-4">
            <div>
              <div className="flex justify-between text-xs sm:text-sm mb-1">
                <span className="text-slate-600">使用中</span>
                <span className="font-medium text-emerald-600">{stats?.inUseCount || 0} 台</span>
              </div>
              <div className="h-1.5 sm:h-2 bg-slate-100 rounded-full overflow-hidden">
                <div
                  className="h-full bg-emerald-500 rounded-full"
                  style={{ width: `${((stats?.inUseCount || 0) / (stats?.total || 1)) * 100}%` }}
                ></div>
              </div>
            </div>
            <div>
              <div className="flex justify-between text-xs sm:text-sm mb-1">
                <span className="text-slate-600">闲置</span>
                <span className="font-medium text-slate-600">{stats?.idleCount || 0} 台</span>
              </div>
              <div className="h-1.5 sm:h-2 bg-slate-100 rounded-full overflow-hidden">
                <div
                  className="h-full bg-slate-500 rounded-full"
                  style={{ width: `${((stats?.idleCount || 0) / (stats?.total || 1)) * 100}%` }}
                ></div>
              </div>
            </div>
            <div>
              <div className="flex justify-between text-xs sm:text-sm mb-1">
                <span className="text-slate-600">维修中</span>
                <span className="font-medium text-amber-600">{stats?.repairCount || 0} 台</span>
              </div>
              <div className="h-1.5 sm:h-2 bg-slate-100 rounded-full overflow-hidden">
                <div
                  className="h-full bg-amber-500 rounded-full"
                  style={{ width: `${((stats?.repairCount || 0) / (stats?.total || 1)) * 100}%` }}
                ></div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
