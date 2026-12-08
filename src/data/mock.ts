// Single source of mock data for Receipt. Deterministic (seeded) so numbers are
// stable across reloads. Every exported function mirrors a signature a real API
// client could eventually have.

export type OrderStatus = 'pending' | 'verified' | 'declined' | 'expired' | 'disputed';
export type ApprovalMethod = 'face_id' | 'passcode' | null;
export type DeclineReason = 'wrong_size' | 'price_changed' | 'wrong_colour' | 'wrong_quantity' | 'changed_mind';

export interface LineItem {
  name: string;
  variant?: string;
  size?: string;
  colour?: string;
  qty: number;
  unitPrice: number;
}

export interface AgentOrder {
  recordId: string;
  createdAt: string;
  customer: { name: string };
  agent: { id: string; name: string };
  items: LineItem[];
  subtotal: number;
  tax: number;
  shipping: number;
  total: number;
  status: OrderStatus;
  approval?: { method: ApprovalMethod; approvedAt: string; signatureId: string };
  declineReason?: DeclineReason;
  timeline: { at: string; event: string }[];
}

export interface Dispute {
  recordId: string;
  openedAt: string;
  reason: string;
  status: 'open' | 'won' | 'lost';
  evidenceReady: boolean;
}

export interface AgentSummary {
  id: string;
  name: string;
  total: number;
  confirmed: number;
  confirmationRate: number;
  needsReview: boolean;
}

export interface DailyPoint {
  date: string; // ISO date, no time
  label: string; // "Nov 14"
  confirmed: number;
  declined: number;
  expired: number;
  total: number;
}

export interface DeclineReasonCount {
  reason: DeclineReason;
  label: string;
  count: number;
}

export interface OverviewStats {
  totalOrders: number;
  confirmedCount: number;
  confirmedRate: number; // 0-100
  mismatchesCaught: number;
  medianConfirmSeconds: number;
  daily: DailyPoint[];
  agents: AgentSummary[];
  declineReasons: DeclineReasonCount[];
  declinedTotal: number;
}

export const AGENTS: { id: string; name: string }[] = [
  { id: 'muse', name: 'Muse' },
  { id: 'shoppilot', name: 'ShopPilot' },
  { id: 'cartly', name: 'Cartly' },
  { id: 'other', name: 'Other agent' },
];

const DECLINE_REASON_LABELS: Record<DeclineReason, string> = {
  wrong_size: 'Wrong size',
  price_changed: 'Price changed after carting',
  wrong_colour: 'Wrong colour',
  wrong_quantity: 'Wrong quantity',
  changed_mind: 'Customer changed mind',
};

export const DATE_RANGE_BOUNDS = { start: '2025-11-01', end: '2025-11-30' };

// ---------------------------------------------------------------------------
// Seeded RNG + helpers
// ---------------------------------------------------------------------------

function mulberry32(seed: number) {
  let a = seed;
  return function rng() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function seededShuffle<T>(arr: T[], rng: () => number): T[] {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    const tmp = a[i];
    a[i] = a[j];
    a[j] = tmp;
  }
  return a;
}

function largestRemainderSplit(total: number, weights: number[]): number[] {
  const sumW = weights.reduce((s, w) => s + w, 0);
  const raw = weights.map((w) => (w / sumW) * total);
  const floors = raw.map((r) => Math.floor(r));
  let remaining = total - floors.reduce((s, f) => s + f, 0);
  const order = raw
    .map((r, i) => ({ i, frac: r - Math.floor(r) }))
    .sort((a, b) => b.frac - a.frac);
  const result = floors.slice();
  for (let k = 0; k < remaining; k++) result[order[k].i] += 1;
  return result;
}

function ensureMin(arr: number[], index: number, min: number) {
  if (arr[index] >= min) return;
  let deficit = min - arr[index];
  arr[index] = min;
  while (deficit > 0) {
    let maxIdx = -1;
    for (let i = 0; i < arr.length; i++) {
      if (i === index) continue;
      if (maxIdx === -1 || arr[i] > arr[maxIdx]) maxIdx = i;
    }
    if (maxIdx === -1 || arr[maxIdx] <= 0) break;
    arr[maxIdx] -= 1;
    deficit -= 1;
  }
}

