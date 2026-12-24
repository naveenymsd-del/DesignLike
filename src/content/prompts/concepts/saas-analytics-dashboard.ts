import type { PromptEntry } from "@/types/catalog";

export const saasAnalyticsDashboard: PromptEntry = {
  slug: "saas-analytics-dashboard",
  title: "SaaS analytics dashboard",
  summary: "Build a dense, calm analytics dashboard with KPI tiles, an accessible time-series chart, a sortable table and real loading, empty and error states.",
  category: "prompts",
  style: ["Data-dense", "Minimal", "Product UI"],
  industry: ["SaaS", "B2B"],
  targetTools: ["Claude Code", "Cursor", "Codex", "v0"],
  stack: ["Next.js", "React", "TypeScript", "Tailwind CSS"],
  difficulty: "advanced",
  tier: "premium",
  price: { amountMinor: 700, currency: "USD" },
  instructions:
    "Paste into Claude Code, Cursor or Codex inside a Next.js project. Replace the metric names under Project context with your own product's metrics if you have them. The prompt asks for a typed data layer with a mock adapter, so you can swap in your real API later without touching the UI.",
  expectedOutput:
    "A working dashboard route with a sidebar shell, date-range control, four KPI tiles with sparklines, a hand-built SVG line chart with an accessible data-table fallback, a sortable and paginated accounts table, and complete loading, empty and error states, all backed by a typed data adapter.",
  sections: [
    {
      heading: "Role",
      body: `You are a senior product designer and frontend engineer who builds analytics interfaces people open every morning. You care about scan-ability, honest charts and fast perceived performance more than decoration.`,
    },
    {
      heading: "Objective",
      body: `Build the overview screen of a B2B SaaS analytics product. A head of growth should be able to answer three questions within ten seconds: Are we growing this period? Where did it change? Which accounts need attention? Everything on the screen should serve one of those questions.`,
    },
    {
      heading: "Project context",
      body: `Product: a subscription analytics tool for software companies.
Primary user: a growth or revenue lead, on a 1440px laptop, sometimes on a tablet in meetings.
Metrics for the KPI row: Monthly recurring revenue (currency), Net revenue retention (percent), Active accounts (count), Trial-to-paid conversion (percent).
Main chart: MRR over time with a comparison to the previous period.
Table: accounts with columns Account, Plan, MRR, Change (period over period), Seats used, Health (Healthy, Watch, At risk), Last active.

All numbers must come from a mock adapter that generates deterministic data from a seed. Label the screen "Example data" in the header while the mock adapter is in use, so nobody mistakes it for real figures.`,
    },
    {
      heading: "Visual direction",
      body: `Calm, neutral and precise. Light theme first with a dark theme option. Surfaces: page #F6F7F9, panels #FFFFFF with a 1px #E3E6EB border and no heavy shadows. Text #12151C primary, #5A6170 secondary. A single data accent #3B5BDB for the current period, #A5B1C2 for the comparison period, and status colours success #11845B, warning #B26A00, danger #C2362B, always paired with icons and text labels. Density: comfortable by default with a compact toggle that reduces row height from 52px to 40px.`,
    },
    {
      heading: "Layout & page structure",
      body: `- App shell: a 240px left sidebar (logo, primary navigation of six items, workspace switcher at the bottom) collapsing to a 64px icon rail at 1024px to 1279px and to a top bar with a menu button below 1024px.
- Header row: page title "Overview", the "Example data" badge, a date-range segmented control (7 days, 30 days, 90 days, 12 months, Custom), a compare toggle, and an Export CSV button.
- KPI row: four tiles in a 4-column grid (2 by 2 below 1024px, stacked below 640px).
- Chart panel: full width, 320px tall at desktop, with legend, period summary and a "View as table" toggle.
- Two-column row below: accounts table (two thirds) and a "Biggest movers" list (one third) showing the five largest increases and decreases.
Use a 12-column grid with 24px gutters and 32px outer padding at desktop.`,
    },
    {
      heading: "Components",
      body: `KPI tile: label (14px, secondary), value (28px, tabular numerals), delta chip (arrow icon plus signed percentage plus the words "vs previous period"), and a 32px-tall sparkline. Deltas use colour plus an arrow plus a sign. Hover or focus shows the exact previous value.

Line chart: hand-built SVG, no chart library. Y-axis with 4 to 5 nicely rounded ticks, X-axis labels thinned to avoid overlap, current series as a 2px line with a 10% area fill, comparison as a 1.5px dashed line. A crosshair tooltip on pointer and keyboard: the chart is focusable, Left and Right arrows move between points, and the tooltip content is mirrored in an aria-live region.

Data table: sortable column headers (buttons with aria-sort), pagination of 10 rows with "Showing 11–20 of 184", row hover, health shown as icon plus word, numeric columns right-aligned, a sticky header within the panel. Clicking an account name links to a detail route placeholder.

Segmented control, compare toggle (a switch with a visible label), Export CSV (generates a CSV of the current table view client-side), density toggle.`,
    },
    {
      heading: "Typography system",
      body: `UI sans (Inter or system stack). Sizes: 12px/16px for axis labels and captions, 14px/20px for table and body, 16px/24px for panel titles at weight 600, 28px/32px for KPI values at weight 600, 24px/32px for the page title. All numbers use tabular-nums. Never truncate a number; truncate names with an ellipsis and a title attribute.`,
    },
    {
      heading: "Interaction",
      body: `- Changing the date range updates all panels together; show skeletons only on panels whose data is loading, never a full-page spinner.
- Use optimistic UI for the density toggle and persist it in localStorage.
- URL state: the date range, compare flag, sort column and page are reflected in search params so a view can be shared.
- Empty state for the table: an illustration-free message "No accounts match this period" with a button to reset the range.
- Error state per panel: what happened ("We couldn't load revenue for this range") plus a Retry button; other panels stay usable.`,
    },
    {
      heading: "Animation sequence",
      body: `- Initial load: skeleton blocks shimmer at 1400ms per cycle; replace with content using a 160ms opacity fade, no movement.
- Chart line draws on first render using stroke-dashoffset over 600ms cubic-bezier(0.2, 0.8, 0.2, 1); subsequent range changes cross-fade over 200ms instead of redrawing.
- Tooltip follows the crosshair with no easing (immediate), appears with a 100ms fade.
- Under prefers-reduced-motion: no shimmer (static skeleton), no line draw.`,
    },
    {
      heading: "Responsive behaviour",
      body: `- 1440px and above: full layout as described.
- 1024px to 1439px: icon rail sidebar, KPI row stays 4 columns, table and movers stack.
- 640px to 1023px: top bar navigation, KPI 2 by 2, chart 240px tall, table scrolls horizontally inside its panel with the account column sticky.
- Below 640px: KPIs stacked, chart shows the last 12 points only with a "Show all" control, the table becomes a list of cards (account, MRR, change, health).`,
    },
    {
      heading: "Accessibility",
      body: `- The chart has a role="img" wrapper with a generated summary ("MRR rose 8.2% from 41,200 to 44,580 over 30 days") and the "View as table" alternative.
- Table headers are th with scope, sort state announced.
- All status uses icon plus text. Colour contrast 4.5:1 for text, 3:1 for chart lines against the panel.
- Focus visible on every control, logical tab order (header controls, KPIs, chart, table, movers).`,
    },
    {
      heading: "Technology & implementation constraints",
      body: `- Next.js App Router, React, TypeScript strict, Tailwind. No chart or table libraries; write a small scale and tick helper.
- Data layer: an AnalyticsAdapter interface with getKpis(range), getSeries(range), getAccounts(range, sort, page). Provide a mockAdapter seeded with a fixed number so output is deterministic and testable.
- Format numbers with Intl.NumberFormat (currency, percent, compact) in one formatting module.
- No layout shift: reserve heights for KPI values and the chart.`,
    },
    {
      heading: "Expected deliverables",
      body: `1. The dashboard route and shell layout.
2. Components: KpiTile, Sparkline, LineChart, DataTable, SegmentedControl, MoversList, PanelState (loading, empty, error).
3. lib/analytics with the adapter interface, mock adapter and formatters.
4. Unit tests for the tick helper and formatters.
5. A short README section explaining how to connect a real API.`,
    },
    {
      heading: "Acceptance criteria",
      body: `- The three user questions can be answered without scrolling at 1440 by 900.
- The chart is fully usable by keyboard and has a table alternative.
- Changing the range updates the URL and survives a reload.
- Each panel can independently show loading, empty and error states (add a query param such as ?simulate=error to demonstrate).
- The "Example data" badge is visible whenever the mock adapter is active.
- No TypeScript errors, no console warnings, Lighthouse accessibility score of 100 on the route.`,
    },
  ],
  poster: "saas-analytics-dashboard",
  version: 1,
  updatedAt: "2026-12-09T09:00:00.000Z",
};
