# Website design

This is the living design of the site. Tweak it whenever a direction changes. The brand system in `design/BRAND.md` stays put. This file moves.

The creative director reviews every pull request against this file, the brand system, `design/MOTION.md`, and the notebook in `design/NOTEBOOK.md`. James waits for that comment before merging visual, motion, or voice changes. The creative director may open a pull request that only edits this file and the notebook. It does not restyle the page.

## How to tweak

Add a dated note at the top of the log. If the decision changes what the page should be, update Current direction in the same edit. Keep old log lines.

A pull request that changes layout, motion, type, color, imagery, or voice updates this file in that same pull request.

## Current direction

One scrolling page, in this order: Hero, Studio, Thesis, Fund Details, Team, Portfolio, Join us. There is no standalone News section. Press links sit on the portfolio rows, from `content/news.ts`.

The opening is one scene. A slit of the flower field opens on load. The display line is “Purposely designed to create great companies.” “Purposely” plays in on its own, the whole word on screen. Scroll plays the rest of the line: each letter opens upward from the baseline and the line travels left. Under the line, the invest note stays on “purposely,” the design list on “designed,” the build list on “create,” and investing on “companies.” As `companies` comes into view, the flower field travels left. It reaches 80.64% off, the shift measured on frame `187:34`, then keeps going until the field is fully out of view and Paper is the ground. The word is `companies.` It slides to the rest in frame `227:182`, left at `-1107` on the 1920 stage. Letters and notes turn Ink once they cross onto that Paper. “Trusted by ambitious…” is two lines. It slides in on the investing line after `companies.` has reached its rest. Then the word and that line travel off the left, and on that same scroll the first card comes in from the right and stays just beside them, so the two do not leave a span of empty ground between them. A card leans on the way in and faces the screen once it is in front. The companies beside it are there while it is in front. They do not wait for it to leave. The run is a carousel: it starts at the first company and ends at the last, and a company that has left the frame does not come back around. The cards do not fade. The ten cards wind on two strands. The focused card sits large and sharp at the front. Neighbours sit to either side until they leave the frame. The neighbours climb and fall against each other, stay at full color, and do not cover one another. When the scroll is still, the card under the cursor turns toward the pointer and comes forward. The name under the pointer goes to ink, on the 200ms chrome snap, and the company in front stays ink. The photograph drifts about 12px inside the frame while the pointer holds it, and that drift is quiet while the page is scrolling. While the row is scrolling, the still drags against the frame by at most 8px, and it settles back to center when the scroll stops. The name and the bubbles sit as one unit, centered on the company in front. The stage color follows the round, in the palette hex with nothing mixed in. Seed is Lime `#D8FF34`, and its category is Ink `#070F18`. Acquired, Series A, and Growth are Ink, and their category is Lime. Orange is not on the bubbles. In front, each swipes to a fill of that color. Lime keeps ink type. Ink takes paper type. They swipe back to the stroke when that company leaves. The other names stay a single word. The turn springs, and it holds as the pointer crosses the ground between cards. The others stay where the helix put them. Scrolling eases the turn back onto the helix. While the carousel is in view, a 16px ink square takes the place of the pointer, including while the page scrolls. Over a card, that company’s line is a block of a few lines, set beside the square. The type is white or black, whichever stays legible on the ground behind it. Between cards the block leaves and the square stays. A click scrolls to the nearest company in the portfolio, and that card presses to 0.98 for 120ms. When the carousel leaves, the system pointer returns. Scroll turns the helix. The first card is in front when the row arrives, and the last card is in front when the scroll through the companies finishes. At rest each card is the photograph. The name is not on the card. It sits in a row along the bottom, one line per company, with open space between the names. The names are locked to the bottom. The cards stay above that row, and they do not pass under the type. There is no ground behind the names. The company in front is ink, and the others are the light type. Scroll moves that row with the helix. The stage and the category are not on the card. The helix stays fully in view, and the cards sit just above the names. The order can change. The portfolio section later still reads from `content/portfolio.ts`. Studio through Join us stay after it. Manifold Extended Heavy is the display face for this scene, loaded from `fonts/manifold-extended/`. Archivo and JetBrains Mono for this scene load from `fonts/` as well. The rest of the page stays on Mincho and Helvetica.

The header is the explorations bar. The Bloom wordmark sits on the left, and on a phone it transitions into the Bloom mark. On the right, in JetBrains Mono Medium at 16px, uppercase: Studio, Companies, Fund One, and the viewer's city and local time. It takes its color from the field underneath: Paper type and a Paper mark on a dark field, Ink type and an Orange mark on a light field. The bar stays through downscroll. It travels off, on the header travel in `design/MOTION.md` — 650ms, ease `0.22, 1, 0.36, 1` — when the word `company` comes within 40px of the bottom of the bar, on a phone and on a desktop. It returns on that same ease once the word drops back below the line. Color and the phone mark stay on the 200ms chrome ease. Studio, Companies, and Fund One are underlined. Studio scrolls to the studio, Companies to the portfolio, and Fund One to fund details. Contact stays on the join-us section at the bottom. The side list remains Studio, Thesis, Fund Details, Team, Portfolio, Join us.