function expandCounts(counts: number[]): number[] {
  const out: number[] = [];
  counts.forEach((c, i) => {
    for (let k = 0; k < c; k++) out.push(i);
  });
  return out;
}

function expandLabels<K extends string>(counts: Record<K, number>): K[] {
  const out: K[] = [];
  (Object.keys(counts) as K[]).forEach((key) => {
    for (let k = 0; k < counts[key]; k++) out.push(key);
  });
  return out;
}

const MONTH_DAYS = Array.from({ length: 30 }, (_, i) => i + 1); // Nov 1..30

function dayIndexToIso(dayIndex: number): string {
  const day = MONTH_DAYS[dayIndex];
  return `2025-11-${String(day).padStart(2, '0')}`;
}

function pad(n: number) {
  return String(n).padStart(2, '0');
}

function isoWithTime(dayIndex: number, hour: number, minute: number, second = 0): string {
  return `${dayIndexToIso(dayIndex)}T${pad(hour)}:${pad(minute)}:${pad(second)}`;
}

export function formatRecordTime(iso: string): string {
  const d = new Date(iso);
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const hours24 = d.getHours();
  const hours12 = hours24 % 12 === 0 ? 12 : hours24 % 12;
  const ampm = hours24 >= 12 ? 'PM' : 'AM';
  return `${months[d.getMonth()]} ${d.getDate()}, ${hours12}:${pad(d.getMinutes())} ${ampm}`;
}

function randomId(rng: () => number): string {
  const chars = 'abcdef0123456789';
  const part = (len: number) => Array.from({ length: len }, () => chars[Math.floor(rng() * chars.length)]).join('');
  return `rcpt_${part(4)}…${part(4)}`;
}

// ---------------------------------------------------------------------------
// Catalog
// ---------------------------------------------------------------------------

interface Product {
  name: string;
  price: number;
  sizes?: string[];
  colours?: string[];
}

const PRODUCTS: Product[] = [
  { name: 'Merrell Moab 3', price: 130.45, sizes: ['US 8', 'US 9', 'US 10W', 'US 11'], colours: ['Walnut', 'Olive'] },
  { name: 'Summit 3L Rain Shell', price: 249.04, sizes: ['S', 'M', 'L', 'XL'], colours: ['Slate', 'Black'] },
  { name: 'On-Road Runner', price: 173.19, sizes: ['US 8', 'US 9', 'US 10'], colours: ['Grey', 'Sand'] },
  { name: 'Switchback 28L Daypack', price: 129.12, colours: ['Moss', 'Charcoal'] },
  { name: 'Basecamp 2P Tent', price: 379.54 },
  { name: 'New Balance 530', price: 108.74, sizes: ['US 9', 'US 10', 'US 11'], colours: ['White', 'Grey'] },
  { name: 'Trailhead Fleece Jacket', price: 94.0, sizes: ['S', 'M', 'L', 'XL'], colours: ['Rust', 'Navy'] },
  { name: 'Canyon Hiking Pants', price: 88.5, sizes: ['30', '32', '34', '36'], colours: ['Khaki', 'Black'] },
  { name: 'Summit Water Bottle 32oz', price: 28.0, colours: ['Sand', 'Sage'] },
  { name: 'Ridge Trail Poles (pair)', price: 64.0 },
  { name: 'Northbound Sleeping Bag 20°', price: 159.0 },
  { name: 'Basecamp Camp Chair', price: 72.0 },
  { name: 'Driftwood Sunglasses', price: 48.0, colours: ['Tortoise', 'Black'] },
  { name: 'Cascade Rain Jacket', price: 168.0, sizes: ['S', 'M', 'L', 'XL'], colours: ['Forest', 'Slate'] },
  { name: 'Trailrunner GTX Boots', price: 192.0, sizes: ['US 8', 'US 9', 'US 10', 'US 11'], colours: ['Brown'] },
];

