import { randomUUID } from "node:crypto";
import { readFileSync } from "node:fs";
import { expect, type Page, test } from "@playwright/test";
import {
  cvField,
  EXAMPLE_AD,
  EXAMPLE_META,
  exampleFile,
  NARROW,
  PHONE,
  SUBMIT,
  seriousFindings,
  WIDE,
} from "./support/application";

// Story 7.2 (NFR-1, NFR-2, NFR-3, UX-DR47): what the earlier specs do not
// cover. The axe scan of each screen at 1280 px and 360 px is already in
// account-journey, shell, access and the screen's own spec; the table in
// `docs/qa/timing-accessibility-language.md` names the test per screen. Here:
// the two states nothing scanned, and on every screen `lang="nb"`, no sideways
// scroll at 360 px and 320 px, and controls bounded, at 1280 px and 360 px, by
// the colours `test/contrast.test.ts` assumes.
const ACCOUNTS = "http://localhost:3107";
const DEFAULT = "http://localhost:3100";
const HOSTED = "http://localhost:3101";
const PASSWORD = "tilgjengelig-1";
const UNKNOWN = "/historikk/8d6e1f4a-2b3c-4d5e-8f60-1a2b3c4d5e6f";

const CSS = readFileSync("src/app/globals.css", "utf8");
function token(name: string): string {
  const hex = new RegExp(`--color-${name}: #([0-9a-f]{6});`).exec(CSS)?.[1];
  if (hex === undefined) throw new Error(`no colour token «${name}»`);
  const value = Number.parseInt(hex, 16);
  return `rgb(${value >> 16}, ${(value >> 8) & 255}, ${value & 255})`;
}
const BOUNDARIES = ["edge", "edge-hover", "ink", "rust"].map(token);

async function signIn(page: Page, name = "Tilda Test") {
  const email = `uu-${randomUUID()}@example.test`;
  const registered = await page.request.post("/api/auth/register", {
    data: { name, email, password: PASSWORD },
  });
  expect(registered.status()).toBe(200);
  const login = await page.request.post("/api/auth/login", {
    data: { email, password: PASSWORD },
  });
  expect(login.status()).toBe(200);
}

async function go(page: Page, path: string) {
  await page.goto(path);
  await page.waitForLoadState("networkidle");
}

// The buttons ease their colours for 160 ms.
async function settled(page: Page) {
  await page.evaluate(async () => {
    for (let round = 0; round < 5; round++) {
      const running = document.getAnimations();
      if (running.length === 0) return;
      await Promise.all(running.map((a) => a.finished.catch(() => undefined)));
    }
  });
}

// Every visible, active control: what draws its boundary must have a border in
// one of the listed colours. Links without a border are identified by their
// underline or their place, and are not boxed controls.
async function controls(page: Page) {
  await settled(page);
  return page.evaluate((allowed) => {
    const unbounded: string[] = [];
    let seen = 0;
    const found = document.querySelectorAll(
      "input, textarea, select, button, summary, a",
    );
    for (const element of found) {
      if (element.matches(":disabled")) continue;
      let drawn: Element = element;
      if (element.tagName === "SUMMARY") {
        drawn = element.parentElement ?? element;
      }
      if (element.matches("input[type=file]")) {
        drawn = element.closest("label") ?? element;
      }
      if (!drawn.checkVisibility()) continue;
      const style = getComputedStyle(drawn);
      const width = Number.parseFloat(style.borderTopWidth);
      // The skip link is out of sight until it has focus.
      if (drawn.getBoundingClientRect().width <= 1) continue;
      if (element.tagName === "A" && width === 0) continue;
      seen += 1;
      if (width < 1 || !allowed.includes(style.borderTopColor)) {
        unbounded.push(
          `${element.tagName} «${(element.textContent ?? "").trim()}» ${style.borderTopWidth} ${style.borderTopColor}`,
        );
      }
    }
    return { seen, unbounded };
  }, BOUNDARIES);
}

async function noSidewaysScroll(page: Page, what: string) {
  for (const size of [PHONE, NARROW]) {
    await page.setViewportSize(size);
    await expect
      .poll(
        () =>
          page.evaluate(
            () =>
              document.documentElement.scrollWidth -
              document.documentElement.clientWidth,
          ),
        { message: `${what} at ${size.width} px` },
      )
      .toBeLessThanOrEqual(0);
  }
  await page.setViewportSize(WIDE);
}

async function bounded(page: Page, what: string, atLeast: number) {
  const { seen, unbounded } = await controls(page);
  expect(unbounded, what).toEqual([]);
  expect(seen, what).toBeGreaterThanOrEqual(atLeast);
  return seen;
}

// Controls are checked at 1280 px, at 360 px, and at 360 px with the menu open.
// `menu: false` is Tilgangskode, which has none; `wide: 0` is a screen whose
// only ways on at 1280 px are links. Returns the count at 1280 px.
async function screen(
  page: Page,
  what: string,
  { menu = true, wide = 1 }: { menu?: boolean; wide?: number } = {},
) {
  await expect(page.locator("html"), what).toHaveAttribute("lang", "nb");
  const seen = await bounded(page, `${what}, 1280 px`, wide);
  await page.setViewportSize(PHONE);
  await bounded(page, `${what}, 360 px`, 1);
  const toggle = page.getByRole("button", { name: "Meny", exact: true });
  if (menu) {
    await toggle.click();
    await bounded(page, `${what}, 360 px, menu open`, 1);
    await page.getByRole("button", { name: "Lukk", exact: true }).click();
    await expect(toggle).toHaveAttribute("aria-expanded", "false");
  } else {
    await expect(toggle, what).toHaveCount(0);
  }
  await noSidewaysScroll(page, what);
  return seen;
}

