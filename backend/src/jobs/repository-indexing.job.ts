import { inngest } from './inngest-client';
import { VectorIndexService } from '../services/vector-index.service';
import { logger } from '../utils/logger';

const vectorService = new VectorIndexService();

export const repositoryIndexingJob = inngest.createFunction(
  { id: 'repository-indexing', triggers: [{ event: 'repository/indexed' }] },
  async ({ event, step }: any) => {
    const { repositoryId } = event.data;

    await step.run('index-chunks', async () => {
      logger.info(`Starting indexing for repository: ${repositoryId}`);
      await vectorService.indexRepository(repositoryId);
      logger.info(`Indexing completed for repository: ${repositoryId}`);
    });
  },
);
