import { Response, NextFunction } from 'express';
import { AuthRequest } from '../../middleware/auth.middleware';
import { GitHubOAuthService } from '../../services/github-oauth.service';
import { GitHubWebhookService } from '../../services/github-webhook.service';
import { verifyGitHubWebhook } from '../../utils/github-webhook-verifier';
import { logger } from '../../utils/logger';

const oauthService = new GitHubOAuthService();
const webhookService = new GitHubWebhookService();

export const getAuthUrl = (req: AuthRequest, res: Response) => {
  const scope = 'repo,user,admin:repo_hook';
  const url = `https://github.com/login/oauth/authorize?client_id=${process.env.GITHUB_CLIENT_ID}&scope=${scope}&redirect_uri=${process.env.APP_URL}/api/github/callback`;
  res.json({ status: 'success', data: { url } });
};

export const callback = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { code } = req.query;
    if (!code) throw new Error('No code provided');

    // In a real popup flow, we might use a different way to link user
    // For simplicity, we assume user is already in session if possible,
    // but popup often loses session context if not handled carefully

    res.send(`
      <html>
        <body>
          <script>
            window.opener.postMessage({ type: 'GITHUB_AUTH_SUCCESS', code: '${code}' }, '*');
            window.close();
          </script>
          <p>Authentication successful. You can close this window.</p>
        </body>
      </html>
    `);
  } catch (error) {
    next(error);
  }
};

export const connect = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { code } = req.body;
    const token = await oauthService.exchangeCodeForToken(code, req.user!.id);
    res.json({ status: 'success', data: { token } });
  } catch (error) {
    next(error);
  }
};

export const webhook = async (req: AuthRequest, res: Response, _next: NextFunction) => {
  try {
    const signature = req.headers['x-hub-signature-256'] as string;
    const event = req.headers['x-github-event'] as string;

    if (!signature || !event) {
      return res.status(400).json({ error: 'Missing webhook headers' });
    }

    // Optional: Secret verification if configured
    if (process.env.GITHUB_WEBHOOK_SECRET) {
      const payload = JSON.stringify(req.body);
      if (!verifyGitHubWebhook(signature, payload, process.env.GITHUB_WEBHOOK_SECRET)) {
        return res.status(401).json({ error: 'Invalid webhook signature' });
      }
    }

    await webhookService.handleEvent(event, req.body);
    res.status(202).json({ status: 'accepted' });
  } catch (error) {
    logger.error('Webhook processing error:', error);
    res.status(500).json({ error: 'Webhook processing failed' });
  }
};