const FIRST_NAMES = [
  'Alex', 'Priya', 'Jordan', 'Sam', 'Mei', 'Chris', 'Taylor', 'Jamie', 'Morgan', 'Casey',
  'Devon', 'Riley', 'Avery', 'Quinn', 'Harper', 'Elliot', 'Rowan', 'Skyler', 'Noor', 'Theo',
  'Imani', 'Lucas', 'Fatima', 'Owen', 'Yuki', 'Diego', 'Sofia', 'Nina', 'Marcus', 'Elena',
];
const LAST_INITIALS = 'ABCDEFGHJKLMNPRSTVW'.split('');

function pick<T>(arr: T[], rng: () => number): T {
  return arr[Math.floor(rng() * arr.length)];
}

function round2(n: number): number {
  return Math.round(n * 100) / 100;
}

function buildLineItems(rng: () => number): LineItem[] {
  const n = rng() < 0.12 ? 2 : 1;
  const items: LineItem[] = [];
  for (let i = 0; i < n; i++) {
    const p = pick(PRODUCTS, rng);
    const qty = rng() < 0.15 ? 2 : 1;
    items.push({
      name: p.name,
      size: p.sizes ? pick(p.sizes, rng) : undefined,
      colour: p.colours ? pick(p.colours, rng) : undefined,
      qty,
      unitPrice: p.price,
    });
  }
  return items;
}

function totalsFor(items: LineItem[], rng: () => number) {
  const subtotal = round2(items.reduce((s, it) => s + it.unitPrice * it.qty, 0));
  const tax = round2(subtotal * 0.08);
  const shipping = rng() < 0.6 ? 0 : pick([8.99, 12.5], rng);
  const total = round2(subtotal + tax + shipping);
  return { subtotal, tax, shipping, total };
}

function timelineFor(
  dayIndex: number,
  createdHour: number,
  createdMinute: number,
  status: OrderStatus,
  approvalDelaySeconds: number,
  method: ApprovalMethod,
): { at: string; event: string }[] {
  const created = isoWithTime(dayIndex, createdHour, createdMinute, 0);
  const pausedAt = isoWithTime(dayIndex, createdHour, createdMinute, 8);
  const sentAt = isoWithTime(dayIndex, createdHour, createdMinute, 14);
  const tl: { at: string; event: string }[] = [
    { at: created, event: 'Agent added item to cart' },
    { at: pausedAt, event: 'Checkout paused by Receipt plugin' },
    { at: sentAt, event: 'Confirmation sent to customer' },
  ];
  const respondTotalSeconds = 14 + approvalDelaySeconds;
  const respondMinute = createdMinute + Math.floor(respondTotalSeconds / 60);
  const respondSecond = respondTotalSeconds % 60;
  const respondHour = createdHour + Math.floor(respondMinute / 60);
  const respondAt = isoWithTime(dayIndex, respondHour % 24, respondMinute % 60, respondSecond);
  if (status === 'verified' || status === 'disputed') {
    tl.push({ at: respondAt, event: method === 'passcode' ? 'Approved with passcode' : 'Approved with Face ID' });
  } else if (status === 'declined') {
    tl.push({ at: respondAt, event: 'Declined by customer' });
  } else if (status === 'expired') {
    const expireAt = isoWithTime(dayIndex, createdHour, createdMinute + 10, 14);
    tl.push({ at: expireAt, event: 'Confirmation expired · no response' });
  }
  return tl;
}

// ---------------------------------------------------------------------------
// Dataset construction
// ---------------------------------------------------------------------------

interface SampleSeed {
  recordId: string;
  dayIndex: number;
  hour: number;
  minute: number;
  customer: string;
  agentId: string;
  items: LineItem[];
  total: number;
  approvalMethod: ApprovalMethod;
  status: OrderStatus;
  declineReason?: DeclineReason;
}

