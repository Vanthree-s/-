import { useState } from 'react';
import { X } from 'lucide-react';
import { assetApi } from '../lib/api';

interface BatchEditModalProps {
  selectedIds: number[];
  onClose: () => void;
  onSuccess: () => void;
}

export default function BatchEditModal({ selectedIds, onClose, onSuccess }: BatchEditModalProps) {
  const [loading, setLoading] = useState(false);
  const [updates, setUpdates] = useState({
    responsible_person: '',
    location: '',
    status: '',
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setUpdates(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const updateData: any = {};
      if (updates.responsible_person) updateData.responsible_person = updates.responsible_person;
      if (updates.location) updateData.location = updates.location;
      if (updates.status) updateData.status = updates.status;

      if (Object.keys(updateData).length === 0) {
        alert('请至少修改一个字段');
        return;
      }

      await assetApi.batchUpdate(selectedIds, updateData);
      onSuccess();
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
          <div>
            <h3 className="text-lg font-semibold text-slate-900">批量编辑</h3>
            <p className="text-sm text-slate-500 mt-0.5">已选择 {selectedIds.length} 项资产</p>
          </div>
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
              责任人
            </label>
            <input
              type="text"
              name="responsible_person"
              value={updates.responsible_person}
              onChange={handleChange}
              placeholder="留空则不修改"
              className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              所在位置
            </label>
            <input
              type="text"
              name="location"
              value={updates.location}
              onChange={handleChange}
              placeholder="留空则不修改"
              className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              资产状态
            </label>
            <select
              name="status"
              value={updates.status}
              onChange={handleChange}
              className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500"
            >
              <option value="">不修改</option>
              <option value="idle">闲置</option>
              <option value="in_use">使用中</option>
              <option value="under_repair">维修中</option>
              <option value="scrapped">已报废</option>
              <option value="lost">已丢失</option>
            </select>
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
            {loading ? '保存中...' : '确认修改'}
          </button>
        </div>
      </div>
    </div>
  );
}
