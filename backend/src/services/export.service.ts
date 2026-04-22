import { prisma } from '../config/prisma';
import PDFDocument from 'pdfkit';
import { stringify } from 'csv-stringify/sync';
import { logger } from '../utils/logger';

export class ExportService {
  async generateReviewPDF(reviewId: string) {
    const review = await prisma.review.findUnique({
      where: { id: reviewId },
      include: { issues: true, repository: true },
    });

    if (!review) throw new Error('Review not found');

    const doc = new PDFDocument();
    const chunks: Buffer[] = [];

    doc.on('data', (chunk: Buffer) => chunks.push(chunk));

    // PDF Content
    doc.fontSize(20).text('CodeSage AI Review Report', { align: 'center' });
    doc.moveDown();
    doc.fontSize(14).text(`Repository: ${review.repository?.name || 'Unknown'}`);
    doc.text(`Overall Score: ${review.overallScore}/100`);
    doc.text(`Verdict: ${review.verdict}`);
    doc.moveDown();
    doc.fontSize(16).text('Summary');
    doc.fontSize(11).text(review.summary || 'No summary available.');
    doc.moveDown();

    doc.fontSize(16).text('Issues Found');
    review.issues.forEach((issue, idx) => {
      doc.moveDown();
      doc.fontSize(12).text(`${idx + 1}. ${issue.type} (${issue.severity})`);
      doc.fontSize(10).text(issue.message);
      if (issue.filePath) doc.text(`File: ${issue.filePath}:${issue.line}`);
    });

    doc.end();

    return Buffer.concat(chunks);
  }

  async generateReviewCSV(reviewId: string) {
    const review = await prisma.review.findUnique({
      where: { id: reviewId },
      include: { issues: true },
    });

    if (!review) throw new Error('Review not found');

    const data = review.issues.map((i) => ({
      Type: i.type,
      Severity: i.severity,
      File: i.filePath,
      Line: i.line,
      Message: i.message,
    }));

    return stringify(data, { header: true });
  }
}
