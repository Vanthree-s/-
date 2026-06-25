import { useState, useEffect } from 'react';
import { X, Printer } from 'lucide-react';
import { assetApi } from '../lib/api';
import type { Asset } from '@shared/types';

interface BarcodeModalProps {
  asset: Asset;
  onClose: () => void;
}

export default function BarcodeModal({ asset, onClose }: BarcodeModalProps) {
  const [barcodeDataUrl, setBarcodeDataUrl] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // 使用资产编号作为条形码内容
    assetApi.generateBarcode(asset.asset_number).then(res => {
      setBarcodeDataUrl(res.data);
      setLoading(false);
    });
  }, [asset.asset_number]);

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-end md:items-center justify-center">
      <div 
        className="absolute inset-0 bg-black/50" 
        onClick={onClose}
      />
      
      <div className="relative w-full md:w-96 bg-white rounded-t-3xl md:rounded-xl shadow-2xl animate-slide-up max-h-[85vh] flex flex-col">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 shrink-0">
          <h3 className="text-lg font-semibold text-slate-900">资产条码标签</h3>
          <button
            onClick={onClose}
            className="p-1 hover:bg-slate-100 rounded-lg transition-colors"
          >
            <X className="w-5 h-5 text-slate-500" />
          </button>
        </div>

        <div className="p-6 overflow-y-auto">
          <div className="border-2 border-dashed border-slate-200 rounded-xl p-6 text-center bg-slate-50">
            {loading ? (
              <div className="w-64 h-32 mx-auto bg-slate-200 rounded-lg animate-pulse flex items-center justify-center">
                <span className="text-slate-400 text-sm">加载中...</span>
              </div>
            ) : (
              <img
                src={barcodeDataUrl}
                alt="资产条码"
                className="max-w-full h-auto mx-auto bg-white p-4 rounded-lg shadow-sm"
              />
            )}
            <div className="mt-4 space-y-1">
              <p className="font-bold text-slate-900 font-mono text-lg">{asset.asset_number}</p>
              <p className="text-sm text-slate-600">{asset.asset_description_1}</p>
              <p className="text-xs text-slate-400">{asset.company_code}</p>
            </div>
          </div>

          <div className="mt-6 flex gap-3">
            <button
              onClick={handlePrint}
              className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 bg-teal-600 text-white rounded-lg hover:bg-teal-700 transition-colors active:scale-[0.98]"
            >
              <Printer className="w-4 h-4" />
              打印标签
            </button>
            <button
              onClick={onClose}
              className="flex-1 px-4 py-2.5 border border-slate-200 text-slate-700 rounded-lg hover:bg-slate-50 transition-colors active:scale-[0.98]"
            >
              关闭
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
