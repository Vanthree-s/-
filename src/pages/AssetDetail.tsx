import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  ArrowLeft,
  Edit,
  QrCode,
  Trash2,
  Calendar,
  MapPin,
  User,
  Building2,
  Tag,
  Clock,
  DollarSign,
  Package,
  History,
  ArrowRightLeft,
  Plus,
  Minus,
  CheckCircle,
  XCircle,
} from 'lucide-react';
import { assetApi } from '../lib/api';
import {
  statusLabels,
  statusColors,
  categoryLabels,
  categoryColors,
  formatDate,
  formatDateTime,
  formatPrice,
  operationLabels,
} from '../lib/format';
import { cn } from '../lib/utils';
import type { Asset, AssetLog } from '@shared/types';
import BarcodeModal from '../components/BarcodeModal';
import AssetFormModal from '../components/AssetFormModal';
import BorrowModal from '../components/BorrowModal';
import TransferModal from '../components/TransferModal';

export default function AssetDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [asset, setAsset] = useState<Asset | null>(null);
  const [logs, setLogs] = useState<AssetLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [showQRModal, setShowQRModal] = useState(false);
  const [showFormModal, setShowFormModal] = useState(false);
  const [showBorrowModal, setShowBorrowModal] = useState(false);
  const [showTransferModal, setShowTransferModal] = useState(false);
  const [activeTab, setActiveTab] = useState<'info' | 'logs'>('info');

  useEffect(() => {
    if (id) {
      fetchData(parseInt(id));
    }
  }, [id]);

  const fetchData = async (assetId: number) => {
    setLoading(true);
    try {
      const [assetRes, logsRes] = await Promise.all([
        assetApi.getAssetById(assetId),
        assetApi.getAssetLogs(assetId),
      ]);
      setAsset(assetRes.data);
      setLogs(logsRes.data);
    } catch (error: any) {
      alert(error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!asset) return;
    if (!confirm('确定要删除该资产吗？')) return;
    try {
      await assetApi.deleteAsset(asset.asset_id);
      navigate('/assets');
    } catch (error: any) {
      alert(error.message);
    }
  };

  const handleBorrow = async (expectedReturnDate: string) => {
    if (!asset) return;
    try {
      await assetApi.borrowAsset(asset.asset_id, expectedReturnDate);
      setShowBorrowModal(false);
      fetchData(asset.asset_id);
    } catch (error: any) {
      alert(error.message);
    }
  };

  const handleReturn = async () => {
    if (!asset) return;
    if (!confirm('确认归还该资产？')) return;
    try {
      await assetApi.returnAsset(asset.asset_id);
      fetchData(asset.asset_id);
    } catch (error: any) {
      alert(error.message);
    }
  };

  const handleTransfer = async (location: string, responsiblePerson: string) => {
    if (!asset) return;
    try {
      await assetApi.transferAsset(asset.asset_id, location, responsiblePerson);
      setShowTransferModal(false);
      fetchData(asset.asset_id);
    } catch (error: any) {
      alert(error.message);
    }
  };

  if (loading) {
    return (
      <div className="animate-pulse space-y-4">
        <div className="h-6 w-32 bg-slate-200 rounded md:h-8 md:w-48"></div>
        <div className="h-48 bg-slate-200 rounded-xl md:h-64"></div>
      </div>
    );
  }

  if (!asset) {
    return (
      <div className="text-center py-8 md:py-12">
        <p className="text-slate-500 text-sm md:text-base">资产不存在</p>
        <Link to="/assets" className="text-teal-600 hover:underline mt-2 md:mt-4 inline-block text-sm md:text-base">
          返回列表
        </Link>
      </div>
    );
  }

  const infoItems = [
    { label: '公司代码', value: asset.company_code, icon: Building2 },
    { label: '资产编号', value: asset.asset_number, icon: Tag, mono: true },
    { label: '存货号', value: asset.inventory_number || '-', icon: Package },
    { label: '资产分类', value: categoryLabels[asset.asset_category], icon: Package, isTag: true, tagColor: categoryColors[asset.asset_category] },
    { label: '责任人', value: asset.responsible_person, icon: User },
    { label: '所在位置', value: asset.location, icon: MapPin },
    { label: '资本化日期', value: formatDate(asset.capitalization_date), icon: Calendar },
    { label: '上次盘点', value: formatDate(asset.last_inventory_date), icon: Clock },
    { label: '采购金额', value: formatPrice(asset.purchase_price), icon: DollarSign },
    { label: '创建时间', value: formatDateTime(asset.created_at), icon: Calendar },
    { label: '更新时间', value: formatDateTime(asset.updated_at), icon: Clock },
  ];

  return (
    <div className="space-y-4 md:space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
        <div className="flex items-center gap-3">
          <button
            onClick={() => navigate('/assets')}
            className="p-2 hover:bg-slate-100 rounded-lg transition-colors flex-shrink-0"
          >
            <ArrowLeft className="w-4 h-4 md:w-5 md:h-5 text-slate-600" />
          </button>
          <div className="min-w-0">
            <h1 className="text-lg md:text-2xl font-bold text-slate-900 truncate">{asset.asset_description_1}</h1>
            <p className="text-slate-500 mt-0.5 md:mt-1 text-xs md:text-sm">
              <span className="font-mono">{asset.asset_number}</span>
            </p>
          </div>
        </div>

        {/* Action Buttons - Stack on mobile */}
        <div className="flex flex-wrap gap-2 md:gap-3 ml-0 md:ml-0">
          {asset.status === 'idle' && (
            <button
              onClick={() => setShowBorrowModal(true)}
              className="flex items-center gap-1.5 md:gap-2 px-3 md:px-4 py-1.5 md:py-2 bg-sky-600 text-white rounded-lg hover:bg-sky-700 transition-colors text-xs md:text-sm"
            >
              <Plus className="w-3.5 h-3.5 md:w-4 md:h-4" />
              领用
            </button>
          )}
          {asset.status === 'in_use' && (
            <button
              onClick={handleReturn}
              className="flex items-center gap-1.5 md:gap-2 px-3 md:px-4 py-1.5 md:py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors text-xs md:text-sm"
            >
              <CheckCircle className="w-3.5 h-3.5 md:w-4 md:h-4" />
              归还
            </button>
          )}
          <button
            onClick={() => setShowTransferModal(true)}
            className="flex items-center gap-1.5 md:gap-2 px-3 md:px-4 py-1.5 md:py-2 bg-amber-600 text-white rounded-lg hover:bg-amber-700 transition-colors text-xs md:text-sm"
          >
            <ArrowRightLeft className="w-3.5 h-3.5 md:w-4 md:h-4" />
            调拨
          </button>
          <button
            onClick={() => setShowFormModal(true)}
            className="flex items-center gap-1.5 md:gap-2 px-3 md:px-4 py-1.5 md:py-2 bg-white border border-slate-200 text-slate-700 rounded-lg hover:bg-slate-50 transition-colors text-xs md:text-sm"
          >
            <Edit className="w-3.5 h-3.5 md:w-4 md:h-4" />
            编辑
          </button>
          <button
            onClick={() => setShowQRModal(true)}
            className="flex items-center gap-1.5 md:gap-2 px-3 md:px-4 py-1.5 md:py-2 bg-white border border-slate-200 text-slate-700 rounded-lg hover:bg-slate-50 transition-colors text-xs md:text-sm"
          >
            <QrCode className="w-3.5 h-3.5 md:w-4 md:h-4" />
            标签
          </button>
          <button
            onClick={handleDelete}
            className="flex items-center gap-1.5 md:gap-2 px-3 md:px-4 py-1.5 md:py-2 bg-white border border-red-200 text-red-600 rounded-lg hover:bg-red-50 transition-colors text-xs md:text-sm"
          >
            <Trash2 className="w-3.5 h-3.5 md:w-4 md:h-4" />
            删除
          </button>
        </div>
      </div>

      {/* Main Card */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden">
        {/* Tabs */}
        <div className="border-b border-slate-100">
          <div className="flex">
            <button
              onClick={() => setActiveTab('info')}
              className={cn(
                'flex-1 md:flex-none px-4 md:px-6 py-2.5 md:py-3 text-xs md:text-sm font-medium border-b-2 transition-colors',
                activeTab === 'info'
                  ? 'border-teal-600 text-teal-600'
                  : 'border-transparent text-slate-500 hover:text-slate-700 hover:bg-slate-50'
              )}
            >
              基本信息
            </button>
            <button
              onClick={() => setActiveTab('logs')}
              className={cn(
                'flex-1 md:flex-none px-4 md:px-6 py-2.5 md:py-3 text-xs md:text-sm font-medium border-b-2 transition-colors',
                activeTab === 'logs'
                  ? 'border-teal-600 text-teal-600'
                  : 'border-transparent text-slate-500 hover:text-slate-700 hover:bg-slate-50'
              )}
            >
              变更履历
              <span className="ml-1.5 md:ml-2 text-xs bg-slate-100 text-slate-600 px-1.5 md:px-2 py-0.5 rounded-full">
                {logs.length}
              </span>
            </button>
          </div>
        </div>

        {/* Tab Content */}
        <div className="p-3 md:p-6">
          {activeTab === 'info' ? (
            <div className="space-y-4 md:space-y-6">
              {/* Status Tags */}
              <div className="flex flex-wrap items-center gap-2">
                <span className={cn(
                  'px-2.5 py-1 text-xs md:text-sm font-medium rounded-full',
                  statusColors[asset.status]
                )}>
                  {statusLabels[asset.status]}
                </span>
                <span className={cn(
                  'px-2.5 py-1 text-xs md:text-sm font-medium rounded-full',
                  categoryColors[asset.asset_category]
                )}>
                  {categoryLabels[asset.asset_category]}
                </span>
                {asset.expected_return_date && (
                  <span className="text-xs md:text-sm text-amber-600 flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5 md:w-4 md:h-4" />
                    预计归还：{formatDate(asset.expected_return_date)}
                  </span>
                )}
              </div>

              {/* Description */}
              {asset.asset_description_2 && (
                <p className="text-slate-600 text-sm md:text-base">{asset.asset_description_2}</p>
              )}

              {/* Info Grid - Single column on mobile, 3 columns on desktop */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 md:gap-4">
                {infoItems.map((item, index) => {
                  const Icon = item.icon;
                  return (
                    <div
                      key={index}
                      className="p-3 md:p-4 bg-slate-50 rounded-lg md:rounded-xl"
                    >
                      <div className="flex items-center gap-1.5 md:gap-2 text-slate-500 text-xs md:text-sm mb-1 md:mb-2">
                        <Icon className="w-3.5 h-3.5 md:w-4 md:h-4 flex-shrink-0" />
                        {item.label}
                      </div>
                      {item.isTag ? (
                        <span className={cn('px-2 py-0.5 text-xs md:text-sm font-medium rounded-full', item.tagColor)}>
                          {item.value}
                        </span>
                      ) : (
                        <p className={cn(
                          'font-medium text-slate-900 text-sm md:text-base truncate md:truncate-none',
                          item.mono && 'font-mono text-xs md:text-sm'
                        )}>
                          {item.value}
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          ) : (
            <div className="space-y-3 md:space-y-4">
              {logs.length === 0 ? (
                <p className="text-center text-slate-400 py-6 md:py-8 text-sm md:text-base">暂无变更记录</p>
              ) : (
                <div className="relative">
                  {/* Timeline Line */}
                  <div className="absolute left-4 md:left-5 top-2 bottom-2 w-0.5 bg-slate-200"></div>
                  {logs.map((log) => (
                    <div key={log.log_id} className="relative pl-10 md:pl-12 pb-4 md:pb-6 last:pb-0">
                      {/* Timeline Dot */}
                      <div className="absolute left-2.5 md:left-3 top-1 w-3 h-3 md:w-4 md:h-4 rounded-full bg-teal-500 ring-2 md:ring-4 ring-white"></div>
                      <div className="bg-slate-50 rounded-lg md:rounded-xl p-3 md:p-4">
                        {/* Header */}
                        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-1 md:gap-0 mb-2">
                          <span className="font-medium text-slate-900 text-sm md:text-base">
                            {operationLabels[log.operation_type] || log.operation_type}
                          </span>
                          <span className="text-xs md:text-sm text-slate-500">
                            {formatDateTime(log.operate_time)}
                          </span>
                        </div>
                        {/* Remark */}
                        {log.remark && (
                          <p className="text-xs md:text-sm text-slate-600 mb-2">{log.remark}</p>
                        )}
                        {/* Value Changes - Stack on mobile */}
                        {log.old_value && log.new_value && (
                          <div className="space-y-2 md:space-y-0 md:flex md:items-start md:gap-4">
                            <div className="flex-1 bg-red-50 rounded-lg p-2 md:p-3">
                              <p className="text-xs text-red-500 mb-0.5 md:mb-1">变更前</p>
                              <p className="text-red-700 text-xs md:text-sm break-all">{log.old_value}</p>
                            </div>
                            <div className="hidden md:block mt-3">
                              <ArrowRightLeft className="w-4 h-4 text-slate-400" />
                            </div>
                            <div className="flex-1 bg-emerald-50 rounded-lg p-2 md:p-3">
                              <p className="text-xs text-emerald-500 mb-0.5 md:mb-1">变更后</p>
                              <p className="text-emerald-700 text-xs md:text-sm break-all">{log.new_value}</p>
                            </div>
                          </div>
                        )}
                        {/* Operator */}
                        <p className="text-xs text-slate-400 mt-2 md:mt-3">操作人：{log.operator}</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {showQRModal && (
        <BarcodeModal asset={asset} onClose={() => setShowQRModal(false)} />
      )}

      {showFormModal && (
        <AssetFormModal
          asset={asset}
          onClose={() => setShowFormModal(false)}
          onSuccess={() => {
            setShowFormModal(false);
            fetchData(asset.asset_id);
          }}
        />
      )}

      {showBorrowModal && (
        <BorrowModal
          asset={asset}
          onClose={() => setShowBorrowModal(false)}
          onConfirm={handleBorrow}
        />
      )}

      {showTransferModal && (
        <TransferModal
          asset={asset}
          onClose={() => setShowTransferModal(false)}
          onConfirm={handleTransfer}
        />
      )}
    </div>
  );
}
