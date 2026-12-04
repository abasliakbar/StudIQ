# Unslop Audit — StudIQ Dashboard

## Product Context
**Product:** StudIQ — Lightweight student productivity dashboard for subjects, tasks, calendar scheduling, and daily study activity.
**Current State:** Dark-themed React/TypeScript app with Tailwind CSS v4, Lucide icons.

---

## Audit Findings

### Surfaces and Color
| Sign | Location | Fix |
|------|----------|-----|
| Multiple accent colors on stat cards (indigo, emerald, sky, amber) — each card has its own colored icon background/border | `DashboardView.tsx:61-98` StatCard components | One neutral surface ramp; single accent used sparingly (only primary action/selection). Keep semantic colors (emerald for complete, rose for overdue) only where they carry meaning. |
| Colored icon backgrounds on stat cards (`bg-indigo-500/10 border-indigo-500/20`, etc.) | `DashboardView.tsx:70, 77, 88, 97` | Remove colored backgrounds/borders; icons take text role color (secondary/muted) |
| Colored borders on heatmap legend cells (emerald gradient from level 1-4) | `ActivityHeatmap.tsx:17-23` LEVEL_CLASSES | Use neutral ramp steps for levels; one accent only on "today" or selected cell |
| Heatmap uses emerald hue gradient across 5 levels — multiple hues in chrome | `ActivityHeatmap.tsx:17-23` | Single hue (neutral) with opacity/brightness steps; accent only on current day |
| Multiple colored focus rings (indigo on selected, gray on today) | `ActivityHeatmap.tsx:174-182` | One accent ring for selection; today gets subtle neutral ring |
| Sparkle icon in logo/nav (Sparkles from Lucide) — reads as AI branding | `AppShell.tsx:77, 155` | Replace with a simple flat glyph from the product's world (book, calendar, check) or wordmark alone |

### Type
| Sign | Location | Fix |
|------|----------|-----|
| `tracking-tight` on headline and stat values | `DashboardView.tsx:113`, `StatCard.tsx:28`, `AppShell.tsx:158` | Remove negative tracking on small text; use normal or slightly open |
| Stat values use `text-2xl font-semibold tracking-tight` — weight 600 for numbers | `StatCard.tsx:28` | Use weight 400-500, size for hierarchy; tabular-nums already good |
| "Student Workspace" label in sidebar — uppercase-ish feel with small size | `AppShell.tsx:83` | Sentence case: "Student workspace" |
| Nav items use `font-medium` (500) — okay but could be 400 for quieter chrome | `AppShell.tsx:109` | Weight 400 for nav, 500 only for active |
| Section headings use `text-sm font-semibold` — consistent but could be quieter | `DashboardView.tsx:113, 167, ActivityHeatmap.tsx:80` | `text-sm font-medium` (500) or 400 with size/color for hierarchy |

### Icons
| Sign | Location | Fix |
|------|----------|-----|
| Sparkles icon used as logo mark (reads as AI sparkle) | `AppShell.tsx:77, 155` | Replace with simple flat glyph: book, calendar, or checkmark in one solid color |
| Icons in stat cards have colored backgrounds (4 different accent colors) | `DashboardView.tsx:70, 77, 88, 97` | Icons take text role color (muted/secondary), no colored backgrounds |
| Icon sizes vary: h-3.5 (stat cards), h-4 (nav), h-3.5 (task actions), h-5 (empty state) | Multiple files | Standardize: 16px (h-4) for UI icons, 18px for larger decorative; 1.5 stroke |
| Heatmap legend uses colored squares as "icons" with emerald gradient | `ActivityHeatmap.tsx:94-99` | Neutral squares with opacity steps; label "Less/More" is good |

### Spacing
| Sign | Location | Fix |
|------|----------|-----|
| `h-[13px]`, `w-[13px]`, `gap-[3px]` in heatmap — arbitrary 3px and 13px not on 4px scale | `ActivityHeatmap.tsx:111, 130, 134, 142, 149, 164, 174` | Use 12px (3*4) cells with 4px (gap-1) gaps; or 16px cells with 4px gaps |
| `text-[10px]`, `leading-[13px]` — arbitrary sizes | `ActivityHeatmap.tsx:117, 130` | Use token scale: text-xs (12px) with normal leading |
| `h-4 w-4` for day label cells but `h-[13px] w-[13px]` for heatmap cells — inconsistent | `ActivityHeatmap.tsx:134 vs 149` | Unify to same cell size |
| `py-10` on EmptyState — 40px, not multiple of 4? Actually 40 is 10*4, okay | `EmptyState.tsx:19` | OK (40 = 10*4) |
| `rounded-[3px]` on heatmap cells — 3px not on 4px scale | `ActivityHeatmap.tsx:97, 174` | Use `rounded-[4px]` or `rounded-sm` (4px) |
| Sidebar nav: `space-y-1` (4px) between items, but section label `py-1` (4px) above — tight | `AppShell.tsx:98, 132` | Increase gap between section and items to 8-12px (gap-2 or gap-3) |

### Copy
| Sign | Location | Fix |
|------|----------|-----|
| "Student Workspace" — generic tagline, could fit any product | `AppShell.tsx:83` | More specific: "Your study command center" or remove |
| "Study Activity" — generic section title | `ActivityHeatmap.tsx:81` | "12-month activity" or "Activity (12 months)" |
| "Nothing due today or overdue" / "All clear for today" — slightly casual | `DashboardView.tsx:118, 138` | "No tasks due today or overdue" / "No tasks scheduled for today" |
| "Finished tasks will appear here" — passive | `DashboardView.tsx:172` | "Completed tasks appear here" |
| "Check off any task when you finish studying to log progress and build your streak." — wordy | `DashboardView.tsx:193` | "Complete a task to log progress and build your streak." |
| Helper text on Total Completed: "No tasks recorded yet" — okay but could be quieter | `DashboardView.tsx:85` | Keep, it's specific |

