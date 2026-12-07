# Trafigura Theme Update Guide

This guide documents all the standard updates that need to be applied when uploading or updating a Trafigura WordPress theme.

**Maintenance rule:** Whenever we ship a theme customization that must be re-applied after an Udesly/Webflow theme drop, add it here **in the same PR/change** (new section + checklist item + verify command when useful). Also update `.cursor/rules/theme-updates.mdc`.

**Theme Version (root `style.css`):** live header is `Version: 5.2.2`. On every theme code change that ships to the site, bump the **patch** by one (`5.2.2` → `5.2.3` → `5.2.4` …) in the same change. Skip the bump for docs/reports/checklist-only edits. Asset cache-bust `ver=` query strings stay separate (still bump those when CSS/JS files change).

## 1. Related Partners Script Updates

### Files to update:
- `/related-partner.js` (minified version)
- `/unminified/related-partner.js` (readable version)

### Changes needed:
1. **Add dash normalization** - Fixes matching issues between different dash types (-, –, —)
2. **Hide section when no matches** - Hides the entire "Other partnerships" section if no related partners are found

### Updated code (unminified version):

```javascript
document.addEventListener("DOMContentLoaded", function () {
  // Helper function to normalize dashes for consistent matching
  function normalizeDashes(str) {
    return str.replace(/[-–—]/g, '-'); // Replace all dash types with regular hyphen
  }

  // Collect all partner-related-text values into an array
  var relatedTexts = Array.from(
    document.querySelectorAll(".partner-related-text")
  ).map(function (elem) {
    return normalizeDashes(elem.textContent.trim());
  });

  // Get all partner--item elements
  var partnerItems = Array.from(document.querySelectorAll(".partner--item"));

  // Filter partner--items to find those where heading-32 matches any relatedText
  var matchedItems = partnerItems
    .filter(function (item) {
      var headingText = normalizeDashes(item.querySelector(".heading-32").textContent.trim());
      return relatedTexts.includes(headingText);
    })
    .slice(0, 3); // Get only the first 3 matching elements

  // If no matches found, hide the entire section
  if (matchedItems.length === 0) {
    var section = document.querySelector(".section.is--other-partners");
    if (section) {
      section.style.display = "none";
    }
    return;
  }

  // Hide all partner--items initially
  partnerItems.forEach(function (item) {
    item.style.display = "none";
  });

  // Show only the matched items
  matchedItems.forEach(function (item) {
    item.style.display = "block";
  });
});
```

### Minified version:

```javascript
document.addEventListener("DOMContentLoaded",function(){function e(e){return e.replace(/[-–—]/g,"-")}var t=Array.from(document.querySelectorAll(".partner-related-text")).map(function(t){return e(t.textContent.trim())}),n=Array.from(document.querySelectorAll(".partner--item")),r=n.filter(function(n){var r=e(n.querySelector(".heading-32").textContent.trim());return t.includes(r)}).slice(0,3);if(0===r.length){var i=document.querySelector(".section.is--other-partners");return void(i&&(i.style.display="none"))}n.forEach(function(e){e.style.display="none"}),r.forEach(function(e){e.style.display="block"})});
```

---

## 2. Collection Order Updates

### Requirement:
All collections should display from **newest to oldest** (DESC order)

### Files to update:
All query files in `/template-parts/query/` that contain `"order" => "ASC"`

### Change to make:
Replace: `"order" => "ASC",`  
With: `"order" => "DESC",`

### Affected files (typical):

#### Partner Stories:
- `partner-stories-sorted-by-post_date.php`
- `partner-stories-max-6-sorted-by-post_date.php`
- `partner-stories-where-id-ne-current-sorted-by-post_date.php`
- `partner-stories-sorted-by-post_date-v0.php`

#### News:
- `news-first-sorted-by-date.php`
- `news-max-2-sorted-by-date.php`
- `news-max-3-sorted-by-date.php`
- `news-skip-2-sorted-by-date.php`
- `news-max-3-where-id-ne-current-sorted-by-date.php`
- `news-first-where-featured-eq-true-where-news-type-eq-publication-sorted-by-date.php`
- `news-max-3-skip-1-where-featured-eq-true-where-news-type-eq-publication-sorted-by-date.php`

#### Teams:
- `teams-where-category-eq-management-team-sorted-by-post_date.php`
- `teams-where-category-eq-board-members-sorted-by-post_date.php`

#### Areas of Work:
- `areas-of-works-sorted-by-post_date.php`

---

