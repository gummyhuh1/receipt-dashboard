# Receipt design system: instructions for AI coding tools

You are building UI for **Receipt**, the trust layer for AI-agent shopping. Customers connect shopping agents (e.g. "Muse") to Receipt. Receipt records what the customer asked for and what the agent did. It can pause a purchase that doesn't match, and it gives merchants proof ("Covered by Receipt") and records for disputes.

Follow this file exactly. When it conflicts with your defaults, this file wins.

## Files in this kit
- `tokens.css`: **load first.** Fonts, every colour (light + dark), spacing, radii, shadow, and `.text-*` type classes. Use these CSS variables; never hard-code hex values.
- `components.css`: ready-made component classes (`rc-*`). Load after `tokens.css`.
- `tailwind.config.js`: the same tokens for Tailwind projects (colours map to the CSS variables, so `tokens.css` must still be loaded).
- `tokens.json`: the source of truth, with a usage note on every token. Read the `usage` notes when unsure.
- `logos/`: SVG logos. Use them as `<img>` files; never redraw or retype the logo.

## Brand in one paragraph
A reliable witness with a pulse: exact, trustworthy, warm and modern. Warm off-white "receipt paper" backgrounds, near-black ink text, and **one** confident stamp-orange accent. Evidence over reassurance: show the quote, the line item, the timestamp. Don't use shields, padlocks or "secure" badges.

## Hard rules
1. **Colour**
   - Use semantic variables only: `--paper` (page), `--surface` (cards), `--surface-sunken`, `--line`, `--line-strong`, `--ink`, `--ink-muted`.
   - **Orange is the stamp, not the paint.** It should cover under 5% of a product screen: one primary action, the logo, the focus ring.
   - Primary button fill is `--brand-strong` with `--on-brand` text. Use `--brand` only for graphics, the logo and text 24px or larger. Orange links and small orange text use `--brand-text`.
   - Status colours, always shown with a word and a dot, never colour alone:
     - Verified: `--verified` / `--verified-soft`
     - Needs review: `--review-text` / `--review-soft`, dot `--review`
     - Disputed / error: `--danger` / `--danger-soft`
   - Never use the orange for errors or warnings.
2. **Type**
   - Use **Outfit** for all UI and **JetBrains Mono** (class `rc-mono`) for prices, quantities, IDs, hashes and timestamps.
   - Headings are weight 600 with negative tracking (`.text-display`, `.text-h1`, `.text-h2`, `.text-h3`). Body text is 400 (`.text-body` 15px/24px). Buttons and labels are 500.
3. **Shape**
   - 4px spacing grid (`--space-1` … `--space-8` = 4, 8, 12, 16, 24, 32, 48, 64). Card padding is 24px.
   - Radii: `--radius-sm` 6px (badges, inputs), `--radius-md` 10px (buttons), `--radius-lg` 16px (cards).
   - Prefer 1px `--line` borders to shadows; `--shadow-float` is for menus and popovers only.
4. **Signature device:** the torn receipt edge (zig-zag bottom). Use it only on the logo and the `rc-slip` record card. Don't decorate other things with it.
5. **Icons:** line icons, 16–20px, stroke 1.75–2, round caps, `currentColor`. Lucide fits. No emoji, no gradients, no glows, no "AI sparkle".
6. **Accessibility:**
   - Text contrast must be at least 4.5:1; the tokens already pass on their intended surfaces.
   - Touch targets are at least 44px.
   - Use real `<button>`, `<a>`, `<label>` and `<input>` elements.
   - The focus ring is `outline: 2px solid var(--focus-ring); outline-offset: 2px`.
7. **Dark mode:** set `data-theme="dark"` on `<html>`. Don't write separate dark colours; the variables switch.

