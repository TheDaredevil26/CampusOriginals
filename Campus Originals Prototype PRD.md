# Campus Originals: Prototype PRD

Swiggy Food for Thought 2.0 · Prototype submission (30% weightage) · Version 1.0 · December 2026

## 1. Overview

### 1.1 Purpose

Build a web app that brings the Campus Originals business case to life in a 2 to 3 minute video walkthrough. Students design combo meals from a partner restaurant’s menu under a price cap, the campus votes, winners go live, and creators earn credit. The prototype must show the same idea as the business case, not a separate one.

### 1.2 What the judges look for

| Criterion | How the prototype answers it |
| --- | --- |
| Problem-solution fit | Student builder with a price cap, plus a partner view showing why concentrated demand lowers cost |
| Core user journey | Build, vote, win, order, earn, shown end to end in one session |
| Swiggy MCP usage | Real restaurant search, menus, cart, coupons and payment options pulled through the Swiggy Food MCP |
| Feasibility | Working flows on a small backend, with honest notes on what is simulated |

### 1.3 Principles

1. **One story, three lenses.** The same combo is seen by the student, the restaurant and Swiggy.
2. **Real where it counts.** Menus and cart come from MCP. Votes, rewards and forecasts are seeded or simulated.
3. **Demo-first.** Every screen must look finished at video resolution. Edge cases come last.
4. **Fail safe.** If MCP is unreachable, the app falls back to local menu data without changing the UI.

### 1.4 Scope

| In scope | Out of scope |
| --- | --- |
| Student app, restaurant console, Swiggy impact view | Real authentication for many users |
| Combo builder with live price meter | Real payments or real orders by default |
| Voting, leaderboard, creator credit | Production database, scaling, security hardening |
| MCP-backed menus and cart | Native mobile apps |
| AI-assisted names and risk flags (with fallback) | Delivery partner app |

## 2. Users and demo story

| Persona | Goal | Screen |
| --- | --- | --- |
| Aarav, hostel student | A filling meal under ₹149 that feels made for him | Student app |
| Meera, outlet manager | More orders on a few items, with margin protected | Restaurant console |
| Swiggy campus lead | Proof of frequency, retention and contribution per order | Impact view |

**Demo story:** Aarav builds “Deadline Night”, friends vote it into the top three, Meera sees it approved with margin and expected demand, Aarav orders one, his creator credit rises, and the impact view shows what that did to orders per student.

## 3. Design direction

The interface must look industry grade: Swiggy’s warm orange identity, glass surfaces over soft gradients, tactile controls and smooth motion. It is a design reference, not a copy of Swiggy’s app. Use no Swiggy logo files and call the product Campus Originals.

### 3.1 Design tokens

| Token | Value | Use |
| --- | --- | --- |
| `--orange-500` | `#FC8019` | Primary actions, highlights |
| `--orange-600` | `#E8680A` | Pressed state, gradients |
| `--orange-100` | `#FFF1E5` | Tinted backgrounds |
| `--coral-500` | `#FF5E62` | Gradient partner, urgency |
| `--ink-900` | `#1B1E2B` | Primary text, dark panels |
| `--ink-500` | `#686B78` | Secondary text |
| `--veg` / `--nonveg` | `#0F8A3C` / `#E43B4F` | Dietary marks |
| `--success` | `#1BA672` | Margin healthy, approved |
| `--warning` | `#F5A524` | Margin thin |
| `--bg-base` | `#FFF7F0` | App background |

**Type:** Plus Jakarta Sans for body and Sora for headings and numbers, both from Google Fonts. Use tabular numbers for prices.

**Spacing and radius:** 4 px grid. Radius 12 for chips, 20 for cards, 28 for sheets, 999 for pills.

### 3.2 Glassmorphism spec

- **Background:** layered mesh of three blurred radial gradients (orange, peach, soft violet) over `--bg-base`, slowly drifting (30 s loop, transform only).
- **Glass card:** `background: rgba(255,255,255,0.55)`, `backdrop-filter: blur(20px) saturate(160%)`, `border: 1px solid rgba(255,255,255,0.7)`, `box-shadow: 0 8px 32px rgba(252,128,25,0.14), inset 0 1px 0 rgba(255,255,255,0.8)`.
- **Dark glass** (hero, price meter): `rgba(27,30,43,0.72)` with blur 24 px and a 1 px `rgba(255,255,255,0.12)` border.
- **Elevation:** three levels, card, raised and floating, with soft layered shadows tinted orange.
- **Fallback:** where `backdrop-filter` is unsupported, use opaque `rgba(255,255,255,0.92)`.
- **Legibility:** body text on glass must keep a 4.5:1 contrast ratio. Test against the busiest part of the background.

