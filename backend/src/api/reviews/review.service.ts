import { prisma } from '../../config/prisma';
import { generateAIReview } from '../../services/review-generator.service';
import { AppError } from '../../middleware/error';
import { GenerateReviewDto, ReviewPrDto } from './review.dto';
import { ReviewMode, ReviewStatus, Severity, IssueType } from '@prisma/client';
import { GitHubService } from '../../services/github.service';

export const generateReview = async (userId: string, data: GenerateReviewDto) => {
  // 1. Create a pending review record
  const review = await prisma.review.create({
    data: {
      userId,
      repositoryId: data.repositoryId || null,
      mode: data.mode as ReviewMode,
      status: ReviewStatus.PROCESSING,
    },
  });

  try {
    // 2. Call AI Review Generator
    const aiResult = await generateAIReview({
      code: data.code,
      mode: data.mode,
      fileName: data.fileName,
    });

    // 3. Update review with results
    const updatedReview = await prisma.review.update({
      where: { id: review.id },
      data: {
        summary: aiResult.summary,
        walkthrough: aiResult.walkthrough,
        timeComplexity: aiResult.timeComplexity,
        spaceComplexity: aiResult.spaceComplexity,
        verdict: aiResult.verdict,
        overallScore: aiResult.scores.overall,
        qualityScore: aiResult.scores.quality,
        readabilityScore: aiResult.scores.readability,
        securityScore: aiResult.scores.security,
        maintainabilityScore: aiResult.scores.maintainability,
        bugProbability: aiResult.scores.bugProbability,
        status: ReviewStatus.COMPLETED,
        issues: {
          create: aiResult.issues.map((issue: any) => ({
            line: issue.line,
            message: issue.message,
            severity: (issue.severity || 'MEDIUM') as Severity,
            type: (issue.type || 'CODE_SMELL') as IssueType,
            suggestedFix: issue.suggestedFix,
            correctedCode: issue.correctedCode,
          })),
        },
      },
      include: {
        issues: true,
      },
    });

    return updatedReview;
  } catch (error: any) {
    await prisma.review.update({
      where: { id: review.id },
      data: { status: ReviewStatus.FAILED },
    });
    throw error;
  }
};

export const reviewPullRequest = async (userId: string, data: ReviewPrDto) => {
  const repo = await prisma.repository.findFirst({
    where: { id: data.repositoryId, userId },
  });
  if (!repo || !repo.owner || !repo.name) throw new AppError('GitHub repository not found', 404);

  const githubService = new GitHubService();
  const commits = await githubService.getCommits(repo.owner, repo.name);

  const headCommit = commits[0];
  const authorName = headCommit.commit.author?.name || 'Unknown Author';
  const codePrompt = `Reviewing Latest Commit: ${headCommit.commit.message}\nBy: ${authorName}`;

  return generateReview(userId, {
    code: codePrompt,
    mode: data.mode,
    repositoryId: data.repositoryId,
    fileName: 'GitHub PR',
  });
};

export const getHistory = async (userId: string) => {
  return prisma.review.findMany({
    where: { userId },
    orderBy: { createdAt: 'desc' },
    select: {
      id: true,
      mode: true,
      overallScore: true,
      status: true,
      createdAt: true,
      repository: { select: { name: true } },
    },
  });
};

export const getById = async (id: string, userId: string) => {
  const review = await prisma.review.findFirst({
    where: { id, userId },
    include: { issues: true, repository: true },
  });
  if (!review) throw new AppError('Review not found', 404);
  return review;
};

export const deleteReview = async (id: string, userId: string) => {
  const review = await prisma.review.findFirst({ where: { id, userId } });
  if (!review) throw new AppError('Review not found', 404);
  await prisma.review.delete({ where: { id } });
};
