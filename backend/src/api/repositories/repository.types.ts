import { Visibility, RepoSource } from '@prisma/client';

export interface RepositoryDetails {
  id: string;
  name: string;
  description: string | null;
  visibility: Visibility;
  source: RepoSource;
  githubUrl: string | null;
  mainLanguage: string | null;
  size: number;
  tags: string[];
  createdAt: Date;
}

export interface FileDetails {
  id: string;
  path: string;
  name: string;
  language: string | null;
  size: number;
}
