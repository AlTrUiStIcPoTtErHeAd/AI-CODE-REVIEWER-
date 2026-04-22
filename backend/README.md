# 🤖 CodeSage AI: The Ultimate Developer's AI Sidekick

CodeSage AI is an advanced, production-grade backend system designed to revolutionize how developers review code, detect security vulnerabilities, and manage technical debt using state-of-the-art Generative AI.

---

## 🌟 Key Pillars

- **🧠 Intelligent Code Reviews**: Context-aware analysis using Gemini Pro + RAG (Vector Search).
- **🔒 Zero-Trust Security**: Automated scanning for secrets, PII, and common vulnerabilities.
- **⚡ Background Engine**: Scalable job processing with Inngest and Redis.
- **🤝 Enterprise Collaboration**: Team management, RBAC, and subscription-based scaling.
- **📄 Professional Exports**: Comprehensive PDF and CSV reporting for compliance and auditing.

---

## 🚀 Quick Start (Hackathon Strategy)

### 1. The 5-Minute Setup
```bash
# Install
npm install

# Database Setup
npx prisma db push

# Start (Dev Mode)
npm run dev
```

### 2. Required Keys (MVP Only)
| Variable | Purpose |
| :--- | :--- |
| `GEMINI_API_KEY` | Powers the review engine. |
| `DATABASE_URL` | PostgreSQL connection string. |
| `JWT_SECRET` | Handles user authentication. |

---

## 📂 Architecture Overview

### Folder Hierarchy
- `/src/api/`: REST endpoints organized by domain.
- `/src/services/`: Core business logic (AI, Sync, Exports).
- `/src/jobs/`: Background tasks (PR reviews, Indexing).
- `/src/utils/`: Shared helper functions (AST Parsers, JWT).
- `/prisma/`: Database schema and migration tracking.

### The Request Lifecycle
1. **Request** hits Express server.
2. **Middleware** validates JWT and Zod schema.
3. **Controller** delegates to a **Service**.
4. **Service** interacts with **Prisma** or external **API (Gemini/GitHub)**.
5. **Background Job** (Inngest) is triggered for long-running tasks.
6. **Socket.io** emits real-time progress to the client.

---

## 🧪 Testing & Quality

- **Unit Tests**: `npm test`
- **Linting**: `npm run lint`
- **Docs**: Access Swagger UI at `http://localhost:3000/api-docs`

---

## 🚢 Deployment

CodeSage AI is optimized for cloud platforms like **Railway** and **Render**.
- **Railway**: Uses `railway.json` for Nixpacks build.
- **Render**: Uses `render.yaml` for full-stack orchestration.

---

## 🛠 Project Roadmap

- [x] Phase 1-5: Core Engine & Security
- [x] Phase 6: GitHub Integration
- [x] Phase 7: Teams & Billing
- [x] Phase 8: RAG & Scaling
- [x] Phase 9: CI/CD & Production Docs
- [ ] Phase 10: Frontend Integration & Final Launch

---

Built with ❤️ for the next generation of software quality.