Type on the page today is BIZ UDPMincho for display and Helvetica Neue for body, on a chalk field (`#EBEBEB`). The brand system wants Manifold Extended Heavy headlines in all caps, Archivo for body and links, JetBrains Mono for labels, and Paper (`#FAF6EC`) as the light surface. Do not switch the type or the field in an unattended change. A move toward that system is a reviewed design change, recorded here first.

Orange `#FA4C1F` and lime `#D8FF34` already match the brand. Ink is `#070F18` in the Figma explorations and on the site, and `#070E18` on the brand hub. Leave both on record until James picks one.

Portfolio is a sticky image beside the company rows. Feno uses centered framing. Waves video plays on the Team section.

Photography direction is motion-blurred nature or urban, plus Bloom Object stills and turntables delivered by Marco and Kayla. Agents do not generate those and drop them in.

Voice for any new line: "Create great company." Direct, confident, warm, sharp.

## Open

- Which ink hex is the one we ship.
- When the page moves from Mincho and Helvetica on chalk to Manifold, Archivo, JetBrains Mono, and Paper.
- How Kayla's motion plan and Marco's samples land on Hero and Team without changing timing in an unattended edit.
- Whether the Operate letter keeps an Archivo, sentence-case greeting and its softer line, or takes the Manifold headline and “Create great company.”
- The 60px mark sits in a 96px letter header, so it does not have the full clearspace the brand asks for.

## Motion

Reviews use `design/MOTION.md`. That file is the Motion install from Double Dutch Auctions: `motion/react`, shared duration and spring tokens, and the primitives `FadeUp`, `Press`, `SectionReveal`, and `TextRise`. Bloom still runs `framer-motion` 11. Switching packages is a reviewed change. Double Dutch's auction character stays on that site.

## Log

### 2026-12-23 — Preferred rate without equity

A deal can bill the preferred cash rate with equity off. The letter strikes the list rate, shows the weekly cash, and reads Value, minus Discount, equals You pay. Bloom invests and the SOW equity sentence stay on equity deals only. Staff pick Preferred rate, no equity, from the same menu as the equity steps. Colette, Ritrova, and Amplifier stay on equity.

### 2026-12-22 — Opening film on the customer link

Every customer link opens on the Bloom glyph film, then the presentation or the pricing. The film plays once. `/colette` is Colette’s public pricing link, the same way `/ritrova` is Ritrova’s public deck. After the film, the page underneath comes up on the header travel. Pricing that follows a presentation does not play the film again. Chrome keeps 3.8×. Desktop Safari stays at 2×. A phone stays at 1×. The film still cuts when the flowers have taken the mark, and it still always leaves.

### 2026-12-22 — Ritrova opening film on iPhone Safari

The opening film starts on iPhone Safari, including iPhone Duo. Safari on iOS does not load the film until playback starts, so the page asks it to play at once. Chrome keeps 3.8×. Desktop Safari stays at 2×. A phone stays at 1×. The film still cuts when the flowers have taken the mark, and it still always leaves.

### 2026-12-22 — Ritrova opening film on a phone

The opening film still cuts when the flowers have taken the mark. Chrome keeps 3.8×. Desktop Safari stays at 2×. A phone plays the film at 1×, because iOS does not take a faster playback rate. The film still always leaves.

### 2026-12-22 — Ritrova opening film on Safari

The opening film still cuts when the flowers have taken the mark. Chrome keeps the 3.8× playback. Safari plays it at 2×, because a faster rate moves the clock and leaves the first frame on screen. The film still always leaves.

### 2026-12-22 — Ritrova page 7 and page 8 on a phone

On a phone the automated-retention lines use the full width, so the three notes fit in one view above Menu. The ecosystem rows stay still. A swipe that starts on a row still moves the deck, and a swipe past the last page still opens pricing. Desktop keeps the rows as controls.

### 2026-12-22 — Ritrova menu on a phone

On a phone the page names stay closed. Menu opens them, and Close puts them away. Pricing stays in that list and opens the pricing letter. Desktop keeps the names in one column.

### 2026-12-21 — Ritrova opens on a phone

The opening film always leaves, including when a phone browser never finishes the cut. On a phone the page names sit in two columns above the browser bar, and a swipe moves the deck.

### 2026-12-21 — Ritrova pricing is public

Pricing from `/ritrova` opens `/ritrova/pricing`, the client letter. Anyone with the link can open it. The opening film and the eight pages stay as they are.

### 2026-12-21 — Ritrova at /ritrova

The deck at `/ritrova` uses the same Operate styles as `/operate/d/ritrova`. The opening film, the eight pages, and the Pricing link stay as they are.

### 2026-12-17 — Ritrova, after the walkthrough with Chris