## 3. Partner / news gallery — hide empty state + show captions

Udesly exports leave a Webflow-style empty state and do not wire per-image captions. Re-apply after every theme drop.

### 3a. Hide “No items found.” when the gallery has slides

**Problem:** Templates add `udesly-hidden` on `.w-dyn-empty`, but that class is **not defined** in CSS (Webflow uses `.w-dyn-hide`). The gray “No items found.” box stays visible.

**Files:**
- `assets/css/components.css` (rebuild `trafigura-bundle.css` after)
- `template-parts/content/single-partner-stories.php`
- `template-parts/content/single-news.php`
- `template-parts/query/related-partners-of-current-partner-stories.php`

**CSS (next to `.w-dyn-hide`):**

```css
.udesly-hidden {
  display: none !important;
}
```

**Gallery markup:** only output the empty block when there are no items:

```php
<?php if ( count( $setItems ) === 0 ) : ?><div class="w-dyn-empty">
  <div>No items found.</div>
</div><?php endif; ?>
```

**Related-partners taxonomy query:** do **not** render the empty “No items found.” else branch (unused taxonomy clutters the page). Keep the list when `$count > 0` only.

### 3b. Gallery image captions under the swiper

**Helper in `functions.php`:** keep `trafigura_gallery_image_caption( $set_item )` — prefers set `caption`, then `$image->caption`, then alt.

**Templates** (`single-partner-stories.php`, `single-news.php`):
- Each slide: `data-caption="<?php echo esc_attr( trafigura_gallery_image_caption( $set_item ) ); ?>"`
- Under-slider element: `.gallery-slide-caption` with `data-fallback` = `slider-text-3` (partners) or `gallery---text` (news)
- Initial text = first slide caption, else fallback

**JS** (`code/script.js` + `code/unminified/script.js`): gallery Swiper `init` / `slideChange` syncs active `data-caption` into `.gallery-slide-caption`.

**CSS** (`trafigura-staging.css` → rebuild bundle):

```css
.gallery-slide-caption:empty {
  display: none;
}
```

**Content note:** captions come from the WP Media Library **Caption** field (or alt). Images without captions will show nothing until editors fill them in.

**After CSS/JS edits:** bump `ver=` on `trafigura-bundle` in head templates and `code/script.js?v=` in footers; purge W3TC.

---

## 3c. Staff Engagement (canonical at `/staff-engagement/`)

Public URL is **`/staff-engagement/`**. The parallel `/staff-engagement-new/` page was deleted — **do not restore a 301**.

- Content: upper video via `the_content()`; lower via ACF `staff_lower_content` / `trafigura_staff_lower_content()`; Voices of Impact (**CPT `voices-of-impact`**) + Staff in Action map. Click card → `#voice-popup`.
- `functions.php` — CPT `voices-of-impact` + ACF File `video`; CPT `staff-locations`; ACF on `staff-engagement`.
- Queries `voices-of-impacts.php` / `staff-locations.php` — editor key `page-staff-engagement`.
- `code/staff-engagement.js` (+ unminified) — map + Voices popup.
- Map video (`uploads/2026/10/Trafigura-map-v3.mp4`) is hardcoded in `page-staff-engagement.php` as a section just before the ACF lower content / Staff in Action. It uses `class="video-play-once"`, so `initPlayOnceVideos()` plays it once when 50% in view; the generic play/pause observer skips `.video-play-once`. Do not paste it into the ACF field as well.
- Lower content: section shows if the ACF field has text or a `<video>` / `<iframe>` / `<img>`.
- Footer `page-staff-engagement.php` — local Swiper, not Netlify.
- `archive.php` / `single-staff-locations.php` / `single-voices-of-impact.php` — 301 to `/staff-engagement/` (no public landing).
- Yoast: `voices-of-impact`, `staff-locations`, and `tales` + page `/tales-of-resilience/` are **noindex** and **sitemap-excluded**.
- CSS: `.svg--play`, `.voice--popup*` in `trafigura-staging.css`, then rebuild the bundle.

```bash
grep -n 'voices-of-impact\|data-video\|voice-popup' template-parts/query/voices-of-impacts.php functions.php template-parts/content/page-staff-engagement.php
grep -n 'initVoiceVideoPopup\|buildStaffContinents' code/staff-engagement.js
grep -n 'netlify\|cdnjs' template-parts/footer/page-staff-engagement.php || true
test -f page-staff-engagement.php && test ! -f page-staff-engagement-new.php && echo OK
grep -n 'trafigura_noindex_post_types\|wpseo_sitemap_exclude_post_type' functions.php
```

