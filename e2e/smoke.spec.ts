import { expect, test, type Page } from "@playwright/test";

/** Fail any test that logs a console error/warning or throws in the page. */
/**
 * React's development build records component timings with performance.measure(). When a page is left while a
 * prerendered component is still measuring, it throws "… cannot have a negative time stamp". It's a dev-only
 * React quirk (production builds don't include the timing code), not an app error, so it doesn't fail a test.
 */
const DEV_ONLY_NOISE = /Failed to execute 'measure' on 'Performance': .* cannot have a negative time stamp/;

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem("syslab:tour-done", "1");
    localStorage.setItem("syslab:site-tour-done", "1");
  });
});

function trackErrors(page: Page) {
  const errors: string[] = [];
  page.on("pageerror", (e) => {
    if (!DEV_ONLY_NOISE.test(e.message)) errors.push(`pageerror: ${e.message}`);
  });
  page.on("console", (m) => {
    if (m.type() === "error" || m.type() === "warning") errors.push(`${m.type()}: ${m.text()}`);
  });
  return errors;
}

const nodes = (page: Page) => page.locator(".react-flow__node");
const edges = (page: Page) => page.locator(".react-flow__edge");
const panel = (page: Page) => page.locator('[role="tabpanel"]').first();
/** Open a palette group (groups are collapsible; opening one that's open is a no-op). */
const category = async (page: Page, name: string) => {
  const toggle = page.getByRole("button", { name: `${name} components`, exact: true });
  if ((await toggle.getAttribute("aria-expanded")) !== "true") await toggle.click();
};

test("every page renders with honest empty states", async ({ page }) => {
  const errors = trackErrors(page);
  await page.goto("/");
  await expect(page.getByRole("heading", { name: /Design systems/ })).toBeVisible(); // first visit: landing page
  await page.goto("/progress");
  await expect(page.getByText("No progress yet")).toBeVisible();
  await page.goto("/challenges");
  await expect(page.locator("main li a")).toHaveCount(14);
  await page.goto("/challenges/does-not-exist");
  await expect(page.getByText("No route to this page")).toBeVisible();
  expect(errors.filter((e) => !e.includes("404"))).toEqual([]);
});

test("lab: build, simulate, save, undo and reload", async ({ page }) => {
  const errors = trackErrors(page);
  await page.goto("/lab");
  await expect(nodes(page)).toHaveCount(4);

  await page.getByRole("button", { name: /Run simulation/ }).click();
  await expect(panel(page)).toContainText("Simulated");
  await expect(page.locator(".syslab-flow")).toHaveCount(3);

  await category(page, "Storage");
  await page.getByRole("button", { name: /^Add Redis Cache/ }).click();
  await expect(nodes(page)).toHaveCount(5);
  await page.locator(".react-flow__node", { hasText: "App Server" }).click();
  await page.getByLabel("Send traffic to").selectOption({ label: "Redis Cache" });
  await page.getByRole("button", { name: "Connect", exact: true }).click();
  await expect(edges(page)).toHaveCount(4);

  await page.getByRole("button", { name: "Undo" }).click();
  await expect(edges(page)).toHaveCount(3);
  await page.getByRole("button", { name: "Redo" }).click();
  await expect(edges(page)).toHaveCount(4);

  await page.getByRole("button", { name: "Save", exact: true }).click();
  await page.getByLabel("Name").fill("Smoke design");
  await page.getByRole("dialog").getByRole("button", { name: /Save/ }).click();
  await expect(page.getByText('Saved "Smoke design"')).toBeVisible();

  await page.reload();
  await expect(nodes(page)).toHaveCount(5); // draft autosaved
  expect(errors).toEqual([]);
});