The words now follow the 17 December walkthrough. Positioning is headlined “A superpower” and “Investors can own.” on the next line. It sets a service against a tool the customer uses, and what they feel is the arbitrage staying on. The differentiator keeps the same recovery methods and adds line of sight from the claim to the money. Its headline breaks after “The same recovery.” so “A product you use.” is the second line. Retail is an upload, one click, six months, and the money in their pocket. Institutional is a system a firm can trust, with a large windfall. The headline breaks after “One product.” so “Two ways in.” is the second line. The two sit stacked, on divider lines. Value up front breaks after “Quick to start.” so “Simple to connect.” is the second line, and puts a windfall number in front of them immediately, and says a balance is not enough: about three years of ledger, through a direct path or a downloaded statement. The windfall is one hundred thousand dollars, then five hundred every quarter, and leaving it on is where the lifetime value pays. Automated retention is a monthly text, the path the money takes, and what to do with the cash. The ecosystem notes are token-based brand from nothing, the same web line, more technology and less interface, a firm building its own interface, and a copilot for people on autopilot. Pricing stays the last scroll, and the sheet links when the deal has one. From `/ritrova`, that sheet is `/ritrova/pricing`. The right side plays the MP4 from the Bloom Object studio, one object to a page: Golden Gate, the duck boat, the Statue of Liberty, the cable car, the CITGO sign, the Empire State Building, the subway train, the Transamerica Pyramid, and the palm tree. It is the studio's high-quality MP4. The frame keeps turning through the studio's own rotation until the page changes, then the stipple swells into the next object. On Paper the stipple stays the studio orange. On Ink and Orange it eases to Paper with the ground. Where the type met the object, the story stops short of it. On automated retention the labels sit close to the descriptions. The rows run a little closer to the subway and stop before it, and the descriptions fill that width. The ecosystem page is the five rows alone, centered in the viewport, with no rule above the first. Each note sits under its title, with a little more air between the rows, and without the plus. The deck is eight pages. Pricing in the menu opens the pricing sheet in Operate, and stepping past the last page opens it too. A sheet whose presentation is ritrova opens this deck from the customer link. It is hidden on a narrow screen.

### 2026-12-15 — Ritrova opens on the Bloom mark

The Ritrova presentation at `/operate/d/ritrova` opens on the Midwestern glyph film, played at 3.8× and cut when the flowers have taken the mark, about 1.7 seconds. The film sits a little larger than the frame. It then leaves upward and the story comes up from below on the header travel: 650ms, ease `0.22, 1, 0.36, 1`, transform only. The corner holds the regular Bloom mark at 60px: Ink on Paper, Paper on Ink and Orange. The first page is Orange. On each step the mark turns a quarter with the page, forward one way and back the other, over the 480ms scene duration, on the chrome ease, and then sits. The ground and the type change apart. The ground washes to the next color on the header travel, 650ms. A drag up or a scroll down starts that wash and advances; a drag down or a scroll up goes back. The type leaves upward over 280ms, and only then does the next page come up from below over the 480ms scene, 16px of travel and an opacity fade, so the two lines never sit on top of each other. The ecosystem page is titled Value in product execution. The five deliverable names lead, and each name is a control, with a plus on the name. The first two names are Brand system and Web ecosystem. The five names are Ink, left aligned with the headline, and centered between the rules. The rules sit further apart. Every note is exposed, on that name's baseline, flush right, at 18px, and each one fits on a single line. The rows run edge to edge. Hovering one lays a light gray wash across the row. On a fine pointer the cursor is a difference disc that grows on a row, and a short orange stroke rides that row's rule under the pointer. Reduced motion keeps the system cursor. The note stays out of the way until that row is chosen, then it opens under the name, the plus becomes a dash, and the rule above it turns orange. The fourth name is Headless and headed product. A text menu sits at the bottom right, one name for each page. A short rule marks the current name and moves with it. The Bloom mark stays in the corner. Reduced motion changes pages in place. Reduced motion skips the film, the travel, and the turn. The slides themselves stay Paper, Ink, and Orange.

### 2026-10-29 — Operate, the staff deals tool and the client letter

Operate lives at `/operate`. It is not linked from the public page. Staff sign in with Google. A client opens a private letter at `/operate/d/[token]`.

The staff pages sit in an Ink `#070F18` rail with Paper type. The Paper wordmark is at its drawn 123px width. Labels are JetBrains Mono, uppercase. The current page is Orange, with a 2px orange rule. The deals list is called Pipeline, in the rail and on the page. An "Add deal" button sits on the right of the Deals title. It opens the deal page blank, and the deal is created on the first save. The Baseline card is the base rate, one large hourly number like Avg billable. The pricing sheet is built from it. Each 40 hours a week past the first takes $10 off, and twelve months takes another $20 off. At $200 the sheet is $200, $190, and $180 an hour for 40, 80, and 120 hours over six months, and $180, $170, and $160 over twelve. Each Pipeline row shows, in order, the company and contact, hours per week, length in months, billable rate, equity, and contract value last. The billable rate is one number, the rate the client is billed: cash when there is equity or the preferred rate, list when there is neither. A row is one size, 14px Archivo. The company name is medium weight, and every other cell is regular, with the contact in the muted color. The whole row opens the deal page. A "⋯" menu at the right end of each row holds deal actions: edit the deal, open the client page, and copy the client link. New deal-level actions go in that menu. The company name opens the company website, and the contact's full name opens their LinkedIn, each in a new tab and orange on hover. Staff can sort by any column. Contract value is the hours, times the billable rate, times 26 or 52 weeks. Equity is the list rate minus the cash rate at the client's equity step, over the same hours and weeks. Both use the package and term the client chose, or the first offer and the first term until they choose. The rail slides fully away, rather than shrinking to icons, so the mark is never drawn under 60px.

