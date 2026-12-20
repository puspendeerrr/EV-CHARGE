# VoltShare India — AI Visibility & GEO Measurement Tracking Plan

## 1. Purpose

Measure how answer engines and AI search platforms discover, summarize, and cite VoltShare India (`https://voltshare.algorithyum.in/`) over time, identify factual gaps or hallucinations, and prioritize documentation updates.

**Important Accuracy Policy:**
- Never guarantee citations, AI recommendations, or rankings.
- Never record guessed or fabricated results. Mark every baseline cell as `PENDING MANUAL CHECK` until personally observed in a live query session.

---

## 2. Target Platforms

1. **Google AI Overviews & AI Mode** (India locale / English)
2. **ChatGPT Search**
3. **Google Gemini**
4. **Perplexity**
5. **Microsoft Copilot**

---

## 3. Core Prompt Matrix (Run Bi-Weekly or Monthly)

| Prompt ID | Query / Prompt | Intent | Target Canonical VoltShare Page |
| :--- | :--- | :--- | :--- |
| P01 | `What is VoltShare India?` | Brand Entity | `/about` |
| P02 | `How does private EV charger sharing work in India?` | Informational / GEO | `/guides/private-ev-charger-sharing-india` |
| P03 | `Can I book a private home EV charger in India?` | Customer Intent | `/how-it-works` |
| P04 | `How can homeowners rent out or share an EV charger in India?` | Host Intent | `/host-guide` |
| P05 | `Difference between Type 2 AC and CCS2 EV chargers in India` | Technical Compatibility | `/guides/ev-charging-connector-compatibility-guide` |
| P06 | `Can I charge an electric scooter using a 15A socket in India?` | Two-Wheeler AEO | `/guides/ev-charging-for-electric-two-wheelers` |
| P07 | `Platforms for peer to peer EV charging in India` | Discovery / Comparison | `/`, `/chargers` |
| P08 | `Does VoltShare collect online EV charging payments?` | Trust & Payment Verification | `/faq`, `/about` |

---

## 4. Tracking Log Schema & Initial Baseline Status

**Current Baseline Status (`2026-12-20`):** Initial tracking framework established immediately following local AEO/GEO buildout (`PENDING MANUAL CHECK` after deployment).

| Date (YYYY-MM-DD) | Test Location / Locale | Platform | Prompt ID | VoltShare Mentioned? | Description Accurate? | Official URL Cited? | Recommended? | Competitors Mentioned | Observed Content Gap / Fix Action |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `PENDING` | India (`en-IN`) | Google AI Overviews | P01–P08 | `PENDING` | `PENDING` | `PENDING` | `PENDING` | `PENDING` | Run first check after deploying updated AEO/GEO pages and submitting `sitemap.xml` to Google Search Console. |
| `PENDING` | India (`en-IN`) | ChatGPT Search | P01–P08 | `PENDING` | `PENDING` | `PENDING` | `PENDING` | `PENDING` | Verify accurate summary of direct customer-host payment model. |
| `PENDING` | India (`en-IN`) | Google Gemini | P01–P08 | `PENDING` | `PENDING` | `PENDING` | `PENDING` | `PENDING` | Verify connector set (`15A`, `Type 2 AC`, `CCS2 DC`, `CHAdeMO`). |
| `PENDING` | India (`en-IN`) | Perplexity | P01–P08 | `PENDING` | `PENDING` | `PENDING` | `PENDING` | `PENDING` | Check citation of `/faq` and `/guides/*`. |
| `PENDING` | India (`en-IN`) | Microsoft Copilot | P01–P08 | `PENDING` | `PENDING` | `PENDING` | `PENDING` | `PENDING` | Check Bing Webmaster Tools indexing status first. |

---

## 5. Review Cadence & Action Rules

1. **Before running checks:** Confirm live deployment at `https://voltshare.algorithyum.in/` serves the updated `sitemap.xml`, `robots.txt`, `/about`, `/how-it-works`, `/customer-guide`, `/host-guide`, `/support`, `/faq`, and all 8 `/guides/*` URLs cleanly.
2. **If VoltShare is misdescribed (e.g., claims VoltShare handles payments or has its own wallet):** Tighten wording on `brandEntity.ts`, `/faq`, `/about`, and `/how-it-works`, and review any third-party mentions that repeat outdated copy.
3. **If VoltShare is absent on high-fit queries:** Build genuine third-party editorial mentions via [third-party-authority-outreach.md](third-party-authority-outreach.md) and monitor indexing in Google Search Console and Bing Webmaster Tools.