### 3.3 Components

| Component | Behaviour |
| --- | --- |
| Sliding segmented control | Pill thumb glides between options with a spring animation (shared layout). Used for the role switcher and Veg / Non-veg / Any |
| Toggle switch | 52 x 30 px, thumb slides with spring, track fades grey to orange |
| Price-cap slider | Custom track with orange fill, glass thumb, haptic-style tick marks every ₹10 |
| Price meter | Semicircle gauge showing combo price against cap; turns green under cap, amber near it, red over |
| Item tiles | Glass tiles with food image, veg mark, price; tap adds with a small bounce and a floating “+₹” chip |
| Combo tray | Bottom sheet that rises as items are added, with drag handle and live total |
| Vote button | Heart-shaped pill; count rolls like an odometer; burst of orange particles on tap |
| Leaderboard | Rows with animated bars that grow on enter; top three with medals |
| Toasts | Glass toasts sliding from top, auto-dismiss in 3 s |
| Skeletons | Shimmer placeholders while MCP data loads |
| Confetti | One burst when a combo enters the top three |
| Page transitions | Shared element transition from tile to detail; 250 ms ease-out |

Motion rules: use transforms and opacity only, respect `prefers-reduced-motion`, and keep every interaction under 300 ms.

### 3.4 Layout

- **Student app:** rendered inside a 390 x 844 phone frame with bottom navigation (Home, Build, Vote, Rank, Me).
- **Restaurant console and Impact view:** desktop layout, 1280 px wide, left rail navigation, glass cards in a 12-column grid.
- **Demo bar:** a slim floating glass bar at the top with the sliding role switcher (Student, Restaurant, Swiggy), an MCP status dot (Live or Fallback), and a Reset demo button.
- **Split view (video mode):** a toggle that shows phone and console side by side so one action updates both live.

## 4. Screens and functional requirements

Requirement IDs are used in testing. P0 is required for the video, P1 improves it, P2 is optional.

### 4.1 Student app

#### Home (S1)

- **S1.1 (P0):** Greeting, campus name, creator credit balance in a glass chip, this week’s partner outlets as horizontal cards.
- **S1.2 (P0):** “This week’s live combos” carousel showing name, creator, price, saving against the usual items, and an Order button.
- **S1.3 (P1):** Countdown to the next vote opening or closing.

#### Combo builder (S2)

- **S2.1 (P0):** Choose an outlet. Menu items load from the MCP and appear in categories Main, Side, Drink, Dessert.
- **S2.2 (P0):** Only items on the partner’s allowed list are selectable. Others are greyed with a lock icon.
- **S2.3 (P0):** Combo rules: exactly one main, at least one side or drink, maximum four items.
- **S2.4 (P0):** Live price meter shows combo price, usual price, saving in rupees and percent, and the cap.
- **S2.5 (P0):** Name field, with an “Suggest names” button.
- **S2.6 (P0):** Submit is disabled until rules pass and price is at or under the cap.
- **S2.7 (P1):** AI risk chips such as “May get soggy in delivery”.
- **S2.8 (P1):** Veg, Non-veg, Any filter using the sliding control.

**Acceptance:** adding a third side that pushes the price over the cap turns the meter red within 100 ms and disables Submit with a short reason.

#### Vote (S3)

- **S3.1 (P0):** Vertical feed of candidate combos with creator, items, price, saving and vote button.
- **S3.2 (P0):** One vote per combo per demo user. Tapping again removes the vote.
- **S3.3 (P0):** Ranking reorders with animation as votes change.
- **S3.4 (P1):** Filter by hostel using the sliding control.

#### Rank (S4)

- **S4.1 (P0):** Leaderboard of combos by votes and by orders.
- **S4.2 (P0):** Hostel league tab: hostels ranked by votes cast and orders placed, with animated bars.
- **S4.3 (P1):** Weekly winners strip.