The letter is Paper, Ink, and Orange on the company name. Lime stays off. The header carries only the company logo, and is left out when there is none. The Bloom mark sits in the footer, not at the top of the letter. The recipient is not in the header. There is no wordmark on the letter; the greeting opens the page. Every Bloom mark on Operate is at least 60px: the letter footer and sign-in. The mark file is filled with Ink `#070F18`. Its color in the top nav is unchanged, because the nav uses the file only as a mask.

The greeting is Archivo, sentence case, at display size: “Hello [company], so nice to see you again.” The brand headline is Manifold Extended Heavy, all caps, and the voice line is “Create great company.” The letter as a document, not a poster, is an open question for James. It is not yet a direction.

Staff build the letter on the letter itself. There is no input rail. The deal page shows the client's letter at full width, made of blocks: Greeting, Offers, and Divider. Greeting and Offers appear once each. Divider can repeat. Each block has a quiet gutter on its left to move it up, move it down, or remove it. A "+" under each block adds one after it. Clicking the greeting turns it into a text field in the same type. The company name is a token, so it stays Orange in the letter. Staff set equity; the client does not. With equity on, staff pick how much of each hour moves into equity, in $10 steps, and every term block is priced at that amount. The cash rate never goes under the floor: $150 an hour for six months and $20 less, $130, for one year, so the deepest discount needs the longer term. Staff can lower the floor on a deal, with a warning, and one year stays $20 under it. The client makes one decision: the term. Each offered term is its own block on the letter, one under the other, and the client picks a whole block. A block is one bundle: every service line on the deal, each with its hours per week, priced for that term. The block opens with the term in 26px semibold, and on the right a JetBrains Mono label with the dates only, "Nov 2, 2026 – Apr 30, 2027"; the week count is not shown. Staff set one start date for the deal; until they do, it is the next Monday. Six months runs 26 weeks and one year 52, and each ends on the Friday nearest its last day. Each line shows two figures, right-aligned, 28px below its description: "Rate", the hourly rate the client pays with "/hr", and with equity or the preferred rate the list rate struck before it, the same size; then "Weekly", what the client pays each week with "/wk". Under the lines, the weekly total sits under Weekly when there is more than one line. The totals then show the math on one line, right-aligned: "Value" (the list total), minus "Bloom invests" (the equity, with the share of the company once there is a valuation) or "Discount" (the preferred rate with equity off), equals "You pay" in bold. Without a cash discount it reads "You pay" alone. On a phone the line wraps and starts at the left. No sentence repeats the totals in words. The service name opens the line, with the hours on the right of that same line. Under it the description, a short paragraph in a muted 15px, runs two-thirds of the block width, and the full width once the block is narrower than 640px. The figures sit under the description. Descriptions are approved with their service, in the Bloom Contracts file or by James, and are never typed on a deal. Embedded Design Engineering was approved by James on Nov 4, 2026. Add service opens that list; an approved service arrives with its name and description fixed. A blank service takes any name and shows no description. A name longer than the block wraps; it is never cut off. When the block itself is narrower than 640px, the hours drop under the name and the figures stack in two columns under the description. When both terms are offered and one year costs less per hour, the One year title carries the savings in the same Orange JetBrains Mono label as "Selected", with no container: "Save $83,200 over the year · $20/hr less", what the client would pay over the year at the six-month rate minus the one-year price, then the hourly difference, at the same services and equity. The chosen block takes a 2px Ink border and an Orange "Selected" label. The choice saves the term only. The client never sees a Term toggle. In the editor, a full-width offer bar sticks under the top bar: the start date on the left, as plain figures beside its Starts label with no outline and no calendar icon (clicking the date opens the picker), the term pills centered, Ink when on, a check inside each offered pill, and on the right one Equity button. Button text never wraps; when the bar runs out of room, the three groups wrap whole onto a second row that reads "Equity off" or the amount, "Equity $30/hr", Orange when on. It opens a list: No equity, Preferred rate with no equity, then each $10 step with a check by the chosen one, and each term's cash floor under them. Each step shows its Total Investment on the right, one line per offered term, with the ownership share once there is a valuation. The steps are priced even while equity is off. There is no Term or Equity block; an old one is dropped when a deal is read. No staff note sits under the term blocks. Multi-year is no longer offered. In the editor, the two terms switch on and off separately, and one always stays on. There are no custom rates: every line follows the pricing sheet for its hours, from the $200 an hour base on the dashboard, and staff cannot type a rate on a deal. "Add service" sits on the totals line, on the left, with no rule between it and the totals, and adds a line to every block; services and hours are the same in every term, and only the price differs. The cash rate follows from the equity amount staff set, or from the preferred rate when equity is off. Ownership depends on the deal: dollar for dollar, a multiplier, or a whole percentage, set by the round unless staff choose. Pre-seed and Seed default to a 2× multiplier, and later rounds to dollar for dollar. The valuation is marked pre-money or post-money, and pre-money adds Bloom's equity dollars to reach post-money. The valuation itself never reaches the client's page, only the percentages. Top right of the letter, beside the greeting, as on the Bloom Contracts pages: "To — Client" with the company, the contact's full name, and their role, then "From" with Bloom Growth, James Moriarty Jr - Founder, and the Duxbury address. Under that block, 72px down, a Message block holds the deal's scope of work as plain 16px paragraphs at 80% Ink, as in the Bloom Contracts file. A blank line starts a new paragraph, the company name carries through as on the greeting, and an empty message stays off the client's letter. Amplifier's message is the twelve-month Scope of Work paragraph from the contract. The top of the greeting's capitals lines up with the top of the "To — Client" label. The To and From blocks are right-aligned to the letter's edge, and drop back to left-aligned under the greeting when the letter narrows. Once a client picks a term, a receipt fixed in the bottom right reviews it like a checkout: the term and dates, each service as hours times rate per week, weeks, then Value, Bloom invests, and You pay, as on the letter, on dotted ledger leaders between dashed rules, then thumbnails of the SOW and MSA. It sits in the margin beside the letter at 1448px and wider; narrower, it folds into a one-line bar with the term and total that opens on click, and on a phone it spans the screen. The SOW thumbnail is page one of the client's SOW exported small from Bloom Contracts, with Amplifier's six-month and twelve-month pages; the MSA, and an SOW for a client with no pages, are drawn pages in the letter's style until real files exist. Under the thumbnails an orange "Send me package" button, Ink text on Orange, saves the request on the deal (staff see "Package requested" with the date in the editor) and opens a Your package dialog. The SOW opens as print-ready US Letter pages built from the live deal in the Bloom Contracts layout: greeting, To and From right-aligned, the Message, a date chip, the services table with struck list prices, weekly and total billables, the equity discount note, then the signature page. Download PDF uses the browser's print to PDF. The MSA says James sends it with the SOW until its text exists; the In Scope and Terms pages are not generated yet because their numbers are written per deal. Labels are JetBrains Mono, names 20px medium, lines a muted 14px. When the block is narrower than 640px, the two sit side by side under the greeting. Without a greeting block they sit alone at the top. In the editor, clicking "To — Client" opens the contact and company fields. Everything else sits in the top bar, after the "Deals / company" breadcrumb: Staff only for the round, valuation, and cost, and on the right Copy link and Open as client as icons in the same outlined square, right beside Save. On narrower screens those buttons show their icons only. The client sees the same blocks in the same order, with no controls. The hours read "80 hrs / week". Hours come only from the sheet: 40, 80, or 120 a week. In the editor the number opens a short menu of those three, each with what the client would pay a week for that term at the deal's equity, muted on the right, with "hrs / week" right against it, on the same line height as the figures beside it.

