import db from '../db/index.js';
import type { InventoryTask, InventoryItem, InventoryTaskStatus, InventoryItemStatus, Asset } from '../../shared/types.js';

export class InventoryRepository {
  createTask(task: Omit<InventoryTask, 'task_id' | 'created_at' | 'total_count' | 'inventoried_count'>, assetIds: number[]): InventoryTask {
    const insertTask = db.prepare(`
      INSERT INTO inventory_tasks (task_name, company_code, location, status, creator)
      VALUES (?, ?, ?, 'pending', ?)
    `);

    const insertItem = db.prepare(`
      INSERT INTO inventory_items (task_id, asset_id, status)
      VALUES (?, ?, 'pending')
    `);

    const transaction = db.transaction(() => {
      const result = insertTask.run(
        task.task_name,
        task.company_code,
        task.location ?? null,
        task.creator
      );

      const taskId = result.lastInsertRowid as number;
      for (const assetId of assetIds) {
        insertItem.run(taskId, assetId);
      }

      db.prepare('UPDATE inventory_tasks SET total_count = ? WHERE task_id = ?').run(assetIds.length, taskId);

      return taskId;
    });

    const taskId = transaction();
    return this.getTaskById(taskId)!;
  }

  getTasks(status?: InventoryTaskStatus, page: number = 1, pageSize: number = 10): { data: InventoryTask[]; total: number } {
    let whereClause = '';
    const params: any[] = [];

    if (status) {
      whereClause = 'WHERE status = ?';
      params.push(status);
    }

    const countSql = `SELECT COUNT(*) as count FROM inventory_tasks ${whereClause}`;
    const total = (db.prepare(countSql).get(...params) as { count: number }).count;

    const offset = (page - 1) * pageSize;
    const dataSql = `SELECT * FROM inventory_tasks ${whereClause} ORDER BY created_at DESC LIMIT ? OFFSET ?`;
    const data = db.prepare(dataSql).all(...params, pageSize, offset) as InventoryTask[];

    return { data, total };
  }

  getTaskById(id: number): InventoryTask | undefined {
    return db.prepare('SELECT * FROM inventory_tasks WHERE task_id = ?').get(id) as InventoryTask | undefined;
  }

  updateTaskStatus(id: number, status: InventoryTaskStatus): InventoryTask | undefined {
    if (status === 'in_progress') {
      db.prepare('UPDATE inventory_tasks SET status = ?, started_at = CURRENT_TIMESTAMP WHERE task_id = ?')
        .run(status, id);
    } else if (status === 'completed') {
      db.prepare('UPDATE inventory_tasks SET status = ?, completed_at = CURRENT_TIMESTAMP WHERE task_id = ?')
        .run(status, id);
    } else {
      db.prepare('UPDATE inventory_tasks SET status = ? WHERE task_id = ?').run(status, id);
    }
    return this.getTaskById(id);
  }

  getTaskItems(taskId: number, status?: InventoryItemStatus): InventoryItem[] {
    let whereClause = 'WHERE ii.task_id = ?';
    const params: any[] = [taskId];

    if (status) {
      whereClause += ' AND ii.status = ?';
      params.push(status);
    }

    const sql = `
      SELECT ii.*, a.*
      FROM inventory_items ii
      LEFT JOIN assets a ON ii.asset_id = a.asset_id
      ${whereClause}
      ORDER BY ii.item_id
    `;

    const rows = db.prepare(sql).all(...params) as any[];
    return rows.map(row => {
      const asset: Asset = {
        asset_id: row.asset_id,
        company_code: row.company_code,
        asset_number: row.asset_number,
        inventory_number: row.inventory_number ?? undefined,
        asset_category: row.asset_category,
        asset_description_1: row.asset_description_1,
        asset_description_2: row.asset_description_2 ?? undefined,
        responsible_person: row.responsible_person,
        location: row.location,
        capitalization_date: row.capitalization_date,
        last_inventory_date: row.last_inventory_date ?? undefined,
        status: row.status,
        purchase_price: row.purchase_price ?? undefined,
        expected_return_date: row.expected_return_date ?? undefined,
        created_at: row.created_at,
        updated_at: row.updated_at,
      };

      return {
        item_id: row.item_id,
        task_id: row.task_id,
        asset_id: row.asset_id,
        status: row.status,
        inventory_result: row.inventory_result ?? undefined,
        inventory_time: row.inventory_time ?? undefined,
        operator: row.operator ?? undefined,
        remark: row.remark ?? undefined,
        asset,
      } as InventoryItem;
    });
  }

