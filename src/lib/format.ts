import type { AssetStatus, AssetCategory, OperationType, InventoryTaskStatus, InventoryItemStatus } from '@shared/types';

export const statusLabels: Record<AssetStatus, string> = {
  idle: '闲置',
  in_use: '使用中',
  under_repair: '维修中',
  scrapped: '已报废',
  lost: '已丢失',
};

export const statusColors: Record<AssetStatus, string> = {
  idle: 'bg-slate-100 text-slate-700',
  in_use: 'bg-emerald-100 text-emerald-700',
  under_repair: 'bg-amber-100 text-amber-700',
  scrapped: 'bg-zinc-100 text-zinc-500',
  lost: 'bg-red-100 text-red-700',
};

export const categoryLabels: Record<AssetCategory, string> = {
  fixed: '固定资产',
  non_fixed: '非固定资产',
};

export const categoryColors: Record<AssetCategory, string> = {
  fixed: 'bg-teal-100 text-teal-700',
  non_fixed: 'bg-sky-100 text-sky-700',
};

export const operationLabels: Record<OperationType, string> = {
  create: '资产创建',
  transfer: '位置调拨',
  borrow: '资产领用',
  return: '资产归还',
  inventory: '资产盘点',
  repair: '维修记录',
  scrap: '资产报废',
  edit: '信息编辑',
  merge: '资产合并',
  split: '资产拆分',
};

export const inventoryTaskStatusLabels: Record<InventoryTaskStatus, string> = {
  pending: '待开始',
  in_progress: '进行中',
  completed: '已完成',
};

export const inventoryTaskStatusColors: Record<InventoryTaskStatus, string> = {
  pending: 'bg-slate-100 text-slate-700',
  in_progress: 'bg-amber-100 text-amber-700',
  completed: 'bg-emerald-100 text-emerald-700',
};

export const inventoryItemStatusLabels: Record<InventoryItemStatus, string> = {
  pending: '待盘点',
  inventoried: '已盘点',
  missing: '盘亏',
  extra: '盘盈',
};

export const inventoryItemStatusColors: Record<InventoryItemStatus, string> = {
  pending: 'bg-slate-100 text-slate-600',
  inventoried: 'bg-emerald-100 text-emerald-700',
  missing: 'bg-red-100 text-red-700',
  extra: 'bg-amber-100 text-amber-700',
};

export function formatDate(dateStr: string | undefined): string {
  if (!dateStr) return '-';
  const date = new Date(dateStr);
  return date.toLocaleDateString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  });
}

export function formatDateTime(dateStr: string | undefined): string {
  if (!dateStr) return '-';
  const date = new Date(dateStr);
  return date.toLocaleString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function formatPrice(price: number | undefined): string {
  if (price === undefined || price === null) return '-';
  return `¥${price.toLocaleString('zh-CN', { minimumFractionDigits: 2 })}`;
}
