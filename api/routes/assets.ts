import { Router } from 'express';
import {
  getAssets,
  getAssetById,
  createAsset,
  updateAsset,
  deleteAsset,
  getAssetLogs,
  borrowAsset,
  returnAsset,
  transferAsset,
  batchUpdateAssets,
  generateAssetNumber,
  getStats,
  getCompanyCodes,
  getLocations,
  generateBarcode,
} from '../controllers/assetController.js';

const router = Router();

router.get('/stats', getStats);
router.get('/company-codes', getCompanyCodes);
router.get('/locations', getLocations);
router.get('/generate-number', generateAssetNumber);
router.get('/barcode', generateBarcode);
router.get('/:id/logs', getAssetLogs);
router.get('/:id', getAssetById);
router.get('/', getAssets);
router.post('/', createAsset);
router.put('/batch', batchUpdateAssets);
router.put('/:id', updateAsset);
router.delete('/:id', deleteAsset);
router.post('/:id/borrow', borrowAsset);
router.post('/:id/return', returnAsset);
router.post('/:id/transfer', transferAsset);

export default router;