#### Order (S5)

- **S5.1 (P0):** Combo detail with items, price, creator and a Add to cart button.
- **S5.2 (P0):** Add to cart calls the MCP cart tool and shows the returned bill alongside the combo price (see section 6.3).
- **S5.3 (P0):** Coupons listed from the MCP and appliable.
- **S5.4 (P0):** Payment options listed from the MCP. Final button reads “Place demo order”.
- **S5.5 (P0):** Confirmation screen with order summary, ETA and “You earned ₹3 for the creator” note.
- **S5.6 (P1):** Live-order mode, off by default (section 6.5).

#### Me (S6)

- **S6.1 (P0):** Creator earnings: combos created, orders on them, credit earned, with a small sparkline.
- **S6.2 (P1):** Badge shelf, for example First combo, Top 3, 50 orders.

### 4.2 Restaurant console

#### Partner setup (R1)

- **R1.1 (P0):** Outlet profile loaded through MCP search and menu tools.
- **R1.2 (P0):** Tick which menu items students may combine, with a cost per item.
- **R1.3 (P0):** Set the minimum combo price and weekly cap on combos.
- **R1.4 (P1):** Chain mode: approve one item list for several outlets at once.

#### Combo inbox (R2)

- **R2.1 (P0):** Top voted combos with a margin badge (healthy, thin, loss) calculated from the cost entered in R1.2.
- **R2.2 (P0):** Approve, counter-offer a price, or reject. Approval moves a combo to the live list.
- **R2.3 (P1):** Counter-offer appears as a notification in the student app.

#### Demand and prep (R3)

- **R3.1 (P0):** Forecast of orders per combo for the week by hour, as a bar chart from seeded data.
- **R3.2 (P0):** Prep summary: units to batch-prepare per day.
- **R3.3 (P1):** Comparison card: “Three combos vs full menu” showing prep time saved (seeded estimate, labelled illustrative).

### 4.3 Swiggy impact view

- **I1 (P0):** KPI cards: combo orders, repeat rate, orders per student per week, contribution per order. Values are seeded and labelled “Pilot simulation”.
- **I2 (P0):** Unit economics waterfall for one combo: price, food cost, creator credit, commission, delivery, contribution.
- **I3 (P0):** Adoption funnel: students who built, voted, ordered, reordered.
- **I4 (P1):** Campus comparison for scaling, with three campuses.

## 5. Pricing and economics logic

```
usualPrice   = sum(item.menuPrice)
comboPrice   = user chosen total, capped
saving       = usualPrice - comboPrice
foodCost     = sum(item.cost)            // entered by restaurant
commission   = comboPrice * commissionRate
creatorCredit= min(3 * orders, creatorCap)
delivery     = deliveryCostPerOrder      // config
restaurantMargin = comboPrice - foodCost - commission - packaging
swiggyContribution = commission + fees - creatorCredit - delivery
```

- **Validation:** combo price must be at least the restaurant’s minimum and at most the campus cap (default ₹149).
- **Margin badge:** healthy at 25 percent or more of price, thin at 10 to 25 percent, loss below 10 percent.
- **Config (seeded):** commissionRate 0.22, packaging ₹7, deliveryCostPerOrder ₹32, creatorCredit ₹3 per order up to ₹300 per week. These are placeholders to be replaced with real quotes and must be labelled illustrative in the UI.

## 6. Swiggy MCP integration

### 6.1 Servers and tools

Swiggy documents MCP servers for Food, Instamart, Dineout and Scenes, with the Food server at `mcp.swiggy.com/food` exposing 20 tools over streamable HTTP and OAuth 2.1 with PKCE. Confirm exact parameter names in the official reference before coding, since this PRD lists purpose only.

| Prototype feature | Food MCP tool |
| --- | --- |
| Find partner outlets near campus | `get_addresses`, `search_restaurants` |
| Load menu for builder and partner setup | `get_restaurant_menu`, `search_menu` |
| Add combo items to cart | `update_food_cart`, `get_food_cart`, `flush_food_cart` |
| Show coupons | `fetch_food_coupons`, `apply_food_coupon` |
| Show payment methods | `get_payment_options` |
| Place and confirm order (live mode only) | `place_food_order`, `check_payment_status`, `confirm_order` |
| Tracking on confirmation screen | `track_food_order`, `get_food_delivery_status` |

