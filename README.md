# HVSlot — Your Own Simple Online Booking Page & Local Commerce SaaS

**Official SaaS Portal:** [https://hvslot.com/](https://hvslot.com/) • **Merchant Workspace:** [https://app.hvslot.com/](https://app.hvslot.com/) • **Consultancy Showcase:** [Henry Vo Selects](https://www.henryvoselects.com/hvslot)

**HVSlot** is a B2B Direct Booking, Pre-Order & AI Customer Workspace SaaS built for spas, salons, restaurants, clinics, tour operators, and local or cross-border businesses. Guests reserve appointments or pre-order products online with **0% booking commission** and pay on arrival/delivery, while owners manage bookings, AI-assisted live guest chat, and CRM follow-ups from one unified workspace.

---

## Subdomain Ecosystem

| Domain | Role in the HVSlot Platform |
| :--- | :--- |
| **`https://hvslot.com/`** | Official SaaS brand portal, storefront showcase, 2027 pricing, Owner's Guide docs, and brand onboarding (hosted from this repo on Cloudflare Pages). |
| **`https://app.hvslot.com/`** | Merchant Workspace App where business owners and staff manage catalogs, bookings, pre-orders, AI live guest chat, CRM follow-ups, promos, and reviews. |
| **`https://<brand>.hvslot.com/`** | Branded public booking and pre-order storefronts (e.g., `yourbrand.hvslot.com`), with optional upgrade to a custom domain. |

---

## Live Bilingual Pages (`EN` + `/vi/`)

| Page | English (`x-default` / Canonical) | Vietnamese (`/vi/`) |
| :--- | :--- | :--- |
| **Platform Homepage** | `https://hvslot.com/` | `https://hvslot.com/vi/` |
| **Platform & Workspace** | `https://hvslot.com/platform.html` | `https://hvslot.com/vi/platform.html` |
| **Live Storefront Showcase** | `https://hvslot.com/showcase.html` | `https://hvslot.com/vi/showcase.html` |
| **2027 Pricing & Plans** | `https://hvslot.com/hvslot-pricing-and-plans.html` | `https://hvslot.com/vi/hvslot-pricing-and-plans.html` |
| **Official Owner's Guide** | `https://hvslot.com/knowledge/hvslot-app-owners-guide.html` | `https://hvslot.com/vi/knowledge/hvslot-app-owners-guide.html` |
| **Brand Inquiries Portal** | `https://hvslot.com/inquiries.html` | `https://hvslot.com/vi/inquiries.html` |

---

## Repository Structure (`HVSlot/home`)

```text
HVSlot/home/                               # Private Repo -> Cloudflare Pages ([https://hvslot.com/](https://hvslot.com/))
├── .github/
│   ├── copilot-instructions.md            # Brand palette, subdomain & product guardrails
│   └── workflows/
│       └── auto-translate-vi.yml          # Auto-translates root & knowledge/ EN HTML files to /vi/
├── scripts/
│   └── translate-vi.mjs                   # Gemini API bilingual translation & hreflang sync script
├── index.html                             # Platform Homepage
├── platform.html                          # Storefront Actions, AI Live Chat & CRM Capabilities
├── showcase.html                          # Interactive <brand>.hvslot.com Storefront Preview
├── hvslot-pricing-and-plans.html          # 2027 Pricing, Combo Packs & Maintenance Toggle
├── inquiries.html                         # Brand Request & Quick-Fill Onboarding Portal
├── knowledge/
│   └── hvslot-app-owners-guide.html       # Official Owner's Guide for app.hvslot.com
├── sitemap.xml                            # Bilingual XML Sitemap (x-default, en, vi)
├── robots.txt                             # Crawler directives pointing to [https://hvslot.com/sitemap.xml](https://hvslot.com/sitemap.xml)
├── vi.html                                # Auto-synced legacy Vietnamese homepage copy
└── vi/                                    # Auto-generated Vietnamese mirror (do not edit manually)
    ├── index.html
    ├── platform.html
    ├── showcase.html
    ├── hvslot-pricing-and-plans.html
    ├── inquiries.html
    └── knowledge/
        └── hvslot-app-owners-guide.html