test.describe("NFR-2 the states no other spec scans", () => {
  test.use({ baseURL: ACCOUNTS });

  for (const [label, size] of [
    ["1280 px", WIDE],
    ["360 px", PHONE],
  ] as const) {
    test(`Hjem, logged in, passes axe at ${label}`, async ({ page }) => {
      await signIn(page);
      await page.setViewportSize(size);
      await go(page, "/");
      await expect(
        page.getByRole("link", { name: "Lag skreddersydd søknad" }),
      ).toHaveAttribute("href", "/soknad");
      await expect(page.locator("html")).toHaveAttribute("lang", "nb");
      expect(await seriousFindings(page)).toEqual([]);
      await noSidewaysScroll(page, "Hjem, logged in");
    });

    test(`Ikke funnet for a Student, passes axe at ${label}`, async ({
      page,
    }) => {
      await signIn(page);
      await page.setViewportSize(size);
      await go(page, UNKNOWN);
      await expect(page.getByRole("heading", { level: 1 })).toHaveText(
        "Fant ikke siden",
      );
      await expect(page.locator("html")).toHaveAttribute("lang", "nb");
      expect(await seriousFindings(page)).toEqual([]);
      await noSidewaysScroll(page, "Ikke funnet");
    });
  }
});

test.describe("NFR-1 NFR-2 NFR-3 every screen", () => {
  test.use({ baseURL: ACCOUNTS, viewport: WIDE });

  test("is bokmål, has bounded controls and never scrolls sideways", async ({
    page,
  }) => {
    test.setTimeout(90_000);
    await go(page, "/");
    await screen(page, "Hjem, logged out");

    await go(page, "/registrer");
    await page.getByRole("button", { name: "Registrer deg" }).click();
    await expect(page.locator("[aria-invalid=true]").first()).toBeVisible();
    expect(await screen(page, "Registrer deg, with errors")).toBeGreaterThan(3);

    await go(page, "/logg-inn");
    expect(await screen(page, "Logg inn")).toBeGreaterThan(3);

    // A long name, which the Profil heading and the Letter must wrap.
    await signIn(page, "Aleksandra Kristoffersen-Bjørnstad");

    // Historikk and the saved Application load their content after the page:
    // each is waited for, so the checks never run on the loading rows.
    await go(page, "/historikk");
    await expect(
      page.getByRole("main").getByRole("link", {
        name: "Lag skreddersydd søknad",
      }),
    ).toBeVisible();
    await screen(page, "Historikk, empty");

    await go(page, "/profil");
    await cvField(page).fill(exampleFile("cv.txt"));
    await page.getByRole("button", { name: "Lagre", exact: true }).click();
    await expect(page.locator("form").getByText("Lagret.")).toBeVisible();
    expect(await screen(page, "Profil")).toBeGreaterThan(2);

    await go(page, "/soknad");
    await page.locator("summary").click();
    await page.getByLabel("Stillingstittel").fill(EXAMPLE_META.jobTitle);
    await page.getByLabel("Arbeidsgiver").fill(EXAMPLE_META.employer);
    await page.getByLabel("Stillingsannonse").fill(EXAMPLE_AD);
    expect(await screen(page, "Søknad, form")).toBeGreaterThan(6);

    await page.getByRole("button", { name: SUBMIT }).click();
    await expect(page.locator("#live-phase")).toContainText(
      "Lagret i Historikk som JA-001.",
      { timeout: 15_000 },
    );
    expect(await screen(page, "Søknad, result")).toBeGreaterThan(4);

    await go(page, "/historikk");
    await expect(page.getByRole("link", { name: "Åpne JA-001" })).toBeVisible();
    expect(await screen(page, "Historikk, with an entry")).toBeGreaterThan(2);

    await page.getByRole("link", { name: "Åpne JA-001" }).click();
    await expect(page).toHaveTitle("Lagret søknad – JobAssistant");
    await expect(
      page.getByRole("button", { name: "Last ned (.docx)", exact: true }),
    ).toBeVisible();
    expect(await screen(page, "the saved Application")).toBeGreaterThan(1);

    await go(page, "/konto");
    await screen(page, "Konto");

    await go(page, UNKNOWN);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(
      "Fant ikke siden",
    );
    await screen(page, "Ikke funnet", { wide: 0 });
  });

  test("includes Søknad with accounts off and Tilgangskode", async ({
    page,
  }) => {
    await go(page, `${DEFAULT}/soknad`);
    expect(await screen(page, "Søknad, accounts off")).toBeGreaterThan(6);

    await go(page, `${HOSTED}/tilgang`);
    expect(await screen(page, "Tilgangskode", { menu: false })).toBeGreaterThan(
      2,
    );
  });
});
