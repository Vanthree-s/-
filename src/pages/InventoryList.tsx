import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { inventoryApi } from '../lib/api';
import {
  Plus,
  Play,
  FileText,
  Calendar,
  User,
  CheckCircle,
  Clock,
  AlertCircle,
  Filter,
} from 'lucide-react';
import { inventoryTaskStatusLabels, inventoryTaskStatusColors, formatDateTime } from '../lib/format';
import { cn } from '../lib/utils';
import type { InventoryTask, InventoryTaskStatus } from '@shared/types';
import CreateTaskModal from '../components/CreateTaskModal';

export default function InventoryList() {
  const navigate = useNavigate();
  const [tasks, setTasks] = useState<InventoryTask[]>([]);
  const [loading, setLoading] = useState(true);
  const [status, setStatus] = useState<InventoryTaskStatus | ''>('');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);

  useEffect(() => {
    fetchTasks();
  }, [status, page]);

  const fetchTasks = async () => {
    setLoading(true);
    try {
      const res = await inventoryApi.getTasks(status || undefined, page, 10);
      setTasks(res.data);
      setTotal(res.total);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateSuccess = (taskId: number) => {
    setShowCreateModal(false);
    navigate(`/inventory/${taskId}`);
  };

  const statusTabs = [
    { key: '', label: '全部' },
    { key: 'pending', label: '待开始' },
    { key: 'in_progress', label: '进行中' },
    { key: 'completed', label: '已完成' },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">盘点管理</h1>
          <p className="text-slate-500 mt-1">创建盘点任务，扫码盘点资产</p>
        </div>
        <button
          onClick={() => setShowCreateModal(true)}
          className="flex items-center gap-2 px-4 py-2 bg-teal-600 text-white rounded-lg hover:bg-teal-700 transition-colors shadow-sm"
        >
          <Plus className="w-4 h-4" />
          创建盘点任务
        </button>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden">
        <div className="border-b border-slate-100">
          <div className="flex">
            {statusTabs.map((tab) => (
              <button
                key={tab.key}
                onClick={() => {
                  setStatus(tab.key as InventoryTaskStatus | '');
                  setPage(1);
                }}
                className={cn(
                  'px-6 py-3 text-sm font-medium border-b-2 transition-colors',
                  status === tab.key
                    ? 'border-teal-600 text-teal-600'
                    : 'border-transparent text-slate-500 hover:text-slate-700 hover:bg-slate-50'
                )}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div className="p-6">
          {loading ? (
            <div className="text-center py-12 text-slate-400">加载中...</div>
          ) : tasks.length === 0 ? (
            <div className="text-center py-12">
              <ClipboardList className="w-12 h-12 text-slate-300 mx-auto mb-3" />
              <p className="text-slate-500">暂无盘点任务</p>
              <button
                onClick={() => setShowCreateModal(true)}
                className="mt-4 text-teal-600 hover:underline text-sm"
              >
                创建第一个盘点任务
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              {tasks.map((task) => {
                const progress = task.total_count > 0
                  ? Math.round((task.inventoried_count / task.total_count) * 100)
                  : 0;

                return (
                  <div
                    key={task.task_id}
                    className="bg-white border border-slate-200 rounded-xl p-4 w-full"
                  >
                    {/* 任务名称 + 状态标签 */}
                    <div className="flex items-center gap-2 mb-3">
                      <h3 className="text-base font-semibold text-slate-900 flex-1 min-w-0 truncate">
                        {task.task_name}
                      </h3>
                      <span className={cn(
                        'px-2 py-0.5 text-xs font-medium rounded-full shrink-0',
                        inventoryTaskStatusColors[task.status]
                      )}>
                        {inventoryTaskStatusLabels[task.status]}
                      </span>
                    </div>

                    {/* 进度条 */}
                    <div className="mb-4">
                      <div className="flex items-center justify-between text-sm mb-1.5">
                        <span className="text-slate-600">
                          盘点进度：{task.inventoried_count} / {task.total_count}
                        </span>
                        <span className="font-medium text-teal-600">{progress}%</span>
                      </div>
                      <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-gradient-to-r from-teal-500 to-teal-600 rounded-full transition-all duration-500"
                          style={{ width: `${progress}%` }}
                        ></div>
                      </div>
                    </div>

                    {/* 创建时间 + 创建人 */}
                    <div className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-slate-500 mb-3">
                      <span className="flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5" />
                        {formatDateTime(task.created_at)}
                      </span>
                      <span className="flex items-center gap-1">
                        <User className="w-3.5 h-3.5" />
                        {task.creator}
                      </span>
                    </div>

                    {/* 公司代码/位置 */}
                    <div className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-slate-500 mb-4">
                      <span>公司代码：{task.company_code}</span>
                      {task.location && <span>位置：{task.location}</span>}
                    </div>

                    {/* 操作按钮 - 全宽 */}
                    <div className="w-full">
                      {task.status === 'pending' && (
                        <button
                          onClick={() => navigate(`/inventory/${task.task_id}`)}
                          className="w-full flex items-center justify-center gap-2 px-4 py-2.5 bg-teal-600 text-white rounded-lg hover:bg-teal-700 transition-colors text-sm font-medium"
                        >
                          <Play className="w-4 h-4" />
                          开始盘点
                        </button>
                      )}
                      {task.status === 'in_progress' && (
                        <button
                          onClick={() => navigate(`/inventory/${task.task_id}`)}
                          className="w-full flex items-center justify-center gap-2 px-4 py-2.5 bg-teal-600 text-white rounded-lg hover:bg-teal-700 transition-colors text-sm font-medium"
                        >
                          继续盘点
                        </button>
                      )}
                      {task.status === 'completed' && (
                        <button
                          onClick={() => navigate(`/inventory/report/${task.task_id}`)}
                          className="w-full flex items-center justify-center gap-2 px-4 py-2.5 bg-white border border-slate-200 text-slate-700 rounded-lg hover:bg-slate-50 transition-colors text-sm font-medium"
                        >
                          <FileText className="w-4 h-4" />
                          查看报表
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {showCreateModal && (
        <CreateTaskModal
          onClose={() => setShowCreateModal(false)}
          onSuccess={handleCreateSuccess}
        />
      )}
    </div>
  );
}

function ClipboardList(props: any) {
  return (
    <svg
      {...props}
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <rect width="8" height="4" x="8" y="2" rx="1" ry="1" />
      <path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2" />
      <path d="M12 11h4" />
      <path d="M12 16h4" />
      <path d="M8 11h.01" />
      <path d="M8 16h.01" />
    </svg>
  );
}
