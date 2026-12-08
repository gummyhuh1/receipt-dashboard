// Receipt design system for Tailwind. Requires tokens.css to be loaded (colors are CSS variables, so dark mode just works).
/** @type {import('tailwindcss').Config} */
module.exports = {
  "darkMode": [
    "selector",
    "[data-theme=\"dark\"]"
  ],
  "theme": {
    "extend": {
      "colors": {
        "paper": "var(--paper)",
        "surface": "var(--surface)",
        "surface-sunken": "var(--surface-sunken)",
        "line": "var(--line)",
        "line-strong": "var(--line-strong)",
        "ink": "var(--ink)",
        "ink-muted": "var(--ink-muted)",
        "brand": "var(--brand)",
        "brand-strong": "var(--brand-strong)",
        "brand-hover": "var(--brand-hover)",
        "on-brand": "var(--on-brand)",
        "brand-text": "var(--brand-text)",
        "brand-soft": "var(--brand-soft)",
        "brand-soft-text": "var(--brand-soft-text)",
        "verified": "var(--verified)",
        "verified-soft": "var(--verified-soft)",
        "review": "var(--review)",
        "review-soft": "var(--review-soft)",
        "review-text": "var(--review-text)",
        "danger": "var(--danger)",
        "danger-soft": "var(--danger-soft)",
        "on-danger": "var(--on-danger)",
        "focus-ring": "var(--focus-ring)"
      },
      "fontFamily": {
        "sans": [
          "Outfit",
          "ui-sans-serif",
          "system-ui",
          "sans-serif"
        ],
        "mono": [
          "JetBrains Mono",
          "ui-monospace",
          "monospace"
        ]
      },
      "spacing": {
        "s1": "4px",
        "s2": "8px",
        "s3": "12px",
        "s4": "16px",
        "s5": "24px",
        "s6": "32px",
        "s7": "48px",
        "s8": "64px"
      },
      "borderRadius": {
        "sm": "6px",
        "md": "10px",
        "lg": "16px",
        "pill": "999px"
      },
      "boxShadow": {
        "float": "var(--shadow-float)"
      }
    }
  }
};
