import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  ArrowLeft,
  CheckCircle,
  XCircle,
  AlertTriangle,
  Clock,
  Download,
  Package,
  MapPin,
  User,
} from 'lucide-react';
import { inventoryApi } from '../lib/api';
import {
  inventoryItemStatusLabels,
  inventoryItemStatusColors,
  formatDateTime,
} from '../lib/format';
import { cn } from '../lib/utils';
import type { InventoryItem } from '@shared/types';

export default function InventoryReport() {
  const { taskId } = useParams<{ taskId: string }>();
  const navigate = useNavigate();
  const [report, setReport] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'all' | 'missing' | 'extra' | 'inventoried' | 'pending'>('all');

  useEffect(() => {
    if (taskId) {
      fetchReport(parseInt(taskId));
    }
  }, [taskId]);

  const fetchReport = async (id: number) => {
    setLoading(true);
    try {
      const res = await inventoryApi.getReport(id);
      setReport(res.data);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="animate-pulse space-y-4">
        <div className="h-6 w-32 bg-slate-200 rounded"></div>
        <div className="h-24 bg-slate-200 rounded-xl"></div>
        <div className="h-32 bg-slate-200 rounded-xl"></div>
      </div>
    );
  }

  if (!report) {
    return (
      <div className="text-center py-12">
        <p className="text-slate-500">报表不存在</p>
        <Link to="/inventory" className="text-teal-600 hover:underline mt-4 inline-block">
          返回盘点列表
        </Link>
      </div>
    );
  }

  const { task, summary, items } = report;
  const filteredItems = filter === 'all'
    ? items
    : items.filter((item: InventoryItem) => item.status === filter);

  const statCards = [
    { label: '应盘数量', value: summary.total, icon: Package, color: 'text-slate-600', bg: 'bg-slate-100' },
    { label: '已盘数量', value: summary.inventoried, icon: CheckCircle, color: 'text-emerald-600', bg: 'bg-emerald-100' },
    { label: '盘亏数量', value: summary.missing, icon: XCircle, color: 'text-red-600', bg: 'bg-red-100' },
    { label: '盘盈数量', value: summary.extra, icon: AlertTriangle, color: 'text-amber-600', bg: 'bg-amber-100' },
    { label: '未盘数量', value: summary.pending, icon: Clock, color: 'text-slate-500', bg: 'bg-slate-50' },
  ];

  const progressData = [
    { label: '已盘', value: summary.inventoried, color: 'bg-emerald-500' },
    { label: '盘亏', value: summary.missing, color: 'bg-red-500' },
    { label: '盘盈', value: summary.extra, color: 'bg-amber-500' },
    { label: '未盘', value: summary.pending, color: 'bg-slate-300' },
  ];

  const filterTabs = [
    { key: 'all', label: '全部' },
    { key: 'inventoried', label: '正常' },
    { key: 'missing', label: '盘亏' },
    { key: 'extra', label: '盘盈' },
    { key: 'pending', label: '未盘' },
  ];

  return (
    <div className="space-y-4 md:space-y-6">
      {/* 头部 */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <button
            onClick={() => navigate('/inventory')}
            className="p-2 -ml-2 hover:bg-slate-100 rounded-lg transition-colors"
          >
            <ArrowLeft className="w-5 h-5 text-slate-600" />
          </button>
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-slate-900">盘点报表</h1>
            <p className="text-sm text-slate-500 mt-0.5 truncate max-w-[200px] sm:max-w-none">{task.task_name}</p>
          </div>
        </div>
        <button className="flex items-center justify-center gap-2 px-4 py-2.5 bg-teal-600 text-white rounded-lg hover:bg-teal-700 transition-colors text-sm">
          <Download className="w-4 h-4" />
          <span className="hidden sm:inline">导出报表</span>
        </button>
      </div>

      {/* 统计卡片 - 移动端2列 */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3">
        {statCards.map((card, index) => {
          const Icon = card.icon;
          return (
            <div
              key={index}
              className="bg-white rounded-xl p-3 sm:p-5 shadow-sm border border-slate-100"
            >
              <div className="flex items-center gap-2 sm:gap-3">
                <div className={cn('p-1.5 sm:p-2.5 rounded-lg shrink-0', card.bg)}>
                  <Icon className={cn('w-4 h-4 sm:w-5 sm:h-5', card.color)} />
                </div>
                <div className="min-w-0">
                  <p className="text-lg sm:text-2xl font-bold text-slate-900 truncate">{card.value}</p>
                  <p className="text-xs sm:text-sm text-slate-500 truncate">{card.label}</p>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* 盘点概况 */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-100 p-4 sm:p-6">
        <h3 className="font-semibold text-slate-900 mb-4 text-sm sm:text-base">盘点概况</h3>
        
        {/* 进度条 - 移动端优化 */}
        <div className="mb-4">
          <div className="h-3 sm:h-4 bg-slate-100 rounded-full overflow-hidden flex">
            {progressData.map((item, index) => (
              <div
                key={index}
                className={cn('h-full transition-all', item.color)}
                style={{ width: `${(item.value / summary.total) * 100}%` }}
              ></div>
            ))}
          </div>
          <div className="flex justify-between mt-2 text-xs sm:text-sm text-slate-500">
            <span>已盘 {Math.round((summary.inventoried / summary.total) * 100)}%</span>
            <span>共 {summary.total} 项</span>
          </div>
        </div>

        {/* 图例 */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 sm:gap-4">
          {progressData.map((item, index) => (
            <div key={index} className="flex items-center justify-between">
              <span className="flex items-center gap-1.5 sm:gap-2 text-xs sm:text-sm text-slate-600">
                <span className={cn('w-2.5 h-2.5 sm:w-3 sm:h-3 rounded-full shrink-0', item.color)}></span>
                <span className="truncate">{item.label}</span>
              </span>
              <span className={cn(
                'font-medium text-xs sm:text-sm shrink-0 ml-1',
                index === 1 ? 'text-red-600' : index === 2 ? 'text-amber-600' : 'text-slate-900'
              )}>
                {item.value}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* 盘点明细 - 卡片列表 */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden">
        <div className="border-b border-slate-100 px-3 sm:px-6 py-3 sm:py-4">
          <div className="flex items-center justify-between gap-2">
            <h3 className="font-semibold text-slate-900 text-sm sm:text-base">盘点明细</h3>
            {/* 移动端筛选标签 - 横向滚动 */}
            <div className="flex gap-1 overflow-x-auto pb-1 -mb-1 scrollbar-hide">
              {filterTabs.map(tab => (
                <button
                  key={tab.key}
                  onClick={() => setFilter(tab.key as any)}
                  className={cn(
                    'px-2 sm:px-3 py-1.5 text-xs sm:text-sm font-medium rounded-lg whitespace-nowrap transition-colors shrink-0',
                    filter === tab.key
                      ? 'bg-teal-100 text-teal-700'
                      : 'text-slate-600 hover:bg-slate-100'
                  )}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {filteredItems.length === 0 ? (
          <p className="text-center text-slate-400 py-12">暂无数据</p>
        ) : (
          <div className="divide-y divide-slate-100">
            {filteredItems.map((item: InventoryItem) => (
              <div key={item.item_id} className="p-3 sm:p-4 hover:bg-slate-50">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    {/* 资产编号 */}
                    <p className="font-mono text-sm font-medium text-slate-900 truncate">
                      {item.asset?.asset_number}
                    </p>
                    {/* 资产名称 */}
                    <p className="text-sm text-slate-900 mt-0.5 truncate">
                      {item.asset?.asset_description_1}
                    </p>
                    {item.asset?.asset_description_2 && (
                      <p className="text-xs text-slate-500 truncate">{item.asset?.asset_description_2}</p>
                    )}
                  </div>
                  <span className={cn(
                    'px-2 py-1 text-xs font-medium rounded-full shrink-0',
                    inventoryItemStatusColors[item.status]
                  )}>
                    {inventoryItemStatusLabels[item.status]}
                  </span>
                </div>
                
                {/* 详情信息 - 移动端2列布局 */}
                <div className="grid grid-cols-2 gap-2 mt-3 text-xs text-slate-500">
                  <div className="flex items-center gap-1.5">
                    <User className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    <span className="truncate">{item.asset?.responsible_person || '-'}</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    <span className="truncate">{item.asset?.location || '-'}</span>
                  </div>
                  <div className="flex items-center gap-1.5 col-span-2">
                    <Clock className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    <span className="truncate">
                      {item.inventory_time ? formatDateTime(item.inventory_time) : '未盘点'}
                    </span>
                    {item.operator && (
                      <span className="text-slate-400 truncate">· {item.operator}</span>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
