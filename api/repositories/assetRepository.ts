import db from '../db/index.js';
import type { Asset, AssetFilters, AssetCategory, AssetStatus, OperationType } from '../../shared/types.js';

export class AssetRepository {
  findAll(filters: AssetFilters, page: number, pageSize: number): { data: Asset[]; total: number } {
    const conditions: string[] = [];
    const params: any[] = [];

    if (filters.company_code) {
      conditions.push('company_code = ?');
      params.push(filters.company_code);
    }
    if (filters.asset_category) {
      conditions.push('asset_category = ?');
      params.push(filters.asset_category);
    }
    if (filters.status) {
      conditions.push('status = ?');
      params.push(filters.status);
    }
    if (filters.location) {
      conditions.push('location LIKE ?');
      params.push(`%${filters.location}%`);
    }
    if (filters.responsible_person) {
      conditions.push('responsible_person LIKE ?');
      params.push(`%${filters.responsible_person}%`);
    }
    if (filters.keyword) {
      conditions.push('(asset_number LIKE ? OR asset_description_1 LIKE ? OR asset_description_2 LIKE ? OR inventory_number LIKE ?)');
      params.push(`%${filters.keyword}%`, `%${filters.keyword}%`, `%${filters.keyword}%`, `%${filters.keyword}%`);
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

    const countSql = `SELECT COUNT(*) as count FROM assets ${whereClause}`;
    const total = (db.prepare(countSql).get(...params) as { count: number }).count;

    const offset = (page - 1) * pageSize;
    const dataSql = `SELECT * FROM assets ${whereClause} ORDER BY created_at DESC LIMIT ? OFFSET ?`;
    const data = db.prepare(dataSql).all(...params, pageSize, offset) as Asset[];

    return { data, total };
  }

  findById(id: number): Asset | undefined {
    return db.prepare('SELECT * FROM assets WHERE asset_id = ?').get(id) as Asset | undefined;
  }

  findByAssetNumber(assetNumber: string): Asset | undefined {
    return db.prepare('SELECT * FROM assets WHERE asset_number = ?').get(assetNumber) as Asset | undefined;
  }

  create(asset: Omit<Asset, 'asset_id' | 'created_at' | 'updated_at'>): Asset {
    const stmt = db.prepare(`
      INSERT INTO assets (
        company_code, asset_number, inventory_number, asset_category,
        asset_description_1, asset_description_2, responsible_person, location,
        capitalization_date, last_inventory_date, status, purchase_price, expected_return_date
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    const result = stmt.run(
      asset.company_code,
      asset.asset_number,
      asset.inventory_number ?? null,
      asset.asset_category,
      asset.asset_description_1,
      asset.asset_description_2 ?? null,
      asset.responsible_person,
      asset.location,
      asset.capitalization_date,
      asset.last_inventory_date ?? null,
      asset.status,
      asset.purchase_price ?? null,
      asset.expected_return_date ?? null
    );

    return this.findById(result.lastInsertRowid as number)!;
  }

  update(id: number, asset: Partial<Asset>): Asset | undefined {
    const fields: string[] = [];
    const params: any[] = [];

    const updatableFields = [
      'company_code', 'asset_number', 'inventory_number', 'asset_category',
      'asset_description_1', 'asset_description_2', 'responsible_person', 'location',
      'capitalization_date', 'last_inventory_date', 'status', 'purchase_price', 'expected_return_date'
    ];

    for (const field of updatableFields) {
      if (field in asset) {
        fields.push(`${field} = ?`);
        params.push((asset as any)[field] ?? null);
      }
    }

    if (fields.length === 0) return this.findById(id);

    fields.push('updated_at = CURRENT_TIMESTAMP');
    params.push(id);

    const sql = `UPDATE assets SET ${fields.join(', ')} WHERE asset_id = ?`;
    db.prepare(sql).run(...params);

    return this.findById(id);
  }

  delete(id: number): boolean {
    const result = db.prepare('DELETE FROM assets WHERE asset_id = ?').run(id);
    return result.changes > 0;
  }

  addLog(assetId: number, operationType: OperationType, operator: string, oldValue?: string, newValue?: string, remark?: string): void {
    db.prepare(`
      INSERT INTO asset_logs (asset_id, operation_type, old_value, new_value, operator, remark)
      VALUES (?, ?, ?, ?, ?, ?)
    `).run(assetId, operationType, oldValue ?? null, newValue ?? null, operator, remark ?? null);
  }

  getLogs(assetId: number): any[] {
    return db.prepare(`
      SELECT * FROM asset_logs 
      WHERE asset_id = ? 
      ORDER BY operate_time DESC
    `).all(assetId);
  }

  getStats() {
    const total = (db.prepare('SELECT COUNT(*) as count FROM assets').get() as { count: number }).count;
    const fixedCount = (db.prepare("SELECT COUNT(*) as count FROM assets WHERE asset_category = 'fixed'").get() as { count: number }).count;
    const nonFixedCount = (db.prepare("SELECT COUNT(*) as count FROM assets WHERE asset_category = 'non_fixed'").get() as { count: number }).count;
    const inUseCount = (db.prepare("SELECT COUNT(*) as count FROM assets WHERE status = 'in_use'").get() as { count: number }).count;
    const idleCount = (db.prepare("SELECT COUNT(*) as count FROM assets WHERE status = 'idle'").get() as { count: number }).count;
    const repairCount = (db.prepare("SELECT COUNT(*) as count FROM assets WHERE status = 'under_repair'").get() as { count: number }).count;

    const byCompany = db.prepare(`
      SELECT company_code, COUNT(*) as count 
      FROM assets 
      GROUP BY company_code
    `).all();

    return { total, fixedCount, nonFixedCount, inUseCount, idleCount, repairCount, byCompany };
  }

  batchUpdate(ids: number[], updates: Partial<Asset>): number {
    if (ids.length === 0) return 0;

    const fields: string[] = [];
    const params: any[] = [];

    const updatableFields = ['responsible_person', 'location', 'status'];

    for (const field of updatableFields) {
      if (field in updates) {
        fields.push(`${field} = ?`);
        params.push((updates as any)[field]);
      }
    }

    if (fields.length === 0) return 0;

    fields.push('updated_at = CURRENT_TIMESTAMP');

    const placeholders = ids.map(() => '?').join(',');
    params.push(...ids);

    const sql = `UPDATE assets SET ${fields.join(', ')} WHERE asset_id IN (${placeholders})`;
    const result = db.prepare(sql).run(...params);
    return result.changes;
  }

  generateAssetNumber(companyCode: string, category: AssetCategory): string {
    const prefix = category === 'fixed' ? 'FA' : 'NF';
    const result = db.prepare(`
      SELECT asset_number FROM assets 
      WHERE asset_number LIKE ? 
      ORDER BY asset_number DESC LIMIT 1
    `).get(`${prefix}-${companyCode}-%`) as { asset_number: string } | undefined;

    let nextNumber = 1;
    if (result) {
      const match = result.asset_number.match(/-(\d+)$/);
      if (match) {
        nextNumber = parseInt(match[1]) + 1;
      }
    }

    return `${prefix}-${companyCode}-${String(nextNumber).padStart(4, '0')}`;
  }

  getCompanyCodes(): string[] {
    const results = db.prepare('SELECT DISTINCT company_code FROM assets ORDER BY company_code').all() as { company_code: string }[];
    return results.map(r => r.company_code);
  }

  getLocations(): string[] {
    const results = db.prepare('SELECT DISTINCT location FROM assets ORDER BY location').all() as { location: string }[];
    return results.map(r => r.location);
  }
}

export default new AssetRepository();
