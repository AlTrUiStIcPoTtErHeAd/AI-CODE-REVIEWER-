import { Response, NextFunction } from 'express';
import { AuthRequest } from '../../middleware/auth.middleware';
import { ExportService } from '../../services/export.service';

const exportService = new ExportService();

export const exportReviewPDF = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const pdfBuffer = await exportService.generateReviewPDF(req.params.id);
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename=review-${req.params.id}.pdf`);
    res.send(pdfBuffer);
  } catch (error) {
    next(error);
  }
};

export const exportReviewCSV = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const csvData = await exportService.generateReviewCSV(req.params.id);
    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', `attachment; filename=review-${req.params.id}.csv`);
    res.send(csvData);
  } catch (error) {
    next(error);
  }
};
