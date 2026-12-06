# Product: StudIQ

**Platform:** web
**Primary mode:** Operate
**Canonical repository:** /home/akbar/Desktop/study-web-applications

---

## One-sentence pitch

Lightweight student productivity dashboard for subjects, tasks, calendar scheduling, and daily study activity.

---

## Core features (Operate mode)

| Feature | Description | Primary user goal |
|---------|-------------|-------------------|
| Dashboard | Stats summary (due today, completed today, total completed, study streak), 12-month activity heatmap, today's tasks, recent completed tasks | Scan daily focus and momentum at a glance |
| Tasks | Full task list with search, status filter (all/active/completed), subject filter, inline edit/delete/toggle, sort by due date and completion | Organize and act on all study tasks |
| Calendar | Monthly grid with task indicators, day selection shows agenda, quick add for selected date, navigation to today | Schedule deadlines and review upcoming study days |
| Subjects | Color-coded subject cards with active/completed counts, create/edit/delete, color presets + custom picker | Manage courses and filter tasks by topic |

---

## User tasks (Operate)

1. **Capture a task** — Add title, optional subject, due date, notes in <30s
2. **Complete a task** — One click/tap to toggle; streak updates instantly
3. **Review today** — Dashboard shows overdue + due today + streak at top
4. **Plan the week** — Calendar view shows density at a glance; tap a day to see agenda
5. **Filter by subject** — Tasks and Calendar both respect subject filter
6. **Maintain streak** — Complete at least one task per day; streak rolls over at midnight local
7. **Persist securely** — Authenticated study data is stored in Supabase and loads on every signed-in device

---

## Constraints & invariants

- **Single-page app** — React client with Supabase Auth and account-scoped database access
- **Supabase is the source of truth** — RLS isolates each account's study data
- **Build-time config** — Vite + React + Tailwind CSS v4 + TypeScript; Supabase URL and publishable key supplied via environment
- **Dark + Light mode** — System preference via `prefers-color-scheme`
- **Responsive** — Mobile (bottom nav), tablet, desktop (sidebar)
- **Accessible** — WCAG AA contrast, focus-visible, keyboard operable, reduced motion respected
- **React 19** — Modern hooks, concurrent features available
- **Tailwind CSS v4** — CSS-first config via `@import "tailwindcss"` + CSS variables

---

## Visual identity (post-retheme)

- **Style:** Minimalism & Swiss Style — grid-based, rational, typographic
- **Accent:** Indigo (600 light / 400 dark)
- **Typography:** Inter (system fallback stack)
- **Spacing:** 4px baseline grid
- **Radius:** 4–16px scale
- **Shadows:** Subtle elevations (0.05–0.1 alpha)
- **Subject colors:** User-chosen from 8 presets or custom picker (stored per subject)

---

## Non-goals

- Collaboration, sharing, comments
- Collaboration, sharing, comments
- Rich text, attachments, reminders
- Pomodoro timer, time tracking
- Analytics beyond the 12-month heatmap
- Offline-first persistence

---

## Success criteria (Operate)

- Time to first task < 15s on cold load
- Zero layout shift on navigation
- All interactive targets ≥ 44×44px (mobile)
- Focus order matches visual order
- No console errors in production build
- Lighthouse Performance ≥ 90, Accessibility ≥ 95
