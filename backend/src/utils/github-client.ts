import { Octokit } from 'octokit';

export const getGitHubClient = (accessToken: string) => {
  return new Octokit({
    auth: accessToken,
  });
};

export const GITHUB_API_URL = 'https://api.github.com';
export const GITHUB_AUTH_URL = 'https://github.com/login/oauth/authorize';
export const GITHUB_TOKEN_URL = 'https://github.com/login/oauth/access_token';
