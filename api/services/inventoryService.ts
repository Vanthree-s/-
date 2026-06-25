import inventoryRepository from '../repositories/inventoryRepository.js';
import assetRepository from '../repositories/assetRepository.js';
import type { InventoryTaskStatus } from '../../shared/types.js';

class InventoryService {
  createTask(taskName: string, companyCode: string, location: string | undefined, creator: string) {
    const filters: any = { company_code: companyCode };
    if (location) {
      filters.location = location;
    }

    const { data: assets } = assetRepository.findAll(filters, 1, 10000);
    const assetIds = assets.map(a => a.asset_id);

    return inventoryRepository.createTask(
      {
        task_name: taskName,
        company_code: companyCode,
        location,
        status: 'pending',
        creator,
      },
      assetIds
    );
  }

  getTasks(status?: InventoryTaskStatus, page: number = 1, pageSize: number = 10) {
    return inventoryRepository.getTasks(status, page, pageSize);
  }

  getTaskById(id: number) {
    return inventoryRepository.getTaskById(id);
  }

  getTaskItems(taskId: number, status?: any) {
    return inventoryRepository.getTaskItems(taskId, status);
  }

  scanAsset(taskId: number, assetNumber: string, operator: string) {
    return inventoryRepository.scanAsset(taskId, assetNumber, operator);
  }

  markMissing(taskId: number, assetId: number, operator: string, remark?: string) {
    return inventoryRepository.markMissing(taskId, assetId, operator, remark);
  }

  completeTask(taskId: number) {
    return inventoryRepository.completeTask(taskId);
  }

  getReport(taskId: number) {
    return inventoryRepository.getReport(taskId);
  }
}

export default new InventoryService();
