# VoltShare India — Organic Growth, SEO, AEO, GEO & Analytics Playbook

## 1. Search Console, Webmaster Tools & Analytics Setup

VoltShare India (`https://voltshare.algorithyum.in/`) uses a privacy-safe analytics wrapper ([`client/src/utils/analytics.ts`](../client/src/utils/analytics.ts)) that filters blocked PII keys (`password`, `token`, `email`, `phone`, `address`, `latitude`, `longitude`, notes).

### Values You Must Configure Externally
1. **Google Search Console (`https://voltshare.algorithyum.in/`)**
   - Verify domain ownership via DNS `TXT` record in `algorithyum.in`.
   - Submit sitemap URL: `https://voltshare.algorithyum.in/sitemap.xml`.
   - Inspect `/` and `/chargers` using URL Inspection to confirm rendered HTML visibility.
2. **Google Analytics 4 (GA4)**
   - Create a GA4 Web Stream for `https://voltshare.algorithyum.in/`.
   - Copy your Measurement ID (`G-XXXXXXXXXX`) into Vercel Environment Variable `VITE_GA_MEASUREMENT_ID` and redeploy.
   - Do **not** enable form-interaction auto-capture that scrapes email/password fields.
3. **Google Tag Manager (Optional)**
   - If you later centralize pixels/tags, deploy GTM via a verified container ID and keep strict trigger exclusions on `/login`, `/register`, `/account`, `/bookings/*`, `/host/*`, and `/admin/*`.
4. **Bing Webmaster Tools**
   - Import verified site from Google Search Console or verify via DNS `TXT` / CNAME, and submit `https://voltshare.algorithyum.in/sitemap.xml`.
5. **Microsoft Clarity (Optional)**
   - If enabled in your analytics container, mask all input fields (`data-clarity-mask="true"`) and disable recording on `/login`, `/register`, `/account`, `/bookings/*`, and `/admin/*` to protect user privacy.

### Tracked Funnel Events (Privacy-Safe)
- `page_view` (sanitized pathname without query params/tokens)
- `search_chargers` (`city`, `state`, `connector_type`, `results_count`)
- `view_charger` (`connector_type`, `power_kw`, `city`, `state`)
- `begin_registration` / `complete_registration`
- `begin_host_onboarding` / `complete_host_onboarding` (`city`, `state`)
- `submit_booking_request` (`pricing_type`, `connector_type`, `city`)

---

## 2. Keyword Research & Page Mapping (India)

> **Note:** No search volume or keyword difficulty scores are fabricated here. Validate exact monthly Indian search volume inside Google Keyword Planner and Search Console once indexed.

| Cluster & Intent | Target Keywords | Mapped Page |
| --- | --- | --- |
| Primary / Marketplace (Commercial) | `EV charging stations in India`, `Private EV charging stations`, `Find EV charging stations`, `EV charger sharing` | `/` and `/chargers` |
| Customer Discovery (Commercial / Transactional) | `EV charger booking`, `Book a private EV charging station`, `EV charging near me`, `EV charging point near me` | `/chargers` |
| Host Supply (Host Intent) | `List your EV charger`, `Rent out EV charger`, `Share your home EV charger`, `Earn money by sharing EV chargers` | `/`, `/guides/share-home-ev-charger-india`, `/host/onboarding` |
| Connector & Technical (Informational / AEO) | `Type 2 EV charger near me`, `CCS2 charging station near me`, `EV charging for electric cars`, `What is EV charger sharing` | `/faq`, `/guides/type-2-vs-ccs2-ev-charging-india`, `/guides/ev-charging-electric-cars-and-scooters-india` |
| Residential & Apartments (Informational) | `EV charging in apartments`, `EV charging points in residential areas`, `Private EV charging in India` | `/guides/ev-charging-apartment-residents-india`, `/about` |
| Local India (Local Search Intent) | `EV charging in Haryana`, `EV charging in Panipat`, `EV charging in Gurgaon`, `EV charging in Delhi`, `EV charging in Chandigarh` | `/ev-charging/haryana`, `/ev-charging/panipat`, `/ev-charging/gurgaon`, `/ev-charging/delhi`, `/ev-charging/chandigarh`, `/ev-charging/bengaluru` |

---

## 3. Sustainable 20-Article Editorial Calendar

