import { Octokit } from 'octokit';
import { AppError } from '../middleware/error';

export class GitHubService {
  private octokit: Octokit;

  constructor(token?: string) {
    this.octokit = new Octokit({ auth: token });
  }

  async getRepoDetails(owner: string, repo: string) {
    try {
      const { data } = await this.octokit.rest.repos.get({ owner, repo });
      return data;
    } catch (error: any) {
      throw new AppError(`GitHub error: ${error.message}`, error.status || 500);
    }
  }

  async getBranches(owner: string, repo: string) {
    const { data } = await this.octokit.rest.repos.listBranches({ owner, repo });
    return data;
  }

  async getCommits(owner: string, repo: string, per_page = 10) {
    const { data } = await this.octokit.rest.repos.listCommits({ owner, repo, per_page });
    return data;
  }

  async getRepoContents(owner: string, repo: string, path = '') {
    const { data } = await this.octokit.rest.repos.getContent({ owner, repo, path });
    return data;
  }

  async searchRepos(query: string) {
    const { data } = await this.octokit.rest.search.repos({ q: query });
    return data.items;
  }
}