test("challenge: fix the overloaded database and pass", async ({ page }) => {
  const errors = trackErrors(page);
  await page.goto("/challenges/overloaded-database");
  await expect(nodes(page)).toHaveCount(4);
  // The alert that paged you sits above the problem, and the broken system is already running on the canvas.
  await expect(page.getByText(/Alert: error rate/)).toBeVisible();
  await expect(page.getByText(/tests passing/)).toBeVisible();

  // Problem pages keep components in a drawer over the canvas.
  await page.getByRole("button", { name: "Add components" }).click();
  await category(page, "Storage");
  await page.getByRole("button", { name: /^Add Redis Cache/ }).click();
  await page.getByRole("button", { name: "Close components" }).click();
  await page.locator(".react-flow__node", { hasText: "Redis Cache" }).locator("p").nth(1).dblclick();
  await page.getByLabel("Cache size").fill("32");
  await page.getByRole("button", { name: "Hide side panel" }).click();
  await page.locator(".react-flow__node", { hasText: "Catalog API" }).locator("p").nth(1).dblclick(); // double-click opens the inspector drawer
  await page.getByLabel("Send traffic to").selectOption({ label: "Redis Cache" });
  await page.getByRole("button", { name: "Connect", exact: true }).click();
  await page.getByRole("button", { name: "Submit", exact: true }).click();

  await expect(page.getByText("Accepted", { exact: true })).toBeVisible();
  await expect(page.getByText("Solved", { exact: true }).first()).toBeVisible();
  await page.getByRole("tab", { name: /Attempts/ }).click();
  await expect(page.getByText(/score \d+/).first()).toBeVisible();

  // The on-call page doesn't come back once seen (wait for the draft autosave first).
  await page.waitForTimeout(800);
  await page.reload();
  await expect(nodes(page)).toHaveCount(5);
  await expect(page.getByText("You are on call")).toBeHidden();

  // Move on to the next challenge.
  await page.getByRole("link", { name: /Next: One Server/ }).click();
  await expect(page).toHaveURL(/\/challenges\/single-point-of-failure/);

  await page.goto("/progress");
  await expect(page.getByText("1 / 59")).toBeVisible();
  expect(errors).toEqual([]);
});

test("backup: export from one browser, import into another", async ({ page, browser }) => {
  await page.goto("/lab");
  await expect(nodes(page)).toHaveCount(4);
  await page.getByRole("button", { name: "Save", exact: true }).click();
  await page.getByLabel("Name").fill("Portable design");
  await page.getByRole("dialog").getByRole("button", { name: /Save/ }).click();
  await expect(page.getByText('Saved "Portable design"')).toBeVisible();

  await page.goto("/progress");
  const [download] = await Promise.all([page.waitForEvent("download"), page.getByRole("button", { name: "Export" }).click()]);
  const file = await download.path();

  const other = await (await browser.newContext()).newPage();
  await other.goto("/progress");
  await expect(other.getByText("No progress yet")).toBeVisible();
  await other.locator('input[type="file"]').setInputFiles(file);
  await other.getByRole("button", { name: "Merge" }).click();
  await expect(other.getByText("Portable design")).toBeVisible();
});

test("lab: hand-drawn connections and palette search", async ({ page }) => {
  const errors = trackErrors(page);
  await page.goto("/lab");
  await expect(nodes(page)).toHaveCount(4);

  // Search finds named services hidden behind "+ services".
  const search = page.getByPlaceholder(/Search/);
  await search.fill("kafka");
  await page.getByRole("button", { name: /^Add Apache Kafka/ }).click();
  await search.fill("");
  await expect(nodes(page)).toHaveCount(5);
  const before = await edges(page).count();

  // Drag from the App Server's output handle and release on the middle of the Kafka node (not its handle).
  const handle = page.locator(".react-flow__node", { hasText: "App Server" }).locator(".react-flow__handle.source");
  const kafka = page.locator(".react-flow__node", { hasText: "Apache Kafka" });
  const h = (await handle.boundingBox())!;
  const k = (await kafka.boundingBox())!;
  await page.mouse.move(h.x + h.width / 2, h.y + h.height / 2);
  await page.mouse.down();
  await page.mouse.move(k.x + k.width * 0.6, k.y + k.height * 0.7, { steps: 12 });
  await page.mouse.up();
  await expect(edges(page)).toHaveCount(before + 1);

  // Dropping onto a client explains why instead of failing silently.
  const client = page.locator(".react-flow__node", { hasText: "Client" }).first();
  const c = (await client.boundingBox())!;
  await page.mouse.move(h.x + h.width / 2, h.y + h.height / 2);
  await page.mouse.down();
  await page.mouse.move(c.x + c.width / 2, c.y + c.height / 2, { steps: 12 });
  await page.mouse.up();
  await expect(page.getByText(/Clients only send traffic/)).toBeVisible();
  await expect(edges(page)).toHaveCount(before + 1);
  expect(errors).toEqual([]);
});