Published immediately (`1–8` in `/guides`) + scheduled cadence (`9–20`, 2 guides/week over 6 weeks):
- **Weeks 1–2 (Core Foundation — Published):** `1` Complete Guide to EV Charging in India, `2` How EV Charger Sharing Works, `3` Type 2 vs CCS2, `4` Share Home Charger Responsibly, `5` Apartment Residents & RWAs, `6` Cars & Scooters, `7` Safety & Direct Payments, `8` Haryana & Delhi NCR Landscape.
- **Week 3:** `9` Electric Scooters & 2W Guide, `10` EV Charging Costs in India (INR).
- **Week 4:** `11` Choosing a Home Charger, `12` Private vs Public EV Charging.
- **Week 5:** `13` Booking & IST Slot Locking, `14` EV Connector Guide.
- **Week 6:** `15` Panipat & NH-44 Planning, `16` Offsetting Home Charger Costs.
- **Week 7:** `17` RWA & Society Parking Bays, `18` Host Onboarding Checklist.
- **Week 8:** `19` Monsoon EV Charging Safety, `20` Peer-to-Peer EV Infrastructure Outlook.

---

## 4. Legitimate India Backlinks & Outreach Plan

### Outreach Targets
- **Indian EV Owner Communities:** City Telegram/WhatsApp EV owners groups (Tata Nexon EV, Tiago EV, MG ZS EV, Ather, Ola owners clubs), r/CarsIndia / EV forums (transparent helpful participation—no spam).
- **Residential Welfare Associations (RWAs):** Condo/society management committees in Gurugram, Noida, Panipat, Chandigarh, Bengaluru seeking shared society bay booking tools.
- **Indian Automotive & EV Blogs:** Guest technical guides on Type 2 vs CCS2, monsoon charging safety, and residential charging calculators.
- **Educational & Clean Mobility Discussions:** University engineering clubs, EV startup directories, and open EV infrastructure maps/discussions.

### Sample Ethical Outreach Template (RWA / Society Secretary)
> Subject: Shared EV Charging Scheduling for [Society Name] Parking Bays  
> Hello [Name],  
> Many apartment EV owners in [City] struggle to schedule shared parking chargers without conflicts. We built **VoltShare India** (`https://voltshare.algorithyum.in/`) so individual charger owners or society bays can publish fixed IST charging hours, set transparent INR rates, and approve requests without sharing private home details publicly. Payments stay direct between driver and host—VoltShare charges no payment processing fee. Happy to share a 2-minute walkthrough if helpful for residents.  
> Best regards, [Your Name]

### Sample Outreach Template (EV Community / Blog Editor)
> Subject: Data-backed India EV Connector & Home Sharing Guide Contribution  
> Hi [Editor Name],  
> We put together a practical guide comparing 15A sockets, Type 2 AC, and CCS2 DC usage across Indian homes and apartments (`https://voltshare.algorithyum.in/guides/type-2-vs-ccs2-ev-charging-india`). If you’re covering residential EV adoption or Delhi NCR / Haryana charging gaps, happy to contribute an original non-promotional walkthrough for your readers.

---

## 5. 30 / 60 / 90-Day Organic Growth Roadmap

- **Days 1–30 (Technical Foundation & Indexing):**
  - Verify `https://voltshare.algorithyum.in/` in Google Search Console & Bing Webmaster Tools, submit `sitemap.xml`, configure GA4 `VITE_GA_MEASUREMENT_ID`, complete `VS-H02` custom API domain (`api.voltshare.algorithyum.in`), onboard initial hosts in Haryana/Delhi NCR/metros, and inspect Search Console indexing reports.
- **Days 31–60 (Content Cadence & Local Signals):**
  - Publish editorial guides `#9–16` on weekly cadence, expand regional pages only for cities with live verified hosts, collect authentic completed-booking driver reviews, and conduct RWA + EV club outreach.
- **Days 61–90 (Optimization & Conversion Tuning):**
  - Analyze Search Console query CTR and GA4 funnel drop-offs (`search_chargers -> view_charger -> begin_registration -> submit_booking_request`), refine titles/meta descriptions based on real impressions, publish guides `#17–20`, and run live Lighthouse Core Web Vitals checks in Chrome against production Vercel URLs.