const SAMPLE_SEEDS: SampleSeed[] = [
  {
    recordId: 'rcpt_7a2d…e19c', dayIndex: 29, hour: 19, minute: 21, customer: 'Alex M.', agentId: 'muse',
    items: [{ name: 'Merrell Moab 3', size: 'US 10W', qty: 1, unitPrice: 130.45 }], total: 130.45,
    approvalMethod: 'face_id', status: 'verified',
  },
  {
    recordId: 'rcpt_6c91…4b02', dayIndex: 29, hour: 18, minute: 58, customer: 'Priya S.', agentId: 'shoppilot',
    items: [{ name: 'Summit 3L Rain Shell', size: 'M', qty: 1, unitPrice: 249.04 }], total: 249.04,
    approvalMethod: 'face_id', status: 'verified',
  },
  {
    recordId: 'rcpt_6b1e…a77f', dayIndex: 29, hour: 18, minute: 12, customer: 'Jordan K.', agentId: 'cartly',
    items: [{ name: 'On-Road Runner', size: 'US 9', qty: 2, unitPrice: 173.19 }], total: 346.38,
    approvalMethod: null, status: 'declined', declineReason: 'wrong_size',
  },
  {
    recordId: 'rcpt_69f0…12cd', dayIndex: 29, hour: 17, minute: 40, customer: 'Sam R.', agentId: 'muse',
    items: [{ name: 'Switchback 28L Daypack', qty: 1, unitPrice: 129.12 }], total: 129.12,
    approvalMethod: 'passcode', status: 'verified',
  },
  {
    recordId: 'rcpt_68aa…e3b9', dayIndex: 29, hour: 16, minute: 3, customer: 'Mei L.', agentId: 'other',
    items: [{ name: 'Basecamp 2P Tent', qty: 1, unitPrice: 379.54 }], total: 379.54,
    approvalMethod: null, status: 'expired',
  },
  {
    recordId: 'rcpt_5e27…90d1', dayIndex: 17, hour: 14, minute: 15, customer: 'Chris D.', agentId: 'shoppilot',
    items: [{ name: 'New Balance 530', size: 'US 11', qty: 1, unitPrice: 108.74 }], total: 108.74,
    approvalMethod: 'face_id', status: 'disputed',
  },
];

// Exact targets (sum to 1,338 total agent orders)
const CONFIRMED_TARGET = 1208; // verified + disputed
const DECLINED_TARGET = 83;
const EXPIRED_TARGET = 47;

// Agent totals: muse 615, shoppilot 375, cartly 227, other 121 (sums to 1,338)
const CONFIRMED_BY_AGENT: Record<string, number> = { muse: 580, shoppilot: 340, cartly: 180, other: 108 };
const DECLINED_BY_AGENT: Record<string, number> = { muse: 20, shoppilot: 22, cartly: 35, other: 6 };
const EXPIRED_BY_AGENT: Record<string, number> = { muse: 15, shoppilot: 13, cartly: 12, other: 7 };

const DECLINE_REASON_COUNTS: Record<DeclineReason, number> = {
  wrong_size: 32,
  price_changed: 20,
  wrong_colour: 14,
  wrong_quantity: 10,
  changed_mind: 7,
};

