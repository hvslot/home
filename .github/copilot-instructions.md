# GitHub Copilot Instructions — HVSlot (`HVSlot/home`)

You are editing the official SaaS portal website for **HVSlot** (`HVS0005`), hosted from the private `HVSlot/home` repository via **Cloudflare Pages** at **`https://hvslot.com/`**. Follow every rule below whenever creating or modifying files.

---

## 1. Brand Identity & Subdomain Ecosystem

- **Brand Name:** **HVSlot** (`HVS0005`)
- **Official Slogan:** `Your Own Simple Online Booking Page` *(Never use the legacy "Managed by HenryVoSelects" slogan in headers or footers.)*
- **SaaS Positioning:** Direct Booking, Pre-Order & AI Customer Workspace for Local & Cross-Border Businesses (0% booking commission, pay on arrival/delivery).
- **Domain & Subdomain Architecture:**
  - `https://hvslot.com/` — Official SaaS brand portal & documentation (this repository).
  - `https://app.hvslot.com/` — Merchant Workspace / Owner Portal (separate app; link via the header **Owner Login** button).
  - `https://<brand>.hvslot.com/` — Client public storefronts (always use `yourbrand.hvslot.com` as the placeholder example; never use legacy `hvslot.com/yourbrand`, `hvslot.henryvoselects.com`, or `hvslot.github.io/home`).
  - `https://www.henryvoselects.com/hvslot` — Parent consultancy showcase in Da Nang, Vietnam (always add `target="_top"` on links pointing to `henryvoselects.com` so Google Sites embeds navigate cleanly).
- **Official Support Contacts:**
  - **WhatsApp:** `+84 899 945 679` (`https://wa.me/84899945679`)
  - **Email:** `sales@henryvoselects.com`

---

## 2. Visual Design System & Frontend Rules

- **Architecture:** Zero-build, self-contained static HTML5 + modern CSS + vanilla JavaScript. Do **not** introduce React, Tailwind build steps, npm bundlers, or heavy external CSS/JS frameworks.
- **Exact CSS Brand Variables (use across every page):**
  ```css
  :root {
    --espresso: #4A3525;       /* Primary brand brown */
    --espresso-dark: #2E1F14;  /* Headings, dark callouts, footer */
    --gold: #C89D44;           /* Champagne gold borders & accents */
    --gold-light: #F6EBD2;     /* Soft gold badge/hover fill */
    --gold-border: #E2C98F;    /* Card & pill borders */
    --yellow: #F4C430;         /* Sunburst yellow primary CTA */
    --yellow-hover: #E3B31E;   /* Primary CTA hover */
    --white: #FFFFFF;          /* Cards & sticky header */
    --bg-warm: #FAF8F5;        /* Warm cream page background */
    --slate: #6E737B;          /* Muted secondary text */
    --border: #E6E2DA;         /* Subtle dividers */
    --text: #2B241E;           /* Body copy */
    --radius: 14px;
    --shadow: 0 8px 28px rgba(74, 53, 37, 0.08);
  }