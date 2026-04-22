import { OpenAIEmbeddings } from '@langchain/openai';
import { PineconeStore } from '@langchain/pinecone';
import { RecursiveCharacterTextSplitter } from 'langchain/text_splitter';
import { pinecone, INDEX_NAME } from '../config/pinecone.config';
import { prisma } from '../config/prisma';
import { logger } from '../utils/logger';

export class VectorIndexService {
  private embeddings: OpenAIEmbeddings | null = null;

  private getEmbeddings() {
    // Optional: embeddings provider not configured
    const apiKey = process.env.OPENROUTER_API_KEY;
    const baseURL = process.env.OPENROUTER_BASE_URL || 'https://openrouter.ai/api/v1';
    const modelName = process.env.OPENROUTER_EMBEDDING_MODEL || 'openai/text-embedding-3-small';
    if (!apiKey) {
      logger.warn('OpenRouter disabled: missing API key');
      return null;
    }

    if (!this.embeddings) {
      // OpenRouter exposes OpenAI-compatible embeddings APIs.
      this.embeddings = new OpenAIEmbeddings({
        openAIApiKey: apiKey,
        modelName,
        configuration: {
          baseURL,
          defaultHeaders: {
            'HTTP-Referer': process.env.BACKEND_URL || 'http://localhost:5000',
            'X-Title': 'CodeSage AI Backend',
          },
        },
      });
    }
    return this.embeddings;
  }

  async indexRepository(repositoryId: string) {
    if (!pinecone) {
      logger.warn('Pinecone disabled: missing API key or index');
      return;
    }
    const embeddings = this.getEmbeddings();
    if (!embeddings) {
      return;
    }

    const files = await prisma.file.findMany({
      where: { repositoryId, content: { not: null } },
    });

    const splitter = new RecursiveCharacterTextSplitter({
      chunkSize: 1000,
      chunkOverlap: 200,
    });

    const pIndex = pinecone.Index(INDEX_NAME);

    for (const file of files) {
      if (!file.content) continue;

      const chunks = await splitter.splitText(file.content);

      const docs = chunks.map((chunk, i) => ({
        pageContent: chunk,
        metadata: {
          fileId: file.id,
          repositoryId,
          path: file.path,
          chunkIndex: i,
        },
      }));

      await PineconeStore.fromDocuments(docs, embeddings, {
        pineconeIndex: pIndex as any,
        namespace: repositoryId,
      });

      // Save chunk metadata to DB for traceability
      await prisma.codeChunk.createMany({
        data: chunks.map((content) => ({
          fileId: file.id,
          content,
        })),
      });

      logger.info(`Indexed file: ${file.path}`);
    }
  }

  async similaritySearch(query: string, repositoryId: string, limit: number = 5) {
    if (!pinecone) {
      logger.warn('Pinecone disabled: missing API key or index');
      return [];
    }
    const embeddings = this.getEmbeddings();
    if (!embeddings) {
      return [];
    }

    const pIndex = pinecone.Index(INDEX_NAME);
    const vectorStore = await PineconeStore.fromExistingIndex(embeddings, {
      pineconeIndex: pIndex as any,
      namespace: repositoryId,
    });

    const results = await vectorStore.similaritySearch(query, limit);
    return results;
  }
}
