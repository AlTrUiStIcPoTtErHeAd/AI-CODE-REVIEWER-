export interface DashboardStats {
  totalRepositories: number;
  totalReviews: number;
  averageQualityScore: number;
  averageSecurityScore: number;
  averageAIDependencyScore: number;
  totalIssuesFound: number;
}

export interface TrendData {
  date: string;
  count: number;
  averageScore: number;
}

export interface ContributorPerformance {
  userId: string;
  name: string;
  reviewsCount: number;
  averageScore: number;
}