test("lab: palette categories, logos, custom component and rename", async ({ page }) => {
  const errors = trackErrors(page);
  await page.goto("/lab");
  await expect(nodes(page)).toHaveCount(4);

  // Every category opens and lists its components.
  for (const c of ["Entry", "Compute", "Messaging", "Databases", "Storage", "AI", "Locks", "Delivery", "Ops", "Custom"]) {
    await category(page, c);
    await expect(page.locator('[aria-label="Component palette"] button[aria-label^="Add "]').first()).toBeVisible();
  }

  // Custom component: add it, pick a behavior, rename it on the canvas.
  await category(page, "Custom");
  await page.getByRole("button", { name: /^Add Custom Component/ }).click();
  await expect(nodes(page)).toHaveCount(5);
  await page.getByLabel("Behaves like").selectOption("nosqlDb");
  const custom = page.locator(".react-flow__node", { hasText: "Custom Component" });
  await expect(custom).toContainText("Custom · NoSQL Database");
  await custom.getByText("Custom Component", { exact: true }).dblclick();
  await page.getByRole("textbox", { name: "Component name" }).fill("Ledger Service");
  await page.keyboard.press("Enter");
  await expect(page.locator(".react-flow__node", { hasText: "Ledger Service" })).toBeVisible();

  // Delivery: GitHub → Actions deploys show as dashed "deploy" links and a pipeline report.
  await category(page, "Delivery");
  await page.getByRole("button", { name: /^Add GitHub:/ }).click();
  await page.getByRole("button", { name: /^Add GitHub Actions/ }).click();
  await page.locator(".react-flow__node", { hasText: "GitHub Actions" }).click();
  await page.getByLabel("Send traffic to").selectOption({ label: "App Server" });
  await page.getByRole("button", { name: "Connect", exact: true }).click();
  await expect(page.getByText("deploy", { exact: true })).toBeVisible();
  await page.getByRole("button", { name: /Run simulation/ }).click();
  await expect(panel(page)).toContainText("Delivery pipeline");
  await expect(panel(page)).toContainText("isn't connected to a CI pipeline");
  expect(errors).toEqual([]);
});

test("lab: hide side panels to widen the canvas", async ({ page }) => {
  await page.goto("/lab");
  const canvas = page.locator(".react-flow");
  const before = (await canvas.boundingBox())!.width;
  await page.getByRole("button", { name: "Hide components panel" }).click();
  await page.getByRole("button", { name: "Hide side panel" }).click();
  await expect.poll(async () => (await canvas.boundingBox())!.width).toBeGreaterThan(before + 500);
  await page.getByRole("button", { name: /Run simulation/ }).click();
  await expect(panel(page)).toContainText("Simulated"); // results reopen the side panel
  await page.getByRole("button", { name: "Show components panel" }).click();
  await expect(page.getByPlaceholder(/Search Kafka/)).toBeVisible();
});

test("lab: import a design file straight from Load", async ({ page }) => {
  const errors = trackErrors(page);
  await page.goto("/lab");
  await page.getByRole("button", { name: "Load", exact: true }).click();
  await page.getByLabel("Design file").setInputFiles("e2e/fixtures/ai-pipeline-fixed.json");
  await expect(page.getByText('Imported and opened "AI pipeline (fixed)"')).toBeVisible();
  await expect(nodes(page)).toHaveCount(10);
  await page.getByRole("button", { name: /Run simulation/ }).click();
  await expect(panel(page)).toContainText("Healthy");
  await expect(panel(page)).not.toContainText("Idle components");
  expect(errors).toEqual([]);
});

