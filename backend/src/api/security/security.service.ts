import { prisma } from '../../config/prisma';
import {
  scanCodeForSecurity,
  calculateSecurityScore,
} from '../../services/security-scanner.service';
import { AppError } from '../../middleware/error';

export const runScan = async (userId: string, data: any) => {
  const findings = scanCodeForSecurity(data.code, data.fileName);
  const score = calculateSecurityScore(findings);

  const report = await prisma.securityReport.create({
    data: {
      userId,
      repositoryId: data.repositoryId || null,
      overallScore: score,
      summary: `Found ${findings.length} security issues. Security score: ${score}/100.`,
      issues: {
        create: findings.map((f) => ({
          title: f.title,
          description: f.description,
          severity: f.severity,
          line: f.line,
          codeSnippet: f.codeSnippet,
          recommendation: f.recommendation,
        })),
      },
    },
    include: {
      issues: true,
    },
  });

  return report;
};

export const getReport = async (id: string, userId: string) => {
  const report = await prisma.securityReport.findFirst({
    where: { id, userId },
    include: { issues: true },
  });
  if (!report) throw new AppError('Security report not found', 404);
  return report;
};
