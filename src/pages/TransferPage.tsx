import { useState, useEffect } from 'react';
import { useAssetStore } from '../stores/assetStore';
import { assetApi } from '../lib/api';
import {
  ArrowRightLeft,
  Package,
  User,
  MapPin,
  Tag,
} from 'lucide-react';
import { statusLabels, statusColors, categoryLabels, categoryColors } from '../lib/format';
import { cn } from '../lib/utils';
import TransferModal from '../components/TransferModal';
import type { Asset } from '@shared/types';

export default function TransferPage() {
  const { fetchAssets, assets, loading, total, page, pageSize, setPage } = useAssetStore();
  const [showTransferModal, setShowTransferModal] = useState(false);
  const [selectedAsset, setSelectedAsset] = useState<Asset | null>(null);

  useEffect(() => {
    fetchAssets();
  }, [fetchAssets]);

  const handleTransfer = (asset: Asset) => {
    setSelectedAsset(asset);
    setShowTransferModal(true);
  };

  const handleTransferConfirm = (location: string, responsiblePerson: string) => {
    if (selectedAsset) {
      assetApi.transferAsset(selectedAsset.asset_id, location, responsiblePerson).then(() => {
        setShowTransferModal(false);
        setSelectedAsset(null);
        fetchAssets();
      });
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">资产调拨</h1>
        <p className="text-slate-500 mt-1">调整资产位置和责任人</p>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden">
        <div className="px-4 py-4 border-b border-slate-100 md:px-6">
          <h3 className="font-semibold text-slate-900">资产列表</h3>
          <p className="text-sm text-slate-500 mt-0.5">点击调拨按钮修改资产位置和责任人</p>
        </div>

        <div className="p-4 md:p-6">
          {loading ? (
            <p className="text-center text-slate-400 py-12">加载中...</p>
          ) : assets.length === 0 ? (
            <div className="text-center py-12">
              <Package className="w-12 h-12 text-slate-300 mx-auto mb-3" />
              <p className="text-slate-500">暂无资产</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {assets.map((asset) => (
                <div
                  key={asset.asset_id}
                  className="border border-slate-200 rounded-xl p-4 hover:shadow-md transition-shadow"
                >
                  <div className="flex items-start justify-between mb-3">
                    <div className="min-w-0 flex-1">
                      <p className="font-semibold text-slate-900 truncate">{asset.asset_description_1}</p>
                      <p className="text-sm text-slate-500 font-mono mt-0.5">{asset.asset_number}</p>
                    </div>
                    <span className={cn(
                      'px-2 py-0.5 text-xs font-medium rounded-full flex-shrink-0 ml-2',
                      statusColors[asset.status]
                    )}>
                      {statusLabels[asset.status]}
                    </span>
                  </div>

                  {asset.asset_description_2 && (
                    <p className="text-sm text-slate-600 mb-3 truncate">{asset.asset_description_2}</p>
                  )}

                  <div className="space-y-2 text-sm text-slate-600 mb-4">
                    <div className="flex items-center gap-2">
                      <Tag className="w-4 h-4 text-slate-400 flex-shrink-0" />
                      <span className={cn(
                        'px-2 py-0.5 text-xs font-medium rounded-full',
                        categoryColors[asset.asset_category]
                      )}>
                        {categoryLabels[asset.asset_category]}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <User className="w-4 h-4 text-slate-400 flex-shrink-0" />
                      <span className="truncate">{asset.responsible_person}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <MapPin className="w-4 h-4 text-slate-400 flex-shrink-0" />
                      <span className="truncate">{asset.location}</span>
                    </div>
                  </div>

                  <button
                    onClick={() => handleTransfer(asset)}
                    className="w-full flex items-center justify-center gap-2 py-2.5 bg-amber-600 text-white rounded-lg hover:bg-amber-700 transition-colors text-sm font-medium"
                  >
                    <ArrowRightLeft className="w-4 h-4" />
                    调拨
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {total > pageSize && (
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 px-4 py-4 border-t border-slate-100 md:px-6">
            <div className="text-sm text-slate-500">
              共 {total} 条，第 {page} 页
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => setPage(page - 1)}
                disabled={page <= 1}
                className="px-3 py-1 border border-slate-200 rounded text-sm disabled:opacity-50"
              >
                上一页
              </button>
              <button
                onClick={() => setPage(page + 1)}
                disabled={page * pageSize >= total}
                className="px-3 py-1 border border-slate-200 rounded text-sm disabled:opacity-50"
              >
                下一页
              </button>
            </div>
          </div>
        )}
      </div>

      {showTransferModal && selectedAsset && (
        <TransferModal
          asset={selectedAsset}
          onClose={() => {
            setShowTransferModal(false);
            setSelectedAsset(null);
          }}
          onConfirm={handleTransferConfirm}
        />
      )}
    </div>
  );
}
