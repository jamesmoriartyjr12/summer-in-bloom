# Operate customer opening film

Date: 22 December 2026

Every customer link opens on the Bloom glyph film, then the page that link already opens. A presentation still comes first when the sheet has one. Pricing still opens when it does not. The film plays once.

## Where it plays

Staff copy `/operate/d/[token]`. Open as client uses that same path. That page plays the film, then:

- the built presentation, when the presentation key names one
- `CustomerLetter`, when the key is blank or names nothing built

`/ritrova` is treated the same way: the film, then the Ritrova deck on its first page. `/operate/d/ritrova` is that same page, so it opens the same way.

The film does not play again on:

- `/operate/d/[token]/pricing`
- `/ritrova/pricing`
- the staff editor, the deals list, or any other Operate page

A customer who leaves the deck for pricing does not see the film a second time.

## The film

The opening is the film already on the Ritrova deck. It is not a new video.

- Source `/brand/bloom-glyph.mp4`
- Poster `/brand/glyph-poster.jpg`
- Cut at `CUT = 6.45`, when the flowers have taken the mark
- Chrome `3.8×`. Desktop Safari `2×`. A phone `1×`
- iOS starts playback at once, because Safari on iOS does not load the film until play begins
- The film always leaves, including when autoplay is refused
- Reduced motion skips the film
- After the film, it leaves upward and the page underneath comes up on the header travel: 650ms, ease `0.22, 1, 0.36, 1`

The Ritrova deck no longer owns this opening. After the shared film, the deck starts on the first page. Page motion, the eight pages, the objects, and the Pricing step stay as they are.

## How it is built

One client component plays the film and then reveals its children. The customer deal page and `/ritrova` wrap their current page in that component. `RitrovaPresentation` drops its own film, poster, rates, and intro hold.

The letter, pricing math, presentation keys, and the Colette deal stay as they are. No new video file. No edit to `tailwind.config.ts`. The page stays on `framer-motion`.

## Tests

- A customer link with no presentation plays the film, then the letter.
- A customer link with a built presentation plays the film, then the presentation on its first page.
- `/ritrova` plays the film, then the first page.
- `/operate/d/[token]/pricing` and `/ritrova/pricing` open the letter with no film.
- Reduced motion skips the film.
- Chrome, desktop Safari, and a phone keep the rates above. The film still always leaves.

The build checks remain `npm run lint`, `npm run typecheck`, and `npm run build`.

## Later, not in this change

- Colette letter copy, hours, rates, or a Colette presentation
- A new film
- Playing the film on the pricing path after the deck
