import { expect, test, type Page } from "@playwright/test";

// A future Friday through Sunday exercises both ordinary and limited stock.
const friday = new Date();
friday.setUTCDate(friday.getUTCDate() + 7 + ((5 - friday.getUTCDay() + 7) % 7));
const date = (days: number) =>
  new Date(friday.getTime() + days * 86_400_000).toISOString().slice(0, 10);
const arrival = date(0);
const departure = date(2);
const dates = "arrival=" + arrival + "&departure=" + departure;

async function fillDates(page: Page) {
  await page.getByLabel("Arrival").fill(arrival);
  await page.getByLabel("Departure").fill(departure);
}

const search = (page: Page) =>
  page.getByRole("button", { name: "Find a hotel" });
const hotels = (page: Page) => page.getByRole("article").getByRole("heading");

async function checkPublicPage(page: Page) {
  await expect(page.getByText(/demonstration website/i)).toBeVisible();
  await expect(
    page.locator(
      'input[type="password"], input[type="email"], input[type="tel"]',
    ),
  ).toHaveCount(0);
  await expect(
    page.getByText(
      /^(sign in|sign up|log in|login|signup|my stays|account|chat|reserve.*|book now|confirm reservation)$/i,
    ),
  ).toHaveCount(0);
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
}

test("guest can search local fixture hotels, select a room and return with criteria intact", async ({
  page,
  baseURL,
}) => {
  const unexpected: string[] = [];
  page.on("request", (request) => {
    const url = new URL(request.url());
    if (
      url.origin !== baseURL ||
      url.pathname.startsWith("/api/") ||
      request.method() !== "GET"
    ) {
      unexpected.push(request.method() + " " + url.href);
    }
  });
  await page.goto("/");
  await checkPublicPage(page);
  await fillDates(page);
  await search(page).click();
  await expect(
    page.getByRole("heading", { name: "Hotels near Chicago" }),
  ).toBeVisible();
  await expect(hotels(page)).toHaveCount(3);
  await checkPublicPage(page);
  await page.getByRole("link", { name: /View hotel: Lakeview/ }).click();
  await expect(page.getByRole("heading", { name: "Policies" })).toBeVisible({
    timeout: 30_000,
  });
  await expect(page.getByText(/Up to 4 guests/)).toBeVisible();
  await page.getByLabel("Lakeview King quantity").selectOption("1");
  await expect(
    page.getByRole("heading", { name: "Room selection summary" }),
  ).toBeVisible();
  await expect(page.getByText(/Illustrative subtotal/)).toContainText(
    "$378.00",
  );
  await checkPublicPage(page);
  await page.getByRole("link", { name: "Back to search results" }).click();
  await expect(page.getByLabel("Arrival")).toHaveValue(arrival);
  await expect(page.getByLabel("Departure")).toHaveValue(departure);
  expect(unexpected).toEqual([]);
});

test("denied geolocation leaves manual ZIP search and nearest-first pagination usable", async ({
  page,
  context,
}) => {
  await context.clearPermissions();
  await page.goto("/");
  await expect(page.getByRole("main").getByRole("alert")).toHaveCount(0);
  await page.getByRole("button", { name: "Use my location" }).click();
  await expect(page.getByRole("main").getByRole("alert")).toContainText(
    "Enter a city or ZIP",
  );
  await page.getByLabel("Destination").fill("60607");
  await fillDates(page);
  await search(page).click();
  await expect(hotels(page)).toHaveText([
    "The Garden Court",
    "River North Commons",
    "Lakeview House Chicago",
  ]);
  await expect(page.getByText(/0.5 miles away/)).toBeVisible();
  await page.getByRole("link", { name: "Show more hotels" }).click();
  await expect(hotels(page)).toHaveCount(4);
  await expect(hotels(page).last()).toHaveText("Oak Park Retreat");
  await page.reload();
  await expect(hotels(page)).toHaveCount(4);
});

test("filters persist on reload and a guest can change an empty search", async ({
  page,
}) => {
  await page.goto("/search?destination=Oak+Park&" + dates);
  await page.getByLabel("Accessible rooms").check();
  await page.getByLabel("Breakfast included").check();
  await search(page).click();
  await expect(
    page.getByText(/No hotels match all your filters/),
  ).toBeVisible();
  await expect(hotels(page)).toHaveCount(0);
  await page.reload();
  await expect(page.getByLabel("Accessible rooms")).toBeChecked();
  await expect(page.getByLabel("Breakfast included")).toBeChecked();
  await page.getByLabel("Destination").fill("Chicago");
  await search(page).click();
  await expect(hotels(page)).toHaveText(["Lakeview House Chicago"]);
});

test("same-day departure shows an alert and keyboard resubmission recovers", async ({
  page,
}) => {
  await page.goto("/");
  await page.getByLabel("Arrival").fill(arrival);
  await page.getByLabel("Departure").fill(arrival);
  await expect(search(page)).toBeEnabled();
  await search(page).focus();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("main").getByRole("alert")).toContainText(
    "at least 1 night",
  );
  await page.getByLabel("Departure").fill(date(1));
  await page.getByLabel("Destination").press("Enter");
  await expect(hotels(page)).toHaveCount(3);
});

test("a mixed-room shortage needs explicit acceptance, reset on edits", async ({
  page,
}) => {
  await page.goto("/search?destination=Chicago&guests=6&rooms=3&" + dates);
  await page.getByRole("link", { name: /View hotel: Lakeview/ }).click();
  await page.getByLabel("Lakeview King quantity").selectOption("1");
  const suite = page.getByLabel("Family Suite quantity");
  await suite.selectOption("2");
  await expect(page.getByRole("main").getByRole("alert")).toContainText(
    "Only 1 of 2",
  );
  const summary = page.getByRole("heading", { name: "Room selection summary" });
  await expect(summary).toHaveCount(0);
  const accept = page.getByLabel(/Accept partial availability/);
  await accept.check();
  await expect(summary).toBeVisible();
  await expect(page.getByText(/Illustrative subtotal/)).toContainText(
    "$876.00",
  );
  await suite.selectOption("1");
  await suite.selectOption("2");
  await expect(accept).not.toBeChecked();
  await expect(summary).toHaveCount(0);
});

test("invalid criteria from a URL cannot bypass validation", async ({
  page,
}) => {
  await page.goto("/search?guests=9&" + dates);
  await expect(page.getByRole("main").getByRole("alert")).toContainText(
    "1 and 8 guests",
  );
  await expect(hotels(page)).toHaveCount(0);
});

test("tablet layout fits and exposes keyboard-accessible hotel links", async ({
  page,
}) => {
  await page.setViewportSize({ width: 768, height: 1024 });
  await page.goto("/search?destination=Chicago&" + dates);
  await checkPublicPage(page);
  await expect(search(page)).toBeEnabled();
  await search(page).focus();
  await page.keyboard.press("Tab");
  const first = page.getByRole("link", { name: /View hotel: Lakeview/ });
  await expect(first).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(
    page.getByRole("heading", { name: "Lakeview House Chicago" }),
  ).toBeVisible();
  await checkPublicPage(page);
});
