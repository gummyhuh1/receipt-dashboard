# Receipt merchant dashboard: project brief for Claude Code

Read this file first, then `design-system/DESIGN.md`. Together they are the full context; there is no other history.

## 1. What Receipt is

Receipt is a **trust layer for AI-agent shopping**. Customers use AI shopping agents (e.g. "Muse") to buy things on merchant websites. Merchants hesitate to accept agent orders because wrong purchases (wrong size, colour, quantity, price) and misunderstood intent lead to chargebacks.

**Current product direction (important; this replaced an earlier MCP idea):**
- Receipt does **not** see what the customer told their agent. There is no MCP integration and no access to the agent conversation.
- Instead, when an agent reaches checkout on a merchant site, the merchant's **Receipt checkout plugin pauses the order** and sends the exact order details to Receipt.
- Receipt pushes a **confirmation request to the customer's phone**. The customer checks each detail (colour, size, quantity, price) and **approves with Face ID**, falling back to a passcode.
- Receipt returns a **signed approval** (yes/no + timestamp + record ID) to the merchant. Only then is the card charged and the order shipped.
- If the customer declines, the order is cancelled, so nothing is charged and there's nothing to refund.
- Every order gets a **record**: the order details, the approval method and the signed timestamp. Merchants use it as **evidence in chargebacks and disputes**.
- Merchants show a small badge: "Agent orders protected by Receipt" / "Covered by Receipt".

## 2. What to build

A **merchant-facing web dashboard** (desktop-first, responsive down to tablet), used by a store such as the fictional **Ridgeline Outfitters**. Start as a **clickable prototype on realistic mock data**, structured so a real API can replace the mock layer later.

### Pages (left sidebar nav)
1. **Overview** (build first, spec below)
2. **Agent orders:** full list of agent orders, filterable
3. **Confirmations:** confirmation records (the "auth records"), searchable, each opens a detail panel
4. **Disputes:** open and closed disputes, each with "Download evidence"
5. **Agents:** each agent sending orders: volume, confirmation rate, decline reasons, allow/pause toggle
6. **Integrations:** checkout plugin status, API key, webhooks
7. **Settings:** confirmation rules (e.g. require Face ID above $X, always confirm for new agents), team, record retention

### Sidebar
- Receipt logo (`design-system/logos/receipt-logo.svg`)
- **Store switcher:** "Store / Ridgeline Outfitters"
- Nav items with 18px line icons; the active item uses a `--brand-soft` background and `--brand-soft-text`
- Bottom: plugin status card: green dot + "Checkout plugin connected", plus "v2.3 · last event 12s ago"

### Overview page, top to bottom
1. **Top bar:**
   - "Overview" (h1), with a "Sample data" tag while using mock data
   - Search ("Search record ID, customer, order")
   - Date range button ("Nov 1 – Nov 30")
   - Primary button "Export records"
2. **Five KPI tiles:**

   | Tile | Value | Sub-line |
   |---|---|---|
   | Agent orders | 1,338 | +18% vs October |
   | Confirmed by customers | 90.3% | 1,208 orders approved with Face ID or passcode |
   | Mismatches caught | 76 | Wrong size, colour, quantity or price, stopped before charging |
   | Median time to confirm | 41s | From checkout pause to approval |
   | Disputes with a record | 4 of 4 | All had signed approval on file |

3. **Agent traffic (2/3 width):** stacked bar chart of agent orders per day for the selected range, split into Confirmed / Declined / Expired.
   - **Colours:** Confirmed `#e8541e`, Declined `#257de0`, Expired `#f2a600`. These were validated as colour-blind-safe.
   - **Legend:** always shown, with each series total.
   - **Marks:** 2px gap between stacked segments, 3–4px rounded top on each bar.
   - **Grid:** recessive grid lines at 20-unit steps.
   - **Tooltip:** hovering a day shows "Nov 14: 51 orders · 47 confirmed · 3 declined · 1 expired".
   - **Accessibility:** a table view of the same data is available.
4. **Agents sending orders (1/3 width):** each agent's order count, a share bar in `--brand`, and its confirmation rate.
   - Sample agents: Muse 615 (96%), ShopPilot 375 (93%), Cartly 227 (81%, flagged "Needs review"), Other agents 121 (90%).
5. **Confirmation records table** (full width; "Needs attention" and "Why customers declined" sit side by side below it):
   - **Columns:** Record (mono, a link), Time, Customer, Agent, Items, Amount (mono, right-aligned), Approved with (Face ID / Passcode / —), Status badge.
   - **Statuses:** Verified (green), Declined (blue), Expired (grey), Disputed (crimson), Pending (amber, for orders still waiting).
   - Clicking a row opens a **record detail panel**:
     - the order line items with colour, size and quantity, and the totals
     - the approval method and exact time
     - the signature ID
     - a timeline: agent added to cart → checkout paused → confirmation sent → approved / declined
     - a "Download evidence" button
6. **Needs attention:** alert cards.
   - Crimson: "Chargeback on rcpt_5e27…90d1. The signed Face ID approval is ready to send. Download evidence"
   - Amber: "Cartly orders are declined more often. Most declines are wrong sizes. Check your size data feed."
7. **Why customers declined:** horizontal bars with counts.
   - Wrong size 32
   - Price changed after carting 20
   - Wrong colour 14
   - Wrong quantity 10
   - Customer changed mind 7
   - Total 83

