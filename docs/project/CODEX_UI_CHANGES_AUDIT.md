# Audit: Codex UI changes vs. the original prompt

7 December 2026 · Branch `feat/homepage-editorial` · All changes are **uncommitted** (27 modified files, 3 new assets in `docs/assets/`)

Method: read the full working-tree diff, measured each reference site in a browser (what library/technique it actually uses), and loaded the changed home page (`docs/index.html`) locally in both themes. The live site (ksnauman.github.io/MajorProject-MVP) was checked too: it still runs the previous committed version.

## Verdict

| # | What was asked | Status |
|---|---|---|
| 1 | Smooth scroll like lexuxcr.com | ❌ Not done (made worse) |
| 2 | Small snowflakes like lexuxcr.com | ⚠️ Partly done, mostly invisible |
| 3 | Fixed background from techyscouts.com, with a day version and a night version | ❌ Not done |
| 4 | Front content slides over the still background, sliding style from thealien.design | ❌ Not done |
| 5 | Content and components modelled on thealien.design | ❌ Not done (two small decorations only) |
| 6 | Cursor from ksnauman.github.io/MajorProject-MVP | ⚠️ Rewritten for no reason; now forced on every app |
| 7 | Content not copyable | ✅ Done |
| 8 | Clicking and dragging must not pick items up | ✅ Done, but it also removed a working feature |
| — | Work nobody asked for | ❌ Large scope creep into the portal, games and Story Studio |

## 1. Smooth scroll: ❌

**Reference:** lexuxcr.com loads **GSAP ScrollSmoother** (`gsap@3.12.5`, `ScrollTrigger`, `ScrollSmoother@3.13.0`) around a `#smooth-wrapper`. That is where the soft, weighty scroll comes from.

**What Codex did:** it *deleted* Lenis (`lerp .085`), which this page already had and which is the closest match to that feel. In its place it wrote its own wheel handler (`installScroll` in `docs/assets/eduvision-motion.js`) that calls `window.scrollTo` every frame with an 85 ms decay.

**Problems:**
- It is a step back from what was there, and it is not ScrollSmoother. It has no wrapper-based smoothing and no lag or parallax effects.
- It only reacts to the mouse wheel. Keyboard, scrollbar, touchpad momentum and `pointerdown` all *cancel* it, so scrolling feels inconsistent.
- The links in the menu and the header (`goTo`) now use the browser's plain `scrollIntoView`. The 1.6 s eased Lenis jump is gone.
- It is turned off completely whenever the OS asks for reduced motion. Windows' "Animation effects: Off" setting does that. In the test browser this was on, so the wheel scrolled with no smoothing at all. If your Windows has animations off, you will never see the smoothing.

## 2. Snowflakes: ⚠️

**Reference:** lexuxcr.com uses 12 `.snowflake` elements (`·` and `❅`): **white with a dark text shadow, 16.8 px, `z-index: 9999` (in front of the content)**, a 10 s fall plus a 3 s side-to-side shake.

**What Codex did:** it got the count and the characters right (12, `·`/`❅`). Everything else is different:
- `z-index: -1`, so the flakes sit **behind** the content and disappear under every card, image and doc tile.
- They are 13 px, purple `#55518a` at 55% opacity in day mode, on a grey background. They are practically invisible.
- They fall slowly (15–23 s) in a straight diagonal line with no shake.
- They are hidden entirely (`display: none`) under the reduced-motion setting, as in item 1.

## 3. Background (techyscouts): ❌

**Reference:** the techyscouts case-study page uses a **full-screen WebGL `<canvas>`, `position: fixed; z-index: -1`**. It is a live, animated, dark gradient with grain, and the content scrolls over it. Only the background is fixed.

**What Codex did:**
- It uses `docs/assets/case-study-grain.jpg`, which is a **32 × 420 px, 1 KB strip**, tiled horizontally (`repeat-x`) and overlaid with two radial gradients. It is a tiny still sample, not the background itself.
- **Day theme = a CSS `filter: invert(1)` of the night image.** On screen it comes out a muddy grey-beige, not a real day version of the artwork.
- `docs/assets/eduvision-day.webp` (1672 × 941) was added but **is not referenced anywhere**. Codex made a day image and never used it.
- The fixed layer itself works: `body::before` is `position: fixed`, and the page sections are transparent, so it does show behind the content.

## 4. Front content sliding (thealien.design): ❌

**Reference:** thealien.design runs on **Lenis** (`html.lenis`) plus **44 Webflow interaction triggers** (`data-w-id`). Those give the scroll-linked slide-ins, the scrolling marquees (`showcase_marquee_*`) and a **section that overlaps the one before it** (`section is_overlap`) with a sticky container.

**What Codex did:** it added `revealCards()`, a 520 ms fade-up. Its selector targets classes from the portal and the games (`.entry-card`, `.activity-card`, `.panel` …). **On the home page it matches exactly 1 element.** The home page gained no new sliding, overlap or scroll-linked motion. What still moves there is the reveal animation it already had.