  scanAsset(taskId: number, assetNumber: string, operator: string): { success: boolean; message: string; item?: InventoryItem } {
    const task = this.getTaskById(taskId);
    if (!task) {
      return { success: false, message: '盘点任务不存在' };
    }

    const asset = db.prepare('SELECT * FROM assets WHERE asset_number = ?').get(assetNumber) as any;
    if (!asset) {
      return { success: false, message: '资产不存在（盘盈）' };
    }

    const item = db.prepare(`
      SELECT * FROM inventory_items 
      WHERE task_id = ? AND asset_id = ?
    `).get(taskId, asset.asset_id) as any;

    if (!item) {
      db.prepare(`
        INSERT INTO inventory_items (task_id, asset_id, status, inventory_result, inventory_time, operator, remark)
        VALUES (?, ?, 'extra', '盘盈', CURRENT_TIMESTAMP, ?, '扫码发现未在盘点清单中的资产')
      `).run(taskId, asset.asset_id, operator);

      const newItem = db.prepare('SELECT * FROM inventory_items WHERE task_id = ? AND asset_id = ?')
        .get(taskId, asset.asset_id) as any;

      return {
        success: true,
        message: '盘盈资产已记录',
        item: { ...newItem, asset } as InventoryItem,
      };
    }

    if (item.status === 'inventoried') {
      return { success: false, message: '该资产已盘点过' };
    }

    db.prepare(`
      UPDATE inventory_items 
      SET status = 'inventoried', inventory_result = '正常', inventory_time = CURRENT_TIMESTAMP, operator = ?
      WHERE item_id = ?
    `).run(operator, item.item_id);

    db.prepare('UPDATE assets SET last_inventory_date = DATE("now") WHERE asset_id = ?').run(asset.asset_id);

    const inventoriedCount = (db.prepare(`
      SELECT COUNT(*) as count FROM inventory_items WHERE task_id = ? AND status = 'inventoried'
    `).get(taskId) as { count: number }).count;

    db.prepare('UPDATE inventory_tasks SET inventoried_count = ? WHERE task_id = ?').run(inventoriedCount, taskId);

    if (task.status === 'pending') {
      this.updateTaskStatus(taskId, 'in_progress');
    }

    const updatedItem = db.prepare('SELECT * FROM inventory_items WHERE item_id = ?').get(item.item_id) as any;
    return {
      success: true,
      message: '盘点成功',
      item: { ...updatedItem, asset } as InventoryItem,
    };
  }

  markMissing(taskId: number, assetId: number, operator: string, remark?: string): boolean {
    const result = db.prepare(`
      UPDATE inventory_items 
      SET status = 'missing', inventory_result = '盘亏', inventory_time = CURRENT_TIMESTAMP, operator = ?, remark = ?
      WHERE task_id = ? AND asset_id = ?
    `).run(operator, remark ?? null, taskId, assetId);

    return result.changes > 0;
  }

  completeTask(taskId: number): InventoryTask | undefined {
    return this.updateTaskStatus(taskId, 'completed');
  }

  getReport(taskId: number) {
    const task = this.getTaskById(taskId);
    if (!task) return null;

    const items = this.getTaskItems(taskId);
    const total = items.length;
    const inventoried = items.filter(i => i.status === 'inventoried').length;
    const missing = items.filter(i => i.status === 'missing').length;
    const extra = items.filter(i => i.status === 'extra').length;
    const pending = items.filter(i => i.status === 'pending').length;

    return {
      task,
      summary: { total, inventoried, missing, extra, pending },
      items,
    };
  }
}

export default new InventoryRepository();
