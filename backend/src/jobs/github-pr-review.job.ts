import { inngest } from './inngest-client';
import { prisma } from '../config/prisma';
import { Octokit } from 'octokit';
import { generateAIReview } from '../services/review-generator.service';
import { ReviewMode, ReviewStatus, Severity, IssueType } from '@prisma/client';
import { logger } from '../utils/logger';

export const githubPRReviewJob = inngest.createFunction(
  { id: 'github-pr-review', triggers: [{ event: 'github/pr.review' }] },
  async ({ event, step }: any) => {
    const { repositoryId, pullRequestId, number, owner, repo, headSha } = event.data;

    // 1. Find user token
    const dbRepo = await prisma.repository.findFirst({
      where: { githubId: repositoryId },
      include: { user: { include: { githubToken: true } } },
    });

    if (!dbRepo || !dbRepo.user?.githubToken) {
      logger.error(`No GitHub credentials found for repository ${repositoryId}`);
      return;
    }

    const octokit = new Octokit({ auth: dbRepo.user.githubToken.accessToken });

    // 2. Fetch diff
    const diff = await step.run('fetch-diff', async () => {
      const { data } = await octokit.rest.pulls.get({
        owner,
        repo,
        pull_number: number,
        mediaType: { format: 'diff' },
      });
      return data as unknown as string;
    });

    // 3. Generate AI Review
    const reviewResult = await step.run('generate-ai-review', async () => {
      return generateAIReview({
        code: diff,
        mode: 'PRODUCTION',
        fileName: `PR #${number} Diff`,
      });
    });

    // 4. Save to DB and post comment
    await step.run('save-and-comment', async () => {
      // Find or create PR record
      const pr = await prisma.pullRequest.upsert({
        where: { githubId: pullRequestId },
        update: { headSha, title: `PR #${number}`, state: 'open' },
        create: {
          githubId: pullRequestId,
          number,
          title: `PR #${number}`,
          state: 'open',
          headSha,
          branch: 'unknown', // Simplification
          repositoryId: dbRepo.id,
        },
      });

      // Create Review record
      const review = await prisma.review.create({
        data: {
          userId: dbRepo.userId,
          repositoryId: dbRepo.id,
          pullRequestId: pr.id,
          mode: 'PRODUCTION',
          summary: reviewResult.summary,
          verdict: reviewResult.verdict,
          overallScore: reviewResult.scores.overall,
          qualityScore: reviewResult.scores.quality,
          readabilityScore: reviewResult.scores.readability,
          securityScore: reviewResult.scores.security,
          maintainabilityScore: reviewResult.scores.maintainability,
          bugProbability: reviewResult.scores.bugProbability,
          status: ReviewStatus.COMPLETED,
          issues: {
            create: reviewResult.issues.map((issue: any) => ({
              line: issue.line,
              message: issue.message,
              severity: (issue.severity || 'MEDIUM') as Severity,
              type: (issue.type || 'CODE_SMELL') as IssueType,
              correctedCode: issue.correctedCode,
            })),
          },
        },
      });

      // Post comment to GitHub
      await octokit.rest.issues.createComment({
        owner,
        repo,
        issue_number: number,
        body: `## 🤖 CodeSage AI Review Summary\n\n**Verdict:** ${reviewResult.verdict}\n**Score:** ${reviewResult.scores.overall}/100\n\n### Summary\n${reviewResult.summary}\n\n[View detailed report in CodeSage AI](${process.env.APP_URL}/reviews/${review.id})`,
      });

      return { reviewId: review.id };
    });
  },
);
