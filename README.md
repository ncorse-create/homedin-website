# HomedIn website

Marketing site for **HomedIn**, the home maintenance app for iPhone and iPad ([App Store](https://apps.apple.com/us/app/homedin/id6762814321)).

Static HTML, CSS and vanilla JS. No build step and no third-party scripts. Plus Jakarta Sans is self-hosted.

- Live (GitHub Pages): https://ncorse-create.github.io/homedin-website/
- Design system: Direction C "Soft & calm". Coral `#E8674F`, ivory `#F8F6F3`, pastel tints, and Iris `#7461BE` used only for AI.

## Pages

| File | What it is |
|---|---|
| `index.html` | Landing page: hero, trust strip, features (Today/Plan, Homebook), Ask AI, home scan and reports, audiences, how it works, plans, FAQ, final CTA |
| `realtors.html` | Landing page for real estate agents |
| `support.html` | Support page. The form opens the visitor's email app (`mailto:`), with no backend |
| `privacy.html` | Privacy Policy (draft, see below) |
| `terms.html` | Terms of Use (draft, see below) |
| `PRIVACY-POLICY.md` | Plain Markdown copy of the Privacy Policy |
| `TERMS.md` | Plain Markdown copy of the Terms of Use |
| `guides/` | Home care guides: an index plus ten step-by-step guides with checklists, schedules and JSON-LD |
| `quote-check.html` | Free browser quote check: compares a contractor quote with cited general US estimates and lists scope red flags and questions |
| `handover.html` | House file handover: build a house file and share it as a link (data lives in the URL `#hf=` hash) or print/PDF |
| `centriq.html` | Landing page for former Centriq users |
| `es/index.html` | Spanish (US) landing page |
| `assets/js/realtor-gift.js`, `quote-check.js`, `handover.js` | Client-side scripts for the realtor gift kit, quote check and house file. Nothing is uploaded |
| `assets/img/app-store-qr.svg` | QR code that opens HomedIn on the App Store |
| `sitemap.xml` | Sitemap of the public pages |
| `robots.txt` | Allows crawling and points to the sitemap |

## Pricing and remaining placeholders

HomedIn 2.0 is live on the US App Store. The pricing section (`index.html`, `#pricing`) lists:

- **Free:** 15 AI credits to start, then 5 credits a month. A quote check uses 5 credits.
- **HomedIn+:** $5.99/month or $49.99/year, with a 7-day free trial and 150 AI credits a month.
- **Existing Pro owners** keep the access they bought. The old Pro plans are not advertised to new buyers.

The same prices are in the page's structured data (JSON-LD) and in the Terms of Use. `sitemap.xml` and `robots.txt` point to the GitHub Pages site.

Still marked with `data-placeholder`:
- **Support email** is `persueapps@gmail.com`, matching the app's `HelpCopy.supportAddress`. Change it in `support.html`, `privacy.html`, `realtors.html` and `PRIVACY-POLICY.md` if you move to a HomedIn domain address.
- **Domain.** Canonical and Open Graph URLs point to `https://ncorse-create.github.io/homedin-website/`. If you add a custom domain, update those `<meta>`/`<link rel="canonical">` tags and add a `CNAME` file.
- **Realtor closing gift kit** on `realtors.html` makes a co-branded card and welcome sheet in the browser and prints or saves them as a PDF. It can include the founding member code `HOMEDINFOUNDER` (HomedIn+ Yearly, $29.99 the first year).
- **Testimonials**: a hidden `#testimonials` section is ready. Only add real quotes you have permission to use.
- **Privacy Policy** is a draft and not legal advice. Have it reviewed before publishing, and keep `privacy.html`, `PRIVACY-POLICY.md`, the in-app consent text, the App Privacy answers and `PrivacyInfo.xcprivacy` saying the same thing.
- **Terms of Use** is a draft and not legal advice. Have it reviewed before publishing, and keep `terms.html` and `TERMS.md` in sync with the in-app HomedIn+ paywall and Apple's Licensed Application End User License Agreement.

## Local preview

Open `index.html` in a browser, or run `python3 -m http.server` in this folder.
