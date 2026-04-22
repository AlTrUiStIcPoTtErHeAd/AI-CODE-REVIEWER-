# Route Protection Audit

## Mechanisms

- Edge guard: `middleware.ts`
- Client/session guard: `components/auth-bootstrap.tsx`, `components/auth-guard.tsx`

## Protected Surface

All `/dashboard/*` routes are protected.

## Notes

- Middleware checks `accessToken` cookie.
- Client guard handles persisted-session fallback and redirect to `/login`.