### 6.2 Architecture

```
React app  -->  Node API (Express)  -->  MCP client  -->  mcp.swiggy.com/food
                     |
                     +--> SQLite or JSON store (combos, votes, orders, config)
                     +--> Mock adapter (used when MCP is unavailable)
```

The browser never talks to MCP directly. The Node server holds the token, calls tools through the official MCP SDK and returns trimmed JSON to the UI.

### 6.3 Combo price limitation

The tool list shows a cart built from individual menu items, so the discounted combo price cannot be applied through MCP. In the prototype, the UI shows the combo price as the student price and the MCP cart as the item-level bill. State this in the video: in production Swiggy would need a native combo SKU or a partner price list. This is also a strength for the business case, since it shows exactly what Swiggy would build.

### 6.4 Adapter and fallback

- Define an interface `FoodProvider` with methods `searchRestaurants`, `getMenu`, `updateCart`, `getCart`, `getCoupons`, `getPaymentOptions`.
- Implement `McpFoodProvider` and `MockFoodProvider`. A single environment flag selects one.
- If an MCP call fails or times out in 4 seconds, return mock data and set the demo bar dot to Fallback.
- Cache menus for 10 minutes to keep the UI fast and avoid repeat calls while recording.
- Record one real MCP response per tool into `/server/fixtures` while access works, so the mock mirrors the real shape.

### 6.5 Safety

- Live ordering is behind `ALLOW_LIVE_ORDERS=false` and a visible toggle with a confirmation dialog. Never place a real order during development.
- Store tokens server side only and keep them out of the repo and the video.
- Access to Swiggy MCP is approval based. Confirm credentials and test account with the organisers on day one, and build against the mock provider until they arrive.

## 7. AI features

| Feature | Behaviour | Fallback |
| --- | --- | --- |
| Name suggestions | Given items, return five short playful names | Static list keyed by main item |
| Risk chips | Flag items that travel poorly (fries, ice cream) | Rule table by item tags |
| Pairing hint | “Students often add a drink” | Seeded popular pairs |
| Demand forecast | Seeded curve scaled by votes | Same |

Calls go through the server using an LLM API key kept in `.env`, with a 3 second timeout and fallback so the demo never stalls.

## 8. Data model

| Entity | Fields |
| --- | --- |
| Outlet | id, name, type (chain or local), mcpRestaurantId, minComboPrice, weeklyComboCap |
| Item | id, outletId, name, category, veg, menuPrice, cost, allowed, tags |
| Combo | id, outletId, name, creatorId, itemIds, comboPrice, usualPrice, status (draft, voting, approved, live, rejected), votes, orders, week |
| Vote | id, comboId, userId, createdAt |
| Order | id, comboId, userId, total, creatorCredit, createdAt, mcpCartSnapshot |
| User | id, name, hostel, creditBalance |
| Config | commissionRate, packaging, deliveryCost, creatorCredit, creatorCap, priceCap |

### 8.1 API

| Method and path | Purpose |
| --- | --- |
| `GET /api/outlets` | Partner outlets (MCP search, fallback mock) |
| `GET /api/outlets/:id/menu` | Menu with allowed flags |
| `PUT /api/outlets/:id/rules` | Allowed items, costs, minimum price |
| `POST /api/combos` | Create combo after rule validation |
| `GET /api/combos?status=` | List by status |
| `POST /api/combos/:id/vote` | Toggle vote |
| `POST /api/combos/:id/decision` | Approve, counter or reject |
| `POST /api/cart` | Push combo items to MCP cart, return bill |
| `GET /api/cart/coupons` | MCP coupons |
| `GET /api/payment-options` | MCP payment methods |
| `POST /api/orders` | Create demo order, credit creator |
| `GET /api/impact` | Seeded KPIs and economics |
| `POST /api/demo/reset` | Restore seed data |

Use server-sent events or a 2 second poll so a vote or approval appears in the other role’s view without refreshing.

## 9. Seed data

- **Outlets:** one chain-style burger outlet loaded from MCP, and two local outlets (a tiffin kitchen and a roll shop) as mock data. Avoid real brand names in seed data.
- **Combos:** eight candidates at different vote levels, with three clearly winning.
- **Users:** twelve students across four hostels, including the demo user Aarav.
- **History:** four weeks of votes and orders so charts and sparklines look alive.
- **Reset:** one click restores the starting state so recording can be repeated.

