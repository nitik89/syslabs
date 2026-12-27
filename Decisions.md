# Decisions

Why SysLab is built the way it is. Newest first. Add an entry whenever a choice would surprise someone reading the code later.

---

## 2026-12-27 · Real world is its own section; drills and the interview plan are not

**Decision:**
- Problems based on public outages have their own menu section, newest first, and are no longer in the Fix list. This replaces "five sections" from the entry below. They stay on the learning path, at `/challenges/<id>`.
- Seven outages: GitHub 2026, AWS 2025, OpenAI 2024, Coinbase 2022, Slack 2021, Pokémon GO 2016, Facebook 2010. Each says how our version is simpler and links to its source. The story shows only with the solution, because it gives the cause away.
- Estimation drills are a tab in Practice. The interview plan is a card on Home.
- An estimate counts when it's within a factor of 2.
- The plan follows the path order. If time is short it cuts off the end, and says so. About a fifth of the days are kept for review.

**Why:**
- The user asked for a separate place for real-world scenarios. The other two belong next to what people already use.
- One order everywhere means the plan and "your next step" never disagree.

**Trade-offs:**
- Six items on the phone's bottom bar leave less room for each.
- Left out: Roblox 2021 (our simulator would teach the wrong fix), Ticketmaster 2022 (the cause is disputed), Google Cloud 2025 (repeats another problem).
- The Coinbase problem uses a news report, not a company write-up.
- The plan sends no reminders.

---

## 2026-12-27 · One path and five sections, so a beginner always knows what's next

**Decision:**
- Lessons and problems are one ordered list (`data/roadmap.ts`). Every step is Read, Fix or Design. Home, the end of a lesson and a solved problem all point to the next step.
- The menu has five sections instead of eleven items. Related pages are tabs inside a section. Phones use the same five. No address changed.
- Lessons can be ticked off. A lesson also counts as done when its practice problem is solved, so nobody is sent backwards.
- Home for returning learners shows the next step, the path, today's extras and saved designs. The stats, toolkit tiles and problem lists are gone from it, because Progress and Practice already show them.
- Problem pages start with few controls: settings are closed and the extra canvas tools are behind "More tools". The page tour has 6 cards instead of 12.
- Plain words first, the interview term in brackets: "Slowest 1% (p99)", "What it must do (functional)".
- Problems that start from an empty canvas are listed under Design, including two that are stored as challenges.

**Why:**
- Roadmap, Learn, Challenges and Build all showed the same content in different orders, and nothing said where to begin.

**Trade-offs:**
- Flashcards, the cheat sheet, mock interviews and the leaderboard are one click further away.
- Save, share, load and Traffic take an extra click on problem pages. The Lab still shows everything.
- The menu to show only one test's results was removed. All tests are always shown.

---

## 2026-12-27 · Calmer design, and colour that means something

**Decision:**
- The main button is solid bright blue and kept for the next step on a screen. Sign in and Finish interview are outlined. Problem pages have two: Add component and Submit. Blue also marks links, the current page, focus and data.
- Component icons are solid tiles by family: blue (traffic), violet (compute and AI), cyan (data), pink (messaging) and slate (the rest). The 3D view uses the same families. Real services keep their own logo.
- Green, amber and red mean health or difficulty, and nothing else apart from the amber chart series below.
- Surfaces are blue-slate and get lighter as they come forward: canvas, sidebar, card, popover.
- Roadmap stages are numbered, not colour-coded.
- Cards are a flat fill with a hairline border. No gradients, header washes, lift on hover or see-through bars.
- Labels are in sentence case in the text font. Small text sizes are whole pixels, 11px at the smallest; canvas nodes keep their own sizes because they are drawn at a fixed width and zoomed.

**Why:**
- Red marked both the "Advanced" stage and a failing database, and green marked both SQL databases and healthy ones. On a canvas about health, that is confusing.
- With several blue buttons, blue labels and blue washes on one screen, nothing stood out. An off-white button on near-black fixed that but looked flat, so blue came back, on fewer buttons.
- Faint icon tints were hard to tell apart on the canvas. Solid tiles let you read a design by colour.

**Trade-offs:**
- Charts and the traffic panel still use amber for a series (p99, writes). Violet failed the colour-blind check next to blue.
- Stages are told apart by number and name only.
- Violet and blue tiles look alike to some colour-blind readers, so every tile also has its own icon and name.

---

## 2026-12-27 · Mock interviews give the canvas the room

**Decision:**
- The settings panel starts closed and opens when a component is double-clicked (or from Details). The brief can be hidden from the header or dragged between 260 and 640px. It opens again when the twist arrives.
- The brief starts at 300px, and the search and stats bar is hidden on interview pages.
- A one-line hint about the controls shows until there is a second component.

**Why:**
- On a 1280px laptop the canvas had 556px, about a third of the screen, while an empty settings panel took 320px.

**Trade-offs:**
- The quick moves in the empty settings panel are one click further away.
- ⌘K search, the theme switch and Sign in aren't available during an interview.

---

## 2026-12-27 · The site tour opens only when asked for

**Decision:**
- The tour no longer opens by itself on the first visit. The landing page has a "Take the tour" link and the **?** button still opens it. The workspace tour on the first problem is unchanged.

**Why:**
- Eight steps covered the page before a visitor could read what SysLab is.

**Trade-offs:**
- Someone who lands on an inner page sees no introduction unless they press **?**.

---

## 2026-12-27 · The canvas refits until the user moves it

**Decision:**
- The design is fitted again whenever the canvas changes size, until the user pans or zooms.

**Why:**
- It was fitted once on load. When side panels appeared later, components on the right (often the failing one) ended up off screen.
