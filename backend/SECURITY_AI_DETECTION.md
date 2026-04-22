# CodeSage AI Security & AI Detection - Technical Overview

## 1. Security Scanner
The security scanner uses a multi-layered detection approach:
- **Regex Heuristics:** Fast scanning for hardcoded secrets, SQL injection patterns, and dangerous DOM APIs (innerHTML).
- **Control Flow Logic:** Analyzes how variables are used in database queries.
- **Scoring:** The security score starts at 100 and is reduced based on the severity and count of findings.
  - **CRITICAL:** -30 (e.g., Hardcoded AWS keys)
  - **HIGH:** -15 (e.g., SQL Injection)
  - **MEDIUM:** -5 (e.g., Outdated patterns)

## 2. AI Dependency Detection
Detects code that exhibits markers of Large Language Model generation.
- **Pattern Recognition:** Detects generic LLM-style comments like "This function handles..." or "Helper function to...".
- **Naming Consistency:** Scans for unusually perfect variable naming or repetitive logical structures common in AI outputs.
- **Classification Categories:**
  - **Mostly Human Written:** < 20% AI markers.
  - **Human with AI Assistance:** 20-40% AI markers.
  - **Balanced Human + AI:** 40-60% AI markers.
  - **High AI Dependency:** 60-80% AI markers.
  - **Fully AI Generated Pattern Detected:** > 80% AI markers.

## 3. How to Test
### Security Scan
`POST /api/security/scan`
```json
{
  "code": "const secret = 'sk_test_51Mz...'; db.query(`SELECT * FROM users WHERE id = ${id}`)"
}
```

### AI Detection
`POST /api/ai-detection/analyze`
```json
{
  "code": "// This function handles the user login flow\nfunction login(email) { ... }"
}
```
