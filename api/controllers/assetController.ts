import { Request, Response } from 'express';
import assetService from '../services/assetService.js';
import JsBarcode from 'jsbarcode';
import { createCanvas } from 'canvas';

export const getAssets = (req: Request, res: Response) => {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const pageSize = parseInt(req.query.pageSize as string) || 20;
    const filters = {
      company_code: req.query.company_code as string | undefined,
      asset_category: req.query.asset_category as 'fixed' | 'non_fixed' | undefined,
      status: req.query.status as any,
      location: req.query.location as string | undefined,
      responsible_person: req.query.responsible_person as string | undefined,
      keyword: req.query.keyword as string | undefined,
    };

    const result = assetService.getAssets(filters, page, pageSize);
    res.json({ success: true, ...result });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getAssetById = (req: Request, res: Response) => {
  try {
    const id = parseInt(req.params.id);
    const asset = assetService.getAssetById(id);
    if (!asset) {
      res.status(404).json({ success: false, message: '资产不存在' });
      return;
    }
    res.json({ success: true, data: asset });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const createAsset = (req: Request, res: Response) => {
  try {
    const data = req.body;
    const operator = req.headers['x-operator'] as string || 'admin';
    const asset = assetService.createAsset(data, operator);
    res.status(201).json({ success: true, data: asset });
  } catch (error: any) {
    res.status(400).json({ success: false, message: error.message });
  }
};

export const updateAsset = (req: Request, res: Response) => {
  try {
    const id = parseInt(req.params.id);
    const data = req.body;
    const operator = req.headers['x-operator'] as string || 'admin';
    const asset = assetService.updateAsset(id, data, operator);
    if (!asset) {
      res.status(404).json({ success: false, message: '资产不存在' });
      return;
    }
    res.json({ success: true, data: asset });
  } catch (error: any) {
    res.status(400).json({ success: false, message: error.message });
  }
};

export const deleteAsset = (req: Request, res: Response) => {
  try {
    const id = parseInt(req.params.id);
    const operator = req.headers['x-operator'] as string || 'admin';
    const result = assetService.deleteAsset(id, operator);
    if (!result) {
      res.status(404).json({ success: false, message: '资产不存在' });
      return;
    }
    res.json({ success: true, message: '删除成功' });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getAssetLogs = (req: Request, res: Response) => {
  try {
    const id = parseInt(req.params.id);
    const logs = assetService.getAssetLogs(id);
    res.json({ success: true, data: logs });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const borrowAsset = (req: Request, res: Response) => {
  try {
    const id = parseInt(req.params.id);
    const { expected_return_date } = req.body;
    const operator = req.headers['x-operator'] as string || 'admin';
    const asset = assetService.borrowAsset(id, expected_return_date, operator);
    if (!asset) {
      res.status(404).json({ success: false, message: '资产不存在' });
      return;
    }
    res.json({ success: true, data: asset });
  } catch (error: any) {
    res.status(400).json({ success: false, message: error.message });
  }
};

export const returnAsset = (req: Request, res: Response) => {
  try {
    const id = parseInt(req.params.id);
    const operator = req.headers['x-operator'] as string || 'admin';
    const asset = assetService.returnAsset(id, operator);
    if (!asset) {
      res.status(404).json({ success: false, message: '资产不存在' });
      return;
    }
    res.json({ success: true, data: asset });
  } catch (error: any) {
    res.status(400).json({ success: false, message: error.message });
  }
};

export const transferAsset = (req: Request, res: Response) => {
  try {
    const id = parseInt(req.params.id);
    const { location, responsible_person } = req.body;
    const operator = req.headers['x-operator'] as string || 'admin';
    const asset = assetService.transferAsset(id, location, responsible_person, operator);
    if (!asset) {
      res.status(404).json({ success: false, message: '资产不存在' });
      return;
    }
    res.json({ success: true, data: asset });
  } catch (error: any) {
    res.status(400).json({ success: false, message: error.message });
  }
};

export const batchUpdateAssets = (req: Request, res: Response) => {
  try {
    const { ids, updates } = req.body;
    const operator = req.headers['x-operator'] as string || 'admin';
    const count = assetService.batchUpdateAssets(ids, updates, operator);
    res.json({ success: true, message: `成功更新 ${count} 条记录`, count });
  } catch (error: any) {
    res.status(400).json({ success: false, message: error.message });
  }
};

export const generateAssetNumber = (req: Request, res: Response) => {
  try {
    const { company_code, category } = req.query;
    const assetNumber = assetService.generateAssetNumber(
      company_code as string,
      category as 'fixed' | 'non_fixed'
    );
    res.json({ success: true, data: { asset_number: assetNumber } });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getStats = (_req: Request, res: Response) => {
  try {
    const stats = assetService.getStats();
    res.json({ success: true, data: stats });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getCompanyCodes = (_req: Request, res: Response) => {
  try {
    const codes = assetService.getCompanyCodes();
    res.json({ success: true, data: codes });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getLocations = (_req: Request, res: Response) => {
  try {
    const locations = assetService.getLocations();
    res.json({ success: true, data: locations });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const generateBarcode = async (req: Request, res: Response) => {
  try {
    const { content } = req.query;
    
    // 使用 canvas 和 jsbarcode 生成 PNG
    const canvas = createCanvas(400, 150);
    JsBarcode(canvas, content as string, {
      format: 'CODE128',
      width: 2,
      height: 60,
      displayValue: true,
      fontSize: 16,
      margin: 10,
    });
    
    const png = canvas.toBuffer('image/png');
    const base64 = png.toString('base64');
    res.json({ success: true, data: `data:image/png;base64,${base64}` });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};