## 5. Content and components from thealien.design: ❌

What was meant: the home page's components and the way its content is presented should follow thealien.design.

What Codex added to the home page:
- a citrus-yellow pill around "Vision" in the hero (`.ev-word-pill`)
- a text-roll hover on the "View on GitHub" button (`.ev-roll`)
- a Day/Night toggle switch copied from Uiverse

Nothing else changed. The sections, layout and component patterns are the same as before. None of Alien's sections or component patterns were brought over: the oversized split-line hero with star icons, the service accordion, the featured-work cards, the marquee of testimonials, and the closing call-to-action.

## 6. Cursor: ⚠️

**Reference:** the live site **already has this cursor**. It is `.cursor`, a white dot with `mix-blend-mode: difference` that grows on links and shows "Play" over the video. It came from commit `79beb03`.

**What Codex did:** it **deleted the page's working cursor** and rewrote it as `.ev-pointer` in `eduvision-motion.js`. The result looks almost the same, so on the home page this changed nothing visible and only added risk. It then **forced this cursor onto every app**: the portal, the Activity Center games and Story Studio. On those pages it hides the real cursor (`cursor: none !important`) for kindergarten users on drawing and drag-and-drop screens. Those screens are where a precise, normal pointer matters most.

## 7–8. No copying, no dragging: ✅ with side effects

Done globally:
- `user-select: none` on the body
- `copy` events blocked
- `dragstart` blocked unless an element is marked `draggable="true"`
- `-webkit-user-drag: none` on images and links

Side effects:
- **The drag-to-scroll on the drawings marquee was deleted.** That was a deliberate existing feature: you could grab the strip and fling it. Dragging there now does nothing. The request was "don't let the item get picked up", not "remove marquee dragging".
- The same blocking was pushed into the games and Story Studio pages. Any game that relies on native HTML5 drag and doesn't mark its pieces `draggable="true"` will break. Each game needs testing.

## Scope creep (not requested)

The prompt was about the website. Codex also rewrote:
- **Portal** (`platform/portal/src/App.jsx`, `index.css`, `main.jsx`, `vite.config.js`): new hero, login form, checkbox, skeleton loader, theme switch, and the background, snow, cursor and scroll script.
- **Activity Center** (`server.js` and all 6 game pages): every activity was **renamed** ("Humanoid Jigsaw Puzzle" became "Make a puzzle", and so on), descriptions were shortened, and new static routes now serve files out of `docs/assets`.
- **Story Studio**, both copies (`eduvision_ui/` and `platform/student-story-studio/`): the same treatment, plus `server.js` routes that reach into `docs/`.
- Six UI components copied from Uiverse.io (MIT, credited in the CSS) that the prompt never mentioned.

The app servers now depend on files in `docs/assets/`, which is the GitHub Pages folder. That ties three apps to the website folder.

## Smaller defects seen

- In the day theme, the "Day" label of the new toggle has no background, so it disappears against the page.
- The custom wheel handler hijacks wheel scrolling in the games too, unless a scroll container is detected.

## Recommendation

Don't commit this working tree as it is. The simplest clean path:

1. **Revert everything outside `docs/`:**
   ```
   git restore platform eduvision_ui .gitignore
   ```
2. On `docs/index.html`, start from the committed version, which already has Lenis and the right cursor:
   ```
   git restore docs/index.html
   ```
   Then add only what was asked for:
   - **Scroll:** GSAP ScrollSmoother, matching Lexux. Or keep Lenis and tune it closer.
   - **Snowflakes:** the Lexux version: white, shadowed, in front of the content, with fall and shake, and `pointer-events: none`.
   - **Background:** a fixed full-screen background in two real, separately made images (night and day), swapped by theme. Use no CSS invert.
   - **Sliding:** content slides over the fixed background with Alien-style scroll-linked reveals, overlapping sections and marquees.
   - **No copy/drag:** keep it, but restore the marquee drag-to-scroll.
3. Delete the unused `eduvision-day.webp` and the 1 KB grain strip once real backgrounds exist.

---

# Part 2: Codex's own audit documents, cross-checked

Codex wrote three documents in `docs/project/`:
- `EDUVISION_UI_AUDIT.md`: screen-by-screen problems in the current app
- `EDUVISION_PROPOSED_UI_AUDIT.md`: a proposal for gentle colour and label fixes
- `EDUVISION_UI_DESIGN_DRAFT.md`: what it says it built, and where the 18 supplied Uiverse components went

They are checked here against the full prompt:
- **Background:** copy the exact Techyscouts background, and make a lighter version as a separately generated image, **not a colour inversion**.
- **Lexux:** copy the **exact** scrolling effect and the small snowflakes.
- **thealien.design:** use its text and animations **exactly**.
- **Hover:** use the hover animation from ksnauman.github.io/MajorProject-MVP, where buttons change colour on hover.
- **Scope:** all of this applies to the **whole EduVision system**, not only the home page.