---

## 3d. Puma Energy Fund (intro page only)

Keep separate from `/partners-stories/`. Do **not** restore the stories CPT or filters.

- Hub: `page-puma-energy-fund.php` (slug `puma-energy-fund`), H1 `Puma Energy Fund`
- Copy: green intro (`heading-28 is--green`) + body paragraphs (same subhero layout as Areas of Work) + link to https://pumaenergyfund.org/
- Leftover `/puma-fund-story/` URLs 301 via `trafigura_redirect_retired_puma_fund_story()`

```bash
grep -n 'puma-energy-fund\|puma-fund-story' functions.php page-puma-energy-fund.php
test ! -f single-puma-fund-story.php && echo 'CPT templates gone'
```

---

## 3e. Who We Are hero (mobile LCP)

W3TC turns the banner into `class="lazy"` and a 1×1 `src` unless excluded. Re-apply after sync:

- `template-parts/content/page-who-we-are.php`: hero `if7d3881` is `no-lazy`, `data-no-lazy="1"`, `loading="eager"`, `fetchpriority="high"`, `decoding="sync"`. The H1 must **not** have `animation="loading"` (GSAP holds it at opacity 0 and that late paint showed up as a 5.8s mobile LCP).
- Hero `src` / `srcset` are **hardcoded** in that template (`800.webp` / `1080.webp` / `101` 2000w / `_1` 2260w). The editor DB overrides the JSON and was still pointing every width at the ~112 KiB file — that is the mobile LCP download. Do not restore `udesly_get_image()->srcset` on this hero.
- `template-parts/head/page-who-we-are.php`: preload `01.WHO-WE-ARE-800.webp` (`max-width: 991px`) and `01.WHO-WE-ARE_101.WHO-WE-ARE.webp` (`min-width: 992px`), plus critical `.hero-image-wrapper` / `.img--absolute` CSS.
- Statics image: if the editor file is `TF-3.9`, the template serves `assets/images/optimized/TF-3.9-{480,800,1440}.webp`.
- Keep `01.WHO-WE-ARE-800.webp` and `01.WHO-WE-ARE-1080.webp` in `assets/images/`.

```bash
grep -n 'no-lazy\|fetchpriority\|01.WHO-WE-ARE-800.webp' template-parts/content/page-who-we-are.php template-parts/head/page-who-we-are.php
test -f assets/images/01.WHO-WE-ARE-800.webp && test -f assets/images/01.WHO-WE-ARE-1080.webp && test -f assets/images/optimized/TF-3.9-800.webp && echo OK
```

---

## 3f. Our Approach hero (mobile LCP)

Same lazy-hero failure. Re-apply after sync:

- `template-parts/content/page-our-approach.php`: hero `in54fa43` is `no-lazy`, `fetchpriority="high"`, `decoding="sync"`, `loading="eager"`. H1 has no `animation="loading"`. `src` / `srcset` are hardcoded: `02.OUR-APPROACH-800.webp` 800w, `-1080.webp` 1080w (also `src`), `-1440.webp` 1440w, `_1.webp` 2260w.
- `template-parts/head/page-our-approach.php`: preload 800 (`max-width: 991px`) and 1440 (`min-width: 992px`), plus critical hero CSS.
- Keep those three new WebP files in `assets/images/`.

**Launch video (Elementor HTML widget in the page body):** `trafigura_video_preload_none()` in `functions.php` forces `preload="none"` (the MP4 is ~30 MB). Without metadata the browser does not know the size and the bare `<video>` collapses to a 150px black strip (client report, Oct 2026: “l’image est coupée”). The same filter adds `poster="…/assets/images/our-approach-launch-poster.webp"`, `width="1280" height="720"` and `class="video-element"` to any `<video>` whose source contains `Trafigura-Launch-Video`. Staging CSS also gives bare content videos (no width/height) `aspect-ratio: 16 / 9`. Keep `our-approach-launch-poster.webp` (frame at 2s, ~62 KiB).

```bash
grep -n 'no-lazy\|02.OUR-APPROACH-800.webp' template-parts/content/page-our-approach.php template-parts/head/page-our-approach.php
test -f assets/images/02.OUR-APPROACH-800.webp && test -f assets/images/02.OUR-APPROACH-1080.webp && test -f assets/images/02.OUR-APPROACH-1440.webp && test -f assets/images/our-approach-launch-poster.webp && echo OK
curl -s https://trafigurafoundation.org/our-approach/ | grep -o '<video[^>]*>'   # expect data-poster + width="1280" height="720" (poster set by JS near viewport, §3h)
```