test("build: product problems with requirements and a reference architecture", async ({ page }) => {
  const errors = trackErrors(page);
  await page.goto("/build");
  await expect(page.getByRole("heading", { name: "Design a system from scratch" })).toBeVisible();
  await expect(page.locator("main li a")).toHaveCount(38);

  await page.getByRole("link", { name: /Shopping App/ }).click();
  await expect(page).toHaveURL(/\/build\/shopping-app/);
  await expect(nodes(page)).toHaveCount(1); // blank canvas: just the users

  await expect(page.getByText("Place orders without overselling stock")).toBeVisible();
  await expect(page.getByText("Rough numbers")).toBeVisible();

  // The unchanged reference passes but earns nothing.
  await page.getByRole("button", { name: "More tools" }).click();
  await page.getByRole("button", { name: "Reveal solution", exact: true }).click();
  await page.getByRole("dialog").getByRole("button", { name: "Reveal solution" }).click();
  await expect(nodes(page)).toHaveCount(12);
  await page.getByRole("button", { name: "Submit", exact: true }).click();
  await expect(page.getByText(/That's the revealed solution, unchanged/)).toBeVisible();

  // Make it yours (add a third LB replica) and it counts.
  await page.locator(".react-flow__node", { hasText: "Load Balancer" }).locator("p").nth(1).dblclick();
  const replicas = page.getByLabel("Replicas", { exact: true });
  await replicas.fill("3");
  await replicas.press("Enter");
  await page.getByRole("button", { name: "Submit", exact: true }).click();
  await expect(page.getByText(/Accepted! Score/)).toBeVisible();
  await page.goto("/build");
  await expect(page.locator("main li a").filter({ has: page.getByRole("heading", { name: "Shopping App", exact: true }) })).toContainText("Solved");
  expect(errors).toEqual([]);
});

test("challenges can reveal their solution", async ({ page }) => {
  await page.goto("/challenges/missing-index");
  await page.getByRole("button", { name: "More tools" }).click();
  await page.getByRole("button", { name: "Reveal solution", exact: true }).click();
  await page.getByRole("dialog").getByRole("button", { name: "Reveal solution" }).click();
  await page.getByRole("button", { name: "Submit", exact: true }).click();
  await expect(page.getByText("Accepted", { exact: true })).toBeVisible();
});

test("mock interview: requirements, estimates, twist and a scorecard", async ({ page }) => {
  const errors = trackErrors(page);
  await page.goto("/interview");
  await page.getByRole("link", { name: /Design Pastebin/ }).click();
  await page.getByRole("button", { name: /Start the 45-minute clock/ }).click();
  await page.getByRole("tab", { name: "Requirements" }).click();
  await page.getByLabel("Functional requirements", { exact: true }).fill("Create a paste\nOpen a paste\nDownload raw");
  await page.getByLabel("Non-functional requirements", { exact: true }).fill("6000 rps\np99 under 200 ms\n99.9% uptime");
  await page.getByRole("tab", { name: "Estimates" }).click();
  await page.getByLabel("Peak requests per second").fill("6000");
  await page.getByLabel("Share of reads (%)").fill("90");
  await page.getByRole("button", { name: /bring the twist now/ }).click();
  await expect(page.getByText("Lose any one component").first()).toBeVisible();
  await page.getByRole("button", { name: /Finish interview/ }).click();
  await expect(page.getByText(/Performance:/)).toBeVisible();
  await expect(page.getByText("3 measurable non-functional requirements.")).toBeVisible();
  await page.goto("/interview");
  await expect(page.locator("ol li")).toHaveCount(1);
  expect(errors).toEqual([]);
});

test("guided tour: opens on the first problem visit and walks every step", async ({ browser }) => {
  // A fresh context without the tour-done flag.
  const page = await (await browser.newContext()).newPage();
  await page.goto("/build/shopping-app");
  await expect(page.locator("#tour-title")).toHaveText(/Start with the problem/);
  for (let i = 0; i < 12; i++) {
    const next = page.getByRole("button", { name: "Next", exact: true });
    if (!(await next.isVisible())) break;
    await next.click();
  }
  await page.getByRole("button", { name: "Start building" }).click();
  await expect(page.locator("#tour-title")).toBeHidden();
  await page.reload();
  await expect(page.getByRole("button", { name: "Add components" })).toBeVisible();
  await expect(page.locator("#tour-title")).toBeHidden();
});

test("guided solve: builds the fix on the canvas, then the learner submits", async ({ page }) => {
  await page.goto("/challenges/overloaded-database");
  await page.getByRole("button", { name: /Solve it with me/ }).click();
  await expect(page.locator("#tour-title")).toHaveText(/Diagnose/);
  for (let i = 0; i < 10; i++) {
    const next = page.getByRole("button", { name: "Next", exact: true });
    if (!(await next.isVisible())) break;
    await next.click();
  }
  await expect(page.locator(".react-flow__node", { hasText: "Redis Cache" })).toHaveCount(1);
  await page.getByRole("button", { name: "Start building" }).click();
  await page.getByRole("button", { name: "Submit", exact: true }).click();
  await expect(page.getByText("Accepted", { exact: true })).toBeVisible();
});

test("beginner path: home, a lesson, the next step, and home remembers", async ({ page }) => {
  const errors = trackErrors(page);
  await page.goto("/");
  // Six sections, no more.
  await expect(page.getByRole("navigation", { name: "Main", exact: true }).getByRole("link")).toHaveCount(6);
  await page.getByRole("link", { name: "Start step 1" }).click();
  await expect(page.getByRole("heading", { name: "How a request travels" })).toBeVisible();
  await expect(page.getByText("Under the hood")).toBeHidden(); // the long part is folded away
  await page.getByRole("button", { name: /Done, next step/ }).click();
  // level 1: the previous page also names this lesson, as its next step.
  await expect(page.getByRole("heading", { name: "Caching, hit ratio and hot keys", level: 1 })).toBeVisible();
  await page.getByRole("button", { name: /Done, next step/ }).click();
  await expect(page).toHaveURL(/\/challenges\/overloaded-database/);

  await page.goto("/");
  await expect(page.getByRole("heading", { name: "Your next step" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "The Overloaded Database" })).toBeVisible();

  await page.getByRole("link", { name: /2 of \d+ steps done/ }).click();
  await expect(page.getByLabel("Done", { exact: true })).toHaveCount(2);
  await expect(page.locator('[aria-current="step"]')).toContainText("The Overloaded Database");
  // Tabs lead to the other pages of the section.
  await page.getByRole("navigation", { name: "Learn" }).getByRole("link", { name: "Cheat sheet" }).click();
  await expect(page.getByRole("heading", { name: "Words to know" })).toBeVisible();
  expect(errors).toEqual([]);
});

test("the site tour never opens by itself and opens from the landing page", async ({ browser }) => {
  // A fresh context without the tour-done flags: a real first visit.
  const page = await (await browser.newContext()).newPage();
  await page.goto("/");
  const start = page.getByRole("button", { name: "Take the tour", exact: true }).last();
  await expect(page.getByRole("heading", { name: /Design systems/ })).toBeVisible();
  await page.waitForTimeout(1500); // it used to open after 0.9 s
  await expect(page.getByRole("dialog")).toBeHidden();
  await start.click();
  await expect(page.getByRole("heading", { name: /Welcome to SysLab/ })).toBeVisible();
  await page.getByRole("button", { name: "Skip tour" }).click();
  await expect(page.getByRole("dialog")).toBeHidden();
});

test("mock interview: the canvas gets the room, and the brief can be hidden", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 720 });
  await page.goto("/interview/mock-pastebin");
  await page.getByRole("button", { name: /Start the 45-minute clock/ }).click();
  const width = async () => (await page.locator(".react-flow").boundingBox())!.width;
  await expect.poll(width).toBeGreaterThan(900); // was 556 with the empty settings panel open
  await expect(page.getByLabel("Your stats")).toBeHidden(); // the search and stats bar makes way too
  await expect(page.getByText(/drag from the dot on its edge/)).toBeVisible();
  await page.getByRole("tab", { name: "Estimates" }).click();
  await page.getByRole("button", { name: "Hide brief" }).click();
  await expect.poll(width).toBeGreaterThan(1200);
  await expect(page.getByRole("tab", { name: "Requirements" })).toBeHidden();
  // Settings open when a component needs them.
  await nodes(page).first().dblclick({ position: { x: 100, y: 45 } });
  await expect(page.getByRole("tab", { name: "Component" })).toBeVisible();
  await page.getByRole("button", { name: "Show brief" }).click();
  await expect(page.getByRole("tab", { name: "Requirements" })).toBeVisible();
  await page.getByRole("button", { name: /bring the twist now/ }).click();
  await expect(page.getByText("Lose any one component").first()).toBeVisible();
});

