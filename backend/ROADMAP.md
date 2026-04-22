# 🚀 CodeSage AI: Roadmap & Hackathon Plan

## 🗓 3-Day Hackathon Sprint

### Day 1: The Core Foundation
- [x] Database Schema (Prisma).
- [x] Auth Engine (JWT).
- [x] Basic Review Logic (Gemini API Integration).
- [x] Security Scanner (Regex-based).

### Day 2: Scaling & Automation
- [x] GitHub OAuth Integration.
- [x] Background Jobs (Inngest) for PRs.
- [x] RAG System (OpenAI + Pinecone).
- [x] File Syncing (Local/ZIP/Git).

### Day 3: Polishing & Production
- [x] Analytics & Dashboards.
- [x] Teams & Collaboration.
- [x] Exports (PDF/CSV).
- [x] CI/CD & Deployment.

---

## 🗺 Future Roadmap

### Short Term (MVP)
1. **Frontend**: Build the React dashboard.
2. **VS Code Extension**: Direct PR reviews from the IDE.
3. **Email Notifications**: Integration with Resend.

### Mid Term (Growth)
1. **Custom AI Training**: Fine-tune models on specific company coding standards.
2. **Slack/Discord**: Real-time alert bots.
3. **Advanced Billing**: Metered billing for AI usage via Polar.

### Long Term (Enterprise)
1. **On-Premise Deployment**: Self-hosted Docker orchestration for high-security firms.
2. **Multi-Model Support**: Switch between Gemini, GPT-4, and Claude.

---

## 💡 MVP Priority Guide

| Feature | Priority | Why? |
| :--- | :--- | :--- |
| **AI Reviews** | 🔥 Critical | It's the core value proposition. |
| **Auth** | 🔥 Critical | Required for user data isolation. |
| **Security Scan** | ✅ High | Essential for code safety. |
| **Teams** | 🟡 Medium | Nice for groups, can be added post-MVP. |
| **Billing** | 🟡 Medium | Only needed for scaling. |
| **RAG** | 🟡 Medium | Complex setup, high value but not day-1. |

---

## 🛠 Commit & Branching Strategy

- **Main**: Stable production code.
- **Develop**: Ongoing integration for the next release.
- **Feature/feature-name**: Individual features (e.g., `feature/rag-indexing`).

### Commit Convention
`type(scope): message`
- `feat`: New feature.
- `fix`: Bug fix.
- `docs`: Documentation updates.
- `refactor`: Code cleanup.