### Components
| Sign | Location | Fix |
|------|----------|-----|
| Stat cards: equal width, equal layout, each with icon in colored box — reads as template | `DashboardView.tsx:60-99` | Vary widths: 3 compact stats + 1 wider, or make streak card distinct |
| Heatmap: GitHub-style but legend uses colored gradient (emerald) — multiple hues in chrome | `ActivityHeatmap.tsx:17-23, 94-99` | Neutral ramp for levels; accent only on today/selected |
| EmptyState uses dashed border `border-dashed` — decorative | `EmptyState.tsx:19` | Solid hairline border |
| TaskRow: checkbox uses emerald bg when completed — colored surface in list | `TaskRow.tsx:40-43` | Keep semantic (emerald = complete) but as subtle accent, not full bg |
| TaskRow: overdue pill uses rose bg/border — colored surface | `TaskRow.tsx:75-78` | Keep semantic meaning but quieter: text color + subtle border |
| All cards use `rounded-xl` (12px) — same radius regardless of size | Multiple | Nested radius: inner = outer - padding (min 4px) |
| Buttons: `rounded-lg` (8px) on various sizes — inconsistent with card radius | Multiple | Control radius 8-10px, card 12-16px, panel 14-20px |

### Landing/Pages (Dashboard is an app screen, not landing)
| Sign | Location | Fix |
|------|----------|-----|
| Dashboard has no "hero" — it's an app screen, correctly structured | N/A | Keep app proportions: sidebar + fluid content, capped ~1440-1600 |
| First screen composed as whole — check for dead empty band | `DashboardView.tsx:58` `space-y-6` | Ensure content fills viewport or invites scroll |

### Visuals
| Sign | Location | Fix |
|------|----------|-----|
| No generated images (good — app screen doesn't need them) | N/A | Keep; moments come from product: heatmap, stat cards, task list |
| Heatmap is the main visual — could be the "one bright element" | `ActivityHeatmap.tsx` | Polish heatmap: neutral ramp, one accent on today, real data feel |
| Stat cards could hold a "moment" — e.g., streak card with a small rendered flame/object | `DashboardView.tsx:90-98` | Add a subtle rendered element to streak card (the "moment") |

### Motion
| Sign | Location | Fix |
|------|----------|-----|
| `transition-colors` on many elements — OK, named transitions | Multiple | Good; ensure no `transition-all` |
| `hover:border` on stat cards — surface change, OK | `StatCard.tsx:19` | Good |
| `hover:scale` or `animate-pulse` — none found | N/A | Good |
| View transition: `sf-fade-up` on view enter — single entrance, good | `index.css:143-156` | Keep; respects `prefers-reduced-motion` |
| Modal enter/exit animations — well done with display transition | `Modal.tsx` | Good |

### Template Check
| Sign | Location | Fix |
|------|----------|-----|
| Swap "StudIQ" for "Notion" — sidebar, stats, heatmap, task list would still fit | Whole dashboard | Push direction: copy says "student", visual = academic world (paper, ink, calendar), signature = study streak flame |
| Stat cards are generic "metric cards" — could be any dashboard | `DashboardView.tsx:60-99` | Make streak card distinct (the signature), others quieter |
| Heatmap is generic GitHub-style — could be any activity tracker | `ActivityHeatmap.tsx` | Style for academic world: paper-like, calendar paper texture, or keep clean but with academic tint |

---

## Summary: Heavy Slop Areas
1. **Color**: 4 different accent colors on stat cards + emerald gradient heatmap = too many hues in chrome
2. **Icons**: Sparkles logo reads as AI; stat card icons have colored backgrounds
3. **Type**: `tracking-tight` on small text; weights could be quieter
4. **Spacing**: Heatmap uses arbitrary 3px/13px values off 4px scale
5. **Components**: Template-looking equal stat cards; all same radius
6. **Template feel**: Generic dashboard that could be any product

## Light Slop Areas
- Copy is mostly good, specific to student use case
- Motion is restrained and purposeful
- No emoji in interface (good — uses Lucide)
- No fake data, no hype words
- Accessibility is well implemented

## Direction for Unslop

**Product:** A lightweight student productivity dashboard that helps students organize subjects, track daily tasks, and visualize study momentum over 12 months.

**Character:** `calm, exact, academic` — like a well-worn leather notebook and a precise mechanical pencil. Quiet confidence, not gamified.

**World:** `paper, ink, library desk, calendar grid` — the world of physical study materials. Neutrals tinted warm (graphite → warm gray). Accent from the world: indigo (ink) or amber (highlight marker).

**Moments:** 
1. **The heatmap** — the main visual, styled like a paper calendar grid with subtle ink marks. One accent (indigo) on today/selected day.
2. **The streak card** — the signature moment. A small rendered "flame" or "match" object beside the number, warm amber, suggesting a streak being lit.

**Signature:** **Study streak flame** — a small, crafted flame/match icon (not emoji, not glowing) that appears only on the streak stat card and in the sidebar. It's the one warm element in a cool ink world. Used consistently: sidebar streak, dashboard streak card, nowhere else.
