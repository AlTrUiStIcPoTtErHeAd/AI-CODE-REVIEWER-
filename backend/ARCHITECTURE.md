# 🧠 CodeSage AI: Architecture & Lifecycle

## 1. Module Dependency Matrix

| Module | Depends On | Purpose |
| :--- | :--- | :--- |
| **Reviews** | Gemini, AST | Core AI analysis engine. |
| **GitHub** | OAuth, Webhooks | Syncing external code and automated PR reviews. |
| **RAG** | OpenAI, Pinecone | Context-aware code indexing and retrieval. |
| **Teams** | Database | Collaborative workspace management. |
| **Billing** | Subscriptions | Access control and tier enforcement. |

---

## 2. Core Lifecycles

### A. Review Generation Lifecycle
1. **Trigger**: User uploads a file or zip.
2. **Scan**: `SecurityScanner` checks for hardcoded secrets.
3. **Parse**: `ASTParser` generates function boundaries and complexity metrics.
4. **Context**: `VectorIndexService` retrieves similar code snippets from the repo.
5. **AI Call**: Gemini Pro processes the code + metrics + context.
6. **Persistence**: `prisma.review.create` stores the JSON results.
7. **Notify**: `notificationService` alerts the user.

### B. RAG & Vector Search Lifecycle
1. **Trigger**: Repository indexing job (triggered after upload).
2. **Split**: `RecursiveCharacterTextSplitter` breaks code into 1000-char chunks.
3. **Vectorize**: OpenAI `embeddings` creates numeric 1536-dim vectors.
4. **Store**: Vectors are saved to **Pinecone** with metadata (file path, user).
5. **Retrieval**: During review, the prompt asks Pinecone for "Relevant Context".

---

## 3. Deployment Checklist (Production)

- [ ] **Auth**: `JWT_SECRET` must be a cryptographically secure 64-char string.
- [ ] **Jobs**: Ensure Inngest is connected to your event key.
- [ ] **Rate Limiting**: Enable `express-rate-limit` for `/api/auth/login`.
- [ ] **Caching**: Verify `REDIS_URL` matches your production provider.
- [ ] **Logs**: Set `LOG_LEVEL=info` (avoid `debug` in prod to save storage).
- [ ] **Prisma**: Run `npx prisma generate` in the CI/CD pipeline.

---

## 4. Debugging Common Issues

### JWT Issues
- **Problem**: 401 Unauthorized for valid tokens.
- **Fix**: Check `JWT_SECRET` consistency across server restarts. Ensure the `Authorization: Bearer <token>` header is correctly formatted.

### GitHub Webhook Issues
- **Problem**: Webhooks aren't hitting the server.
- **Fix**: Use **Smee.io** or **ngrok** to tunnel localhost to the internet during development. Check GitHub's "Recent Deliveries" tab for error codes.

### Redis Issues
- **Problem**: `ECONNREFUSED`.
- **Fix**: Verify Redis is running with `redis-cli ping`. If using Docker, ensured the container name is used in the URL (`redis://redis:6379`).
