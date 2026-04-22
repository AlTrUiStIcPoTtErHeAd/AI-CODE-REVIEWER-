import { ReviewMode } from './review.types';

export interface GenerateReviewDto {
  code: string;
  mode: ReviewMode;
  repositoryId?: string;
  fileName?: string;
}

export interface ReviewPrDto {
  repositoryId: string;
  pullRequestId: number;
  mode: ReviewMode;
}
