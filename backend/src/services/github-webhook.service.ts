import { prisma } from '../config/prisma';
import { logger } from '../utils/logger';
import { inngest } from '../jobs/inngest-client';

export class GitHubWebhookService {
  async handleEvent(event: string, payload: any) {
    logger.info(`Processing GitHub webhook event: ${event}`);

    // Store event if needed for auditing

    switch (event) {
      case 'pull_request':
        await this.handlePullRequest(payload);
        break;
      case 'push':
        await this.handlePush(payload);
        break;
      default:
        logger.info(`Unhandled GitHub event: ${event}`);
    }
  }

  private async handlePullRequest(payload: any) {
    const { action, pull_request, repository } = payload;

    if (['opened', 'synchronize'].includes(action)) {
      logger.info(`Triggering PR review for ${repository.full_name} PR #${pull_request.number}`);

      // Trigger background job for review
      await inngest.send({
        name: 'github/pr.review',
        data: {
          repositoryId: repository.id,
          pullRequestId: pull_request.id,
          number: pull_request.number,
          owner: repository.owner.login,
          repo: repository.name,
          headSha: pull_request.head.sha,
          installationId: payload.installation?.id,
        },
      });
    }
  }

  private async handlePush(payload: any) {
    // Handle push for sync if needed
    logger.info(`Push event handled for ${payload.repository.full_name}`);
  }
}
