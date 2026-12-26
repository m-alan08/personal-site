# Design notes

Shared design foundation for every redesign task. Tokens live in `tailwind.config.mjs` and `src/styles/global.css`. Use a token whenever one covers the value.

## Design idea

A calm, editorial lab notebook. The page is a dark field ruled by hairlines, with faint blue contour lines behind it (see the Atmosphere section below). Every section opens with a plain heading, and content sits in open space rather than nested boxes.

Structure carries the hierarchy: rules, whitespace and type contrast. Boxes, chips and color are reserved for things that need them.

## Theme

Dark only. There is no light mode. Print styles switch to black on white.

## Fonts

- EB Garamond (`font-display` and `font-sans`) for headings, body text, the header wordmark, navigation and big result numbers: weight 400 for text, 500 for headings and buttons, 600 for `strong`, table headers and small result numbers. One self-hosted variable file from `@fontsource-variable/eb-garamond`, Latin subset, `font-display: swap`. It is the only preloaded font.
- JetBrains Mono (`font-mono`) at weight 400 for small labels, dates, tags, chart axes and data values. Self-hosted from `@fontsource/jetbrains-mono`, Latin subset, `font-display: swap`.
- No other families ship. `font-synthesis: none` stops the browser from faking a weight that is not loaded.
- Size-adjusted fallbacks (`EB Garamond Fallback` on Times New Roman, `JetBrains Mono Fallback` on Courier New) keep text from shifting while the fonts load. The EB Garamond values are matched to the width of the home page text.
- EB Garamond has a small x-height, so body text is 21px to read at about the size of a 17px sans.
- No italic face ships, so do not rely on `italic` for emphasis.
- The share images in `src/pages/og/` still render with Soria, Instrument Serif and Geist Mono from `src/assets/fonts/`.

## Type scale

The scale is defined once as CSS variables at the top of `src/styles/global.css`, and the Tailwind tokens below read those variables.

| Variable                | Tokens                                 | Size                                  | Line height | Tracking |
| ----------------------- | -------------------------------------- | ------------------------------------- | ----------- | -------- |
| `--text-hero`           | `text-display`, `text-h1`              | `clamp(2.5rem, 6vw, 4.5rem)`          | 1.1         | -0.01em  |
| `--text-heading`        | `text-h2`, `text-h3`                   | `clamp(1.75rem, 3vw, 2.5rem)`         | 1.2         | normal   |
| `--text-body`           | `text-body`, `text-small`, `text-copy` | 1.3125rem (21px)                      | 1.55        | normal   |
| `--text-data`           | `text-data`                            | 1.0625rem (17px)                      | 1.55        | normal   |
| `--text-label`          | `text-label`, `text-eyebrow`           | 0.8125rem (13px)                      | 1.25rem     | 0.04em   |
| `--text-projects-title` | `text-projects-title`                  | `clamp(4.5rem, 0.5rem + 9vw, 9.5rem)` | 0.95        | -0.01em  |

`--measure` sets the reading width (`max-w-reading`) to 40rem, about 75 characters. Uppercase is used only on labels. `--text-projects-title` keeps the large Projects page heading at the size Alan chose beside the navigation figure.

## Corners and motion

Buttons and cards use a 12px radius (`rounded-xl`). Links and buttons change color on hover over 150ms, and links use the `underline` color for their underline: full strength at 1.5px, thickening to 2px on hover.

## Color

| Token       | Value                    | Use                                       |
| ----------- | ------------------------ | ----------------------------------------- |
| `canvas`    | `#0c0c0d`                | Page background field                     |
| `surface`   | `#141416`                | Cards and panels                          |
| `raised`    | `#1b1b1e`                | A surface that sits above `surface`       |
| `ink`       | `#ececea`                | Primary text                              |
| `muted`     | `#a3a3a8`                | Secondary text                            |
| `line`      | `#242427`                | Dividers between sections and entries     |
| `hairline`  | `rgb(236 236 234 / 0.1)` | Thin borders on cards and figures         |
| `control`   | `#4a4a4f`                | Control outlines that need 3:1 contrast   |
| `accent`    | `#6f9bd6`                | See the accent rule below                 |
| `underline` | `#9ec5f5`                | Link underlines and the active nav marker |
| `glow`      | `rgb(40 92 225)`         | Robot eyes and button shadows, see below  |
| `contour`   | `rgb(70 116 240 / 0.84)` | Background contour lines only, see below  |
| `paper`     | `#f2efe9`                | Light panel for framed pale charts        |
| `paper-ink` | `#1d1c1a`                | Text and captions on `paper`              |