function buildDataset(): { orders: AgentOrder[]; disputes: Dispute[] } {
  const rng = mulberry32(20251130);

  // Day-level split (random weights, clamped minimums for sample days)
  const dayWeightsA = MONTH_DAYS.map(() => 0.5 + rng());
  const dayWeightsB = MONTH_DAYS.map(() => 0.5 + rng());
  const dayWeightsC = MONTH_DAYS.map(() => 0.5 + rng());

  const confirmedPerDay = largestRemainderSplit(CONFIRMED_TARGET, dayWeightsA);
  const declinedPerDay = largestRemainderSplit(DECLINED_TARGET, dayWeightsB);
  const expiredPerDay = largestRemainderSplit(EXPIRED_TARGET, dayWeightsC);

  ensureMin(confirmedPerDay, 29, 3); // Alex, Priya, Sam
  ensureMin(confirmedPerDay, 17, 1); // Chris (disputed, counts as confirmed-category)
  ensureMin(declinedPerDay, 29, 1); // Jordan
  ensureMin(expiredPerDay, 29, 1); // Mei

  // Remove sample contributions to get the remaining pool to generate.
  const confirmedDayPoolCounts = confirmedPerDay.slice();
  confirmedDayPoolCounts[29] -= 3;
  confirmedDayPoolCounts[17] -= 1;
  const declinedDayPoolCounts = declinedPerDay.slice();
  declinedDayPoolCounts[29] -= 1;
  const expiredDayPoolCounts = expiredPerDay.slice();
  expiredDayPoolCounts[29] -= 1;

  const confirmedDayPool = seededShuffle(expandCounts(confirmedDayPoolCounts), rng);
  const declinedDayPool = seededShuffle(expandCounts(declinedDayPoolCounts), rng);
  const expiredDayPool = seededShuffle(expandCounts(expiredDayPoolCounts), rng);

  const confirmedAgentPool = seededShuffle(
    expandLabels({
      muse: CONFIRMED_BY_AGENT.muse - 2,
      shoppilot: CONFIRMED_BY_AGENT.shoppilot - 2,
      cartly: CONFIRMED_BY_AGENT.cartly,
      other: CONFIRMED_BY_AGENT.other,
    }),
    rng,
  );
  const declinedAgentPool = seededShuffle(
    expandLabels({
      muse: DECLINED_BY_AGENT.muse,
      shoppilot: DECLINED_BY_AGENT.shoppilot,
      cartly: DECLINED_BY_AGENT.cartly - 1,
      other: DECLINED_BY_AGENT.other,
    }),
    rng,
  );
  const expiredAgentPool = seededShuffle(
    expandLabels({
      muse: EXPIRED_BY_AGENT.muse,
      shoppilot: EXPIRED_BY_AGENT.shoppilot,
      cartly: EXPIRED_BY_AGENT.cartly,
      other: EXPIRED_BY_AGENT.other - 1,
    }),
    rng,
  );

  const reasonPoolCounts: Record<DeclineReason, number> = { ...DECLINE_REASON_COUNTS, wrong_size: DECLINE_REASON_COUNTS.wrong_size - 1 };
  const reasonPool = seededShuffle(expandLabels(reasonPoolCounts), rng);

  const agentById = new Map(AGENTS.map((a) => [a.id, a]));
  const orders: AgentOrder[] = [];

  // Sample records first, verbatim.
  SAMPLE_SEEDS.forEach((s) => {
    const agent = agentById.get(s.agentId)!;
    const approvalDelay = 20 + Math.floor(rng() * 50);
    const timeline = timelineFor(s.dayIndex, s.hour, s.minute, s.status, approvalDelay, s.approvalMethod);
    orders.push({
      recordId: s.recordId,
      createdAt: isoWithTime(s.dayIndex, s.hour, s.minute, 0),
      customer: { name: s.customer },
      agent,
      items: s.items,
      subtotal: s.total,
      tax: 0,
      shipping: 0,
      total: s.total,
      status: s.status,
      approval:
        s.status === 'verified' || s.status === 'disputed'
          ? { method: s.approvalMethod, approvedAt: timeline[timeline.length - 1].at, signatureId: `sig_${randomId(rng).slice(5)}` }
          : undefined,
      declineReason: s.declineReason,
      timeline,
    });
  });

  // Generated confirmed (verified) records.
  for (let i = 0; i < confirmedDayPool.length; i++) {
    const dayIndex = confirmedDayPool[i];
    const agentId = confirmedAgentPool[i];
    const agent = agentById.get(agentId)!;
    const hour = 8 + Math.floor(rng() * 14);
    const minute = Math.floor(rng() * 60);
    const items = buildLineItems(rng);
    const { subtotal, tax, shipping, total } = totalsFor(items, rng);
    const method: ApprovalMethod = rng() < 0.78 ? 'face_id' : 'passcode';
    const approvalDelay = 12 + Math.floor(rng() * 90);
    const timeline = timelineFor(dayIndex, hour, minute, 'verified', approvalDelay, method);
    orders.push({
      recordId: randomId(rng),
      createdAt: isoWithTime(dayIndex, hour, minute, 0),
      customer: { name: `${pick(FIRST_NAMES, rng)} ${pick(LAST_INITIALS, rng)}.` },
      agent,
      items,
      subtotal,
      tax,
      shipping,
      total,
      status: 'verified',
      approval: { method, approvedAt: timeline[timeline.length - 1].at, signatureId: `sig_${randomId(rng).slice(5)}` },
      timeline,
    });
  }

  // Generated declined records.
  for (let i = 0; i < declinedDayPool.length; i++) {
    const dayIndex = declinedDayPool[i];
    const agentId = declinedAgentPool[i];
    const agent = agentById.get(agentId)!;
    const hour = 8 + Math.floor(rng() * 14);
    const minute = Math.floor(rng() * 60);
    const items = buildLineItems(rng);
    const { subtotal, tax, shipping, total } = totalsFor(items, rng);
    const approvalDelay = 10 + Math.floor(rng() * 60);
    const timeline = timelineFor(dayIndex, hour, minute, 'declined', approvalDelay, null);
    orders.push({
      recordId: randomId(rng),
      createdAt: isoWithTime(dayIndex, hour, minute, 0),
      customer: { name: `${pick(FIRST_NAMES, rng)} ${pick(LAST_INITIALS, rng)}.` },
      agent,
      items,
      subtotal,
      tax,
      shipping,
      total,
      status: 'declined',
      declineReason: reasonPool[i],
      timeline,
    });
  }

  // Generated expired records.
  for (let i = 0; i < expiredDayPool.length; i++) {
    const dayIndex = expiredDayPool[i];
    const agentId = expiredAgentPool[i];
    const agent = agentById.get(agentId)!;
    const hour = 8 + Math.floor(rng() * 14);
    const minute = Math.floor(rng() * 60);
    const items = buildLineItems(rng);
    const { subtotal, tax, shipping, total } = totalsFor(items, rng);
    const timeline = timelineFor(dayIndex, hour, minute, 'expired', 0, null);
    orders.push({
      recordId: randomId(rng),
      createdAt: isoWithTime(dayIndex, hour, minute, 0),
      customer: { name: `${pick(FIRST_NAMES, rng)} ${pick(LAST_INITIALS, rng)}.` },
      agent,
      items,
      subtotal,
      tax,
      shipping,
      total,
      status: 'expired',
      timeline,
    });
  }

  // Flip 3 more generated "verified" records to "disputed" (plus the Chris D. sample = 4 total).
  const verifiedIndexes = orders.reduce<number[]>((acc, o, idx) => {
    if (o.status === 'verified') acc.push(idx);
    return acc;
  }, []);
  const disputePicks = [
    verifiedIndexes[Math.floor(verifiedIndexes.length * 0.12)],
    verifiedIndexes[Math.floor(verifiedIndexes.length * 0.46)],
    verifiedIndexes[Math.floor(verifiedIndexes.length * 0.81)],
  ];
  const disputeReasons = ['Chargeback: item never arrived', 'Chargeback: duplicate charge', 'Chargeback: not as described'];
  disputePicks.forEach((idx) => {
    orders[idx] = { ...orders[idx], status: 'disputed' };
  });

  orders.sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1));

  const disputes: Dispute[] = orders
    .filter((o) => o.status === 'disputed')
    .map((o, i) => {
      const openedDate = new Date(o.createdAt);
      openedDate.setDate(openedDate.getDate() + 2 + i);
      const reason = o.recordId === 'rcpt_5e27…90d1' ? 'Chargeback: customer disputes charge with card issuer' : disputeReasons[i % disputeReasons.length];
      const status: Dispute['status'] = i === 0 ? 'open' : i === 1 ? 'open' : i === 2 ? 'won' : 'lost';
      return {
        recordId: o.recordId,
        openedAt: openedDate.toISOString().slice(0, 19),
        reason,
        status,
        evidenceReady: true,
      };
    });

  return { orders, disputes };
}

