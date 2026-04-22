# Loading / Error / Empty State Audit

## Loading

- Added skeleton/pulse placeholders in key dashboard pages:
  - `dashboard`
  - `repositories`
  - `analytics`
  - `pull-requests`
  - `team`
  - `billing`

## Error

- Added retry buttons for major query pages.
- Mutation failures surface with toast notifications (`sonner`).

## Empty

- History/pull-request/repository pages show empty-state messaging when arrays are empty.
- Notifications safely handle empty list rendering.
