export type AssetCategory = 'fixed' | 'non_fixed';
export type AssetStatus = 'idle' | 'in_use' | 'under_repair' | 'scrapped' | 'lost';
export type OperationType = 'create' | 'transfer' | 'borrow' | 'return' | 'inventory' | 'repair' | 'scrap' | 'edit' | 'merge' | 'split';
export type InventoryTaskStatus = 'pending' | 'in_progress' | 'completed';
export type InventoryItemStatus = 'pending' | 'inventoried' | 'missing' | 'extra';
export interface Asset {
    asset_id: number;
    company_code: string;
    asset_number: string;
    inventory_number?: string;
    asset_category: AssetCategory;
    asset_description_1: string;
    asset_description_2?: string;
    responsible_person: string;
    location: string;
    capitalization_date: string;
    last_inventory_date?: string;
    status: AssetStatus;
    purchase_price?: number;
    expected_return_date?: string;
    created_at: string;
    updated_at: string;
}
export interface AssetLog {
    log_id: number;
    asset_id: number;
    operation_type: OperationType;
    old_value?: string;
    new_value?: string;
    operator: string;
    operate_time: string;
    remark?: string;
}
export interface InventoryTask {
    task_id: number;
    task_name: string;
    company_code: string;
    location?: string;
    status: InventoryTaskStatus;
    creator: string;
    created_at: string;
    started_at?: string;
    completed_at?: string;
    total_count: number;
    inventoried_count: number;
}
export interface InventoryItem {
    item_id: number;
    task_id: number;
    asset_id: number;
    status: InventoryItemStatus;
    inventory_result?: string;
    inventory_time?: string;
    operator?: string;
    remark?: string;
    asset?: Asset;
}
export interface PaginatedResponse<T> {
    data: T[];
    total: number;
    page: number;
    pageSize: number;
}
export interface AssetFilters {
    company_code?: string;
    asset_category?: AssetCategory;
    status?: AssetStatus;
    location?: string;
    responsible_person?: string;
    keyword?: string;
}