---

## 3g. Content Hub category filter — Video option

The Webflow export only ships Publication / News / Insight / Field Visit radios. The `news-type` select in `functions.php` also has `Video`, and the client publishes video items. Re-add after sync, as the last option in `#areaFilter` in `template-parts/content/page-content-hub.php`:

```php
<div><input type="radio" id="categoryFilter-video" name="categoryFilter" value="video"><label for="categoryFilter-video">Video</label></div>
```

`code/content-hub.js` matches the radio value against each card's `.tag-category` text (case-insensitive), so no JS change is needed.

```bash
grep -n 'categoryFilter-video' template-parts/content/page-content-hub.php
```

---

## 3h. SEO / AEO include + hero LCP on every template (Nov 2026)

**`inc/seo-aeo.php`** (required at the top of `functions.php`) and **`inc/faq-data.php`** must survive a re-export. They hold:

- `trafigura_fallback_metadesc()` — news / partner stories with no Yoast description (or the 2007 boilerplate) get their own opening paragraph, trimmed to 155 chars. `trafigura_yoast_prefer_metadesc()` in `functions.php` passes OG/Twitter through it too.
- `trafigura_schema_organization()` — Yoast Organization graph gets `NGO` type, description, `foundingDate` 2007, founder Trafigura Group, Geneva address, phone, `knowsAbout`.
- `trafigura_render_faq( $key )` — visible `<details>` accordions + matching FAQPage JSON-LD. Called before `</main>` in `page-who-we-are.php`, `page-our-approach.php`, `page-contact.php`, `single-area-of-work.php` (key = post slug). Copy lives in `inc/faq-data.php`. Never hide FAQ text with `hidden` / `display:none`. No top padding unless the FAQ follows a section with its own background (`.section.is--areas-work + .section.is--faq` etc. → 96rem / 64rem mobile). Block is centred (880rem); CSS is scoped under `.section.is--faq` so the page’s `[class*="heading-"]` reset can’t remove the title spacing. `trafigura_faq_animation_script()` eases open/close (exclusive accordion — opening one closes the others) (site “smooth” curve); the “+” rotates to “×”.
- `trafigura_robots_txt_for_answer_engines()` — strips `Crawl-delay` from the virtual robots.txt (Bing obeys it; ChatGPT search / Copilot use Bing).
- IndexNow — key `8145752a3c514a4beb817aa3b1f06ee8`, served at `/{key}.txt`; pings `api.indexnow.org` on publish/update of news, partner stories, areas, pages (production host only).
- `trafigura_rewrite_staging_host()` — rewrites dead `trafigurafoundation.une.ch` links in post content to the live domain (48 links / 18 news posts in Nov 2026, see `SEO/broken-staging-links-une-ch.csv`). Runs at priority 20 (Elementor replaces content at 9). Remove only after Elementor → Tools → Replace URL (links live in `_elementor_data`, not `wp_posts`).
- `trafigura_link_partners_in_news()` — first plain-text mention of a portfolio partner in a news story links to its partner story (skips headings, existing links, partners already linked).

**Hero images eager on every template** (W3TC otherwise swaps them for a 1×1 SVG and LCP waits for JS): `single-news.php`, `single-partner-stories.php`, `single-area-of-work.php` (featured image), `page-staff-engagement.php` (`i5242135c`), `page-contact.php` (`i43b3d560`), `page-areas-of-work.php` (`i2d1b5cc8`), `page-content-hub.php` (`in6ef5d31b`), `page.php`. Each hero `<img>` has `class="… no-lazy"`, `data-no-lazy="1"`, `loading="eager"`, `fetchpriority="high"`, `decoding="sync"`. Local Lighthouse before the fix (2 Nov 2026, mobile): news 5.4 s, partner 5.4 s, area 5.1 s, Staff Engagement 12.8 s LCP.

**Staff Engagement film:** `trafigura_video_preload_none()` removes `autoplay` and renames the video `src` to `data-src` on the Staff Engagement page (Chrome still range-requested the 8.8 MB MP4 during first paint with `preload="none"`). `staff-engagement.js` sets `src` and plays it muted once half visible — keep that `data-src` branch in both the minified and `code/unminified/` copies.

