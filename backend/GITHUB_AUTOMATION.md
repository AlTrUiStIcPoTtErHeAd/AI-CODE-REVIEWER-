# CodeSage AI - GitHub Automation Guide

## 1. OAuth Setup
To connect users' GitHub accounts:
1.  Go to **GitHub Settings > Developer settings > OAuth Apps**.
2.  Click **New OAuth App**.
3.  Set the **Homepage URL** to your App URL (e.g., `https://...run.app`).
4.  Set the **Authorization callback URL** to `${APP_URL}/api/github/callback`.
5.  Copy the **Client ID** and **Client Secret** to your `.env` file.

## 2. Webhook Configuration
To enable automated PR reviews:
1.  Go to your GitHub repository or organization settings.
2.  Select **Webhooks > Add webhook**.
3.  Set the **Payload URL** to `${APP_URL}/api/github/webhook`.
4.  Set the **Content type** to `application/json`.
5.  Select **Individual events** and check:
    -   `Pull Requests`
    -   `Pushes`
6.  (Optional) Set a secret and update `GITHUB_WEBHOOK_SECRET` in `.env`.

## 3. How PR Automation Works
1.  **Event Received:** GitHub sends a `pull_request` event when a PR is opened or synced.
2.  **Signature Verified:** (If secret is configured) The app verifies the source is GitHub.
3.  **Background Job:** The work is offloaded to **Inngest**.
4.  **Diff Analysis:** The job fetches the PR's unified diff.
5.  **AI Review:** The Gemini model analyzes the diff and generates a summary and structured issues.
6.  **GitHub Comment:** A summary comment is posted back to the PR with a link to the full report.

## 4. Testing Webhooks Locally
Use a tool like **ngrok** to expose your local server:
1.  Run `ngrok http 3000`.
2.  Update your GitHub Webhook URL to the ngrok URL.
3.  Trigger events in GitHub and observe the Inngest logs (or server console).