### Sample records (use these, then generate more like them)
| Record | Time | Customer | Agent | Items | Amount | Approved with | Status |
|---|---|---|---|---|---|---|---|
| rcpt_7a2d…e19c | Nov 30, 7:21 PM | Alex M. | Muse | Merrell Moab 3 · US 10W · ×1 | $130.45 | Face ID | Verified |
| rcpt_6c91…4b02 | Nov 30, 6:58 PM | Priya S. | ShopPilot | Summit 3L Rain Shell · M · ×1 | $249.04 | Face ID | Verified |
| rcpt_6b1e…a77f | Nov 30, 6:12 PM | Jordan K. | Cartly | On road runner · US 9 · ×2 | $346.38 | — | Declined |
| rcpt_69f0…12cd | Nov 30, 5:40 PM | Sam R. | Muse | Switchback 28L Daypack · ×1 | $129.12 | Passcode | Verified |
| rcpt_68aa…e3b9 | Nov 30, 4:03 PM | Mei L. | Other agent | Basecamp 2P Tent · ×1 | $379.54 | — | Expired |
| rcpt_5e27…90d1 | Nov 18, 2:15 PM | Chris D. | ShopPilot | New Balance 530 · US 11 · ×1 | $108.74 | Face ID | Disputed |

**Consistency rule for mock data:** totals must add up everywhere:
- daily bars sum to the KPI totals
- agent counts sum to all agent orders
- decline reasons sum to all declines

Generate mock data from one seeded source so the numbers stay consistent.

### Suggested data model
```ts
type OrderStatus = 'pending' | 'verified' | 'declined' | 'expired' | 'disputed';
type ApprovalMethod = 'face_id' | 'passcode' | null;
interface LineItem { name: string; variant?: string; size?: string; colour?: string; qty: number; unitPrice: number }
interface AgentOrder {
  recordId: string;           // "rcpt_7a2d...e19c"
  createdAt: string;          // ISO, when the agent reached checkout
  customer: { name: string }; // display as "Alex M."
  agent: { id: string; name: string };
  items: LineItem[];
  subtotal: number; tax: number; shipping: number; total: number;
  status: OrderStatus;
  approval?: { method: ApprovalMethod; approvedAt: string; signatureId: string };
  declineReason?: 'wrong_size' | 'price_changed' | 'wrong_colour' | 'wrong_quantity' | 'changed_mind';
  timeline: { at: string; event: string }[];
}
interface Dispute { recordId: string; openedAt: string; reason: string; status: 'open' | 'won' | 'lost'; evidenceReady: boolean }
```
Keep all mock data behind one module (e.g. `src/data/mock.ts`) with the same function signatures a real API client would have.

## 3. Design system (must follow)

Everything is in `design-system/`:
- `DESIGN.md`: the rules, written for AI tools. **Read it before writing UI.**
- `tokens.css`: colours (light + dark via `data-theme="dark"`), spacing, radii, type classes. Load first.
- `components.css`: `rc-*` classes (buttons, badges, coverage seal, receipt slip, timeline, field, alert). Load second.
- `tailwind.config.js`: the same tokens for Tailwind, if used. `tokens.css` must still be loaded.
- `tokens.json`: the source of truth, with a usage note per token.
- `logos/`: SVG logos and app icons. Use the files; never redraw the logo.

Key rules (full list in DESIGN.md):
- **Fonts:** Outfit for UI (headings 600, body 400, buttons and labels 500). JetBrains Mono for record IDs, prices, quantities and times.
- **Surfaces:** warm paper background `--paper` (#f8f4ef), white cards `--surface` with 1px `--line` borders, 16px card radius.
- **Orange is the stamp, not the paint** (under 5% of a screen).
  - Primary buttons use `--brand-strong` (#c2410c) with white text.
  - `--brand` (#e8541e) is for the logo, graphics and charts only.
- **Status colours never reuse orange:**
  - Verified uses `--verified` (green).
  - Needs review / pending uses `--review-*` (amber).
  - Disputed / error uses `--danger` (crimson).
  - Always pair the colour with a word and a dot.
- **Text:** 4.5:1 contrast. **Touch targets:** 44px or larger. Use real `<button>` / `<a>` / `<label>`.
- **Copy:** plain, calm, specific. Sentence case. Buttons start with a verb. No exclamation marks or emoji.

## 4. Suggested stack (change if the team prefers)
- Vite + React + TypeScript
- Plain CSS with `tokens.css` + `components.css`, or Tailwind with the provided config
- Charts: hand-rolled SVG or a light library. Follow the chart rules above: one axis, legend, tooltips, table view.
- No backend yet; mock data module only.

## 5. Definition of done for the first milestone
- Overview page matches the spec above, with working:
  - date range (changes all numbers and the chart consistently)
  - agent filter
  - chart tooltips
  - table search
  - record detail panel
- Confirmations and Disputes pages exist with the table / list and detail panel. Other nav items can be placeholders.
- Light and dark themes both work (toggle in the user menu or settings).
- `npm run dev` starts it; `npm run build` passes.

## 6. Reference (visual)
`reference/merchant-dashboard-overview.png` is the target layout for the Overview page (its trend line should read "+18% vs October"). `reference/how-receipt-works.png` explains the end-to-end flow from the merchant's side. The mockups were designed in Claude and Figma. Ask the user for screenshots or the Figma link ("Receipt — UI mockups", frame "06 · Merchant dashboard") if you need to check the layout visually.
