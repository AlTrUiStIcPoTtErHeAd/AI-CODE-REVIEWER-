export interface GitHubRepoDto {
  id: number;
  name: string;
  full_name: string;
  owner: {
    login: string;
    avatar_url: string;
  };
  private: boolean;
  html_url: string;
  description: string;
  stargazers_count: number;
  forks_count: number;
  language: string;
}

export interface GitHubBranchDto {
  name: string;
  commit: {
    sha: string;
    url: string;
  };
  protected: boolean;
}

export interface GitHubPullRequestDto {
  id: number;
  number: number;
  title: string;
  state: string;
  user: {
    login: string;
  };
  head: {
    ref: string;
    sha: string;
  };
  base: {
    ref: string;
  };
  created_at: string;
}

export interface GitHubWebhookPayload {
  action: string;
  repository: any;
  sender: any;
  pull_request?: any;
}
