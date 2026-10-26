/* GENERATED FROM tokens.json -- DO NOT EDIT. Run scripts/build-tokens.mjs. */
// Portable design tokens (colors as hex). Web consumes the theme via
// src/index.css; mobile (Expo) and any other platform import this object so the
// whole product shares one source of truth.
export const tokens = {
  "color": {
    "light": {
      "primary": "#349377",
      "secondary": "#eee8dd",
      "accent": "#e6704c",
      "background": "#f9f7f1",
      "foreground": "#232d3e",
      "border": "#e3ddd3",
      "card": "#fefdfb",
      "cardForeground": "#232d3e",
      "popover": "#fefdfb",
      "popoverForeground": "#232d3e",
      "primaryForeground": "#ffffff",
      "secondaryForeground": "#313e54",
      "muted": "#eeeae3",
      "mutedForeground": "#6a788a",
      "accentForeground": "#ffffff",
      "destructive": "#d43535",
      "destructiveForeground": "#ffffff",
      "input": "#ddd6ca",
      "ring": "#349377",
      "chart1": "#349377",
      "chart2": "#e6704c",
      "chart3": "#4a9acf",
      "chart4": "#e3b33b",
      "chart5": "#9e77c0",
      "sidebar": "#1e2a39",
      "sidebarForeground": "#f5f2ea",
      "sidebarBorder": "#313e4e",
      "sidebarPrimary": "#6bccaf",
      "sidebarPrimaryForeground": "#1d293a",
      "sidebarAccent": "#2d3949",
      "sidebarAccentForeground": "#f5f2ea",
      "sidebarRing": "#6bccaf"
    },
    "dark": {
      "primary": "#8959f7",
      "secondary": "#222b3a",
      "accent": "#21d5ed",
      "background": "#0a0f1e",
      "foreground": "#f8fafc",
      "border": "#293447",
      "card": "#152033",
      "cardForeground": "#f8fafc",
      "popover": "#152033",
      "popoverForeground": "#f8fafc",
      "primaryForeground": "#f8fafc",
      "secondaryForeground": "#f8fafc",
      "muted": "#222b3a",
      "mutedForeground": "#94a3b8",
      "accentForeground": "#0a0f1e",
      "destructive": "#f87272",
      "destructiveForeground": "#0a0f1e",
      "input": "#2d394e",
      "ring": "#8959f7",
      "chart1": "#21c45d",
      "chart2": "#f59f0a",
      "chart3": "#21d5ed",
      "chart4": "#8959f7",
      "chart5": "#f87272",
      "sidebar": "#0f1729",
      "sidebarForeground": "#f8fafc",
      "sidebarBorder": "#293447",
      "sidebarPrimary": "#8959f7",
      "sidebarPrimaryForeground": "#f8fafc",
      "sidebarAccent": "#222b3a",
      "sidebarAccentForeground": "#f8fafc",
      "sidebarRing": "#8959f7"
    }
  },
  "fontFamily": {
    "sans": [
      "DM Sans",
      "sans-serif"
    ],
    "serif": [
      "Manrope",
      "sans-serif"
    ],
    "mono": [
      "DM Mono",
      "monospace"
    ]
  },
  "radius": "0.9rem",
  "spacing": "0.25rem"
} as const;

export type Tokens = typeof tokens;
export default tokens;
