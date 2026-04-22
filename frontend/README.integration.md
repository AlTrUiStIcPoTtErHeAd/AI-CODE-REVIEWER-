# CodeSage Frontend Integration

This frontend is integrated with the backend API at `http://localhost:5000`.

## Environment

Copy `.env.example` to `.env.local`:

```bash
cp .env.example .env.local
```

Required keys:

- `NEXT_PUBLIC_API_URL`
- `NEXT_PUBLIC_SOCKET_URL`

## Architecture

- **API layer**: `src/lib/api/*`
- **Axios interceptors**: `src/lib/api/axios.ts`
- **React Query hooks**: `src/hooks/api/*`
- **Zustand stores**: `src/stores/*`
- **Socket.io client**: `src/lib/socket.ts`
- **Realtime bindings**: `src/hooks/useRealtime.ts`
- **Auth/session bootstrap**: `components/auth-bootstrap.tsx`
- **Route guard**: `components/auth-guard.tsx` + `middleware.ts`

## Route Protection Audit

Protected by `middleware.ts` matcher (`/dashboard/:path*`) and client auth bootstrap:

- `/dashboard`
- `/dashboard/review`
- `/dashboard/history`
- `/dashboard/repositories`
- `/dashboard/pull-requests`
- `/dashboard/analytics`
- `/dashboard/team`
- `/dashboard/settings`
- `/dashboard/billing`
- `/dashboard/subscriptions`
- `/dashboard/ai-detection`
- `/dashboard/security`

## Loading/Error/Empty States Audit

- Dashboard pages have skeleton loading blocks and retry buttons where queries fail.
- Query-backed pages handle empty arrays (`history`, `pull-requests`, `repositories`) with fallback UI.
- Header notifications handle empty lists and refresh via query invalidation.
- Review workspace keeps existing UX and shows toasts on API errors.

## Responsive Audit

Verified existing layout classes remain intact:

- Header/filters preserve `sm`, `md`, `lg` grid breakpoints.
- Dashboard cards/charts keep original responsive container structure.
- Team/billing/settings maintain existing mobile-first stacking.
- No design-system class names were renamed or removed.

## Missing Backend Endpoints (TODO)

Currently adapted on frontend with TODO markers:

- `GET /api/github/repos`
- `GET /api/github/pull-requests/:repoId`
- `GET /api/analytics/repository/:id`
- Team invite acceptance endpoints (`accept/decline invite token`)

## Validation

Commands used:

- `npm run build` (passes)
- `npm run lint` (passes with non-blocking image optimization warnings in untouched legacy pages)

## Final Integration Summary

- Removed `lib/mock-data.ts` usage from integrated pages and deleted the file.
- Migrated dashboard/auth/review/repositories/analytics/history/team/billing/settings to API-backed flows.
- Added auth persistence, token refresh, route protection, and real-time notification update plumbing.
- Added integration and audit documentation for maintainability and handoff.