### 2026-10-15 — The line is a block

The company line wraps into a block beside the square, instead of one line under the marker. The type is white or black, chosen against the ground behind the words.

### 2026-10-15 — The line sits beside the square

The square stays 16px. The company line is a paragraph revealed beside it, not type set inside the square. The lines are the ones on the portfolio rows.

### 2026-10-15 — The square reveals the line

The pointer on the carousel is a 17px ink square. Over a card it opens, and that company’s line is revealed in paper. The lines are the ones already on the portfolio rows. Between cards it closes to the square.

### 2026-10-15 — The circle carries the company

Over a card, the white circle widens and shows that company’s name in Archivo, in ink. Between cards it is the empty circle. The arrow is gone.

### 2026-10-15 — The arrow follows the pointer

The press arrow inside the circle turns to the direction the pointer is traveling through the carousel. It holds that heading when the pointer stops. It still starts pointing down, at the 1.2px weight.

### 2026-10-15 — The circle stays through the scroll

While the carousel is in view, the circle stays on the pointer, including while the page scrolls. The stroke is gone. The arrow is the press arrow, turned down, at the 1.2px weight.

### 2026-10-15 — The circle covers the carousel

The circle is 72px, white, with an ink arrow pointing down. It is the pointer anywhere in the carousel, not only on a card. A click goes to the nearest company in the portfolio. It still leaves while the page scrolls.

### 2026-10-15 — An ink circle takes the pointer

On a card, while the scroll is still, a 37px ink circle with a paper arrow replaces the pointer. The arrow points down. A click scrolls to that company in the portfolio. The card presses to 0.98 for 120ms. The circle leaves while the page scrolls.

### 2026-10-15 — The still drags while the row scrolls

The lag follows the scroll. While the helix is moving, the photograph drags against the frame by at most 8px, then settles back to center when the scroll stops. The pointer drift stays, and it is quiet while the page is scrolling.

### 2026-10-15 — The still lags the frame

