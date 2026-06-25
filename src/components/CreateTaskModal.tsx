import { useState, useEffect } from 'react';
import { X } from 'lucide-react';
import { inventoryApi, assetApi } from '../lib/api';
import { useAssetStore } from '../stores/assetStore';

interface CreateTaskModalProps {
  onClose: () => void;
  onSuccess: (taskId: number) => void;
}

export default function CreateTaskModal({ onClose, onSuccess }: CreateTaskModalProps) {
  const { companyCodes, fetchCompanyCodes, locations, fetchLocations } = useAssetStore();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    task_name: '',
    company_code: '',
    location: '',
  });

  useEffect(() => {
    fetchCompanyCodes();
    fetchLocations();
  }, [fetchCompanyCodes, fetchLocations]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.task_name || !formData.company_code) {
      alert('请填写任务名称和公司代码');
      return;
    }

    setLoading(true);
    try {
      const res = await inventoryApi.createTask(
        formData.task_name,
        formData.company_code,
        formData.location || undefined
      );
      onSuccess(res.data.task_id);
    } catch (error: any) {
      alert(error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-end md:items-center justify-center">
      <div 
        className="absolute inset-0 bg-black/50 animate-fade-in" 
        onClick={onClose}
      />
      
      <div className="relative w-full md:w-[480px] bg-white rounded-t-3xl md:rounded-xl shadow-2xl animate-slide-up max-h-[85vh] flex flex-col">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 shrink-0">
          <h3 className="text-lg font-semibold text-slate-900">创建盘点任务</h3>
          <button
            onClick={onClose}
            className="p-1 hover:bg-slate-100 rounded-lg transition-colors"
          >
            <X className="w-5 h-5 text-slate-500" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4 overflow-y-auto flex-1">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              任务名称 <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              name="task_name"
              value={formData.task_name}
              onChange={handleChange}
              required
              placeholder="如：2024年Q2上海公司资产盘点"
              className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              公司代码 <span className="text-red-500">*</span>
            </label>
            <select
              name="company_code"
              value={formData.company_code}
              onChange={handleChange}
              required
              className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500"
            >
              <option value="">请选择</option>
              {companyCodes.map(code => (
                <option key={code} value={code}>{code}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              盘点位置（可选）
            </label>
            <select
              name="location"
              value={formData.location}
              onChange={handleChange}
              className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500"
            >
              <option value="">全部位置</option>
              {locations.map(loc => (
                <option key={loc} value={loc}>{loc}</option>
              ))}
            </select>
            <p className="text-xs text-slate-500 mt-1">不选则盘点该公司全部资产</p>
          </div>
        </form>

        <div className="flex gap-3 px-6 py-4 border-t border-slate-100 bg-slate-50 shrink-0 pb-[calc(1rem+env(safe-area-inset-bottom))]">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 px-4 py-2.5 border border-slate-200 text-slate-700 rounded-lg hover:bg-slate-100 transition-colors active:scale-[0.98]"
          >
            取消
          </button>
          <button
            type="submit"
            onClick={handleSubmit}
            disabled={loading}
            className="flex-1 px-4 py-2.5 bg-teal-600 text-white rounded-lg hover:bg-teal-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed active:scale-[0.98] font-medium"
          >
            {loading ? '创建中...' : '创建任务'}
          </button>
        </div>
      </div>
    </div>
  );
}