test("real world: newest outage first, and the true story comes with the solution", async ({ page }) => {
  const errors = trackErrors(page);
  await page.goto("/real-world");
  const cards = page.locator("main li a");
  await expect(cards).toHaveCount(7);
  await expect(cards.first()).toContainText("GitHub, February 2026");
  await cards.first().click();
  await expect(page.getByText(/Based on a real outage: GitHub/)).toBeVisible();
  // It opens at /challenges/…, but the menu and the back arrow stay in Real world.
  await expect(page.getByRole("navigation", { name: "Main", exact: true }).locator('[aria-current="page"]')).toHaveAttribute("href", "/real-world");
  await expect(page.getByRole("region", { name: "What really happened" })).toBeHidden();

  await page.getByRole("tab", { name: "Solution" }).click();
  await page.getByRole("button", { name: "Read anyway" }).click();
  await expect(page.getByRole("region", { name: "What really happened" })).toBeVisible();
  await expect(page.getByRole("link", { name: /GitHub's own report/ })).toHaveAttribute("href", /^https:\/\/github\.blog\//);
  await page.locator('main a[href="/real-world"]').first().click();
  await expect(cards).toHaveCount(7);
  expect(errors).toEqual([]);
});

test("estimation drills: five questions, a score, and it is remembered", async ({ page }) => {
  const errors = trackErrors(page);
  await page.goto("/drills");
  await page.getByRole("button", { name: "Start", exact: true }).click();
  const answer = page.getByRole("textbox", { name: /Your answer/ });
  await answer.fill("lots");
  await answer.press("Enter");
  await expect(page.getByText(/Type a number above zero/)).toBeVisible();
  for (let i = 1; i <= 5; i++) {
    await expect(page.getByText(`Question ${i} of 5`)).toBeVisible();
    await answer.fill("900 billion"); // far too high for every question
    await answer.press("Enter");
    await expect(page.getByText(/Not close: about .* times too high/)).toBeVisible();
    await page.getByRole("button", { name: i < 5 ? "Next question" : "See your score" }).click();
  }
  await expect(page.getByRole("heading", { name: "0 of 5 close enough" })).toBeVisible();
  await page.reload();
  await expect(page.getByText("0 of 5")).toBeVisible();
  expect(errors).toEqual([]);
});

test("interview plan: make it on Home, tick off a step, remove it", async ({ page }) => {
  const errors = trackErrors(page);
  await page.goto("/learn/request-path");
  await page.getByRole("button", { name: /Done, next step/ }).click();
  await expect(page).not.toHaveURL(/request-path/);
  await page.goto("/");
  await page.getByRole("button", { name: "Make a plan" }).click();
  const inTenDays = await page.evaluate(() => {
    const d = new Date();
    d.setDate(d.getDate() + 10);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  });
  await page.getByLabel("Interview date").fill(inTenDays);
  await page.getByRole("button", { name: "Make the plan" }).click();
  await expect(page.getByRole("heading", { name: "10 days until your interview" })).toBeVisible();
  const plan = page.getByRole("region", { name: "10 days until your interview" });
  await plan.getByRole("link", { name: /Read: Caching/ }).click();
  await page.getByRole("button", { name: /Done, next step/ }).click();
  await expect(page).toHaveURL(/overloaded-database/);
  await page.goto("/");
  await expect(plan.getByText(/1 of \d+ planned steps done/)).toBeVisible();
  await plan.getByRole("button", { name: "Remove plan" }).click();
  await expect(page.getByRole("button", { name: "Make a plan" })).toBeVisible();
  expect(errors).toEqual([]);
});
