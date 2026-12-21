# ACT — website concept

A modern, static rebuild of acttoday.com for B2B enquiries and recruitment. Plain HTML, CSS and JS, with no build step, so it runs on GitHub Pages as-is.

## Pages and URLs (mirror acttoday.com exactly)
Every page lives at the same address as on acttoday.com, so a WordPress build needs no redirects.

| URL | Template |
|---|---|
| `/` | Homepage |
| `/solutions/` + 9 × `/solutions/{customer-care, technical-support, artificial-intelligence, fraud-prevention, concierge, back-office, collections, omnichannel, sales}/` | Solutions overview + solution template |
| `/industries/` + 11 × `/industries/{slug}/` (incl. `retail`) | Industry template. `banking-wealth-management` is new (no live page today) |
| `/why-act/`, `/about-act/`, `/life-at-act/` | Company pages |
| `/careers/`, `/careers-faqs/` | Careers + FAQs by location (with follow-up form) |
| `/blog/`, `/blog/{post}/` | Blog listing + single post template (existing 69 posts keep their URLs) |
| `/newsroom/`, `/resources/` | News listing; reports, case studies, webinars |
| `/contact/` | Contact |
| `/savings-calculator/`, `/find-your-role/` | **New** pages (no existing URL) |

In WordPress: keep each page's slug, use custom post types for Industries/Solutions, and the existing posts, news, reports, case studies and webinars simply pick up the new theme.

## Brand
Taken from acttoday.com and set in `:root` in `assets/css/site.css`.
- **Type, buttons and accents:** logo blue `#0C34EB` only, on white, light grey `#F4F6FA` or deep navy.
- **Colour tiles** (industries, benefits, article images) cycle ACT's tile colours: purple `#8A4CEA` · pink `#F14AB3` · teal `#15CAD8` · orange `#EF783F` · green `#198754`, with white text and a round white arrow.

## Forms → HubSpot
At the top of `assets/js/site.js`, fill in `hubspotPortalId`, `b2bFormId` and `careersFormId`. Until then, forms open an email draft to info@ / recruiting@acttoday.com.

## Swapping the HTML films for real video
Any `.film` element can play an MP4 instead of the animated scenes. Add the attributes, e.g.
`<div class="film" data-src="assets/video/brand.mp4" data-poster="assets/img/poster.jpg">`.

## Before going live
- Remove `<meta name="robots" content="noindex, nofollow">` from each page (it stops the concept from competing with the live site in Google).
- Add GA4 / GTM and the HubSpot tracking code to the `<head>`.
- Replace generated artwork with real team and site photography where available.
