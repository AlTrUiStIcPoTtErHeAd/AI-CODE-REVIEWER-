# 🧪 CodeSage AI: Postman & API Guide

## 📡 Essential Postman Collections

Create a environment called `CodeSage-Dev` with `baseUrl = http://localhost:3000`.

### 🔐 Authentication Flow
1. **Register**: `POST /api/auth/register`
   - Payload: `{ "email": "dev@example.com", "password": "pass", "name": "Dev" }`
2. **Login**: `POST /api/auth/login`
   - Responds with `accessToken`. Use this as **Bearer Token** for other requests.

### 📁 Repository Management
1. **Upload**: `POST /api/repositories/upload` (Multipart/form-data)
   - Field: `file` (zip)
   - Field: `name`
2. **Sync GitHub**: `POST /api/repositories/github/sync`
   - Payload: `{ "githubUrl": "..." }`

### 🤖 Review Generation
1. **Generate**: `POST /api/reviews/generate/:repoId`
   - Payload: `{ "mode": "FULL_SCAN" }`

### 📊 Analytics
1. **Dashboard**: `GET /api/analytics/dashboard`
2. **Export PDF**: `GET /api/analytics/review/:id/pdf`

---

## 🛠 Testing Guide

### Running Tests
```bash
# All tests
npm test

# Coverage
npm run test:coverage
```

### Manual API Testing
- Use the **Swagger UI** for an interactive playground:
  `http://localhost:3000/api-docs`
