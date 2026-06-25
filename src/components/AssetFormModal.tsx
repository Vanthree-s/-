import { useState, useEffect } from 'react';
import { X, RefreshCw } from 'lucide-react';
import { assetApi } from '../lib/api';
import { useAssetStore } from '../stores/assetStore';
import type { Asset, AssetCategory, AssetStatus } from '@shared/types';

interface AssetFormModalProps {
  asset: Asset | null;
  onClose: () => void;
  onSuccess: () => void;
}

export default function AssetFormModal({ asset, onClose, onSuccess }: AssetFormModalProps) {
  const { companyCodes, fetchCompanyCodes } = useAssetStore();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    company_code: '',
    asset_number: '',
    inventory_number: '',
    asset_category: 'fixed' as AssetCategory,
    asset_description_1: '',
    asset_description_2: '',
    responsible_person: '',
    location: '',
    capitalization_date: new Date().toISOString().split('T')[0],
    status: 'idle' as AssetStatus,
    purchase_price: '',
  });

  useEffect(() => {
    fetchCompanyCodes();
  }, [fetchCompanyCodes]);

  useEffect(() => {
    if (asset) {
      setFormData({
        company_code: asset.company_code,
        asset_number: asset.asset_number,
        inventory_number: asset.inventory_number || '',
        asset_category: asset.asset_category,
        asset_description_1: asset.asset_description_1,
        asset_description_2: asset.asset_description_2 || '',
        responsible_person: asset.responsible_person,
        location: asset.location,
        capitalization_date: asset.capitalization_date,
        status: asset.status,
        purchase_price: asset.purchase_price?.toString() || '',
      });
    } else {
      if (companyCodes.length > 0) {
        generateNumber(companyCodes[0], 'fixed');
      }
    }
  }, [asset, companyCodes]);

  const generateNumber = async (companyCode: string, category: AssetCategory) => {
    try {
      const res = await assetApi.generateAssetNumber(companyCode, category);
      setFormData(prev => ({ ...prev, asset_number: res.data.asset_number }));
    } catch (error) {
      console.error('生成编号失败', error);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleCategoryChange = (category: AssetCategory) => {
    setFormData(prev => ({ ...prev, asset_category: category }));
    if (!asset && formData.company_code) {
      generateNumber(formData.company_code, category);
    }
  };

  const handleCompanyChange = (code: string) => {
    setFormData(prev => ({ ...prev, company_code: code }));
    if (!asset) {
      generateNumber(code, formData.asset_category);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const submitData = {
        ...formData,
        purchase_price: formData.purchase_price ? parseFloat(formData.purchase_price) : undefined,
        inventory_number: formData.inventory_number || undefined,
        asset_description_2: formData.asset_description_2 || undefined,
      };

      if (asset) {
        await assetApi.updateAsset(asset.asset_id, submitData);
      } else {
        await assetApi.createAsset(submitData as any);
      }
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
      
      <div className="relative w-full md:w-[600px] bg-white rounded-t-3xl md:rounded-xl shadow-2xl animate-slide-up max-h-[90vh] flex flex-col">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 shrink-0">
          <h3 className="text-lg font-semibold text-slate-900">
            {asset ? '编辑资产' : '新增资产'}
          </h3>
          <button
            onClick={onClose}
            className="p-1 hover:bg-slate-100 rounded-lg transition-colors"
          >
            <X className="w-5 h-5 text-slate-500" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6">
          <div className="space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  公司代码 <span className="text-red-500">*</span>
                </label>
                <select
                  name="company_code"
                  value={formData.company_code}
                  onChange={(e) => handleCompanyChange(e.target.value)}
                  required
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500"
                >
                  <option value="">请选择</option>
                  {companyCodes.map(code => (
                    <option key={code} value={code}>{code}</option>
                  ))}
                  <option value="C003">C003 (新公司)</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  资产编号 <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <input
                    type="text"
                    name="asset_number"
                    value={formData.asset_number}
                    onChange={handleChange}
                    required
                    className="w-full px-3 py-2 pr-10 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500"
                  />
                  {!asset && (
                    <button
                      type="button"
                      onClick={() => generateNumber(formData.company_code, formData.asset_category)}
                      className="absolute right-2 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-teal-600 transition-colors"
                    >
                      <RefreshCw className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                资产分类 <span className="text-red-500">*</span>
              </label>
              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => handleCategoryChange('fixed')}
                  className={`flex-1 py-2.5 px-4 rounded-lg border text-sm font-medium transition-all ${
                    formData.asset_category === 'fixed'
                      ? 'border-teal-500 bg-teal-50 text-teal-700'
                      : 'border-slate-200 text-slate-600 hover:border-slate-300'
                  }`}
                >
                  固定资产
                </button>
                <button
                  type="button"
                  onClick={() => handleCategoryChange('non_fixed')}
                  className={`flex-1 py-2.5 px-4 rounded-lg border text-sm font-medium transition-all ${
                    formData.asset_category === 'non_fixed'
                      ? 'border-sky-500 bg-sky-50 text-sky-700'
                      : 'border-slate-200 text-slate-600 hover:border-slate-300'
                  }`}
                >
                  非固定资产
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  资产描述1 <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  name="asset_description_1"
                  value={formData.asset_description_1}
                  onChange={handleChange}
                  required
                  placeholder="如：ThinkPad X1 Laptop"
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  资产描述2
                </label>
                <input
                  type="text"
                  name="asset_description_2"
                  value={formData.asset_description_2}
                  onChange={handleChange}
                  placeholder="规格配置等备注信息"
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  存货号
                </label>
                <input
                  type="text"
                  name="inventory_number"
                  value={formData.inventory_number}
                  onChange={handleChange}
                  placeholder="非固定资产必填"
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  资产状态
                </label>
                <select
                  name="status"
                  value={formData.status}
                  onChange={handleChange}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500"
                >
                  <option value="idle">闲置</option>
                  <option value="in_use">使用中</option>
                  <option value="under_repair">维修中</option>
                  <option value="scrapped">已报废</option>
                  <option value="lost">已丢失</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  责任人 <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  name="responsible_person"
                  value={formData.responsible_person}
                  onChange={handleChange}
                  required
                  placeholder="责任人姓名或工号"
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  所在位置 <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  name="location"
                  value={formData.location}
                  onChange={handleChange}
                  required
                  placeholder="如：上海-A座-3F-301"
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  资本化日期 <span className="text-red-500">*</span>
                </label>
                <input
                  type="date"
                  name="capitalization_date"
                  value={formData.capitalization_date}
                  onChange={handleChange}
                  required
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  采购金额
                </label>
                <input
                  type="number"
                  name="purchase_price"
                  value={formData.purchase_price}
                  onChange={handleChange}
                  step="0.01"
                  placeholder="可选，用于价值统计"
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500"
                />
              </div>
            </div>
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
            {loading ? '保存中...' : asset ? '保存修改' : '创建资产'}
          </button>
        </div>
      </div>
    </div>
  );
}
