import { create } from 'zustand';
import type { Asset, AssetFilters, AssetCategory, AssetStatus } from '@shared/types';
import { assetApi } from '../lib/api';

interface AssetState {
  assets: Asset[];
  total: number;
  page: number;
  pageSize: number;
  loading: boolean;
  filters: AssetFilters;
  selectedIds: number[];
  currentAsset: Asset | null;
  stats: any;
  companyCodes: string[];
  locations: string[];

  setFilters: (filters: Partial<AssetFilters>) => void;
  setPage: (page: number) => void;
  setPageSize: (pageSize: number) => void;
  fetchAssets: () => Promise<void>;
  fetchAssetById: (id: number) => Promise<void>;
  setSelectedIds: (ids: number[]) => void;
  toggleSelect: (id: number) => void;
  selectAll: () => void;
  clearSelection: () => void;
  fetchStats: () => Promise<void>;
  fetchCompanyCodes: () => Promise<void>;
  fetchLocations: () => Promise<void>;
}

export const useAssetStore = create<AssetState>((set, get) => ({
  assets: [],
  total: 0,
  page: 1,
  pageSize: 20,
  loading: false,
  filters: {},
  selectedIds: [],
  currentAsset: null,
  stats: null,
  companyCodes: [],
  locations: [],

  setFilters: (filters) => {
    set({ filters: { ...get().filters, ...filters }, page: 1 });
  },

  setPage: (page) => set({ page }),

  setPageSize: (pageSize) => set({ pageSize, page: 1 }),

  fetchAssets: async () => {
    set({ loading: true });
    try {
      const { filters, page, pageSize } = get();
      const result = await assetApi.getAssets(filters, page, pageSize);
      set({
        assets: result.data,
        total: result.total,
        loading: false,
      });
    } catch (error) {
      set({ loading: false });
      throw error;
    }
  },

  fetchAssetById: async (id: number) => {
    const result = await assetApi.getAssetById(id);
    set({ currentAsset: result.data });
  },

  setSelectedIds: (ids) => set({ selectedIds: ids }),

  toggleSelect: (id) => {
    const { selectedIds } = get();
    if (selectedIds.includes(id)) {
      set({ selectedIds: selectedIds.filter(i => i !== id) });
    } else {
      set({ selectedIds: [...selectedIds, id] });
    }
  },

  selectAll: () => {
    const { assets, selectedIds } = get();
    const allIds = assets.map(a => a.asset_id);
    if (selectedIds.length === allIds.length) {
      set({ selectedIds: [] });
    } else {
      set({ selectedIds: allIds });
    }
  },

  clearSelection: () => set({ selectedIds: [] }),

  fetchStats: async () => {
    const result = await assetApi.getStats();
    set({ stats: result.data });
  },

  fetchCompanyCodes: async () => {
    const result = await assetApi.getCompanyCodes();
    set({ companyCodes: result.data });
  },

  fetchLocations: async () => {
    const result = await assetApi.getLocations();
    set({ locations: result.data });
  },
}));