## Components (from `components.css`)
```html
<!-- Buttons: one primary per view -->
<button class="rc-btn rc-btn-primary">Connect your agent</button>
<button class="rc-btn">View journey</button>
<button class="rc-btn rc-btn-ghost">Share record</button>
<button class="rc-btn rc-btn-danger rc-btn-sm">Open dispute</button>

<!-- Status badges: use exactly these four words -->
<span class="rc-badge rc-badge-verified">Verified</span>
<span class="rc-badge rc-badge-review">Needs review</span>
<span class="rc-badge rc-badge-disputed">Disputed</span>
<span class="rc-badge">Recording</span>

<!-- Coverage seal shown to merchants -->
<div class="rc-seal">
  <span class="rc-seal-mark"><img src="logos/receipt-mark.svg" alt="" width="20"></span>
  <span><div class="rc-seal-title">Covered by Receipt</div><div class="rc-seal-meta">rcpt_8f2c…a91e · 14 events</div></span>
</div>

<!-- Receipt slip: what was asked (above the tear) vs what the agent did (below) -->
<div class="rc-slip-wrap"><div class="rc-slip">
  <div class="rc-slip-head"><span class="rc-slip-label">Agent purchase</span><span class="rc-badge rc-badge-verified">Verified</span></div>
  <p class="rc-slip-quote">“Trail runners in size 10, under $150.”</p>
  <hr class="rc-slip-tear">
  <div class="rc-slip-line"><span>Cascadia 18 · Size 10</span><span class="rc-mono">$128.00</span></div>
  <div class="rc-slip-line"><span>Colour</span><span class="rc-mono"><mark class="rc-mark-hl">Sand</mark></span></div>
  <hr class="rc-slip-tear">
  <div class="rc-slip-line"><strong>Total</strong><strong class="rc-mono">$138.24</strong></div>
  <div class="rc-slip-foot">rcpt_8f2c…a91e · Recorded 8:59 PM</div>
</div></div>

<!-- Journey timeline -->
<ol class="rc-tl">
  <li class="rc-tl-item"><span class="rc-tl-dot rc-tl-dot-ok"><svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3.5 8.5l3 3 6-7"/></svg></span><div><div class="rc-tl-title">Size confirmed with customer</div><div class="rc-tl-body">Agent asked; customer replied “10, regular width.”</div></div><span class="rc-tl-time">20:55</span></li>
  <li class="rc-tl-item"><span class="rc-tl-dot rc-tl-dot-warn"><svg width="14" height="14" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><circle cx="8" cy="8" r="3"/></svg></span><div><div class="rc-tl-title">Price changed at checkout</div><div class="rc-tl-body">$124 → <span class="rc-mark-hl">$128</span></div></div><span class="rc-tl-time">20:58</span></li>
</ol>

<!-- Field and alert -->
<label class="rc-field"><span class="rc-field-label">Agent name</span><input class="rc-input"><span class="rc-field-help">Shown to merchants on the seal.</span></label>
<div class="rc-alert rc-alert-review"><svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" aria-hidden="true"><circle cx="10" cy="10" r="8"/><path d="M10 9v5M10 6.2v.1"/></svg><div><strong>One step needs a look.</strong> The price changed between cart and checkout.</div></div>
```
Alert tones: `rc-alert-ok`, `rc-alert-review`, `rc-alert-danger`, and the neutral default. Timeline dots: `rc-tl-dot-ok`, `rc-tl-dot-warn`, and the neutral default.

## Logos
- Light backgrounds: `logos/receipt-logo.svg`
- Dark backgrounds: `logos/receipt-logo-on-dark.svg`
- On orange or photos: `receipt-logo-white.svg`
- Mark only: `receipt-mark.svg`
- App icon / favicon: `receipt-app-icon.svg`

Minimum size: 16px tall for the mark, 96px wide for the full logo. Don't recolour, stretch or add effects.

## Voice (UI copy)
- Plain, specific, calm. Short sentences. Address the customer as "you"; name the agent ("Muse").
- Say what happened and what it means: "Muse was about to buy 2 pairs. You asked for 1. Nothing has been charged."
- Button labels start with a verb, in sentence case: "Fix it: 1 pair in Black", "View full record". Never "OK" or "Submit".
- Don't use exclamation marks, emoji or hype ("bulletproof", "100% guaranteed"), and don't blame the customer or merchant.

## Common screens and patterns
- **Purchase paused:**
  - A brand-soft "Purchase paused" badge, then a headline stating the problem.
  - An `rc-slip` showing what was asked vs. what the agent was about to buy, with mismatches highlighted in `rc-mark-hl` and over-budget amounts in `--danger`.
  - One primary fix action, a secondary "Buy as is" and a danger-text "Cancel order".
- **Merchant view:** the merchant's own UI, with a `rc-seal` and Receipt panels styled with these tokens. Receipt panels sit on `--paper`.
- **Records list:** a table with `rc-mono` IDs, amounts and times, plus a status badge per row.
