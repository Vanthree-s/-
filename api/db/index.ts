import Database from 'better-sqlite3';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const dataDir = path.join(__dirname, '..', 'data');
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

const dbPath = path.join(dataDir, 'assets.db');
const db = new Database(dbPath);

db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

function initDatabase() {
  db.exec(`
    CREATE TABLE IF NOT EXISTS assets (
      asset_id INTEGER PRIMARY KEY AUTOINCREMENT,
      company_code VARCHAR(20) NOT NULL,
      asset_number VARCHAR(50) NOT NULL UNIQUE,
      inventory_number VARCHAR(50),
      asset_category VARCHAR(20) NOT NULL CHECK (asset_category IN ('fixed', 'non_fixed')),
      asset_description_1 VARCHAR(200) NOT NULL,
      asset_description_2 VARCHAR(500),
      responsible_person VARCHAR(100) NOT NULL,
      location VARCHAR(200) NOT NULL,
      capitalization_date DATE NOT NULL,
      last_inventory_date DATE,
      status VARCHAR(20) NOT NULL DEFAULT 'idle' CHECK (status IN ('idle', 'in_use', 'under_repair', 'scrapped', 'lost')),
      purchase_price DECIMAL(12, 2),
      expected_return_date DATE,
      created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
    );

    CREATE INDEX IF NOT EXISTS idx_assets_company ON assets(company_code);
    CREATE INDEX IF NOT EXISTS idx_assets_category ON assets(asset_category);
    CREATE INDEX IF NOT EXISTS idx_assets_status ON assets(status);
    CREATE INDEX IF NOT EXISTS idx_assets_location ON assets(location);
    CREATE INDEX IF NOT EXISTS idx_assets_responsible ON assets(responsible_person);

    CREATE TABLE IF NOT EXISTS asset_logs (
      log_id INTEGER PRIMARY KEY AUTOINCREMENT,
      asset_id INTEGER NOT NULL,
      operation_type VARCHAR(30) NOT NULL,
      old_value TEXT,
      new_value TEXT,
      operator VARCHAR(100) NOT NULL,
      operate_time DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
      remark TEXT,
      FOREIGN KEY (asset_id) REFERENCES assets(asset_id) ON DELETE CASCADE
    );

    CREATE INDEX IF NOT EXISTS idx_logs_asset ON asset_logs(asset_id);
    CREATE INDEX IF NOT EXISTS idx_logs_operation ON asset_logs(operation_type);
    CREATE INDEX IF NOT EXISTS idx_logs_time ON asset_logs(operate_time);

    CREATE TABLE IF NOT EXISTS inventory_tasks (
      task_id INTEGER PRIMARY KEY AUTOINCREMENT,
      task_name VARCHAR(200) NOT NULL,
      company_code VARCHAR(20) NOT NULL,
      location VARCHAR(200),
      status VARCHAR(20) NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'in_progress', 'completed')),
      creator VARCHAR(100) NOT NULL,
      created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
      started_at DATETIME,
      completed_at DATETIME,
      total_count INTEGER NOT NULL DEFAULT 0,
      inventoried_count INTEGER NOT NULL DEFAULT 0
    );

    CREATE INDEX IF NOT EXISTS idx_tasks_company ON inventory_tasks(company_code);
    CREATE INDEX IF NOT EXISTS idx_tasks_status ON inventory_tasks(status);

    CREATE TABLE IF NOT EXISTS inventory_items (
      item_id INTEGER PRIMARY KEY AUTOINCREMENT,
      task_id INTEGER NOT NULL,
      asset_id INTEGER NOT NULL,
      status VARCHAR(20) NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'inventoried', 'missing', 'extra')),
      inventory_result VARCHAR(50),
      inventory_time DATETIME,
      operator VARCHAR(100),
      remark TEXT,
      FOREIGN KEY (task_id) REFERENCES inventory_tasks(task_id) ON DELETE CASCADE,
      FOREIGN KEY (asset_id) REFERENCES assets(asset_id) ON DELETE CASCADE
    );

    CREATE INDEX IF NOT EXISTS idx_items_task ON inventory_items(task_id);
    CREATE INDEX IF NOT EXISTS idx_items_asset ON inventory_items(asset_id);
    CREATE INDEX IF NOT EXISTS idx_items_status ON inventory_items(status);
  `);

  const count = db.prepare('SELECT COUNT(*) as count FROM assets').get() as { count: number };
  if (count.count === 0) {
    seedData();
  }
}

