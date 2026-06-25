import { Request, Response } from 'express';
import inventoryService from '../services/inventoryService.js';

export const createTask = (req: Request, res: Response) => {
  try {
    const { task_name, company_code, location } = req.body;
    const creator = req.headers['x-operator'] as string || 'admin';
    const task = inventoryService.createTask(task_name, company_code, location, creator);
    res.status(201).json({ success: true, data: task });
  } catch (error: any) {
    res.status(400).json({ success: false, message: error.message });
  }
};

export const getTasks = (req: Request, res: Response) => {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const pageSize = parseInt(req.query.pageSize as string) || 10;
    const status = req.query.status as any;
    const result = inventoryService.getTasks(status, page, pageSize);
    res.json({ success: true, ...result });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getTaskById = (req: Request, res: Response) => {
  try {
    const id = parseInt(req.params.id);
    const task = inventoryService.getTaskById(id);
    if (!task) {
      res.status(404).json({ success: false, message: '盘点任务不存在' });
      return;
    }
    res.json({ success: true, data: task });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getTaskItems = (req: Request, res: Response) => {
  try {
    const taskId = parseInt(req.params.taskId);
    const status = req.query.status as any;
    const items = inventoryService.getTaskItems(taskId, status);
    res.json({ success: true, data: items });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const scanAsset = (req: Request, res: Response) => {
  try {
    const { task_id, asset_number } = req.body;
    const operator = req.headers['x-operator'] as string || 'admin';
    const result = inventoryService.scanAsset(task_id, asset_number, operator);
    res.json({ success: result.success, message: result.message, data: result.item });
  } catch (error: any) {
    res.status(400).json({ success: false, message: error.message });
  }
};

export const markMissing = (req: Request, res: Response) => {
  try {
    const { task_id, asset_id, remark } = req.body;
    const operator = req.headers['x-operator'] as string || 'admin';
    const result = inventoryService.markMissing(task_id, asset_id, operator, remark);
    if (!result) {
      res.status(404).json({ success: false, message: '记录不存在' });
      return;
    }
    res.json({ success: true, message: '已标记为盘亏' });
  } catch (error: any) {
    res.status(400).json({ success: false, message: error.message });
  }
};

export const completeTask = (req: Request, res: Response) => {
  try {
    const taskId = parseInt(req.params.id);
    const task = inventoryService.completeTask(taskId);
    if (!task) {
      res.status(404).json({ success: false, message: '盘点任务不存在' });
      return;
    }
    res.json({ success: true, data: task });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getReport = (req: Request, res: Response) => {
  try {
    const taskId = parseInt(req.params.taskId);
    const report = inventoryService.getReport(taskId);
    if (!report) {
      res.status(404).json({ success: false, message: '盘点任务不存在' });
      return;
    }
    res.json({ success: true, data: report });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};
