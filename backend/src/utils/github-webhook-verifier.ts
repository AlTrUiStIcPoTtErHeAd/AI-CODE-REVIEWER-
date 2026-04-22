import crypto from 'crypto';

export const verifyGitHubWebhook = (
  signature: string,
  payload: string,
  secret: string,
): boolean => {
  const hmac = crypto.createHmac('sha256', secret);
  const digest = `sha256=${hmac.update(payload).digest('hex')}`;
  return crypto.timingSafeEqual(Buffer.from(signature), Buffer.from(digest));
};
