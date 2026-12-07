# HVSlot (`HVS0005`) — Simple Online Booking Page & CRM SaaS

**Managed by [HenryVoSelects](https://www.henryvoselects.com/hvslot)** • **Live Subdomain:** [https://hvslot.henryvoselects.com/](https://hvslot.henryvoselects.com/)

HVSlot (`HVS0005`) is a lightweight, mobile-first online booking and pre-order web portal built for spas, salons, restaurants, clinics, tour operators, and local or global service businesses[cite: 2, 10]. Guests reserve a time slot, table, or pre-order in 30 seconds with **zero deposit** and **pay upon arrival**, while business owners keep **100% of their revenue (0% booking commission)**[cite: 2, 10].

---

## Live Pages & Bilingual Architecture (`EN` + `/vi/`)

All pages are hosted via GitHub Pages and served over global SSL on Cloudflare at **`https://hvslot.henryvoselects.com/`**:

| Page | English (Canonical / `x-default`) | Vietnamese (`/vi/`) | Google Sites Embed Target |
| :--- | :--- | :--- | :--- |
| **HVSlot Home & Overview** | `https://hvslot.henryvoselects.com/` | `https://hvslot.henryvoselects.com/vi/` | `henryvoselects.com/hvslot` |
| **2027 Pricing & Plans** | `https://hvslot.henryvoselects.com/hvslot-pricing-and-plans.html` | `https://hvslot.henryvoselects.com/vi/hvslot-pricing-and-plans.html` | `henryvoselects.com/hvslot/pricing-and-plans` |
| **Setup Inquiries Portal** | `https://hvslot.henryvoselects.com/inquiries.html` | `https://hvslot.henryvoselects.com/vi/inquiries.html` | `henryvoselects.com/hvslot/inquiries` |

---

## Repository Structure

```text
home/                                      # Publishes to [https://hvslot.henryvoselects.com/](https://hvslot.henryvoselects.com/)
├── .github/
│   └── workflows/
│       └── auto-translate-vi.yml          # Auto-translates root EN .html files to /vi/
├── scripts/
│   └── translate-vi.mjs                   # Bilingual translation & hreflang/link sync script
├── index.html                             # Main English Homepage (Overview + Menu Cards + Quick Form)
├── hvslot-pricing-and-plans.html          # 2027 Standalone & Combo Plans + Interactive Maintenance Toggle
├── inquiries.html                         # Dedicated Client Onboarding & Quick-Fill Inquiry Portal
├── sitemap.xml                            # Bilingual XML Sitemap (x-default, en, vi)
├── robots.txt                             # Search engine crawler & sitemap rules
├── vi.html                                # Auto-synced legacy Vietnamese homepage redirect/copy
└── vi/                                    # Auto-generated Vietnamese pages (do not edit manually)
    ├── index.html
    ├── hvslot-pricing-and-plans.html
    └── inquiries.html
