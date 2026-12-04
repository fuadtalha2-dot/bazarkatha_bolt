# Project memory

## Product intent & audience

- Vite + React (Node.js starter) app that includes an admin panel for product management (add, edit, delete).
- Admin panel uses email/password auth with self-service signup (`/admin/login` has a sign-up link) rather than pre-seeded admin accounts.
- User communicates in Bangla (Banglish); admin-facing copy appears to be localized in Bangla.

## Brand personality & voice

- Friendly, instructional tone in Bangla for user-facing/admin guidance.

## Visual design & UX direction

- Per `.bolt/prompt`: JSX with Tailwind CSS, React hooks, lucide-react for icons/logos; avoid installing extra UI/icon/theme packages unless needed.
- Auth flow pattern: dedicated login page with "Don't have an account? Sign up" link, credentials stored in the project database.
- Aesthetic should be polished and production-worthy, not cookie-cutter (per `.bolt/prompt`).

## Decisions, constraints & rationale

- Admin accounts are created by the user via signup UI; no credentials are provisioned by the assistant, and users must remember their own email/password.
- Basic password guidance given to the user: 8+ characters with numbers/symbols.

## Open questions & assumptions

- Assumed auth is database-backed (provider/service unspecified — Supabase, Firebase, custom backend not yet identified).
- Unknown whether multiple admin roles/permissions are needed.
- No confirmed details yet on product data model, public storefront, or deployment target.