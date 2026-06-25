import type { Asset, AssetFilters, InventoryTask, InventoryItem, PaginatedResponse } from '../../shared/types';

const API_BASE = '/api';

async function request<T>(url: string, options: RequestInit = {}): Promise<T> {
  const headers = {
    'Content-Type': 'application/json',
    'x-operator': 'admin',
    ...options.headers,
  };

  const response = await fetch(`${API_BASE}${url}`, {
    ...options,
    headers,
  });

  const data = await response.json();
  if (!data.success) {
    throw new Error(data.message || '请求失败');
  }
  return data;
}

export const assetApi = {
  getAssets: (filters: AssetFilters, page = 1, pageSize = 20) =>
    request<{ data: Asset[]; total: number; page: number; pageSize: number }>(
      `/assets?${new URLSearchParams({
        ...(filters.company_code ? { company_code: filters.company_code } : {}),
        ...(filters.asset_category ? { asset_category: filters.asset_category } : {}),
        ...(filters.status ? { status: filters.status } : {}),
        ...(filters.location ? { location: filters.location } : {}),
        ...(filters.responsible_person ? { responsible_person: filters.responsible_person } : {}),
        ...(filters.keyword ? { keyword: filters.keyword } : {}),
        page: String(page),
        pageSize: String(pageSize),
      })}`
    ),

  getAssetById: (id: number) =>
    request<{ data: Asset }>(`/assets/${id}`),

  createAsset: (data: Partial<Asset>) =>
    request<{ data: Asset }>('/assets', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  updateAsset: (id: number, data: Partial<Asset>) =>
    request<{ data: Asset }>(`/assets/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    }),

  deleteAsset: (id: number) =>
    request(`/assets/${id}`, { method: 'DELETE' }),

  getAssetLogs: (id: number) =>
    request<{ data: any[] }>(`/assets/${id}/logs`),

  borrowAsset: (id: number, expectedReturnDate: string) =>
    request<{ data: Asset }>(`/assets/${id}/borrow`, {
      method: 'POST',
      body: JSON.stringify({ expected_return_date: expectedReturnDate }),
    }),

  returnAsset: (id: number) =>
    request<{ data: Asset }>(`/assets/${id}/return`, {
      method: 'POST',
    }),

  transferAsset: (id: number, location: string, responsiblePerson: string) =>
    request<{ data: Asset }>(`/assets/${id}/transfer`, {
      method: 'POST',
      body: JSON.stringify({ location, responsible_person: responsiblePerson }),
    }),

  batchUpdate: (ids: number[], updates: Partial<Asset>) =>
    request<{ count: number }>('/assets/batch', {
      method: 'PUT',
      body: JSON.stringify({ ids, updates }),
    }),

  generateAssetNumber: (companyCode: string, category: 'fixed' | 'non_fixed') =>
    request<{ data: { asset_number: string } }>(
      `/assets/generate-number?company_code=${companyCode}&category=${category}`
    ),

  getStats: () =>
    request<{ data: any }>('/assets/stats'),

  getCompanyCodes: () =>
    request<{ data: string[] }>('/assets/company-codes'),

  getLocations: () =>
    request<{ data: string[] }>('/assets/locations'),

  generateBarcode: (content: string) =>
    request<{ data: string }>(`/assets/barcode?content=${encodeURIComponent(content)}`),
};

export const inventoryApi = {
  createTask: (taskName: string, companyCode: string, location?: string) =>
    request<{ data: InventoryTask }>('/inventory/tasks', {
      method: 'POST',
      body: JSON.stringify({ task_name: taskName, company_code: companyCode, location }),
    }),

  getTasks: (status?: string, page = 1, pageSize = 10) =>
    request<{ data: InventoryTask[]; total: number }>(
      `/inventory/tasks?${status ? `status=${status}&` : ''}page=${page}&pageSize=${pageSize}`
    ),

  getTaskById: (id: number) =>
    request<{ data: InventoryTask }>(`/inventory/tasks/${id}`),

  getTaskItems: (taskId: number, status?: string) =>
    request<{ data: InventoryItem[] }>(
      `/inventory/tasks/${taskId}/items${status ? `?status=${status}` : ''}`
    ),

  scanAsset: (taskId: number, assetNumber: string) =>
    request<{ data: InventoryItem; message: string }>('/inventory/scan', {
      method: 'POST',
      body: JSON.stringify({ task_id: taskId, asset_number: assetNumber }),
    }),

  markMissing: (taskId: number, assetId: number, remark?: string) =>
    request('/inventory/mark-missing', {
      method: 'POST',
      body: JSON.stringify({ task_id: taskId, asset_id: assetId, remark }),
    }),

  completeTask: (taskId: number) =>
    request<{ data: InventoryTask }>(`/inventory/tasks/${taskId}/complete`, {
      method: 'POST',
    }),

  getReport: (taskId: number) =>
    request<{ data: any }>(`/inventory/report/${taskId}`),
};
