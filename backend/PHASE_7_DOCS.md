# Phase 7: Analytics, Teams, Notifications, and Subscriptions

## 1. Analytics Dashboard
- Provides high-level metrics across security, quality, and AI dependency.
- Trend analysis for weekly and monthly review activity.
- Contributor performance tracking within teams.

## 2. Team Collaboration
- Users can create teams and invite members with roles (OWNER, ADMIN, MEMBER).
- RBAC is enforced for invitations and member removals.
- Invitations generate secure tokens valid for 7 days.

## 3. Notifications
- Centralized notification system for review completions, security alerts, and team events.
- REST API for fetching, marking as read, and deleting notifications.
- Integrated `createNotification` utility for use in other modules (e.g., Review Engine).

## 4. Subscriptions & Limits
- Three-tier plan system: FREE, PRO, ENTERPRISE.
- Hard limits on the number of reviews and repositories managed per user.
- Usage tracking in the `Subscription` model.
- Subscription check utility used during code review generation.

## 5. API Endpoints
- **Analytics:** `GET /api/analytics/dashboard`
- **Teams:** `POST /api/teams/create`, `POST /api/teams/:id/invite`
- **Notifications:** `GET /api/notifications`
- **Subscriptions:** `GET /api/subscriptions/current`