### Accent rule

The accent color is allowed only on:

1. Link hover and focus states
2. The active navigation item
3. One key number or phrase per section
4. The thin frame around the hero portrait

Everything else uses `ink`, `muted`, `line` or `hairline`. This rule is enforced across the site; check every new component against it.

In practice the one accent element per section is: the hero availability line (hover states only), the playground target, the first project card's headline number, the explorer's selected success rate (big number plus its chart marker), the experience "now" marker and each case study's key result. Chart series never use accent: the emphasized series is `ink`, the others are `chart-blue` and `chart-gold`. Arrows and icons inherit their parent's color rather than carrying accent on their own.

## Atmosphere

The page background is flat `canvas` with a fine noise tile, plus one decorative layer: thin blue contour lines, like a map of a reward or loss surface. `Atmosphere.astro` renders it once per page, behind all content. `src/components/atmosphere/contours.ts` draws the lines on a canvas in the `contour` token. Three layers of noise drift in different directions at about 15px a second, so the lines bend, merge and split like slow waves. The clock is the time of day, so the pattern carries on when a visitor changes page.

- On the home page the lines cover the whole page, footer included. They are at full strength at the left edge and around the portrait, and drop to about a third behind the text column.
- On every other page the layer is a 30rem band at the top that fades out, at 0.4 opacity, because text and the Projects figure sit on the right there.
- Below 1024px the text fills the width, so the lines are at half strength at both edges and lower behind the text.

There are no gradients, light pools or halos behind sections, panels or the portrait. The `glow` token remains in two places only:

1. The eye of the playground robot and the Projects page robot (solid `glow` pupil, radial halo fading to transparent)
2. A blue shadow on the hover and focus state of primary buttons

Nothing else may use `contour`, `glow` or any other decorative tint. The layer is `aria-hidden`, `pointer-events: none`, and never prints. It is the only thing on the site that keeps moving without being asked. Under `prefers-reduced-motion` it draws one still frame, and under `prefers-contrast: more` it is hidden. Drawing runs at up to 30 frames a second and stops when the layer is off screen or the tab is hidden. Without JavaScript the page is flat `canvas`.

## Section system

Every home page section uses `Section.astro`: a hairline top rule, a header row (an optional uppercase eyebrow above a `text-h2` title, with no section numbers), then full-width content. Contact is the icon row in the header (below 768px, in the menu on every page and under the name on the home page), and the `contact` anchor lands on the intro. The footer repeats the links in print only. Detail that most visitors skip sits in a closed native `details` toggle labelled How it works. An optional `aside` slot sits on the right of the header row. Sections never stack headings in a side rail or use one-off header styles.

## Interactive states

- Hover on links: accent text or a thicker underline. Hover on clickable cards: slightly brighter border, a small rise and a soft shadow.
- Focus: `2px` ink outline offset `4px`, always visible.
- Pressed: buttons darken one step (`active:bg-line` or `active:brightness-90`).
- All transitions are 150ms to 200ms and removed under `prefers-reduced-motion`.

## Spacing rhythm

Section padding tokens, used as `py-section-compact`, `py-section-normal` or `py-section-spacious` (or any other spacing utility):

| Token              | Size                 | Use                                       |
| ------------------ | -------------------- | ----------------------------------------- |
| `section-compact`  | 40px to 56px, fluid  | Dense sections such as a proof strip      |
| `section-normal`   | 56px to 64px, fluid  | Default section padding (matches today)   |
| `section-spacious` | 72px to 112px, fluid | Sections that need room, such as the hero |

## Motion

Native scrolling only. Smooth anchor scrolling applies only under `prefers-reduced-motion: no-preference`. Under reduced motion, animations and transitions are off.

The home page intro text and quote fade in and move down 12px into place over 900ms when the page opens, with `animate-arrive`. The portrait does not. This applies only under `prefers-reduced-motion: no-preference`.

`data-reveal` elements fade and rise once on first view. The hidden state only exists when the script has marked the document `js-reveal`, so content is fully visible without JavaScript and under reduced motion.
