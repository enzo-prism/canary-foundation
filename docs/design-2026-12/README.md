# Canary Foundation design and visitor experience

11 December 2026 · Production target [canaryfoundation.org](https://canaryfoundation.org) · Previous GitHub main `0a407e6`.

## What changed

1. **First visit.** The previous [full-screen intro](01-before.png) covered the site for 11 seconds unless skipped. The [desktop](01-desktop.png) and [phone](01-phone.png) homepages now put the mission, research and Donate link within reach immediately. The illustration is an original AI-generated cell rendering used decoratively. It does not represent a particular specimen or experimental result.
2. **Find a program.** The [program directory](02-programs.png) shows each team's focus. The [program switcher](02-ovarian.png) on all four research pages lets visitors compare programs directly. The same labels and Lucide icons appear on the homepage. Team reports remain separate, with the existing approval rules.
3. **Give or contact the Foundation.** [Donate](03-donate.png) remains visible on small screens. The online option tells visitors that Donorbox opens in a new tab. Other giving methods, the Woodside address, the 2025 Form 990, contact fields, analytics event names and the campaign URL stay intact.
4. **Find and read news.** [Search](04-news.png) matches the title, summary, author and category. Categories come from the article catalog. Results announce their count and offer a reset for empty searches. The article progress bar ends at the article, excluding recommendations and the footer.
5. **Explore the archive.** A milestone selector and previous/next buttons replace horizontal timeline scrolling. Native disclosures group the longer research, staff, community and FAQ sections. Closing the gallery or logo section stops playback. The default phone homepage went from 30,432 to 5,783 CSS pixels at 390 × 844 with disclosures closed, an 81% reduction in scroll length. This measures layout, not engagement.

## Motion and maintenance

- The archival introduction now plays inline once per tab session, with full-screen replay on request. It keeps the supplied 5-second photo, 3-second title and 3-second caption sequence. Escape and Skip dismiss it. Reduced-motion visitors opt in to playback. The requested 2004 caption and April 2005 source-photo label still differ. Keep that distinction until the client clarifies it.
- The decorative hero uses 768 and 1536 pixel WebP sources (about 61 and 196 kB). Its short entrance ends automatically. Hover, timeline and disclosure transitions respect reduced motion. No animation dependency or external image host was added.
- Shared layout and typography are in `client/src/index.css`. Program names, links and icons live in `components/program-directory.tsx`. The four homepage highlights in `components/home/home-lower.tsx` remain curated so the initial route avoids loading full article bodies.
- The old scientific leadership link to Ronny Drapkin returned 404. The replacement [Penn lab directory](https://www.med.upenn.edu/drapkinlab/current-members.html) lists his profile.

## Validation record

- A fresh dependency install, TypeScript, production client, SSR, server build and postbuild, plus the repository checks for SEO, loading, the intro, contact receipts, analytics, oral history, awards, financial documents, content restrictions and Team Updates.
- The production server checks cover 47 published routes and two 404s, canonical metadata, structured data, link reachability, crawler assets, compression and 244 redirect assertions.
- Chromium checked all 47 routes at 320, 768 and 1440 CSS pixels. No page overflow was detected. The 390-pixel automated axe scan of those routes reported no violations under the selected WCAG 2.0 A/AA and 2.1 AA rule tags. Automation cannot establish complete accessibility or physical-device coverage.
- Reviewed homepage and program directory screenshots at 320, 390, 768, 1024, 1280, 1440 and 1920 pixels. For keyboard testing, open Research with Arrow Down, press Escape, and confirm focus returns. On a touch layout, tap the menu, expand Research, then press Escape. This last path caught a WebKit focus issue fixed by listening at the document while the menu is open.
- The interaction pass exercised Chromium (390 × 844, 640 × 400 and 1440 × 900), WebKit (820 × 1040) and Firefox (1280 × 720). It covered preview skip/replay, reduced motion, menus, milestones, gallery, disclosures, program switching, news search/reset, donation links, alternative giving and local contact validation. No live inquiry or payment was submitted.
- The outbound link scan covered 55 URLs. The Moffitt newsroom endpoint returned 403 to the automated checker. Its [news release](https://www.moffitt.org/newsroom/news-releases/moffitt-names-three-technology-leaders-to-the-melanoma-and-skin-cancer-center-of-excellence-board-of-advisers/) was independently located.
- Replit blocked the first install for a critical vulnerability. The only critical finding in the npm audit was [proxy-addr](https://github.com/advisories/GHSA-jqcg-44mw-7w3h). The deployment patch updates Express’s transitive dependency from 2.0.7 to 2.0.8 and keeps registry checks enabled. After a clean install, `npm audit --omit=dev` reported 0 critical, 7 high and 2 moderate findings. The remaining findings need separate review.
- Replit’s second install log explicitly identified Vite 5.4.21 as blocked. The build now uses Vite 6.4.6, compatible with the existing Node 20 runtime and both Vite plugins for React and Tailwind. The full audit no longer flags Vite. Keep both dependency fixes in place if reverting the visual changes.

## Publish and verify

Sync GitHub main into [Canary Foundation on Replit](https://replit.com/@enzo78/Canary-Foundation) using Pull. Preserve Replit's local publication checkpoints. Republish and verify both the main HTML and the new hashed cell image on the public domain. Run the public SSR checks and verify Donate, Contact, News, a program, a published team report and the 990 PDF. The pre-release public entry was `index-mEmdU-DL.js` with `index-BRNEa14G.css`. To roll back, restore the prior live Replit deployment or revert the redesign commit and republish. Repeat the public checks. The release record in the client’s Outcomes & Deliverables page tracks publication separately from GitHub.
