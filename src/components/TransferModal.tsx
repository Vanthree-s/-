import { useState } from 'react';
import { X } from 'lucide-react';
import type { Asset } from '@shared/types';

interface TransferModalProps {
  asset: Asset;
  onClose: () => void;
  onConfirm: (location: string, responsiblePerson: string) => void;
}

export default function TransferModal({ asset, onClose, onConfirm }: TransferModalProps) {
  const [location, setLocation] = useState(asset.location);
  const [responsiblePerson, setResponsiblePerson] = useState(asset.responsible_person);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onConfirm(location, responsiblePerson);
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-end md:items-center justify-center">
      <div 
        className="absolute inset-0 bg-black/50 animate-fade-in" 
        onClick={onClose}
      />
      
      <div className="relative w-full md:w-[420px] bg-white rounded-t-3xl md:rounded-xl shadow-2xl animate-slide-up max-h-[85vh] flex flex-col">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 shrink-0">
          <h3 className="text-lg font-semibold text-slate-900">资产调拨</h3>
          <button
            onClick={onClose}
            className="p-1 hover:bg-slate-100 rounded-lg transition-colors"
          >
            <X className="w-5 h-5 text-slate-500" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4 overflow-y-auto flex-1">
          <div className="bg-slate-50 rounded-xl p-4">
            <p className="font-medium text-slate-900">{asset.asset_description_1}</p>
            <p className="text-sm text-slate-500 mt-1 font-mono">{asset.asset_number}</p>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              新位置 <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              required
              placeholder="如：上海-A座-3F-301"
              className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              新责任人 <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={responsiblePerson}
              onChange={(e) => setResponsiblePerson(e.target.value)}
              required
              placeholder="责任人姓名或工号"
              className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500"
            />
          </div>

          <div className="bg-amber-50 rounded-lg p-3 text-sm text-amber-700">
            <p>调拨后将自动记录变更履历</p>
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
            className="flex-1 px-4 py-2.5 bg-amber-600 text-white rounded-lg hover:bg-amber-700 transition-colors active:scale-[0.98] font-medium"
          >
            确认调拨
          </button>
        </div>
      </div>
    </div>
  );
}