As a card travels the helix, the photograph shifts inside the clip by at most 8px, the other way from the travel. It is centered when that card is in front. The pointer drift stays, and it is quiet while the page is scrolling.

### 2026-10-15 — Orange leaves the bubbles

Seed stays Lime. The category on a Seed company is Ink. Acquired, Series A, and Growth are Ink, and their category is Lime.

### 2026-10-15 — Seed is Lime, Acquired is Ink

The stage hexes are the palette, unmixed. Seed is Lime `#D8FF34`. Acquired is Ink `#070F18`. Series A and Growth stay Orange `#FA4C1F`. The category takes the other accent.

### 2026-10-15 — The bubbles take Orange and Lime

The stage is Orange. The category is Lime. In front, each swipes to a fill of its own color. The stage type goes paper on the fill. The category type stays ink, so it reads on the lime. They swipe back to the stroke when that company leaves.

### 2026-10-15 — The name and the bubbles center on the card

The name and the bubbles are one unit, centered on the company in front. The bubbles rest as an ink stroke. In front they swipe to a fill of Ink, paper type, and swipe back to the stroke when that company leaves.

### 2026-10-15 — The labels are bubbles beside the name

The stage and the category sit beside the name in front. Each one is an ink bubble, a 2px ring on the paper, type in ink. They wipe in and wipe back when that company leaves the front.

### 2026-10-15 — The labels sit above the name

The stage and the category are centered above the name in front. They stay ink chips, paper type. They wipe in and wipe back when that company leaves the front.

### 2026-10-15 — The stage and category sit under the name

The words leave the photograph. The company in front carries them, one line under its name, ink on the paper, with no chip. The line wipes in, stage then category, and wipes back when that company leaves the front. The other names stay a single word.

### 2026-10-15 — The labels wipe again

The card under the pointer plays the label wipe. The photograph drifts inside the frame, about 12px, the other way from the lean. The ink edge is gone.

### 2026-10-15 — The name answers, and the card has an edge

The company under the pointer goes to ink in the bottom row, on the 200ms chrome snap, and returns to the light type on leaving. Scroll still decides who is in front. A 2px ink edge sits on the side turning away, off the photograph, so it reads on the paper ground.

### 2026-10-15 — The turn is stronger

The card under the cursor leans further toward the pointer and steps further forward. The spring is a little quicker. The hit box still stays on the helix.

### 2026-10-15 — The turn stays with the pointer

The card under the cursor springs toward it. The hit box stays on the helix, so the turn does not throw the pointer off the card. Crossing the ground between cards does not drop the turn. Scrolling eases it back. The labels do not wipe.

### 2026-10-15 — A still helix follows the cursor

When the scroll is still, the card under the pointer turns toward it. The other cards stay on the helix. The moment the page scrolls, every card returns to the helix.

### 2026-10-15 — The cards stay apart

Neighbouring photographs do not cover one another. There is open space between the cards, so they do not blend.

### 2026-10-15 — Every card stays full color

A card that is not in front does not fade. Every company stays at full color.

### 2026-10-15 — The helix sits lower, fully in view

The cards are not cut off at the top. The group sits just above the names. The labels are larger again.

### 2026-10-15 — The chips sit at the bottom

The stage and the category sit along the bottom of the card. The type is a fifth larger.

### 2026-10-15 — The shadow finishes above the names

The card shadow fades out on the paper. It is not cut off along the top of the name row.

### 2026-10-15 — The first card meets the line

The first company comes in on the scroll that takes the word and the trusted line off the left. It stays just to their right, so the handoff is not a span of empty ground.

### 2026-10-14 — The names stay clear of the cards

The name row is locked to the bottom. The cards sit above it. A card does not scroll under the type.

### 2026-10-14 — The companies ahead stay in view

While the first company is in front, the ones still ahead are already in the line. They do not appear only after it leaves.

### 2026-10-14 — The companies run as a carousel

The helix does not loop. It starts on the first company and ends on the last. A company that has passed does not return from the other side.

### 2026-10-14 — The first card arrives alone

The first company comes in by itself. Once the scroll leaves it, the helix shows the companies on either side.

### 2026-10-14 — The card in front faces the screen

A card leans on the way in, the same way the ones beside it do, and it is square once it reaches the centre.

### 2026-10-14 — The cards scroll in

The cards travel in from the right on the same scroll that takes the trusted line off the left. They do not fade on.

### 2026-10-14 — Nothing sits to the left of the card in front

The company in front is in the centre. The ones still ahead sit to the right. A card that has passed does not stay on the left.

### 2026-10-14 — The word and the line leave

The tail of `companies.` and the trusted line travel off the left together. The first card comes in after both are gone.

### 2026-10-14 — The word arrives before the first card

`companies.` reaches its rest, and the line under it finishes arriving, before the first company comes in.

### 2026-10-14 — The name row has no ground

The cards run to the bottom of the frame. The names sit on that scene, with more space between them.

### 2026-10-14 — Each name is one line

Jamie Ai, Sunny Benefits, and the other two-word names stay on a single line in the bottom row. The row is wider than the screen and scrolls.

