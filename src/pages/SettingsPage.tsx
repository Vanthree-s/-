import { useState, useEffect } from 'react';
import { useAssetStore } from '../stores/assetStore';
import {
  Building2,
  Tag,
  Palette,
  Plus,
  Trash2,
  ChevronRight,
} from 'lucide-react';

export default function SettingsPage() {
  const { companyCodes, fetchCompanyCodes, locations, fetchLocations } = useAssetStore();
  const [activeTab, setActiveTab] = useState<'company' | 'location' | 'general'>('company');

  useEffect(() => {
    fetchCompanyCodes();
    fetchLocations();
  }, [fetchCompanyCodes, fetchLocations]);

  return (
    <div className="space-y-4 sm:space-y-6">
      <div>
        <h1 className="text-xl sm:text-2xl font-bold text-slate-900">系统设置</h1>
        <p className="text-sm sm:text-base text-slate-500 mt-1">配置系统参数和基础数据</p>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden">
        {/* 横向滚动式 Tab 导航 - 移动端优先 */}
        <div className="border-b border-slate-100">
          <div className="flex overflow-x-auto scrollbar-hide snap-x snap-mandatory">
            <button
              onClick={() => setActiveTab('company')}
              className={`flex-1 sm:flex-none snap-center px-4 sm:px-6 py-3 text-xs sm:text-sm font-medium border-b-2 transition-colors whitespace-nowrap ${
                activeTab === 'company'
                  ? 'border-teal-600 text-teal-600'
                  : 'border-transparent text-slate-500 hover:text-slate-700 hover:bg-slate-50'
              }`}
            >
              <Building2 className="w-4 h-4 sm:inline mr-1 sm:mr-2" />
              <span className="hidden sm:inline">公司代码</span>
              <span className="sm:hidden">公司</span>
            </button>
            <button
              onClick={() => setActiveTab('location')}
              className={`flex-1 sm:flex-none snap-center px-4 sm:px-6 py-3 text-xs sm:text-sm font-medium border-b-2 transition-colors whitespace-nowrap ${
                activeTab === 'location'
                  ? 'border-teal-600 text-teal-600'
                  : 'border-transparent text-slate-500 hover:text-slate-700 hover:bg-slate-50'
              }`}
            >
              <Tag className="w-4 h-4 sm:inline mr-1 sm:mr-2" />
              <span className="hidden sm:inline">位置管理</span>
              <span className="sm:hidden">位置</span>
            </button>
            <button
              onClick={() => setActiveTab('general')}
              className={`flex-1 sm:flex-none snap-center px-4 sm:px-6 py-3 text-xs sm:text-sm font-medium border-b-2 transition-colors whitespace-nowrap ${
                activeTab === 'general'
                  ? 'border-teal-600 text-teal-600'
                  : 'border-transparent text-slate-500 hover:text-slate-700 hover:bg-slate-50'
              }`}
            >
              <Palette className="w-4 h-4 sm:inline mr-1 sm:mr-2" />
              <span className="hidden sm:inline">通用设置</span>
              <span className="sm:hidden">通用</span>
            </button>
          </div>
        </div>

        <div className="p-3 sm:p-6">
          {activeTab === 'company' && (
            <div>
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-4">
                <h3 className="font-semibold text-slate-900 text-sm sm:text-base">公司代码列表</h3>
                <button className="w-full sm:w-auto flex items-center justify-center gap-2 px-3 py-2.5 sm:py-1.5 text-sm bg-teal-600 text-white rounded-lg hover:bg-teal-700 transition-colors">
                  <Plus className="w-4 h-4" />
                  新增公司
                </button>
              </div>

              {/* 桌面端表格 / 移动端卡片列表 */}
              <div className="hidden sm:block border border-slate-200 rounded-xl overflow-hidden">
                <table className="w-full">
                  <thead className="bg-slate-50">
                    <tr>
                      <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase">
                        公司代码
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase">
                        公司名称
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase">
                        资产数量
                      </th>
                      <th className="px-4 py-3 text-right text-xs font-medium text-slate-500 uppercase">
                        操作
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {companyCodes.map((code) => (
                      <tr key={code} className="hover:bg-slate-50">
                        <td className="px-4 py-3 font-mono text-sm font-medium text-slate-900">
                          {code}
                        </td>
                        <td className="px-4 py-3 text-sm text-slate-600">
                          {code === 'C001' ? '上海公司' : code === 'C002' ? '北京公司' : code}
                        </td>
                        <td className="px-4 py-3 text-sm text-slate-600">-</td>
                        <td className="px-4 py-3 text-right">
                          <button className="text-red-500 hover:text-red-700 p-1">
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* 移动端卡片列表 */}
              <div className="sm:hidden space-y-2">
                {companyCodes.map((code) => (
                  <div key={code} className="border border-slate-200 rounded-lg p-3 flex items-center justify-between">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-sm font-medium text-slate-900 truncate">
                          {code}
                        </span>
                        <span className="text-xs text-slate-400">|</span>
                        <span className="text-sm text-slate-600 truncate">
                          {code === 'C001' ? '上海公司' : code === 'C002' ? '北京公司' : code}
                        </span>
                      </div>
                    </div>
                    <button className="text-red-500 hover:text-red-700 p-2 -m-2 ml-2">
                      <Trash2 className="w-5 h-5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'location' && (
            <div>
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-4">
                <h3 className="font-semibold text-slate-900 text-sm sm:text-base">位置列表</h3>
                <button className="w-full sm:w-auto flex items-center justify-center gap-2 px-3 py-2.5 sm:py-1.5 text-sm bg-teal-600 text-white rounded-lg hover:bg-teal-700 transition-colors">
                  <Plus className="w-4 h-4" />
                  新增位置
                </button>
              </div>

              {/* 桌面端表格 / 移动端卡片列表 */}
              <div className="hidden sm:block border border-slate-200 rounded-xl overflow-hidden">
                <table className="w-full">
                  <thead className="bg-slate-50">
                    <tr>
                      <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase">
                        位置名称
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase">
                        资产数量
                      </th>
                      <th className="px-4 py-3 text-right text-xs font-medium text-slate-500 uppercase">
                        操作
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {locations.map((loc) => (
                      <tr key={loc} className="hover:bg-slate-50">
                        <td className="px-4 py-3 text-sm text-slate-900">{loc}</td>
                        <td className="px-4 py-3 text-sm text-slate-600">-</td>
                        <td className="px-4 py-3 text-right">
                          <button className="text-red-500 hover:text-red-700 p-1">
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* 移动端卡片列表 */}
              <div className="sm:hidden space-y-2">
                {locations.map((loc) => (
                  <div key={loc} className="border border-slate-200 rounded-lg p-3 flex items-center justify-between">
                    <div className="flex items-center gap-2 flex-1 min-w-0">
                      <span className="text-sm text-slate-900 truncate">{loc}</span>
                    </div>
                    <button className="text-red-500 hover:text-red-700 p-2 -m-2 ml-2">
                      <Trash2 className="w-5 h-5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'general' && (
            <div className="space-y-6 max-w-xl">
              <div>
                <h3 className="font-semibold text-slate-900 mb-4 text-sm sm:text-base">标签打印设置</h3>
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">
                      标签尺寸
                    </label>
                    <select className="w-full px-3 py-2.5 sm:py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500">
                      <option>40mm × 30mm</option>
                      <option>50mm × 40mm</option>
                      <option>60mm × 40mm</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">
                      标签内容
                    </label>
                    <div className="space-y-2">
                      <label className="flex items-center gap-2">
                        <input type="checkbox" defaultChecked className="rounded border-slate-300 text-teal-600" />
                        <span className="text-sm text-slate-700">资产编号</span>
                      </label>
                      <label className="flex items-center gap-2">
                        <input type="checkbox" defaultChecked className="rounded border-slate-300 text-teal-600" />
                        <span className="text-sm text-slate-700">资产名称</span>
                      </label>
                      <label className="flex items-center gap-2">
                        <input type="checkbox" defaultChecked className="rounded border-slate-300 text-teal-600" />
                        <span className="text-sm text-slate-700">公司代码</span>
                      </label>
                      <label className="flex items-center gap-2">
                        <input type="checkbox" className="rounded border-slate-300 text-teal-600" />
                        <span className="text-sm text-slate-700">责任人</span>
                      </label>
                    </div>
                  </div>
                </div>
              </div>

              <div className="pt-6 border-t border-slate-100">
                <button className="w-full sm:w-auto px-4 py-2.5 sm:py-2 bg-teal-600 text-white rounded-lg hover:bg-teal-700 transition-colors">
                  保存设置
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
