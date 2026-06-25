import { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  ArrowLeft,
  QrCode,
  CheckCircle,
  XCircle,
  AlertTriangle,
  Clock,
  FileText,
  Scan,
  MapPin,
  User,
  Hash,
} from 'lucide-react';
import { inventoryApi } from '../lib/api';
import {
  inventoryTaskStatusLabels,
  inventoryTaskStatusColors,
  inventoryItemStatusLabels,
  inventoryItemStatusColors,
  formatDateTime,
} from '../lib/format';
import { cn } from '../lib/utils';
import type { InventoryTask, InventoryItem } from '@shared/types';

export default function InventoryScan() {
  const { taskId } = useParams<{ taskId: string }>();
  const navigate = useNavigate();
  const [task, setTask] = useState<InventoryTask | null>(null);
  const [items, setItems] = useState<InventoryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [scanInput, setScanInput] = useState('');
  const [scanResult, setScanResult] = useState<{ type: 'success' | 'error' | 'warning'; message: string } | null>(null);
  const [filter, setFilter] = useState<'all' | 'pending' | 'inventoried' | 'missing' | 'extra'>('all');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (taskId) {
      fetchData(parseInt(taskId));
    }
  }, [taskId]);

  useEffect(() => {
    if (inputRef.current) {
      inputRef.current.focus();
    }
  }, []);

  const fetchData = async (id: number) => {
    setLoading(true);
    try {
      const [taskRes, itemsRes] = await Promise.all([
        inventoryApi.getTaskById(id),
        inventoryApi.getTaskItems(id),
      ]);
      setTask(taskRes.data);
      setItems(itemsRes.data);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleScan = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!scanInput.trim() || !task) return;

    try {
      const res = await inventoryApi.scanAsset(task.task_id, scanInput.trim());
      if (res.message === '盘点成功' || res.data) {
        setScanResult({ type: 'success', message: res.message || '盘点成功' });
        await fetchData(task.task_id);
      } else {
        setScanResult({ type: 'warning', message: res.message || '盘点异常' });
      }
    } catch (error: any) {
      setScanResult({ type: 'error', message: error.message });
    } finally {
      setScanInput('');
      setTimeout(() => setScanResult(null), 3000);
      inputRef.current?.focus();
    }
  };

  const handleMarkMissing = async (assetId: number) => {
    if (!task) return;
    if (!confirm('确认标记为盘亏？')) return;
    try {
      await inventoryApi.markMissing(task.task_id, assetId);
      await fetchData(task.task_id);
    } catch (error: any) {
      alert(error.message);
    }
  };

  const handleComplete = async () => {
    if (!task) return;
    if (!confirm('确认完成盘点？')) return;
    try {
      await inventoryApi.completeTask(task.task_id);
      navigate(`/inventory/report/${task.task_id}`);
    } catch (error: any) {
      alert(error.message);
    }
  };

  const filteredItems = filter === 'all'
    ? items
    : items.filter(item => item.status === filter);

  const stats = {
    total: items.length,
    inventoried: items.filter(i => i.status === 'inventoried').length,
    pending: items.filter(i => i.status === 'pending').length,
    missing: items.filter(i => i.status === 'missing').length,
    extra: items.filter(i => i.status === 'extra').length,
  };

  const progress = stats.total > 0 ? Math.round((stats.inventoried / stats.total) * 100) : 0;

  if (loading) {
    return (
      <div className="animate-pulse space-y-4">
        <div className="h-8 w-48 bg-slate-200 rounded"></div>
        <div className="grid grid-cols-2 gap-3">
          <div className="h-20 bg-slate-200 rounded-xl"></div>
          <div className="h-20 bg-slate-200 rounded-xl"></div>
          <div className="h-20 bg-slate-200 rounded-xl"></div>
          <div className="h-20 bg-slate-200 rounded-xl"></div>
        </div>
      </div>
    );
  }

  if (!task) {
    return (
      <div className="text-center py-12">
        <p className="text-slate-500">盘点任务不存在</p>
        <Link to="/inventory" className="text-teal-600 hover:underline mt-4 inline-block">
          返回盘点列表
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* 头部 */}
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2 min-w-0">
          <button
            onClick={() => navigate('/inventory')}
            className="p-2 hover:bg-slate-100 rounded-lg transition-colors shrink-0"
          >
            <ArrowLeft className="w-5 h-5 text-slate-600" />
          </button>
          <div className="min-w-0">
            <h1 className="text-lg sm:text-xl font-bold text-slate-900 truncate">{task.task_name}</h1>
            <div className="flex items-center gap-2 mt-0.5">
              <span className={cn(
                'px-2 py-0.5 text-xs font-medium rounded-full',
                inventoryTaskStatusColors[task.status]
              )}>
                {inventoryTaskStatusLabels[task.status]}
              </span>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <Link
            to={`/inventory/report/${task.task_id}`}
            className="flex items-center gap-1.5 px-3 py-2 bg-white border border-slate-200 text-slate-700 rounded-lg hover:bg-slate-50 transition-colors text-sm"
          >
            <FileText className="w-4 h-4" />
            <span className="hidden sm:inline">报表</span>
          </Link>
          {task.status !== 'completed' && (
            <button
              onClick={handleComplete}
              className="flex items-center gap-1.5 px-3 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors text-sm"
            >
              <CheckCircle className="w-4 h-4" />
              <span className="hidden sm:inline">完成</span>
            </button>
          )}
        </div>
      </div>

      {/* 统计卡片 - 2列网格 */}
      <div className="grid grid-cols-2 gap-3">
        <div className="bg-white rounded-xl p-4 shadow-sm border border-slate-100">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-slate-100 rounded-lg shrink-0">
              <Clock className="w-4 h-4 sm:w-5 sm:h-5 text-slate-600" />
            </div>
            <div className="min-w-0">
              <p className="text-xl sm:text-2xl font-bold text-slate-900">{stats.total}</p>
              <p className="text-xs sm:text-sm text-slate-500">总计</p>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-xl p-4 shadow-sm border border-slate-100">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-emerald-100 rounded-lg shrink-0">
              <CheckCircle className="w-4 h-4 sm:w-5 sm:h-5 text-emerald-600" />
            </div>
            <div className="min-w-0">
              <p className="text-xl sm:text-2xl font-bold text-emerald-600">{stats.inventoried}</p>
              <p className="text-xs sm:text-sm text-slate-500">已盘点</p>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-xl p-4 shadow-sm border border-slate-100">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-amber-100 rounded-lg shrink-0">
              <Clock className="w-4 h-4 sm:w-5 sm:h-5 text-amber-600" />
            </div>
            <div className="min-w-0">
              <p className="text-xl sm:text-2xl font-bold text-amber-600">{stats.pending}</p>
              <p className="text-xs sm:text-sm text-slate-500">待盘点</p>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-xl p-4 shadow-sm border border-slate-100">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-red-100 rounded-lg shrink-0">
              <XCircle className="w-4 h-4 sm:w-5 sm:h-5 text-red-600" />
            </div>
            <div className="min-w-0">
              <p className="text-xl sm:text-2xl font-bold text-red-600">{stats.missing}</p>
              <p className="text-xs sm:text-sm text-slate-500">盘亏</p>
            </div>
          </div>
        </div>
      </div>

      {/* 扫码区域 */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-100 p-4 sm:p-6">
        <div className="flex items-center gap-2 mb-4">
          <Scan className="w-5 h-5 text-teal-600" />
          <h2 className="text-base sm:text-lg font-semibold text-slate-900">扫码盘点</h2>
        </div>

        {/* 大而醒目的扫码输入框 */}
        <form onSubmit={handleScan} className="space-y-3">
          <div className="relative">
            <QrCode className="w-6 h-6 absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              ref={inputRef}
              type="text"
              value={scanInput}
              onChange={(e) => setScanInput(e.target.value)}
              placeholder="输入或扫描资产编号..."
              className="w-full pl-14 pr-4 py-4 sm:py-5 border-2 border-slate-200 rounded-xl text-lg sm:text-xl font-medium focus:outline-none focus:ring-2 focus:ring-teal-500/30 focus:border-teal-500 transition-all"
              style={{ fontSize: '18px', minHeight: '56px' }}
            />
          </div>
          <button
            type="submit"
            className="w-full py-4 bg-teal-600 text-white rounded-xl hover:bg-teal-700 transition-colors font-semibold text-lg shadow-md active:scale-[0.98] transition-transform"
          >
            扫码
          </button>
        </form>

        {/* 全宽扫码结果提示 */}
        {scanResult && (
          <div className={cn(
            'w-full mt-4 p-4 rounded-xl flex items-center gap-3',
            scanResult.type === 'success' && 'bg-emerald-50 text-emerald-700 border-2 border-emerald-200',
            scanResult.type === 'error' && 'bg-red-50 text-red-700 border-2 border-red-200',
            scanResult.type === 'warning' && 'bg-amber-50 text-amber-700 border-2 border-amber-200'
          )}>
            {scanResult.type === 'success' && <CheckCircle className="w-6 h-6 shrink-0" />}
            {scanResult.type === 'error' && <XCircle className="w-6 h-6 shrink-0" />}
            {scanResult.type === 'warning' && <AlertTriangle className="w-6 h-6 shrink-0" />}
            <span className="font-semibold text-base">{scanResult.message}</span>
          </div>
        )}

        {/* 移动端友好进度条 */}
        <div className="mt-5">
          <div className="flex items-center justify-between text-sm mb-2">
            <span className="text-slate-600 font-medium">盘点进度</span>
            <span className="font-bold text-teal-600 text-lg">{progress}%</span>
          </div>
          <div className="h-4 bg-slate-100 rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-teal-500 to-teal-600 rounded-full transition-all duration-500 ease-out"
              style={{ width: `${progress}%` }}
            ></div>
          </div>
          <div className="flex justify-between text-xs text-slate-500 mt-1.5">
            <span>已盘 {stats.inventoried}</span>
            <span>共 {stats.total}</span>
          </div>
        </div>
      </div>

      {/* 资产清单 - 卡片列表 */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-100">
        <div className="border-b border-slate-100 px-4 py-3">
          <div className="flex items-center justify-between">
            <h3 className="font-semibold text-slate-900">资产清单</h3>
            <span className="text-sm text-slate-500">{filteredItems.length}项</span>
          </div>
          {/* 筛选标签 - 横向滚动 */}
          <div className="flex gap-2 mt-3 overflow-x-auto pb-1 -mx-1 px-1 scrollbar-hide">
            {[
              { key: 'all', label: '全部' },
              { key: 'pending', label: '待盘点' },
              { key: 'inventoried', label: '已盘点' },
              { key: 'missing', label: '盘亏' },
              { key: 'extra', label: '盘盈' },
            ].map(tab => (
              <button
                key={tab.key}
                onClick={() => setFilter(tab.key as any)}
                className={cn(
                  'px-3 py-1.5 text-sm font-medium rounded-lg transition-colors whitespace-nowrap shrink-0',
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

        <div className="max-h-[50vh] overflow-y-auto">
          {filteredItems.length === 0 ? (
            <p className="text-center text-slate-400 py-12">暂无数据</p>
          ) : (
            <div className="divide-y divide-slate-100">
              {filteredItems.map((item) => (
                <div key={item.item_id} className="p-4 hover:bg-slate-50 active:bg-slate-100 transition-colors">
                  {/* 资产编号和状态 */}
                  <div className="flex items-start justify-between gap-3 mb-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <Hash className="w-4 h-4 text-slate-400 shrink-0" />
                      <span className="font-mono font-semibold text-slate-900 truncate">
                        {item.asset?.asset_number}
                      </span>
                    </div>
                    <span className={cn(
                      'px-2.5 py-1 text-xs font-semibold rounded-full shrink-0',
                      inventoryItemStatusColors[item.status]
                    )}>
                      {inventoryItemStatusLabels[item.status]}
                    </span>
                  </div>

                  {/* 资产名称 */}
                  <p className="font-medium text-slate-900 mb-3 line-clamp-2">
                    {item.asset?.asset_description_1}
                    {item.asset?.asset_description_2 && (
                      <span className="text-slate-500 font-normal"> / {item.asset?.asset_description_2}</span>
                    )}
                  </p>

                  {/* 责任人和位置 */}
                  <div className="flex flex-wrap gap-3 text-sm text-slate-600 mb-3">
                    {item.asset?.responsible_person && (
                      <div className="flex items-center gap-1.5">
                        <User className="w-4 h-4 text-slate-400" />
                        <span className="truncate">{item.asset?.responsible_person}</span>
                      </div>
                    )}
                    {item.asset?.location && (
                      <div className="flex items-center gap-1.5">
                        <MapPin className="w-4 h-4 text-slate-400" />
                        <span className="truncate">{item.asset?.location}</span>
                      </div>
                    )}
                  </div>

                  {/* 盘点时间和操作 */}
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-slate-400">
                      {item.inventory_time ? formatDateTime(item.inventory_time) : '待盘点'}
                    </span>
                    {item.status === 'pending' && (
                      <button
                        onClick={() => handleMarkMissing(item.asset_id)}
                        className="text-sm text-red-600 hover:text-red-700 font-medium px-3 py-1.5 hover:bg-red-50 rounded-lg transition-colors"
                      >
                        标记盘亏
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
