import { expect, type Page, test } from "@playwright/test";
import { NARROW, PHONE, seriousFindings, WIDE } from "./support/application";

// Story 7.2 (NFR-1, NFR-5): a page that fails shows bokmål text with a way on,
// never Next's English default (`error.tsx`, `global-error.tsx`). The failures
// are made in the browser: the app has no route that throws.
const SECRET = "hemmelig-feildetalj";
const HEADING = "Noe gikk galt";
const BODY = "Siden kunne ikke vises. Prøv igjen, eller gå til Hjem.";
const HJEM_H1 = "Se hvilke av annonsens ord CV-en din dekker.";

// An error in a page's own component: the pulse plot on Hjem listens for
// `resize` once it has mounted. `once` fails the first time only.
async function breakPage(page: Page, once = false) {
  await page.addInitScript(
    ({ secret, onlyOnce }) => {
      const original = window.addEventListener;
      let thrown = false;
      window.addEventListener = function (
        this: Window,
        ...args: Parameters<typeof original>
      ) {
        if (args[0] === "resize" && !(onlyOnce && thrown)) {
          thrown = true;
          throw new Error(secret);
        }
        return original.apply(window, args);
      };
    },
    { secret: SECRET, onlyOnce: once },
  );
}

// An error in the root layout: the app bar listens for Esc while the menu is
// open. Only `global-error.tsx` is above it. `once` fails the first time only.
async function breakLayout(page: Page, once = false) {
  await page.setViewportSize(PHONE);
  await page.goto("/");
  await page.waitForLoadState("networkidle");
  await page.evaluate(
    ({ secret, onlyOnce }) => {
      const original = document.addEventListener;
      let thrown = false;
      document.addEventListener = function (
        this: Document,
        ...args: Parameters<typeof original>
      ) {
        if (args[0] === "keydown" && !(onlyOnce && thrown)) {
          thrown = true;
          throw new Error(secret);
        }
        return original.apply(document, args);
      };
    },
    { secret: SECRET, onlyOnce: once },
  );
  await page.getByRole("button", { name: "Meny" }).click();
}

// The request `retry` makes for the page as the server has it now: a router
// refresh, which carries `rsc` and is no prefetch. `reset` makes none.
function refreshRequest(page: Page) {
  return page.waitForRequest(
    (request) => {
      const headers = request.headers();
      return (
        new URL(request.url()).pathname === "/" &&
        headers.rsc === "1" &&
        headers["next-router-prefetch"] === undefined &&
        headers["next-router-segment-prefetch"] === undefined
      );
    },
    { timeout: 5000 },
  );
}

async function expectErrorPage(page: Page) {
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(HEADING);
  await expect(page.getByText(BODY)).toBeVisible();
  await expect(page.locator("html")).toHaveAttribute("lang", "nb");
  await expect(page.locator("main#hovedinnhold")).toHaveCount(1);
  await expect(
    page.getByRole("button", { name: "Prøv igjen", exact: true }),
  ).toBeVisible();
  await expect(
    page.getByRole("link", { name: "Til Hjem", exact: true }),
  ).toHaveAttribute("href", "/");
  await expect(page.locator("body")).not.toContainText(SECRET);
  await expect(page.locator("body")).not.toContainText(
    /Application error|Something went wrong|client-side exception/,
  );
}

async function expectAccessible(page: Page) {
  for (const size of [WIDE, PHONE, NARROW]) {
    await page.setViewportSize(size);
    // The buttons ease their colours; axe measures mid-transition otherwise.
    await page.evaluate(() =>
      Promise.all(document.getAnimations().map((a) => a.finished)),
    );
    if (size !== NARROW) expect(await seriousFindings(page)).toEqual([]);
    expect(
      await page.evaluate(
        () =>
          document.documentElement.scrollWidth -
          document.documentElement.clientWidth,
      ),
      `${size.width} px`,
    ).toBeLessThanOrEqual(0);
  }
}

test.describe("NFR-1 NFR-5 a page that fails to render", () => {
  test("keeps the shell and shows the bokmål error text with a way on", async ({
    page,
  }) => {
    await breakPage(page);
    await page.goto("/");
    await expectErrorPage(page);
    // The layout stays, and with it the title of the page that failed.
    await expect(page).toHaveTitle("Hjem – JobAssistant");
    await expect(
      page.getByRole("navigation", { name: "Hovedmeny" }),
    ).toBeVisible();
    await expectAccessible(page);
  });

  test("«Prøv igjen» asks the server again and renders the page", async ({
    page,
  }) => {
    await breakPage(page, true);
    await page.goto("/");
    await expectErrorPage(page);
    await page.waitForLoadState("networkidle");
    const refresh = refreshRequest(page);
    await page.getByRole("button", { name: "Prøv igjen" }).click();
    await refresh;
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(HJEM_H1);
  });

  test("«Prøv igjen» on the layout's error page renders the app again", async ({
    page,
  }) => {
    await breakLayout(page, true);
    await expectErrorPage(page);
    await page.getByRole("button", { name: "Prøv igjen" }).click();
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(HJEM_H1);
    await page.getByRole("button", { name: "Meny" }).click();
    await expect(
      page.getByRole("navigation", { name: "Hovedmeny" }),
    ).toBeVisible();
  });

  test("a failing layout shows the same text on its own page", async ({
    page,
  }) => {
    await breakLayout(page);
    await expectErrorPage(page);
    await expect(page).toHaveTitle("Noe gikk galt – JobAssistant");
    await expect(page.locator("header")).toHaveCount(1);
    // Without it a phone draws the page at desktop width.
    await expect(page.locator("meta[name=viewport]")).toHaveCount(1);
    await expect(page.locator("meta[name=viewport]")).toHaveAttribute(
      "content",
      "width=device-width, initial-scale=1",
    );
    // The dark theme holds: global-error brings its own styles.
    await expect(page.locator("body")).toHaveCSS(
      "background-color",
      "rgb(28, 20, 15)",
    );
    await expectAccessible(page);
    await page.getByRole("link", { name: "Til Hjem" }).click();
    await expect(page).toHaveTitle("Hjem – JobAssistant");
  });
});