## 10. Tech stack and structure

| Layer | Choice |
| --- | --- |
| Frontend | React 18, Vite, TypeScript |
| Styling | Tailwind CSS with CSS variables for tokens |
| Motion | Framer Motion (shared layout, springs) |
| State | Zustand |
| Charts | Recharts |
| Icons | Lucide |
| Backend | Node 20, Express, official MCP SDK |
| Storage | SQLite via better-sqlite3, or a JSON file |

```
/client
  /src/components   glass, segmented, toggle, slider, meter, tray, toast
  /src/screens      student/, restaurant/, impact/
  /src/styles       tokens.css, glass.css
/server
  /providers        mcpFoodProvider.ts, mockFoodProvider.ts
  /routes           combos.ts, cart.ts, orders.ts, impact.ts
  /fixtures         recorded MCP responses
  seed.ts
```

## 11. Demo script (about 2 minutes 30 seconds)

| Time | Scene | Shows |
| --- | --- | --- |
| 0:00 | Hook | One line on the need, then the demo bar with MCP status Live |
| 0:15 | Build | Aarav picks an outlet, adds items, meter turns amber then green, names the combo |
| 0:45 | Vote | Split view: votes rise, ranking reorders, confetti when it enters the top three |
| 1:10 | Restaurant | Meera sees margin badge, approves, forecast and prep summary appear |
| 1:35 | Order | Combo goes live, Aarav adds to cart, MCP bill, coupons and payment options appear, demo order placed |
| 2:00 | Earn | Creator credit increments, hostel league updates |
| 2:15 | Swiggy | Impact view: funnel, waterfall, scale comparison |
| 2:30 | Close | State what is simulated and the next step: a native combo SKU and a campus pilot |

## 12. Build plan

The submission deadline was not given, so work in priority order and stop wherever time ends.

| Phase | Content | Done when |
| --- | --- | --- |
| 1. Foundations | Repo, tokens, glass components, phone frame, demo bar, mock provider, seed data | Component gallery page looks right |
| 2. Student core | Builder, meter, rules, submit | S2 acceptance passes |
| 3. Voting and rank | Vote feed, leaderboard, live reorder | S3 and S4 P0 pass |
| 4. Restaurant | Setup, inbox, approve, forecast | R1 to R3 P0 pass |
| 5. MCP | Real provider, fixtures, fallback, cart and coupons | Status dot shows Live, fallback verified by unplugging network |
| 6. Order and earn | Cart, payment options, confirmation, credit | S5 and S6 P0 pass |
| 7. Impact view | KPIs, waterfall, funnel | I1 to I3 pass |
| 8. Polish | Motion, skeletons, toasts, confetti, split view, reset | Two clean recordings in a row |

## 13. Quality checklist

- Every P0 requirement works from a freshly reset state.
- No screen shows lorem ipsum, empty states or console errors during the flow.
- Prices are consistent across builder, vote feed, restaurant inbox, cart and confirmation.
- MCP Live and Fallback modes look identical to the viewer.
- Text contrast on glass meets 4.5:1. Reduced-motion setting disables particles and confetti.
- Layout holds at 1280 x 720 and 1920 x 1080 recording sizes.
- Everything simulated is labelled “Illustrative” or “Pilot simulation” on screen.
- No tokens, keys or personal addresses appear in the recording.

## 14. Risks

| Risk | Mitigation |
| --- | --- |
| MCP access delayed | Build on the mock provider first, record fixtures later |
| Auth flow breaks mid-recording | Cache menus, record the flow in short takes |
| Real order placed by mistake | Live orders disabled by default with a confirmation dialog |
| Heavy blur slows the browser | Limit blurred layers to four per screen, test on a mid-range laptop |
| Over-building | Cut P1 and P2 items before touching P0 quality |

## 15. Instructions for an AI coding assistant

Build the project in the phase order of section 12, one phase at a time, running the app after each. Start with the component gallery so the glass, sliding controls and tokens are approved before screens are built. Keep all copy, prices and seed values in one data file, define the provider interface before any route, and never hard-code MCP responses inside components.
