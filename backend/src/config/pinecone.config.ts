import { Pinecone } from '@pinecone-database/pinecone';
import { logger } from '../utils/logger';

const apiKey = process.env.PINECONE_API_KEY;
const indexName = process.env.PINECONE_INDEX || 'codesage-ai-index';

export const INDEX_NAME = indexName;

if (!apiKey || !process.env.PINECONE_INDEX) {
  logger.warn('Pinecone disabled: missing API key or index');
}

export const pinecone: Pinecone | null = apiKey && process.env.PINECONE_INDEX ? new Pinecone({ apiKey }) : null;