### 2026-10-14 — The names sit along the bottom

The company name is off the card. A row of names sits along the bottom, and scroll keeps the company in front in ink while the others stay in the light type.

### 2026-10-13 — Scroll turns the helix

The helix does not drift or drag. The same scroll that used to carry the row now brings each card to the front, first to last.

### 2026-10-13 — The cards wind

The company cards sit on two strands of a helix instead of a flat row. One card is sharp at the front. The others lean, climb, and blur away. Drag, a horizontal wheel, the arrow keys, or a click brings another card forward. The page still scrolls on a vertical wheel.

### 2026-10-13 — OuterProduct’s photograph

The card uses the marble still from frame `311:445`, cropped the way that frame crops it. The name stays paper on the dark ground.

### 2026-10-13 — The lines under the names are gone

A card shows the photograph, the stage, the category, and the name. The one-line placeholder does not come in on hover.

### 2026-10-13 — The close follows the card you leave

Moving from one card to the next plays the same reverse as leaving the row. The card you left returns its labels to ink while the next card opens.

### 2026-10-13 — Space between the cards

Four cards still fill the screen. Each one has 24px of the ground between it and the next.

### 2026-10-13 — The close plays the open backward

Leaving a card runs the same 560ms scene in reverse. The name, the line, and the label wipe each ease on the way out. The labels return to ink across the chip, right chip then left, over the same span as the way in. While a label is turning paper, the chip’s ground is paper, so the white side has no ink edge.

### 2026-10-13 — Placeholder lines under the names

Each card carries one line from the fund memo. Orion, Jamie Ai, Meridian, Sunny Benefits, Collectible, Feno, Milly, TeeCommerce, OuterProduct, FanFix. OuterProduct’s memo still says it needs to be written, so that line is a stand-in. The lines can be replaced.

### 2026-10-13 — A label has room on each side

Each stage chip and each category chip has 8px on the left and 8px on the right, so the type sits inside the chip.

### 2026-10-13 — A label has 4px on each side

Each stage chip and each category chip has 4px on the left and 4px on the right.

### 2026-10-13 — The left chip is the stage

The year is gone. Each card carries the stage on the left and one category on the right: Orion, Jamie Ai, Meridian, Sunny Benefits, Collectible, Feno, Milly, TeeCommerce, OuterProduct, FanFix. Four still fit across. The order is the list as sent, and it can be rearranged.

### 2026-10-13 — A white chip has no edge

Once a label has wiped to paper, the fill is a solid chip. The ink stop is gone, so it does not leave a stroke around the white.

### 2026-10-13 — A resting card stays solid

Hover and focus open one card. The cards that are not open keep their opacity. They do not ease back.

### 2026-10-13 — The wipe has one layer of type

The label change is a single line of type. The chip and the letters swap along the same edge, so the black chip does not outline the white one. The wipe takes the 480ms scene. The line spring is slower, so the small overshoot has time to settle.

### 2026-10-13 — The labels wipe, and the line springs

The hover stays quick. The label chips wipe from left to right: paper type on ink becomes ink type on paper. The year finishes before the roles, because the wipe crosses the row. The line under the name springs in from 16px with a small overshoot, then settles. Leaving plays the wipe backward and springs the line back out.

### 2026-10-13 — The hover is immediate

The order stays: the name moves up, the line and the mark come in, the chips turn paper and the labels turn ink. Those beats overlap inside the 120ms press, so the card does not wait on a scene duration. Leaving plays the same span backward.

### 2026-10-13 — The name rises before the line

Frame `227:222`. On hover the name moves up and leaves room. The line and the mark then come in. After that, the ink chips turn paper and the label type turns ink. The rise and the line each take 480ms on the media ease. The label color takes the 200ms chrome snap. Leaving the card plays that order backward.

### 2026-10-13 — A card rests on ink chips

Frame `227:34` is the rest of every company card. The year is its own ink chip. The roles share one ink chip, with 16px between the words. The type on those chips is paper. The name stays paper on a dark photograph and ink on a light one. The arrow in that frame is on the card, at the opacity saved in the file. Hover still opens into frame `227:222`.

### 2026-10-09 — A card opens on hover

The row still scrolls at full size. Hover and focus use frame `227:222`: the card lifts, the labels turn ink, and the line and the mark come in. The move takes 480ms on the media ease. Reduced motion shows the line in place. WatchCheck carries the line. The other three wait for copy.

### 2026-10-08 — The eight cards keep their size

Each card stays the width of a four-across row. Scroll travels through the eight, and the page moves on after the last card is in view.

### 2026-10-08 — The artwork row is eight across

The row is WatchCheck, Feno, Milly, and Orion, then that same four again. It still scales from the right until the eight cards span the screen, and the page scrolls on after that.

### 2026-10-08 — The artwork scales across, then the page scrolls

The cards grow from the right until the row is the full width of the screen. The hero stays pinned for that horizontal scale. Vertical scrolling starts after the row is complete.

### 2026-10-08 — Companies rests, and the field is gone

