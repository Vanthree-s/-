import { useState, useEffect } from 'react';
import { useAssetStore } from '../stores/assetStore';
import { assetApi } from '../lib/api';
import {
  Package,
  ArrowDownCircle,
  ArrowUpCircle,
  Clock,
  User,
  MapPin,
  AlertTriangle,
  Building2,
} from 'lucide-react';
import { statusLabels, statusColors, formatDate } from '../lib/format';
import { cn } from '../lib/utils';
import BorrowModal from '../components/BorrowModal';
import type { Asset } from '@shared/types';

export default function BorrowPage() {
  const { fetchAssets, assets, filters, setFilters, loading, total, page, pageSize, setPage, setPageSize } = useAssetStore();
  const [activeTab, setActiveTab] = useState<'borrowed' | 'available'>('borrowed');
  const [showBorrowModal, setShowBorrowModal] = useState(false);
  const [selectedAsset, setSelectedAsset] = useState<Asset | null>(null);

  useEffect(() => {
    if (activeTab === 'borrowed') {
      setFilters({ status: 'in_use' });
    } else {
      setFilters({ status: 'idle' });
    }
  }, [activeTab]);

  useEffect(() => {
    fetchAssets();
  }, [filters, page, pageSize, fetchAssets]);

  const handleBorrow = (asset: Asset) => {
    setSelectedAsset(asset);
    setShowBorrowModal(true);
  };

  const handleReturn = async (assetId: number) => {
    if (!confirm('确认归还该资产？')) return;
    try {
      await assetApi.returnAsset(assetId);
      fetchAssets();
    } catch (error: any) {
      alert(error.message);
    }
  };

  const handleBorrowConfirm = (expectedReturnDate: string) => {
    if (selectedAsset) {
      assetApi.borrowAsset(selectedAsset.asset_id, expectedReturnDate).then(() => {
        setShowBorrowModal(false);
        setSelectedAsset(null);
        fetchAssets();
      });
    }
  };

  const isOverdue = (dateStr?: string) => {
    if (!dateStr) return false;
    return new Date(dateStr) < new Date();
  };

  return (
    <div className="space-y-4">
      {/* 页面标题 */}
      <div>
        <h1 className="text-xl font-bold text-slate-900">业务操作</h1>
        <p className="text-sm text-slate-500 mt-0.5">资产领用与归还管理</p>
      </div>

      {/* Tab 切换 */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden">
        <div className="flex border-b border-slate-100">
          <button
            onClick={() => setActiveTab('borrowed')}
            className={cn(
              'flex-1 py-3 text-sm font-medium border-b-2 transition-colors',
              activeTab === 'borrowed'
                ? 'border-sky-600 text-sky-600 bg-sky-50/30'
                : 'border-transparent text-slate-500'
            )}
          >
            已领用
            <span className={cn(
              'ml-1.5 text-xs px-1.5 py-0.5 rounded-full',
              activeTab === 'borrowed' ? 'bg-sky-100 text-sky-700' : 'bg-slate-100 text-slate-500'
            )}>
              {total}
            </span>
          </button>
          <button
            onClick={() => setActiveTab('available')}
            className={cn(
              'flex-1 py-3 text-sm font-medium border-b-2 transition-colors',
              activeTab === 'available'
                ? 'border-emerald-600 text-emerald-600 bg-emerald-50/30'
                : 'border-transparent text-slate-500'
            )}
          >
            可领用
            <span className={cn(
              'ml-1.5 text-xs px-1.5 py-0.5 rounded-full',
              activeTab === 'available' ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-500'
            )}>
              {total}
            </span>
          </button>
        </div>

        {/* 资产列表 */}
        <div className="p-3">
          {loading ? (
            <div className="py-12 flex justify-center">
              <div className="animate-spin w-8 h-8 border-2 border-teal-500 border-t-transparent rounded-full"></div>
            </div>
          ) : assets.length === 0 ? (
            <div className="text-center py-12">
              <Package className="w-12 h-12 text-slate-300 mx-auto mb-3" />
              <p className="text-slate-500 text-sm">
                {activeTab === 'borrowed' ? '暂无领用中的资产' : '暂无可领用的资产'}
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {assets.map((asset) => {
                const overdue = activeTab === 'borrowed' && isOverdue(asset.expected_return_date);
                return (
                  <div
                    key={asset.asset_id}
                    className="bg-white border border-slate-200 rounded-xl p-4 active:bg-slate-50 transition-colors"
                  >
                    {/* 顶部：名称 + 状态标签 */}
                    <div className="flex items-start justify-between gap-3 mb-3">
                      <div className="flex-1 min-w-0">
                        <h3 className="font-semibold text-slate-900 truncate">{asset.asset_description_1}</h3>
                        <p className="text-xs text-slate-400 font-mono mt-0.5">{asset.asset_number}</p>
                      </div>
                      <span className={cn(
                        'px-2 py-0.5 text-xs font-medium rounded-full shrink-0',
                        overdue ? 'bg-red-100 text-red-700' : statusColors[asset.status]
                      )}>
                        {overdue ? '已超期' : statusLabels[asset.status]}
                      </span>
                    </div>

                    {/* 规格描述 */}
                    {asset.asset_description_2 && (
                      <p className="text-sm text-slate-600 mb-3 truncate">{asset.asset_description_2}</p>
                    )}

                    {/* 信息行 */}
                    <div className="space-y-2 mb-4">
                      <div className="flex items-center gap-2 text-sm">
                        <Building2 className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                        <span className="text-slate-600 truncate">{asset.company_code}</span>
                      </div>
                      <div className="flex items-center gap-2 text-sm">
                        <User className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                        <span className="text-slate-600 truncate">{asset.responsible_person}</span>
                      </div>
                      <div className="flex items-center gap-2 text-sm">
                        <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                        <span className="text-slate-600 truncate">{asset.location}</span>
                      </div>
                      {activeTab === 'borrowed' && asset.expected_return_date && (
                        <div className={cn(
                          'flex items-center gap-2 text-sm',
                          overdue && 'text-red-600 font-medium'
                        )}>
                          {overdue ? (
                            <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                          ) : (
                            <Clock className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                          )}
                          <span>预计归还：{formatDate(asset.expected_return_date)}</span>
                        </div>
                      )}
                    </div>

                    {/* 操作按钮 */}
                    {activeTab === 'available' ? (
                      <button
                        onClick={() => handleBorrow(asset)}
                        className="w-full flex items-center justify-center gap-2 py-2.5 bg-sky-600 text-white rounded-lg active:bg-sky-700 transition-colors text-sm font-medium"
                      >
                        <ArrowDownCircle className="w-4 h-4" />
                        领用资产
                      </button>
                    ) : (
                      <button
                        onClick={() => handleReturn(asset.asset_id)}
                        className="w-full flex items-center justify-center gap-2 py-2.5 bg-emerald-600 text-white rounded-lg active:bg-emerald-700 transition-colors text-sm font-medium"
                      >
                        <ArrowUpCircle className="w-4 h-4" />
                        归还资产
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* 分页 */}
        {total > pageSize && (
          <div className="flex items-center justify-between px-4 py-3 border-t border-slate-100">
            <div className="text-xs text-slate-500">
              共 {total} 条，第 {page} 页
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => setPage(page - 1)}
                disabled={page <= 1}
                className="px-3 py-1 border border-slate-200 rounded text-xs disabled:opacity-40 disabled:cursor-not-allowed"
              >
                上一页
              </button>
              <button
                onClick={() => setPage(page + 1)}
                disabled={page * pageSize >= total}
                className="px-3 py-1 border border-slate-200 rounded text-xs disabled:opacity-40 disabled:cursor-not-allowed"
              >
                下一页
              </button>
            </div>
          </div>
        )}
      </div>

      {/* 底部占位 - 防止被导航栏遮挡 */}
      <div className="h-4" />

      {showBorrowModal && selectedAsset && (
        <BorrowModal
          asset={selectedAsset}
          onClose={() => {
            setShowBorrowModal(false);
            setSelectedAsset(null);
          }}
          onConfirm={handleBorrowConfirm}
        />
      )}
    </div>
  );
}