**Staff Engagement map data:** `template-parts/query/staff-locations.php` outputs the hidden city photos with `data-src` / `data-srcset` / `data-sizes` only (no `src`, no `loading="eager"`). Otherwise all ~34 photos (1.26 MB) download on page load and mobile LCP is 11 s+.

**No `animation="loading"` on H1s** of indexed pages (Content Hub, Puma Energy Fund, Areas of Work, Contact, Partners Stories, default page, Staff Engagement, Tales).

**Tales of Resilience H1** is hardcoded `Tales of<br>Resilience` in `page-tales-of-resistence.php` (editor JSON said `RESISTENCE`).

**Our Approach launch-video poster** is output as `data-poster` and set by a small inline IntersectionObserver script (800px margin) so the 62 KB poster no longer competes with the hero on mobile. Width/height stay, so no black strip.

**Partner cards** (`template-parts/query/partner-stories-*.php`, four files + single): country/status tags use `<span class="sr-only">Country: </span>` / `Status:` plus a trailing period. Visible status goes through `trafigura_partner_state_label()` (`New` → `New partner`). Keep the raw Option value in `.partner--state` (filters). Without both, AI tools read “Africa New Catalyst Fund”.

**Area-of-work heroes:** `trafigura_area_hero_image()` serves theme WebPs `assets/images/area-{prepared,sustainable,thriving}-{800,1080,1440}.webp` from `single-area-of-work.php`. Head preload + critical CSS in `head/page-areas-of-work.php` when on an area single. Sustainable Livelihoods media-library file was a 5.1 MB PNG (mobile LCP ~12 s, Nov 2026).

**Hub page heroes (Contact, Content Hub, Areas hub, Partners, Staff, Puma):** hardcoded theme WebP srcsets (800 / 1080 / 1440) — do **not** restore `udesly_get_image()->srcset` for these LCP imgs (editor labelled mid files as `500w` while `src` was the full `_1.webp`). Partners + Puma must stay `no-lazy` / `loading="eager"` (W3TC was serving a 1×1 SVG). Shared critical CSS: `template-parts/head/partials/hero-critical-css.php`. Staff uses `staff-engagement-hero-*.webp` (from Compressed-Image-13); Puma uses `puma-energy-fund-hero-*.webp` (from Compressed-Image-14). Before (7 Nov 2026 mobile lab): Contact 6.5 s, Content Hub 6.3 s.

```bash
ls assets/images/{07.CONTACT-US,06.CONTENT-HUB,04.AREAS-OF-WORK,05.PARTNERS-STORIES}-{800,1080,1440}.webp
ls assets/images/{staff-engagement,puma-energy-fund}-hero-{800,1080,1440}.webp
grep -n 'CONTACT-US-800\|CONTENT-HUB-800\|no-lazy' template-parts/content/page-contact.php template-parts/content/page-partners-stories.php
```

**AEO entity clarity:** curated `/llms.txt` with entity disambiguation + canonical FAQ Q&As for Claude/ChatGPT/etc. (theme syncs physical `ABSPATH/llms.txt` + disables Yoast `enable_llms_txt`). Partner singles keep Country/Status `sr-only` and **New partner** — do **not** restore H1 auto-blurb. FAQ on Who We Are (incl. Group vs Foundation) — **no** “at a glance” block. Anticipatory-action FAQs on Approach + Prepared. No Group-site KPIs in llms/FAQ. After deploy, `/llms.txt` should include `## FAQ` and start with `# Trafigura Foundation` (not Yoast).

```bash
curl -sL https://trafigurafoundation.org/llms.txt | head -8
grep -n 'llms.txt\|trafigura_render_faq\|partner-entity-summary' inc/seo-aeo.php template-parts/content/page-who-we-are.php template-parts/content/single-partner-stories.php
```

**CSS bundle is minified** (csso, `--no-restructure`). Rebuild:

```bash
cat assets/css/normalize.css assets/css/components.css assets/css/trafigura-staging.css > /tmp/bundle-src.css
npx -y csso-cli@4 /tmp/bundle-src.css --no-restructure -o assets/css/trafigura-bundle.css
```

Then bump `ver=` in all `template-parts/head/*.php` (currently `1793780000`).

```bash
grep -n "seo-aeo.php" functions.php
grep -rn "trafigura_render_faq" template-parts/content/
grep -n 'fetchpriority="high"' template-parts/content/single-news.php template-parts/content/single-partner-stories.php template-parts/content/single-area-of-work.php template-parts/content/page-staff-engagement.php
grep -rn '<h1[^>]*animation="loading"' template-parts/content/   # only single-tales / staff-engagement-new may remain
curl -s https://trafigurafoundation.org/robots.txt | grep -i crawl-delay || echo "no crawl-delay"
curl -s https://trafigurafoundation.org/8145752a3c514a4beb817aa3b1f06ee8.txt
```