The headline is `companies.` Frame `227:182` is the rest: the word sits at left `-1107`, the flower field is fully off, and Paper is the ground. Trusted by slides in from the right. The pill and the triangle travel above the type, and the cards cover that line.

### 2026-10-08 — The pill stays off the type

Investing leaves the slot before the trusted line appears. The pill and the triangle come in with that line, after the word is gone.

### 2026-10-08 — Trusted enters like the other notes

Investing holds the slot under `company`. “Trusted by ambitious…” comes in from the right, and investing slides out and fades only as that line reaches the slot. The two notes do not sit together under the word.

### 2026-10-08 — Company stays, and trusted replaces investing

The word `company` parks at the note inset and stays the only headline. “Trusted by ambitious…” comes into that same slot with the note swap that investing used, while the cards keep traveling. The film no longer draws a second `COMPANIES.`

### 2026-10-08 — The companies film

The ink list at the end of the opening is replaced by the card film. Frames `187:181`, `210:404`, and `227:182`. `COMPANIES.` and the cards travel left together until the row is packed, then WatchCheck lifts, the note and the press marks come in, and Feno, Milly, and Orion ease back and dim. Paper stays underneath. The cards are WatchCheck, Feno, Milly, and Orion, from those frames.

### 2026-10-08 — The field leaves with company

Frame `187:34`. The flower field stays full while the line is still crossing “designed.” Once `company` enters from the right, the field travels left with that word. At the end of the word’s travel it sits 80.64% of the viewport off the left edge, and Paper shows in the space it leaves. Letters and notes turn Ink once they cross onto that Paper, and stay Paper while they are still on the field. Reduced motion leaves the field in place.

### 2026-10-08 — The header line opens from the baseline

The flower field and the explorations bar stay. “Purposely” plays in until the whole word is on screen. Scroll continues straight into “designed”: the line eases off together, and the next note fades in with its first letter. The notes stay hooked to purposely, designed, create, and company.

### 2026-10-07 — Top navigation

The header matches the explorations bar. Bloom wordmark on the left. On the right: Studio, Companies, Fund One, and the viewer's city and local time. Type is JetBrains Mono Medium, 16px, uppercase. The names are underlined. The side list is unchanged. The bar stays until `company` reaches 40px from the bottom of the bar, then travels on the 650ms header ease.

### 2026-10-07 — Companies sits on the grid

Once `companies` has locked, its left edge is the same inset as the company rows.

### 2026-10-06 — The field stirs

The opening background is a breeze made from `public/hero-flowers.png`, saved as `public/hero-flowers.webm`. The photograph stays the one from the explorations. The still is the poster. The box still reveals from the left and then fills the viewport.

### 2026-10-06 — The field opens

The flower field starts as a small box. It reveals from left to right, then scales up until the photograph fills the viewport.

### 2026-10-06 — The display face loads

The opening line is Manifold Extended CF Heavy, the file in `fonts/manifold-extended/`. The preview was dropping that face: the fallback name Arial Black was minified to `Arial #000`, the font declaration was thrown out, and the line inherited Helvetica. The fallback is a generic sans now, and the line does not synthesize a bold.

### 2026-10-06 — Above the cut

The line sits higher above the bottom crop, so more of the word on the left stays readable. The path still drops through that edge on the right.

### 2026-10-06 — One path

The mask cuts only the bottom of the line. The whole sentence stays on one curve. The left of the viewport is the shallow part of that curve, and the drop steepens toward the right. A word takes the tangent at its center, so its letters turn together.

### 2026-10-06 — Marco on the opening

Marco looked at the opening on 6 October. The headline has to be Manifold Extended CF, the very extended face. The mask was clipping the tops of the letters, and the type was too small for the curve to read. The line is larger so the letters clearly rise on the path. The tops sit inside the band. The drop below the band still cuts.

### 2026-10-06 — Phone opening

James asked for mobile first on 25 September. On a phone the notes under the line were scaling with the display face until they could not be read. They now hold a readable size, and the invest line stacks. The footer studies and the WatchCheck case-study frames from 2 October stay explorations.

### 2026-10-05 — Featured opening

The first scene to build is the header that rolls into the companies list. Loader, then an auto open, then a scroll-linked line. The display line is “Purposely designed to build and scale companies.” Timing stays with Kayla. The orange deck under Companies stays out of this pass.

### 2026-10-05 — Case study

`docs/how-this-was-built.md` is a case study in the brand voice, directed as a creative-director piece. The story is how the studio kept a person in the loop. It is not a new page on the site.

### 2026-10-05 — Notebook

The creative director keeps a working memory in `design/NOTEBOOK.md` and adds to it on every review and every weekday study. Page direction still moves only in this file.

### 2026-10-05 — Motion install

The creative director now reads `design/MOTION.md` before a motion comment. The reference is the Double Dutch install (`motion` 13, Motion+ for live numbers only, tokens in `src/lib/motion.ts`). Bloom's page does not take on that auction character.

### 2026-10-05

Started this file so website direction can be tweaked without rewriting the brand system. The creative director reads every pull request, and also reviews the preview on weekday mornings. Press stays on the portfolio rows. The News section stays off the page.
