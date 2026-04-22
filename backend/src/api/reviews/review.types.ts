export type ReviewMode = 'STUDENT' | 'INTERVIEW' | 'STARTUP' | 'PRODUCTION' | 'ENTERPRISE';

export interface ReviewResponse {
  id: string;
  summary: string | null;
  walkthrough: string | null;
  overallScore: number;
  status: string;
  createdAt: Date;
}
