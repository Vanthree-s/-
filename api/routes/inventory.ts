import { Router } from 'express';
import {
  createTask,
  getTasks,
  getTaskById,
  getTaskItems,
  scanAsset,
  markMissing,
  completeTask,
  getReport,
} from '../controllers/inventoryController.js';

const router = Router();

router.get('/tasks', getTasks);
router.post('/tasks', createTask);
router.get('/tasks/:id', getTaskById);
router.post('/tasks/:id/complete', completeTask);
router.get('/tasks/:taskId/items', getTaskItems);
router.get('/report/:taskId', getReport);
router.post('/scan', scanAsset);
router.post('/mark-missing', markMissing);

export default router;
