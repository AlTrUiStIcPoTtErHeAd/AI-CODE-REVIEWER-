import { prisma } from '../config/prisma';
import { SyncStatus } from '@prisma/client';
import { logger } from '../utils/logger';

export const syncRepositoryFiles = async (repositoryId: string, files: any[]) => {
  const syncRecord = await prisma.repoSync.create({
    data: {
      repositoryId,
      status: SyncStatus.IN_PROGRESS,
    },
  });

  try {
    // Delete existing files for full resync or handle incremental
    await prisma.file.deleteMany({ where: { repositoryId } });

    // Bulk create files
    await prisma.file.createMany({
      data: files.map((file) => ({
        repositoryId,
        path: file.path,
        name: file.name,
        content: file.content,
        size: file.size,
        language: getLanguageFromExtension(file.name),
      })),
    });

    await prisma.repoSync.update({
      where: { id: syncRecord.id },
      data: { status: SyncStatus.COMPLETED },
    });

    // Update repository size
    const totalSize = files.reduce((acc, f) => acc + f.size, 0);
    await prisma.repository.update({
      where: { id: repositoryId },
      data: { size: totalSize },
    });
  } catch (error: any) {
    logger.error(`Sync failed for repo ${repositoryId}:`, error);
    await prisma.repoSync.update({
      where: { id: syncRecord.id },
      data: { status: SyncStatus.FAILED, message: error.message },
    });
    throw error;
  }
};

const getLanguageFromExtension = (filename: string): string => {
  const ext = filename.split('.').pop()?.toLowerCase();
  const map: Record<string, string> = {
    js: 'javascript',
    ts: 'typescript',
    py: 'python',
    go: 'go',
    java: 'java',
    cpp: 'cpp',
    c: 'c',
    html: 'html',
    css: 'css',
    md: 'markdown',
    json: 'json',
  };
  return map[ext || ''] || 'text';
};