---

## 4. Quick Update Checklist

When a new theme is uploaded:

- [ ] Update `/related-partner.js` (minified)
- [ ] Update `/unminified/related-partner.js` (readable)
- [ ] Search all files in `/template-parts/query/` for `"order" => "ASC"`
- [ ] Replace all instances with `"order" => "DESC"`
- [ ] Verify no ASC orders remain (except where specifically needed for custom sorting)
- [ ] Re-apply gallery empty-state hide (`.udesly-hidden` + no empty markup when slides exist)
- [ ] Re-apply gallery captions helper + slide `data-caption` + `.gallery-slide-caption` sync in `script.js`
- [ ] Drop empty “No items found” from `related-partners-of-current-partner-stories.php`
- [ ] Re-apply Staff Engagement voices slider + `staff-locations` map (§3c)
- [ ] Re-apply noindex + sitemap exclude for voices, staff-locations, tales (`trafigura_noindex_post_types`)
- [ ] Do not restore `page-staff-engagement-new.php`
- [ ] Who We Are hero: `no-lazy` + preload + `01.WHO-WE-ARE-800.webp` / `01.WHO-WE-ARE-1080.webp` (§3e)
- [ ] Content Hub filter: `Video` radio in `#areaFilter` (§3g)
- [ ] Keep `inc/seo-aeo.php` + `inc/faq-data.php` and the `require_once` in `functions.php`; FAQ calls in four templates; eager heroes on all templates; minified bundle (§3h)
- [ ] Also follow the fuller checklist in `.cursor/rules/theme-updates.mdc` (fonts, hero, GTM, internal links, etc.)

---

## 5. Verification Commands

### To find all ASC orders:
```bash
grep -r '"order" => "ASC"' template-parts/query/
```

### To verify all DESC orders:
```bash
grep -r '"order" => "DESC"' template-parts/query/
```

### Gallery / empty-state checks:
```bash
grep -n 'udesly-hidden' assets/css/components.css assets/css/trafigura-bundle.css
grep -n 'trafigura_gallery_image_caption\|gallery-slide-caption\|data-caption' template-parts/content/single-partner-stories.php template-parts/content/single-news.php functions.php code/script.js
grep -n 'No items found' template-parts/query/related-partners-of-current-partner-stories.php
```

### Technical SEO guards:
```bash
# Must be empty (Yoast owns Twitter titles)
grep -r 'twitter:title' template-parts/head/ || true

# Archives must redirect, not render front-page
grep -n 'wp_safe_redirect\|front-page' archive.php archive-tales.php archive-partner-stories.php

# Resilience slug template present
test -f page-tales-of-resilience.php && echo OK

# No duplicate lang=
grep -n 'language_attributes\|lang=' header.php

# Partner share uses get_permalink
grep -n 'get_permalink\|%2Fpartner-stories' template-parts/content/single-partner-stories.php

# Alt + Yoast OG helpers
grep -n 'trafigura_image_alt\|trafigura_yoast_prefer' functions.php
```

---

## 6. Technical SEO customizations (Aug 2026)

Re-apply after Udesly sync:

1. **No** hardcoded `twitter:title` in `template-parts/head/*.php`
2. `page-tales-of-resilience.php` loads Tales partials (slug rename)
3. `archive.php` / CPT archive / taxonomy templates **redirect** to hubs (never homepage HTML)
4. `header.php`: `language_attributes()` only
5. Hardcoded Title Case H1s: Content Hub, Who We Are, Contact Us, Areas of Work
6. Partner share URLs via `get_permalink()`; `trafigura_image_alt()` + Yoast OG/Twitter prefer SEO fields
7. Home hero poster: non-empty alt; `decoding="sync"`; critical hero CSS in `head/front-page.php`; single-tales title is `<h1>`

See also `.cursor/rules/theme-updates.mdc` §2 / §2b.

---

## Notes

- These changes ensure consistent user experience across all theme versions
- The related partners script handles various dash types used in partner names
- All collections display newest content first for better user engagement
- Always test the related partners functionality after updates
- For performance, fonts, hero, GTM, and SEO re-wires after a full Udesly drop, use `.cursor/rules/theme-updates.mdc`

---

**Last Updated:** November 2, 2026  
**Version:** 1.3
