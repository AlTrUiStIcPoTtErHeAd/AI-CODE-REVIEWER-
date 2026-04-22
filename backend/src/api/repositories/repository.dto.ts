import { Visibility } from '@prisma/client';

export interface ConnectGitHubDto {
  githubUrl: string;
  visibility?: Visibility;
}

export interface UpdateVisibilityDto {
  visibility: Visibility;
}

export interface UpdateTagsDto {
  tags: string[];
}