function seedData() {
  const insertAsset = db.prepare(`
    INSERT INTO assets (
      company_code, asset_number, inventory_number, asset_category,
      asset_description_1, asset_description_2, responsible_person, location,
      capitalization_date, status, purchase_price
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const insertLog = db.prepare(`
    INSERT INTO asset_logs (asset_id, operation_type, new_value, operator, remark)
    VALUES (?, 'create', ?, 'system', '初始数据导入')
  `);

  const assets = [
    ['C001', 'FA-C001-0001', null, 'fixed', 'ThinkPad X1 Carbon', 'i7/16G/512G', '张三', '上海-A座-3F-301', '2024-01-15', 'in_use', 12999],
    ['C001', 'FA-C001-0002', null, 'fixed', 'Dell OptiPlex 7090', 'i5/8G/256G+1T', '李四', '上海-A座-3F-302', '2024-02-20', 'in_use', 5999],
    ['C001', 'FA-C001-0003', null, 'fixed', 'HP LaserJet Pro', 'M404dn 黑白激光', '王五', '上海-A座-4F-打印室', '2024-03-10', 'idle', 2499],
    ['C001', 'FA-C001-0004', null, 'fixed', '会议桌 6人位', '实木框架', '赵六', '上海-A座-5F-会议室A', '2023-12-01', 'idle', 3500],
    ['C001', 'FA-C001-0005', null, 'fixed', '办公椅', '人体工学椅', '张三', '上海-A座-3F-301', '2024-01-15', 'in_use', 1200],
    ['C002', 'FA-C002-0001', null, 'fixed', 'MacBook Pro 14', 'M3 Pro/18G/512G', '钱七', '北京-B座-2F-201', '2024-04-01', 'in_use', 16999],
    ['C002', 'FA-C002-0002', null, 'fixed', '投影仪', '爱普生 CB-X49', '孙八', '北京-B座-3F-大会议室', '2023-11-15', 'idle', 4599],
    ['C002', 'FA-C002-0003', null, 'fixed', '复印机', '佳能 iR2625', '周九', '北京-B座-1F-文印室', '2023-10-20', 'under_repair', 12800],
    ['C001', 'NF-C001-0001', 'INV-2024-001', 'non_fixed', 'A4复印纸', '80g 500张/包', '王五', '上海-A座-1F-仓库', '2024-05-01', 'idle', 25],
    ['C001', 'NF-C001-0002', 'INV-2024-002', 'non_fixed', '签字笔', '黑色 0.5mm', '王五', '上海-A座-1F-仓库', '2024-05-10', 'idle', 3],
    ['C001', 'NF-C001-0003', 'INV-2024-003', 'non_fixed', '笔记本电脑包', '14寸 商务款', '赵六', '上海-A座-1F-仓库', '2024-04-20', 'in_use', 199],
    ['C002', 'NF-C002-0001', 'INV-2024-004', 'non_fixed', '无线鼠标', '罗技 M280', '孙八', '北京-B座-1F-仓库', '2024-03-15', 'idle', 89],
    ['C002', 'NF-C002-0002', 'INV-2024-005', 'non_fixed', 'U盘 64G', '金士顿 USB3.0', '周九', '北京-B座-1F-仓库', '2024-04-05', 'in_use', 59],
    ['C001', 'FA-C001-0006', null, 'fixed', '碎纸机', '科密 C-838T', '王五', '上海-A座-4F-办公区', '2024-02-28', 'scrapped', 899],
    ['C002', 'FA-C002-0004', null, 'fixed', '空调', '格力 1.5匹变频', '钱七', '北京-B座-2F-201', '2023-06-01', 'lost', 3299],
  ];

  const insertMany = db.transaction(() => {
    for (const asset of assets) {
      const result = insertAsset.run(...asset);
      insertLog.run(result.lastInsertRowid, asset[4]);
    }
  });

  insertMany();
}

initDatabase();

export default db;
