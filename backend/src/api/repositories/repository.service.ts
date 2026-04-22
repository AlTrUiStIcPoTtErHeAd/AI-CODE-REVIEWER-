import { prisma } from '../../config/prisma';
import { AppError } from '../../middleware/error';
import { Visibility, RepoSource } from '@prisma/client';
import { GitHubService } from '../../services/github.service';
import { syncRepositoryFiles } from '../../services/repository-sync.service';

export const getAll = async (userId: string) => {
  return prisma.repository.findMany({
    where: { userId },
    orderBy: { updatedAt: 'desc' },
  });
};

export const getById = async (id: string, userId: string) => {
  const repo = await prisma.repository.findFirst({
    where: { id, userId },
  });
  if (!repo) throw new AppError('Repository not found', 404);
  return repo;
};

export const getFiles = async (repositoryId: string, userId: string) => {
  const repo = await prisma.repository.findFirst({ where: { id: repositoryId, userId } });
  if (!repo) throw new AppError('Repository not found', 404);

  return prisma.file.findMany({
    where: { repositoryId },
    select: { id: true, path: true, name: true, language: true, size: true },
  });
};

export const connectGitHub = async (userId: string, githubUrl: string, visibility?: Visibility) => {
  // Parse owner and repo from URL
  const parts = githubUrl.replace('https://github.com/', '').split('/');
  if (parts.length < 2) throw new AppError('Invalid GitHub URL', 400);
  const [owner, repoName] = parts;

  const githubService = new GitHubService();
  const githubData = await githubService.getRepoDetails(owner, repoName);

  const repository = await prisma.repository.create({
    data: {
      name: repoName,
      description: githubData.description,
      userId,
      visibility: visibility || (githubData.private ? Visibility.PRIVATE : Visibility.PUBLIC),
      source: RepoSource.GITHUB,
      githubUrl,
      githubId: githubData.id,
      owner: owner,
      mainLanguage: githubData.language,
      stars: githubData.stargazers_count,
      forks: githubData.forks_count,
    },
  });

  return repository;
};

export const updateVisibility = async (id: string, userId: string, visibility: Visibility) => {
  return prisma.repository.update({
    where: { id, userId },
    data: { visibility },
  });
};

export const updateTags = async (id: string, userId: string, tags: string[]) => {
  return prisma.repository.update({
    where: { id, userId },
    data: { tags },
  });
};

export const deleteRepo = async (id: string, userId: string) => {
  const repo = await prisma.repository.findFirst({ where: { id, userId } });
  if (!repo) throw new AppError('Repository not found', 404);

  await prisma.repository.delete({ where: { id } });
};

export const search = async (userId: string, query: string) => {
  return prisma.repository.findMany({
    where: {
      userId,
      OR: [
        { name: { contains: query, mode: 'insensitive' } },
        { description: { contains: query, mode: 'insensitive' } },
        { tags: { has: query } },
      ],
    },
  });
};
