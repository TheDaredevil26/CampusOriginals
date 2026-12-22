# Campus Originals

**Swiggy Food for Thought 2.0 — Prototype Submission**

Campus Originals is a full-stack web prototype where students design combo meals from partner restaurant menus under a ₹149 campus price cap, the campus votes on candidates, winning combos go live in the restaurant console, and creators earn ₹3 credit per order.

---

## Architecture

- **Frontend (`/client`):** React 18, Vite, TypeScript, Tailwind CSS, Framer Motion, Zustand, Recharts, Lucide icons.
- **Backend (`/server`):** Node.js, Express, TypeScript, `@modelcontextprotocol/sdk`, JSON file store (`server/data/store.json`) with Server-Sent Events (`/api/events`) for live cross-view updates.
- **Swiggy Food MCP Adapter:** `FoodProvider` interface with `McpFoodProvider` (4 s timeout, 10-min menu cache, streamable HTTP) and `MockFoodProvider` fallback so the UI works seamlessly offline or without live MCP credentials.

```
/client
  /src/components   glass, segmented, toggle, slider, meter, tray, toast, DemoBar
  /src/screens      student/, restaurant/, impact/, ComponentGallery
  /src/styles       tokens.css, glass.css
/server
  /providers        foodProvider.ts, mcpFoodProvider.ts, mockFoodProvider.ts
  /routes           combos.ts, cart.ts, orders.ts, impact.ts
  /fixtures         mcp_sample_responses.json
  seed.ts           store.ts, types.ts, index.ts
```

---

## Screens & Demo Flow

Use the floating **Demo Bar** at the top to switch between views, toggle **Split View** (phone + console side by side), check **MCP status** (`Live` or `Fallback`), or click **Reset demo** to restore the seed state.

1. **Student App** (`390 × 844` phone frame)
   - **Home:** Creator credit balance, vote closing countdown, partner outlets, and live combos.
   - **Build:** Outlet picker, Veg / Non-veg / Any filter, locked vs allowed items, combo rules (`1 Main`, `1+ Side/Drink`, max `4 items`), live semicircle `PriceMeter`, AI name suggestions, and delivery risk flags.
   - **Vote:** Hostel-filtered candidate feed with animated rank reordering and confetti when a combo enters the Top 3.
   - **Rank:** Combo leaderboard (by votes or orders) and Hostel League standings.
   - **Order:** MCP item-level cart bill comparison alongside the Campus Originals price, MCP coupons, payment options, safe demo-order mode, and creator credit confirmation.
   - **Me:** Creator earnings sparkline and badge shelf.

2. **Restaurant Console** (`1280 px` desktop)
   - **Combo Inbox:** Top-voted combos with calculated margin badges (`Healthy`, `Thin`, `Loss`) and Approve / Counter-offer / Reject actions.
   - **Partner Setup:** Toggle allowed menu items, set per-item food costs, minimum combo price, weekly cap, and Chain Mode.
   - **Demand & Prep:** Hourly demand forecast chart, daily batch prep units, and illustrative prep-time savings.

3. **Swiggy Impact View** (`1280 px` desktop)
   - Pilot simulation KPIs, unit economics waterfall, student adoption funnel, and multi-campus scale comparison.

---

## Getting Started

### Prerequisites
- Node.js 20+ (tested on v22.19.0)
- npm 10+

### Install & Run

```bash
# 1. Install root, server, and client dependencies
npm install
npm --prefix server install
npm --prefix client install

# 2. (Optional) Configure environment variables
cp .env.example .env

# 3. Start both API server (port 4000) and Vite client (port 5173)
npm run dev
```

Open `http://localhost:5173` in your browser.

### Production Build

```bash
npm run build
```

---

## Environment Variables (`.env.example`)

| Variable | Default | Description |
| --- | --- | --- |
| `PORT` | `4000` | Express API port |
| `FOOD_PROVIDER` | `mock` | `mock` for local seed/fixtures, `mcp` for Swiggy Food MCP |
| `SWIGGY_MCP_URL` | `https://mcp.swiggy.com/food` | Swiggy Food MCP streamable HTTP endpoint |
| `SWIGGY_MCP_TOKEN` | _(empty)_ | Server-side OAuth bearer token (never exposed to client) |
| `ALLOW_LIVE_ORDERS` | `false` | Safety flag; keeps live ordering disabled by default |
| `LLM_API_KEY` | _(empty)_ | Optional LLM key for AI name/risk features (falls back to static rules) |

---

## Simulated vs. Live Data

- **MCP-backed (with automatic mock fallback):** Partner restaurant search, menus, item-level cart calculation, coupons, and payment options.
- **Seeded / Pilot simulation:** Votes, creator credits, hourly demand curves, unit economics constants (`22%` commission, `₹7` packaging, `₹32` delivery, `₹3` creator credit capped at `₹300/week`), and multi-campus projections (all labelled `Illustrative` or `Pilot simulation` in the UI).
