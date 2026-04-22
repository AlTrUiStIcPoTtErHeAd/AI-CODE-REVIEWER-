# 🛠 CodeSage AI: Setup & Configuration Guide

This guide provides a detailed walkthrough for setting up external services and the internal environment for CodeSage AI.

---

## 1. Environment Variables (.env)

Create a `.env` file in the root directory.

```env
# AI Keys
GEMINI_API_KEY="YOUR_KEY"
OPENAI_API_KEY="YOUR_KEY" # For Embeddings

# Database
DATABASE_URL="postgresql://user:pass@host:port/db"

# Vector Search
PINECONE_API_KEY="YOUR_KEY"
PINECONE_ENVIRONMENT="YOUR_ENV"

# Caching & Jobs
REDIS_URL="redis://localhost:6379"
INNGEST_EVENT_KEY="YOUR_KEY"

# GitHub OAuth
GITHUB_CLIENT_ID="YOUR_ID"
GITHUB_CLIENT_SECRET="YOUR_SECRET"
GITHUB_WEBHOOK_SECRET="YOUR_SECRET"

# Core Configuration
JWT_SECRET="RANDOM_STRING"
PORT=3000
NODE_ENV="development"
APP_URL="http://localhost:3000"
```

---

## 2. Service-Specific Setup

### 🌲 Pinecone (Vector Search)
1. Sign up at [Pinecone](https://pinecone.io).
2. Create an index named `codesage-ai-index`.
3. Set dimensions to `1536` (matching OpenAI `text-embedding-3-small`).
4. Copy the API key to your `.env`.

### 🐱 GitHub OAuth & Webhooks
1. Go to **Developer Settings** > **OAuth Apps**.
2. New OAuth App:
   - **Homepage URL**: `${APP_URL}`
   - **Authorization callback URL**: `${APP_URL}/api/github/callback`
3. Webhook Setup:
   - **Payload URL**: `${APP_URL}/api/github/webhook`
   - **Content type**: `application/json`
   - **Events**: `Pull requests`, `Push`.

---

## 3. Database & Prisma

### Important Commands
- **Sync Schema**: `npx prisma db push` (Use for prototyping/hackathons).
- **Formally Migrate**: `npx prisma migrate dev` (Use for production updates).
- **View Data**: `npx prisma studio` - Opens a UI on port 5555 to manage records locally.

### Debugging Prisma
- If migrations fail, try: `npx prisma migrate reset` (Warning: wipes data).
- Ensure `DATABASE_URL` uses the correct schema (usually `public`).

---

## 4. Docker Guide

Run the entire stack locally:
```bash
# Start DB and Redis
docker-compose up -d

# Build images
docker build -t codesage-backend .

# Run container
docker run -p 3000:3000 --env-file .env codesage-backend
```

---

## 5. Deployment Guide

### Railway
1. Connect GitHub repo.
2. Railway will detect `railway.json` and start the build.
3. Add environment variables in the Railway dashboard.

### Render
1. Deploy using the "Blueprint" option.
2. Select `render.yaml`.
3. Render will provision the Web Service, Postgres, and Redis instances automatically.