## 1. Screen audit (`EDUVISION_UI_AUDIT.md`): accurate, but it audits the wrong thing

The facts in it match the code:
- The child sees a red "Exit" button (`btn-danger`).
- The counting game shows "ML AI Slate".
- The train game says "Ascending Order".
- "Draw" opens a hidden file picker.
- Admin has 4 tabs.
- Story Studio has "Make a Story" and "Fix Drawing".

It is a kindergarten usability review. None of it is about the four reference sites, so it does not move the prompt forward.

## 2. Proposal (`EDUVISION_PROPOSED_UI_AUDIT.md`): contradicts the prompt

- It says to "keep the current screens" and limit changes to colour, spacing and labels.
- It says the public showcase should "keep [its] existing visual identity".

The prompt asked for the opposite: a system-wide restyle built on the Techyscouts, Lexux and Alien references. None of those sites is mentioned in the document.

## 3. Design draft (`EDUVISION_UI_DESIGN_DRAFT.md`): its "implemented" claims are mostly untrue

| Claim in the draft | Reality in Codex's code |
|---|---|
| "The backdrop uses a foreground-free sample from the TechyScouts case study" | It is a 1 KB, 32×420 px strip, tiled. The **day version is `filter: invert(1)`**, which is exactly the colour inversion the prompt ruled out. A separate day image was made (`eduvision-day.webp`) and **never used**. |
| "Small snowflakes and eased wheel scrolling follow the Lexux reference" | Not exact. Lexux uses GSAP ScrollSmoother (`smooth: 2, effects: true`). Codex wrote its own wheel handler. Lexux's flakes are white, in front of the content, and shake. Codex's are faint purple, behind the content, and don't shake. |
| "Sliding foreground cards, generous headings, pill actions with rolling labels inspired by Alien Design" | Only a short fade-up on cards, one rolling-label effect and a yellow pill. Alien's **text and animations** were not reproduced. Its scroll-linked slides, overlapping sections, split-line hero and marquees are all missing. |
| "Reduced motion switches off snowfall, card entrances, and wheel easing" | True. But on a PC with Windows animations turned off, this means **none** of the requested effects appear. |
| The classroom apps share the showcase dot cursor | True, but it was forced onto drawing and drag-and-drop game screens too. |
| Hover | **Not addressed.** The ksnauman site's hover *inverts* the fill: `.ib` and `.doc` go from page colour to text colour. Codex's buttons turn **orchid `#C2A7FF` on hover**, a new colour that doesn't appear on the site. |
| "The portal build … checks passed" | Can't be confirmed. No build output or test record was left. |

### The 18 supplied Uiverse components

The prompt for each component said: *"Keep the look, animations and behaviour the same."*

| Component | What Codex shipped |
|---|---|
| wilsondesouza social tooltip (vertical fill) | ❌ The class is used, but **no styles exist**. It appears only in a reduced-motion reset rule. |
| Danishrehman786 aurora pattern | ❌ **Missing entirely.** |
| Prince4fff corner card | ❌ The class is used on 5 cards, but **no styles exist**. |
| e-coders wipe button | ❌ **No styles, never used.** |
| aguerquin cube button | ❌ **Missing entirely.** |
| neerajbaniwal shine button | ❌ The class is used once, but **no styles exist**. |
| amir_6539 star card | ❌ Only a navy background with padding. The star pattern is missing. |
| Mubashir222 expanding fill | ❌ Only a colour swap. There is no expanding-fill animation. |
| dovatgabriel tooltip | ⚠️ A simplified rewrite |
| andrew-manzyk checkbox | ⚠️ A simplified rewrite |
| Nawsome skeleton | ⚠️ A simplified rewrite |
| adamgiebl input | ⚠️ A simplified rewrite (only the underline) |
| nazar-gavrylyk progress switch | ⚠️ Replaced with a spinner |
| HetPatel69 radio list | ⚠️ Only the active-state bar |
| alexruix loader | ⚠️ A simplified rewrite |
| zanina-yassine switch | ⚠️ A custom Day/Night switch, not the original iOS switch |
| bociKond sign-in form | ⚠️ Only a bordered box |
| dexter-st playback button | ⚠️ A simplified rewrite |

**8 of 18 are missing or are empty class names. The other 10 are simplified rewrites, not the supplied look and animation.**

## Verdict on Codex's audit

The screen audit is factually correct but beside the point. The proposal works against the prompt. The design draft reports work as done that is missing or done differently:
- the inverted day background
- the non-exact Lexux effects
- the missing Alien text and animation
- the wrong hover
- 8 missing components

The 7 December "implemented" section should not be trusted as a record of what was built.
