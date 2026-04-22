import { prisma } from '../../config/prisma';
import { analyzeAIDependency } from '../../services/ai-dependency-analyzer.service';
import { AppError } from '../../middleware/error';

export const runAnalysis = async (userId: string, data: any) => {
  const result = analyzeAIDependency(data.code);

  const detection = await prisma.aIDetection.create({
    data: {
      userId,
      repositoryId: data.repositoryId || null,
      overallScore: result.humanPercentage, // High human percentage = high score
      humanPercentage: result.humanPercentage,
      aiPercentage: result.aiPercentage,
      classification: result.classification,
      summary: result.summary,
      sections: result.sections as any,
    },
  });

  return detection;
};

export const getById = async (id: string, userId: string) => {
  const detection = await prisma.aIDetection.findFirst({
    where: { id, userId },
  });
  if (!detection) throw new AppError('AI Detection record not found', 404);
  return detection;
};
