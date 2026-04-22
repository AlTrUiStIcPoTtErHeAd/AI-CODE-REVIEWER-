# CodeSage AI - Production Readiness Guide

## 1. Background Jobs (Inngest)
- All heavy operations like **GitHub PR Reviews** and **Repository Vector Indexing** are handled asynchronously via Inngest.
- The Inngest UI is available at your deployment URL `/api/inngest` (configure `INNGEST_EVENT_KEY` and `INNGEST_SIGNING_KEY`).

## 2. RAG & Semantic Search
- We use **Pinecone** for vector storage and **OpenAI Embeddings** (`text-embedding-3-small`) to power semantic search.
- Repository files are split into overlapping chunks to maintain context during retrieval.
- This allows for architecture-wide analysis that spans multiple files.

## 3. Real-Time Capabilities
- **Socket.io** is integrated into the core HTTP server.
- Usage: `emitToUser(userId, 'review:completed', { id: reviewId })`.
- Frontend should connect to `${APP_URL}` and listen for updates.

## 4. Exports
- Users can download PDF and CSV reports for each review.
- Analytics data can be exported similarly for team reporting.

## 5. Production Checklist
- [ ] Set `NODE_ENV=production`.
- [ ] Configure `REDIS_URL`.
- [ ] Configure `OPENAI_API_KEY` & `PINECONE_API_KEY` & `PINECONE_ENVIRONMENT`.
- [ ] Set `PORT=3000` (strictly enforced).
- [ ] Ensure `DATABASE_URL` points to a production-grade PostgreSQL.

## 6. Deployment
Run `npm run build` to generate the production bundle.
Start the server using `node server.ts` (Note: `tsx` is used for dev, but `server.ts` is compatible with Node.js directly if TS stripping is enabled, or use `npx tsx server.ts` in production).
