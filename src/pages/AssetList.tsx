import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAssetStore } from '../stores/assetStore';
import {
  Search,
  Filter,
  Plus,
  ChevronLeft,
  ChevronRight,
  Eye,
  Edit,
  Trash2,
  Barcode,
  Download,
  Upload,
  Settings2,
  ChevronDown,
  ChevronUp,
  Building2,
  User,
  MapPin,
  CheckSquare,
  Square,
} from 'lucide-react';
import { statusLabels, statusColors, categoryLabels, categoryColors, formatDate } from '../lib/format';
import { cn } from '../lib/utils';
import { assetApi } from '../lib/api';
import BarcodeModal from '../components/BarcodeModal';
import AssetFormModal from '../components/AssetFormModal';
import BatchEditModal from '../components/BatchEditModal';
import type { Asset, AssetCategory } from '../../shared/types';

export default function AssetList() {
  const navigate = useNavigate();
  const {
    assets,
    total,
    page,
    pageSize,
    loading,
    filters,
    selectedIds,
    companyCodes,
    locations,
    setFilters,
    setPage,
    setPageSize,
    fetchAssets,
    clearSelection,
    toggleSelect,
    selectAll,
    fetchCompanyCodes,
    fetchLocations,
  } = useAssetStore();

  const [activeTab, setActiveTab] = useState<AssetCategory | 'all'>('all');
  const [showBarcodeModal, setShowBarcodeModal] = useState(false);
  const [barcodeAsset, setBarcodeAsset] = useState<Asset | null>(null);
  const [showFormModal, setShowFormModal] = useState(false);
  const [editingAsset, setEditingAsset] = useState<Asset | null>(null);
  const [showBatchModal, setShowBatchModal] = useState(false);
  const [showFilters, setShowFilters] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    fetchCompanyCodes();
    fetchLocations();
  }, [fetchCompanyCodes, fetchLocations]);

  useEffect(() => {
    const newFilters = { ...filters };
    if (activeTab === 'all') {
      delete newFilters.asset_category;
    } else {
      newFilters.asset_category = activeTab;
    }
    setFilters(newFilters);
  }, [activeTab]);

  useEffect(() => {
    fetchAssets();
  }, [filters, page, pageSize, fetchAssets]);

  const totalPages = Math.ceil(total / pageSize);

  const handleDelete = async (id: number) => {
    if (!confirm('确定要删除该资产吗？')) return;
    try {
      await assetApi.deleteAsset(id);
      fetchAssets();
    } catch (error: any) {
      alert(error.message);
    }
  };

  const handleShowBarcode = (asset: Asset) => {
    setBarcodeAsset(asset);
    setShowBarcodeModal(true);
  };

  const handleEdit = (asset: Asset) => {
    setEditingAsset(asset);
    setShowFormModal(true);
  };

  const handleCreate = () => {
    setEditingAsset(null);
    setShowFormModal(true);
  };

  const handleFormSuccess = () => {
    setShowFormModal(false);
    setEditingAsset(null);
    fetchAssets();
  };

  const handleBatchSuccess = () => {
    setShowBatchModal(false);
    clearSelection();
    fetchAssets();
  };

  const handleCardClick = (assetId: number, e: React.MouseEvent) => {
    if ((e.target as HTMLElement).closest('button')) return;
    navigate(`/assets/${assetId}`);
  };

  const handleToggleSelect = (assetId: number, e: React.MouseEvent) => {
    e.stopPropagation();
    toggleSelect(assetId);
  };

  const handleSelectAll = () => {
    selectAll();
  };

  const handleExport = async () => {
    try {
      const exportData = assets.map(asset => ({
        asset_number: asset.asset_number,
        asset_description_1: asset.asset_description_1,
        asset_description_2: asset.asset_description_2 || '',
        company_code: asset.company_code,
        asset_category: asset.asset_category,
        status: asset.status,
        responsible_person: asset.responsible_person,
        location: asset.location,
        inventory_number: asset.inventory_number || '',
        capitalization_date: asset.capitalization_date,
        purchase_price: asset.purchase_price || '',
      }));

      const headers = [
        '资产编号', '资产名称', '规格描述', '公司代码', '资产分类',
        '状态', '责任人', '位置', '存货号', '资本化日期', '采购金额'
      ];

      const csvContent = [
        headers.join(','),
        ...exportData.map(row =>
          Object.values(row).map(v => `"${v}"`).join(',')
        )
      ].join('\n');

      const BOM = '\uFEFF';
      const blob = new Blob([BOM + csvContent], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `资产数据_${new Date().toISOString().split('T')[0]}.csv`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    } catch (error: any) {
      alert('导出失败: ' + error.message);
    }
  };

  const handleImport = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      const text = await file.text();
      const lines = text.split('\n').filter(line => line.trim());

      if (lines.length < 2) {
        alert('CSV 文件格式错误，请检查文件内容');
        return;
      }

      const dataRows = lines.slice(1);
      let successCount = 0;
      let errorCount = 0;

      for (const row of dataRows) {
        try {
          const values = row.split(',').map(v => v.replace(/^"|"$/g, '').trim());

          if (values.length < 8) continue;

          await assetApi.createAsset({
            asset_number: values[0],
            asset_description_1: values[1],
            asset_description_2: values[2] || undefined,
            company_code: values[3],
            asset_category: (values[4] === '固定资产' ? 'fixed' : 'non_fixed') as any,
            status: values[5] as any,
            responsible_person: values[6],
            location: values[7],
            inventory_number: values[8] || undefined,
            capitalization_date: values[9] || new Date().toISOString().split('T')[0],
            purchase_price: values[10] ? parseFloat(values[10]) : undefined,
          });
          successCount++;
        } catch {
          errorCount++;
        }
      }

      alert(`导入完成：成功 ${successCount} 条，失败 ${errorCount} 条`);
      fetchAssets();
    } catch (error: any) {
      alert('导入失败: ' + error.message);
    }

    e.target.value = '';
  };

  const tabs = [
    { key: 'all', label: '全部资产' },
    { key: 'fixed', label: '固定资产' },
    { key: 'non_fixed', label: '非固定资产' },
  ];

  return (
    <div className="space-y-4 md:space-y-6">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">资产台账</h1>
          <p className="text-slate-500 mt-1">管理和追踪所有实物资产</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => setShowFilters(!showFilters)}
            className="flex items-center gap-2 px-3 py-2 bg-white border border-slate-200 rounded-lg text-slate-600 hover:bg-slate-50 transition-colors text-sm"
          >
            <Filter className="w-4 h-4" />
            <span className="hidden sm:inline">筛选</span>
            {showFilters ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </button>
          <button
            onClick={() => setShowBatchModal(true)}
            disabled={selectedIds.length === 0}
            className="flex items-center gap-2 px-3 py-2 bg-white border border-slate-200 rounded-lg text-slate-600 hover:bg-slate-50 transition-colors text-sm disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Settings2 className="w-4 h-4" />
            <span className="hidden sm:inline">批量编辑</span>
            {selectedIds.length > 0 && (
              <span className="bg-teal-100 text-teal-700 text-xs px-2 py-0.5 rounded-full">
                {selectedIds.length}
              </span>
            )}
          </button>
          <button
            onClick={handleImport}
            className="flex items-center gap-2 px-3 py-2 bg-white border border-slate-200 rounded-lg text-slate-600 hover:bg-slate-50 transition-colors text-sm"
          >
            <Upload className="w-4 h-4" />
            <span className="hidden sm:inline">导入</span>
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept=".csv"
            onChange={handleFileChange}
            style={{ display: 'none' }}
          />
          <button
            onClick={handleExport}
            className="flex items-center gap-2 px-3 py-2 bg-white border border-slate-200 rounded-lg text-slate-600 hover:bg-slate-50 transition-colors text-sm"
          >
            <Download className="w-4 h-4" />
            <span className="hidden sm:inline">导出</span>
          </button>
          <button
            onClick={handleCreate}
            className="flex items-center gap-2 px-4 py-2 bg-teal-600 text-white rounded-lg hover:bg-teal-700 transition-colors shadow-sm text-sm"
          >
            <Plus className="w-4 h-4" />
            新增
          </button>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden">
        <div className="border-b border-slate-100 overflow-x-auto">
          <div className="flex min-w-max">
            {tabs.map((tab) => (
              <button
                key={tab.key}
                onClick={() => setActiveTab(tab.key as AssetCategory | 'all')}
                className={cn(
                  'px-4 md:px-6 py-3 text-sm font-medium border-b-2 transition-colors whitespace-nowrap',
                  activeTab === tab.key
                    ? 'border-teal-600 text-teal-600'
                    : 'border-transparent text-slate-500 hover:text-slate-700 hover:bg-slate-50'
                )}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {showFilters && (
          <div className="p-4 bg-slate-50 border-b border-slate-100 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-3">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">公司代码</label>
              <select
                value={filters.company_code || ''}
                onChange={(e) => setFilters({ company_code: e.target.value || undefined })}
                className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 bg-white"
              >
                <option value="">全部</option>
                {companyCodes.map(code => (
                  <option key={code} value={code}>{code}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">资产状态</label>
              <select
                value={filters.status || ''}
                onChange={(e) => setFilters({ status: (e.target.value as any) || undefined })}
                className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 bg-white"
              >
                <option value="">全部</option>
                <option value="idle">闲置</option>
                <option value="in_use">使用中</option>
                <option value="under_repair">维修中</option>
                <option value="scrapped">已报废</option>
                <option value="lost">已丢失</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">所在位置</label>
              <select
                value={filters.location || ''}
                onChange={(e) => setFilters({ location: e.target.value || undefined })}
                className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 bg-white"
              >
                <option value="">全部</option>
                {locations.map(loc => (
                  <option key={loc} value={loc}>{loc}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">责任人</label>
              <input
                type="text"
                value={filters.responsible_person || ''}
                onChange={(e) => setFilters({ responsible_person: e.target.value || undefined })}
                placeholder="输入责任人姓名"
                className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">关键词搜索</label>
              <div className="relative">
                <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={filters.keyword || ''}
                  onChange={(e) => setFilters({ keyword: e.target.value || undefined })}
                  placeholder="资产编号/名称"
                  className="w-full pl-9 pr-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500"
                />
              </div>
            </div>
          </div>
        )}

        {loading ? (
          <div className="p-8 text-center text-slate-400">加载中...</div>
        ) : assets.length === 0 ? (
          <div className="p-8 text-center text-slate-400">暂无数据</div>
        ) : (
          <div className="p-3 md:p-4">
            <div className="flex items-center gap-2 mb-3">
              <button
                onClick={handleSelectAll}
                className="flex items-center gap-2 px-3 py-1.5 text-sm text-slate-600 hover:bg-slate-100 rounded-lg transition-colors"
              >
                {selectedIds.length === assets.length && assets.length > 0 ? (
                  <CheckSquare className="w-4 h-4 text-teal-600" />
                ) : (
                  <Square className="w-4 h-4" />
                )}
                全选
              </button>
              {selectedIds.length > 0 && (
                <span className="text-sm text-slate-500">已选择 {selectedIds.length} 项</span>
              )}
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 md:gap-4">
              {assets.map((asset) => {
                const isSelected = selectedIds.includes(asset.asset_id);
                return (
                  <div
                    key={asset.asset_id}
                    onClick={(e) => handleCardClick(asset.asset_id, e)}
                    className={cn(
                      "border rounded-xl p-4 transition-all cursor-pointer bg-white",
                      isSelected
                        ? "border-teal-500 ring-2 ring-teal-100"
                        : "border-slate-200 hover:shadow-md hover:border-slate-300"
                    )}
                  >
                    <div className="flex items-start gap-3 mb-3">
                      <div
                        onClick={(e) => handleToggleSelect(asset.asset_id, e)}
                        className="shrink-0 mt-0.5"
                      >
                        {isSelected ? (
                          <CheckSquare className="w-5 h-5 text-teal-600" />
                        ) : (
                          <Square className="w-5 h-5 text-slate-400" />
                        )}
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="font-semibold text-slate-900 truncate">{asset.asset_description_1}</p>
                        <p className="text-sm text-slate-500 font-mono mt-0.5 truncate">{asset.asset_number}</p>
                      </div>
                      <div className="flex items-center gap-1 ml-2 flex-shrink-0">
                        <span className={cn(
                          'px-2 py-0.5 text-xs font-medium rounded-full',
                          statusColors[asset.status]
                        )}>
                          {statusLabels[asset.status]}
                        </span>
                      </div>
                    </div>

                    {asset.asset_description_2 && (
                      <p className="text-sm text-slate-600 mb-3 line-clamp-2">{asset.asset_description_2}</p>
                    )}

                    <div className="flex items-center gap-1 mb-3">
                      <span className={cn(
                        'px-2 py-0.5 text-xs font-medium rounded-full',
                        categoryColors[asset.asset_category]
                      )}>
                        {categoryLabels[asset.asset_category]}
                      </span>
                    </div>

                    <div className="space-y-2 text-sm text-slate-600 mb-4">
                      <div className="flex items-center gap-2">
                        <Building2 className="w-4 h-4 text-slate-400 flex-shrink-0" />
                        <span className="truncate">{asset.company_code}</span>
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

                    <div className="flex items-center justify-between pt-3 border-t border-slate-100">
                      <span className="text-xs text-slate-400">{formatDate(asset.capitalization_date)}</span>
                      <div className="flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
                        <button
                          onClick={() => navigate(`/assets/${asset.asset_id}`)}
                          className="p-2 text-slate-400 hover:text-teal-600 hover:bg-teal-50 rounded-lg transition-colors"
                          title="查看详情"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleEdit(asset)}
                          className="p-2 text-slate-400 hover:text-sky-600 hover:bg-sky-50 rounded-lg transition-colors"
                          title="编辑"
                        >
                          <Edit className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleShowBarcode(asset)}
                          className="p-2 text-slate-400 hover:text-amber-600 hover:bg-amber-50 rounded-lg transition-colors"
                          title="打印标签"
                        >
                          <Barcode className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(asset.asset_id)}
                          className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                          title="删除"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 px-4 md:px-6 py-4 border-t border-slate-100">
          <div className="text-sm text-slate-500 order-2 sm:order-1">
            共 <span className="font-medium text-slate-900">{total}</span> 条，
            第 <span className="font-medium text-slate-900">{page}</span> / {totalPages || 1} 页
          </div>
          <div className="flex items-center gap-2 order-1 sm:order-2">
            <select
              value={pageSize}
              onChange={(e) => setPageSize(Number(e.target.value))}
              className="px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500"
            >
              <option value={10}>10条/页</option>
              <option value={20}>20条/页</option>
              <option value={50}>50条/页</option>
            </select>
            <button
              onClick={() => setPage(page - 1)}
              disabled={page <= 1}
              className="p-2 border border-slate-200 rounded-lg hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              <ChevronLeft className="w-4 h-4 text-slate-600" />
            </button>
            <button
              onClick={() => setPage(page + 1)}
              disabled={page >= totalPages}
              className="p-2 border border-slate-200 rounded-lg hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              <ChevronRight className="w-4 h-4 text-slate-600" />
            </button>
          </div>
        </div>
      </div>

      {showBarcodeModal && barcodeAsset && (
        <BarcodeModal
          asset={barcodeAsset}
          onClose={() => {
            setShowBarcodeModal(false);
            setBarcodeAsset(null);
          }}
        />
      )}

      {showFormModal && (
        <AssetFormModal
          asset={editingAsset}
          onClose={() => {
            setShowFormModal(false);
            setEditingAsset(null);
          }}
          onSuccess={handleFormSuccess}
        />
      )}

      {showBatchModal && (
        <BatchEditModal
          selectedIds={selectedIds}
          onClose={() => setShowBatchModal(false)}
          onSuccess={handleBatchSuccess}
        />
      )}
    </div>
  );
}
