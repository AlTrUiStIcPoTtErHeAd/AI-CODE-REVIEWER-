import { Response, NextFunction } from 'express';
import { AuthRequest } from '../../middleware/auth.middleware';
import * as repositoryService from './repository.service';
import { extractZip } from '../../utils/zip-extractor';
import { syncRepositoryFiles } from '../../services/repository-sync.service';
import { GitHubService } from '../../services/github.service';
import { prisma } from '../../config/prisma';
import fs from 'fs';

export const uploadZip = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    if (!req.file) throw new Error('No file uploaded');
    if (!req.user) throw new Error('Unauthorized');

    const files = await extractZip(req.file.path, 'temp');

    const repository = await prisma.repository.create({
      data: {
        name: req.file.originalname.replace('.zip', ''),
        userId: req.user.id,
        source: 'UPLOAD',
      },
    });

    await syncRepositoryFiles(repository.id, files);

    // Clean up uploaded zip
    if (fs.existsSync(req.file.path)) fs.unlinkSync(req.file.path);

    res.status(201).json({ status: 'success', data: { repository } });
  } catch (error) {
    next(error);
  }
};

export const connectGitHub = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const repository = await repositoryService.connectGitHub(
      req.user!.id,
      req.body.githubUrl,
      req.body.visibility,
    );
    res.status(201).json({ status: 'success', data: { repository } });
  } catch (error) {
    next(error);
  }
};

export const getRepositories = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const repositories = await repositoryService.getAll(req.user!.id);
    res.json({ status: 'success', data: { repositories } });
  } catch (error) {
    next(error);
  }
};

export const getRepository = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const repository = await repositoryService.getById(req.params.id, req.user!.id);
    res.json({ status: 'success', data: { repository } });
  } catch (error) {
    next(error);
  }
};

export const getFiles = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const files = await repositoryService.getFiles(req.params.id, req.user!.id);
    res.json({ status: 'success', data: { files } });
  } catch (error) {
    next(error);
  }
};

export const deleteRepository = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    await repositoryService.deleteRepo(req.params.id, req.user!.id);
    res.status(204).send();
  } catch (error) {
    next(error);
  }
};

export const updateVisibility = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const repository = await repositoryService.updateVisibility(
      req.params.id,
      req.user!.id,
      req.body.visibility,
    );
    res.json({ status: 'success', data: { repository } });
  } catch (error) {
    next(error);
  }
};

export const updateTags = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const repository = await repositoryService.updateTags(
      req.params.id,
      req.user!.id,
      req.body.tags,
    );
    res.json({ status: 'success', data: { repository } });
  } catch (error) {
    next(error);
  }
};

export const getBranches = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const repo = await repositoryService.getById(req.params.id, req.user!.id);
    if (!repo.owner || !repo.name) throw new Error('Not a GitHub repository');

    const githubService = new GitHubService();
    const branches = await githubService.getBranches(repo.owner, repo.name);
    res.json({ status: 'success', data: { branches } });
  } catch (error) {
    next(error);
  }
};

export const getCommits = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const repo = await repositoryService.getById(req.params.id, req.user!.id);
    if (!repo.owner || !repo.name) throw new Error('Not a GitHub repository');

    const githubService = new GitHubService();
    const commits = await githubService.getCommits(repo.owner, repo.name);
    res.json({ status: 'success', data: { commits } });
  } catch (error) {
    next(error);
  }
};

export const searchRepositories = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const query = req.query.q as string;
    const repositories = await repositoryService.search(req.user!.id, query);
    res.json({ status: 'success', data: { repositories } });
  } catch (error) {
    next(error);
  }
};