const DATASET = buildDataset();
export const ALL_ORDERS: AgentOrder[] = DATASET.orders;
export const ALL_DISPUTES: Dispute[] = DATASET.disputes;

// ---------------------------------------------------------------------------
// API-shaped accessors
// ---------------------------------------------------------------------------

export interface OrderFilters {
  start?: string; // ISO date, inclusive
  end?: string; // ISO date, inclusive
  agentId?: string | null;
  search?: string;
}

export function listOrders(filters: OrderFilters = {}): AgentOrder[] {
  const { start, end, agentId, search } = filters;
  const q = (search ?? '').trim().toLowerCase();
  return ALL_ORDERS.filter((o) => {
    const dateOnly = o.createdAt.slice(0, 10);
    if (start && dateOnly < start) return false;
    if (end && dateOnly > end) return false;
    if (agentId && o.agent.id !== agentId) return false;
    if (q) {
      const hay = `${o.recordId} ${o.customer.name} ${o.items.map((i) => i.name).join(' ')}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });
}

export function getOrder(recordId: string): AgentOrder | undefined {
  return ALL_ORDERS.find((o) => o.recordId === recordId);
}

export function listDisputes(filters: { start?: string; end?: string } = {}): Dispute[] {
  const { start, end } = filters;
  return ALL_DISPUTES.filter((d) => {
    const dateOnly = d.openedAt.slice(0, 10);
    if (start && dateOnly < start) return false;
    if (end && dateOnly > end) return false;
    return true;
  });
}

export function declineReasonBreakdown(orders: AgentOrder[]): DeclineReasonCount[] {
  const reasonTally: Record<DeclineReason, number> = { wrong_size: 0, price_changed: 0, wrong_colour: 0, wrong_quantity: 0, changed_mind: 0 };
  for (const o of orders) {
    if (o.status === 'declined' && o.declineReason) reasonTally[o.declineReason] += 1;
  }
  return (Object.keys(reasonTally) as DeclineReason[])
    .map((reason) => ({ reason, label: DECLINE_REASON_LABELS[reason], count: reasonTally[reason] }))
    .sort((a, b) => b.count - a.count);
}

function median(nums: number[]): number {
  if (nums.length === 0) return 0;
  const s = nums.slice().sort((a, b) => a - b);
  const mid = Math.floor(s.length / 2);
  return s.length % 2 === 0 ? (s[mid - 1] + s[mid]) / 2 : s[mid];
}

export function computeOverview(orders: AgentOrder[]): OverviewStats {
  const byDay = new Map<string, DailyPoint>();
  for (const o of orders) {
    const dateOnly = o.createdAt.slice(0, 10);
    const dayNum = Number(dateOnly.slice(8, 10));
    if (!byDay.has(dateOnly)) {
      byDay.set(dateOnly, { date: dateOnly, label: `Nov ${dayNum}`, confirmed: 0, declined: 0, expired: 0, total: 0 });
    }
    const pt = byDay.get(dateOnly)!;
    if (o.status === 'verified' || o.status === 'disputed') pt.confirmed += 1;
    else if (o.status === 'declined') pt.declined += 1;
    else if (o.status === 'expired') pt.expired += 1;
    pt.total += 1;
  }
  const daily = Array.from(byDay.values()).sort((a, b) => (a.date < b.date ? -1 : 1));

  const confirmedCount = orders.filter((o) => o.status === 'verified' || o.status === 'disputed').length;
  const declinedOrders = orders.filter((o) => o.status === 'declined');
  const declinedTotal = declinedOrders.length;

  const declineReasons = declineReasonBreakdown(orders);
  const reasonTally = Object.fromEntries(declineReasons.map((r) => [r.reason, r.count])) as Record<DeclineReason, number>;

  const mismatchesCaught = reasonTally.wrong_size + reasonTally.price_changed + reasonTally.wrong_colour + reasonTally.wrong_quantity;

  const agents: AgentSummary[] = AGENTS.map((a) => {
    const agentOrders = orders.filter((o) => o.agent.id === a.id);
    const agentConfirmed = agentOrders.filter((o) => o.status === 'verified' || o.status === 'disputed').length;
    const total = agentOrders.length;
    const confirmationRate = total > 0 ? Math.round((agentConfirmed / total) * 100) : 0;
    return {
      id: a.id,
      name: a.name,
      total,
      confirmed: agentConfirmed,
      confirmationRate,
      needsReview: a.id === 'cartly',
    };
  }).sort((a, b) => b.total - a.total);

  const confirmDelays: number[] = [];
  for (const o of orders) {
    if ((o.status === 'verified' || o.status === 'disputed') && o.approval) {
      const created = new Date(o.createdAt).getTime();
      const approved = new Date(o.approval.approvedAt).getTime();
      confirmDelays.push(Math.round((approved - created) / 1000));
    }
  }

  return {
    totalOrders: orders.length,
    confirmedCount,
    confirmedRate: orders.length > 0 ? Math.round((confirmedCount / orders.length) * 1000) / 10 : 0,
    mismatchesCaught,
    medianConfirmSeconds: Math.round(median(confirmDelays)),
    daily,
    agents,
    declineReasons,
    declinedTotal,
  };
}

// ---------------------------------------------------------------------------
// Integrations
// ---------------------------------------------------------------------------

export interface WebhookEndpoint {
  id: string;
  event: string;
  url: string;
  status: 'active' | 'failing';
  lastDeliveryAt: string;
}

export const PLUGIN_STATUS = {
  connected: true,
  version: 'v2.3',
  store: 'Ridgeline Outfitters',
  checkoutUrl: 'https://ridgelineoutfitters.com/checkout',
  installedAt: '2025-06-02T10:00:00',
};

export const API_KEYS = {
  live: 'receipt_live_7f3c1a9e8b2d4f6a0c5e9b7d2f8a1c4e',
  test: 'receipt_test_1a2b3c4d5e6f7a8b9c0d1e2f3a4b5c6d',
};

export const WEBHOOKS: WebhookEndpoint[] = [
  {
    id: 'wh_1',
    event: 'order.confirmed',
    url: 'https://api.ridgelineoutfitters.com/hooks/receipt/confirmed',
    status: 'active',
    lastDeliveryAt: '2025-11-30T19:21:22',
  },
  {
    id: 'wh_2',
    event: 'order.declined',
    url: 'https://api.ridgelineoutfitters.com/hooks/receipt/declined',
    status: 'active',
    lastDeliveryAt: '2025-11-30T18:12:16',
  },
  {
    id: 'wh_3',
    event: 'dispute.opened',
    url: 'https://api.ridgelineoutfitters.com/hooks/receipt/disputes',
    status: 'failing',
    lastDeliveryAt: '2025-11-24T09:03:41',
  },
];

// ---------------------------------------------------------------------------
// Settings
// ---------------------------------------------------------------------------

export interface TeamMember {
  name: string;
  email: string;
  role: 'Owner' | 'Admin' | 'Viewer';
}

export const TEAM_MEMBERS: TeamMember[] = [
  { name: 'Grace Huh', email: 'grace@ridgelineoutfitters.com', role: 'Owner' },
  { name: 'Devon Park', email: 'devon@ridgelineoutfitters.com', role: 'Admin' },
  { name: 'Sam Rivera', email: 'sam@ridgelineoutfitters.com', role: 'Viewer' },
];

export const DEFAULT_CONFIRMATION_SETTINGS = {
  faceIdThresholdUsd: 75,
  alwaysConfirmNewAgents: true,
  retentionDays: 365,
};
