import assetRepository from '../repositories/assetRepository.js';
import type { Asset, AssetFilters, AssetCategory, AssetStatus, OperationType } from '../../shared/types.js';

class AssetService {
  getAssets(filters: AssetFilters, page: number, pageSize: number) {
    return assetRepository.findAll(filters, page, pageSize);
  }

  getAssetById(id: number) {
    return assetRepository.findById(id);
  }

  getAssetByNumber(assetNumber: string) {
    return assetRepository.findByAssetNumber(assetNumber);
  }

  createAsset(data: Omit<Asset, 'asset_id' | 'created_at' | 'updated_at'>, operator: string) {
    const asset = assetRepository.create(data);
    assetRepository.addLog(asset.asset_id, 'create', operator, undefined, JSON.stringify(asset), '资产创建');
    return asset;
  }

  updateAsset(id: number, data: Partial<Asset>, operator: string) {
    const oldAsset = assetRepository.findById(id);
    if (!oldAsset) return undefined;

    const updatedAsset = assetRepository.update(id, data);
    if (updatedAsset) {
      const changes: string[] = [];
      for (const key of Object.keys(data)) {
        if ((oldAsset as any)[key] !== (updatedAsset as any)[key]) {
          changes.push(`${key}: ${(oldAsset as any)[key]} → ${(updatedAsset as any)[key]}`);
        }
      }
      if (changes.length > 0) {
        assetRepository.addLog(id, 'edit', operator, JSON.stringify(oldAsset), JSON.stringify(updatedAsset), changes.join('; '));
      }
    }
    return updatedAsset;
  }

  deleteAsset(id: number, operator: string) {
    const asset = assetRepository.findById(id);
    if (!asset) return false;

    assetRepository.addLog(id, 'scrap', operator, asset.asset_description_1, undefined, '资产删除/报废');
    return assetRepository.delete(id);
  }

  getAssetLogs(id: number) {
    return assetRepository.getLogs(id);
  }

  borrowAsset(id: number, expectedReturnDate: string, operator: string) {
    const asset = assetRepository.findById(id);
    if (!asset) return undefined;
    if (asset.status !== 'idle') {
      throw new Error('资产当前状态不支持领用');
    }

    const updated = assetRepository.update(id, {
      status: 'in_use',
      expected_return_date: expectedReturnDate,
    });

    if (updated) {
      assetRepository.addLog(id, 'borrow', operator, asset.status, 'in_use', `领用人: ${operator}, 预计归还: ${expectedReturnDate}`);
    }
    return updated;
  }

  returnAsset(id: number, operator: string) {
    const asset = assetRepository.findById(id);
    if (!asset) return undefined;

    const updated = assetRepository.update(id, {
      status: 'idle',
      expected_return_date: undefined,
    });

    if (updated) {
      assetRepository.addLog(id, 'return', operator, asset.status, 'idle', '资产归还');
    }
    return updated;
  }

  transferAsset(id: number, newLocation: string, newResponsiblePerson: string, operator: string) {
    const asset = assetRepository.findById(id);
    if (!asset) return undefined;

    const updated = assetRepository.update(id, {
      location: newLocation,
      responsible_person: newResponsiblePerson,
    });

    if (updated) {
      assetRepository.addLog(
        id,
        'transfer',
        operator,
        `位置: ${asset.location}, 责任人: ${asset.responsible_person}`,
        `位置: ${newLocation}, 责任人: ${newResponsiblePerson}`,
        '资产调拨'
      );
    }
    return updated;
  }

  batchUpdateAssets(ids: number[], updates: Partial<Asset>, operator: string) {
    const count = assetRepository.batchUpdate(ids, updates);
    if (count > 0) {
      for (const id of ids) {
        assetRepository.addLog(id, 'edit', operator, undefined, JSON.stringify(updates), '批量编辑');
      }
    }
    return count;
  }

  generateAssetNumber(companyCode: string, category: AssetCategory) {
    return assetRepository.generateAssetNumber(companyCode, category);
  }

  getStats() {
    return assetRepository.getStats();
  }

  getCompanyCodes() {
    return assetRepository.getCompanyCodes();
  }

  getLocations() {
    return assetRepository.getLocations();
  }
}

export default new AssetService();
