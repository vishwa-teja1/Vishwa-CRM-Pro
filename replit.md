# Vishwa CRM Pro

A full-stack enterprise CRM for Vishwa Industries — precision-engineered for manufacturing BDA (Business Development Associate) teams to manage leads, clients, tasks, employees, and analytics.

## Run & Operate

- `pnpm --filter @workspace/api-server run dev` — run the API server (port 8080)
- `pnpm --filter @workspace/vishwa-crm run dev` — run the frontend (Vite)
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from the OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- `pnpm --filter @workspace/scripts run seed` — seed database with sample data
- Required env: `DATABASE_URL`, `SESSION_SECRET`

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- Frontend: React 19 + Vite, Wouter (routing), Framer Motion, Recharts, shadcn/ui
- API: Express 5 + JWT auth (jsonwebtoken + bcryptjs)
- DB: PostgreSQL + Drizzle ORM
- Validation: Zod (`zod/v4`), `drizzle-zod`
- API codegen: Orval (from OpenAPI spec → React Query hooks + Zod schemas)
- Theme: Industrial Amber (#FF6600) + dark steel sidebar
- Build: esbuild (CJS bundle)

## Where things live

| Path | Description |
|------|-------------|
| `lib/api-spec/openapi.yaml` | OpenAPI spec — source of truth for API contracts |
| `lib/db/src/schema/` | Drizzle ORM table definitions (users, leads, clients, employees, tasks, notifications, communications) |
| `lib/api-client-react/src/generated/` | Orval-generated React Query hooks |
| `lib/api-zod/src/generated/` | Orval-generated Zod validation schemas |
| `artifacts/api-server/src/routes/` | Express route handlers |
| `artifacts/api-server/src/middlewares/auth.ts` | JWT Bearer token middleware |
| `artifacts/vishwa-crm/src/pages/` | All page components |
| `artifacts/vishwa-crm/src/hooks/use-auth.tsx` | Auth context (token → localStorage) |
| `artifacts/vishwa-crm/src/components/layout.tsx` | Sidebar + topbar dashboard shell |
| `artifacts/vishwa-crm/src/index.css` | Theme CSS variables (amber primary, dark sidebar) |
| `scripts/src/seed.ts` | Database seed script |

## Architecture decisions

- **Contract-first API**: OpenAPI spec drives code generation for both client hooks and server-side Zod validators. Any API change goes in `openapi.yaml` first, then `codegen` is rerun.
- **JWT in localStorage**: Using `setAuthTokenGetter` from the custom-fetch module to attach `Authorization: Bearer` headers automatically to every API request.
- **Drizzle ORM**: Schema-as-code approach. Tables export both the Drizzle table object and Zod insert schemas. Run `drizzle-kit push` after schema changes in dev.
- **Dark sidebar always**: Sidebar stays dark regardless of light/dark mode toggle to maintain industrial branding identity.
- **Shared lib/ packages**: `@workspace/db`, `@workspace/api-client-react`, `@workspace/api-zod` are composite libs. Rebuild with `pnpm run typecheck:libs` after modifying them.

## Product

- **Landing page** — Public marketing page with hero, about, services, team, testimonials, CTA, footer
- **Auth** — Login/Register with JWT, demo creds: `admin@vishwa.com` / `admin123`
- **Dashboard** — KPI cards (leads, clients, revenue, conversion rate), area chart (sales trend), pipeline overview, recent activity feed
- **Leads** — Table + Kanban board views, CRUD, filter by status/search, deal value tracking
- **Clients** — Card grid view, CRUD, communication history (email/call/meeting/note log), revenue & pending payment tracking
- **Tasks** — Full Kanban board (Todo → In Progress → Review → Done), priority levels, due dates, inline move
- **Employees** — Performance cards with progress bars, leaderboard with rankings, sales target achievement
- **Analytics** — Revenue vs target area chart, top clients pie chart, conversion trend line chart, source conversion bar chart, team performance table
- **Settings** — Profile editing, dark/light mode toggle, notification preferences, password change, sign out

## User preferences

- Industrial amber (#FF6600) brand color throughout
- Dark sidebar always visible on desktop
- Manufacturing/BDA domain vocabulary
- Indian Rupee (₹) formatting for all currency values

## Gotchas

- After modifying `lib/db/src/schema/` files, run `pnpm run typecheck:libs` to rebuild declarations, then `pnpm --filter @workspace/db run push` to sync DB
- After modifying `lib/api-spec/openapi.yaml`, run `pnpm --filter @workspace/api-spec run codegen` to regenerate hooks/schemas
- Do not run `pnpm dev` at workspace root — use `restart_workflow` or the individual filter commands
- The api-server runs on port 8080, routed via shared proxy at `/api`

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details
