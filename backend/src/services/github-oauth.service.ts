import axios from 'axios';
import { prisma } from '../config/prisma';
import { GITHUB_TOKEN_URL } from '../utils/github-client';

export class GitHubOAuthService {
  async exchangeCodeForToken(code: string, userId: string) {
    const response = await axios.post(
      GITHUB_TOKEN_URL,
      {
        client_id: process.env.GITHUB_CLIENT_ID,
        client_secret: process.env.GITHUB_CLIENT_SECRET,
        code,
      },
      {
        headers: { Accept: 'application/json' },
      },
    );

    const { access_token, refresh_token, expires_in } = response.data;

    if (!access_token) {
      throw new Error('Failed to obtain access token from GitHub');
    }

    const expiresAt = expires_in ? new Date(Date.now() + expires_in * 1000) : null;

    return prisma.gitHubToken.upsert({
      where: { userId },
      update: {
        accessToken: access_token,
        refreshToken: refresh_token,
        expiresAt,
      },
      create: {
        userId,
        accessToken: access_token,
        refreshToken: refresh_token,
        expiresAt,
      },
    });
  }

  async getStoredToken(userId: string) {
    return prisma.gitHubToken.findUnique({
      where: { userId },
    });
  }
}
