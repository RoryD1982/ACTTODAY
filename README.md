# ACT — website concept

A modern, static rebuild of acttoday.com for B2B enquiries and recruitment. Plain HTML, CSS and JS, with no build step, so it runs on GitHub Pages as-is.

## Pages
| File | Purpose |
|---|---|
| `index.html` | Home: two paths (business / careers), solutions, AI + human demo, animated film, industries, 3D globe of sites, insights |
| `solutions.html` | All 9 Total Experience solutions, launch process |
| `industries.html` | 11 industries |
| `about.html` | ESOP story, timeline, locations globe |
| `careers.html` | Role finder (links to Dayforce), "life at ACT" film, benefits, hiring steps, FAQ |
| `insights.html` + `insights/*.html` | Articles and news with category filters |
| `industries/*.html` | One page per industry (11): challenges, ACT advantage, services, common programs |
| `savings-calculator.html` | Interactive savings estimate with lead capture (estimate is attached to the enquiry) |
| `find-your-role.html` | 6-question careers quiz → role + site → Dayforce or recruiter call-back. Also embedded on Careers. Use as the landing page for recruitment ads |
| `contact.html` | B2B enquiry form and careers form (tabbed; `?type=careers` opens careers) |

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
