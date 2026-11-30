import { randomUUID } from "node:crypto";
import { expect, type Locator, type Page, test } from "@playwright/test";
import {
  cvField,
  EXAMPLE,
  EXAMPLE_AD,
  EXAMPLE_META,
  PICKER_NAME,
  SUBMIT,
  toneRadio,
  WIDE,
} from "./support/application";

// Story 7.2 (NFR-2, UX-DR20, UX-DR47): UJ-1 with the keyboard only, on the
// accounts server in Test mode at 1280 px, asserting where focus is at each
// step. No click, no `fill`, no `focus()`. It does not replace the walk a
// person makes: it cannot judge whether the ring is easy to see, and the
// system file dialog is Playwright's.
const ACCOUNTS = "http://localhost:3107";

test.use({
  baseURL: ACCOUNTS,
  viewport: WIDE,
  permissions: ["clipboard-read", "clipboard-write"],
});

const link = (page: Page, name: string) =>
  page.getByRole("link", { name, exact: true });
const button = (page: Page, name: string) =>
  page.getByRole("button", { name, exact: true });
const field = (page: Page, name: string) =>
  page.getByLabel(name, { exact: true });
const skip = (page: Page) => link(page, "Hopp til hovedinnholdet");
const inNav = (page: Page, name: string | RegExp) =>
  page
    .getByRole("navigation", { name: "Hovedmeny" })
    .getByRole("link", { name, exact: true });

// The amber ring is on the element, or on the label that stands for it (the
// file picker and the Tone options). Polled: the buttons ease their colours,
// the ring's too.
async function expectRing(page: Page) {
  await expect
    .poll(
      () =>
        page.evaluate(() => {
          const active = document.activeElement;
          return [active, active?.closest("label")].some((element) => {
            if (!element) return false;
            const style = getComputedStyle(element);
            return (
              style.outlineStyle === "solid" &&
              style.outlineColor === "rgb(236, 171, 63)"
            );
          });
        }),
      { message: "the focus ring" },
    )
    .toBe(true);
}

async function press(page: Page, key: string, target: Locator) {
  await page.keyboard.press(key);
  await expect(target).toBeFocused();
  await expectRing(page);
}

// One Tab per target, in this order: nothing else takes focus between them.
async function tabThrough(page: Page, ...targets: Locator[]) {
  for (const target of targets) await press(page, "Tab", target);
}

const wordmark = (page: Page) =>
  page.locator("header").getByRole("link", { name: "JobAssistant" });

test("NFR-2 UJ-1 with the keyboard only, from Hjem to the downloaded Letter", async ({
  page,
}) => {
  test.setTimeout(90_000);
  const email = `tastatur-${randomUUID()}@example.test`;

  // Hjem, and the primary button to Registrer deg.
  await page.goto("/");
  await page.waitForLoadState("networkidle");
  await tabThrough(
    page,
    skip(page),
    wordmark(page),
    inNav(page, "Hjem"),
    inNav(page, "Søknad"),
    inNav(page, "Logg inn"),
    inNav(page, "Registrer deg"),
    link(page, "Lag skreddersydd søknad"),
  );
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/\/registrer$/);
  await expect(page).toHaveTitle("Registrer deg – JobAssistant");
  await page.waitForLoadState("networkidle");

  // A client navigation: the next Tab is the skip link again.
  await tabThrough(
    page,
    skip(page),
    wordmark(page),
    inNav(page, "Hjem"),
    inNav(page, "Søknad"),
    inNav(page, "Logg inn"),
    inNav(page, "Registrer deg"),
    field(page, "Navn"),
  );
  await page.keyboard.type("Violet Hansen");
  await tabThrough(page, field(page, "E-post"));
  await page.keyboard.type(email);
  await tabThrough(page, field(page, "Passord"));
  await page.keyboard.type("tastatur-passord-1");
  await tabThrough(page, button(page, "Vis"), button(page, "Registrer deg"));
  await page.keyboard.press("Enter");

  // Profil: upload through the file chooser, then «Lagre».
  await expect(page).toHaveURL(/\/profil$/);
  await expect(cvField(page)).toBeVisible();
  await page.waitForLoadState("networkidle");
  const picker = page.getByLabel(PICKER_NAME);
  // Listened for well before Enter: set up in the same instant as the key
  // press, the event was once lost in a repeated run.
  const chooser = page.waitForEvent("filechooser");
  await tabThrough(
    page,
    skip(page),
    wordmark(page),
    inNav(page, "Hjem"),
    inNav(page, "Søknad"),
    inNav(page, "Profil"),
    inNav(page, /^Historikk/),
    inNav(page, "Konto"),
    picker,
  );
  await page.keyboard.press("Enter");
  await (await chooser).setFiles(`${EXAMPLE}cv.pdf`);
  await expect(cvField(page)).toHaveValue(/Webutvikling/);
  // The text is there to be read through: focus moves to it (UX-DR36).
  await expect(cvField(page)).toBeFocused();
  // UJ-1 step 2: a line is corrected by hand, here split after the first one.
  // Test mode finds the example's answers with the whitespace collapsed.
  const extracted = await cvField(page).inputValue();
  await page.keyboard.press("Control+Home");
  await page.keyboard.press("End");
  await page.keyboard.press("Enter");
  await expect(cvField(page)).not.toHaveValue(extracted);
  const corrected = await cvField(page).inputValue();
  await tabThrough(page, button(page, "Lagre"));
  await page.keyboard.press("Enter");
  await expect(page.locator("form").getByText("Lagret.")).toBeVisible();
  await expect(button(page, "Lagre")).toBeFocused();
  // What is saved is the corrected text.
  const profile = await page.request.get("/api/profile");
  expect(
    ((await profile.json()) as { data: { cvText: string } }).data.cvText,
  ).toBe(corrected);

  // Back to the nav, to Søknad.
  for (const target of [
    cvField(page),
    picker,
    inNav(page, "Konto"),
    inNav(page, /^Historikk/),
    inNav(page, "Profil"),
    inNav(page, "Søknad"),
  ]) {
    await press(page, "Shift+Tab", target);
  }
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/\/soknad$/);
  await expect(page.locator("summary")).toBeVisible();
  await page.waitForLoadState("networkidle");

  // The form, in the order of EXPERIENCE.md, Focus order, after S6.
  await tabThrough(
    page,
    skip(page),
    wordmark(page),
    inNav(page, "Hjem"),
    inNav(page, "Søknad"),
    inNav(page, "Profil"),
    inNav(page, /^Historikk/),
    inNav(page, "Konto"),
    page.locator("summary"),
    field(page, "Stillingstittel"),
  );
  await page.keyboard.type(EXAMPLE_META.jobTitle);
  await tabThrough(page, field(page, "Arbeidsgiver"));
  await page.keyboard.type(EXAMPLE_META.employer);
  await tabThrough(
    page,
    button(page, "Bruk eksempelet"),
    field(page, "Stillingsannonse"),
  );
  await page.keyboard.insertText(EXAMPLE_AD);
  // The Tone: one tab stop, the arrows move and choose.
  await tabThrough(page, toneRadio(page, "Formell"));
  await press(page, "ArrowRight", toneRadio(page, "Personlig"));
  await expect(toneRadio(page, "Personlig")).toBeChecked();
  await press(page, "ArrowRight", toneRadio(page, "Direkte"));
  await press(page, "ArrowLeft", toneRadio(page, "Personlig"));
  await expect(toneRadio(page, "Personlig")).toBeChecked();
  await tabThrough(page, button(page, SUBMIT));
  await page.keyboard.press("Enter");

  // The result takes focus on its heading, and phase 2 does not move it.
  const heading = page.getByRole("heading", { level: 1 });
  await expect(heading).toHaveAccessibleName(
    new RegExp(`^JA-001 ?, ${EXAMPLE_META.employer}$`),
  );
  await expect(heading).toBeFocused();
  await expect(page.locator("#live-phase")).toContainText(
    "Lagret i Historikk som JA-001.",
    { timeout: 15_000 },
  );
  await expect(heading).toBeFocused();

  const gapLink = page.getByRole("link", { name: /^Se gapanalysen/ }).first();
  await tabThrough(page, button(page, "Endre annonsen"), gapLink);
  const target = await gapLink.getAttribute("href");
  await page.keyboard.press("Enter");
  const gapHeading = page.locator(`${target}`);
  await expect(gapHeading).toBeFocused();

  // The first Gap's suggestion: «Kopier» keeps focus.
  const suggestion = page
    .getByRole("button", { name: /^Kopier forslaget for / })
    .first();
  await tabThrough(page, suggestion);
  await page.keyboard.press("Enter");
  await expect(suggestion).toHaveText("Kopiert");
  await expect(suggestion).toBeFocused();

  // On to the Letter's «Kopier»: every stop before it is another suggestion's
  // copy button.
  const letterCopy = button(page, "Kopier");
  let reached = false;
  for (let steps = 0; steps < 20 && !reached; steps++) {
    await page.keyboard.press("Tab");
    await expectRing(page);
    reached = await letterCopy.evaluate(
      (element) => element === document.activeElement,
    );
    if (!reached) {
      await expect(page.locator(":focus")).toHaveAccessibleName(
        /^Kopier forslaget for «.+»$/,
      );
    }
  }
  await expect(letterCopy).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.locator("#live-action")).toHaveText(
    "Kopiert til utklippstavlen.",
  );
  expect(await page.evaluate(() => navigator.clipboard.readText())).toContain(
    "Violet Hansen",
  );

  await tabThrough(page, button(page, "Last ned (.docx)"));
  const download = page.waitForEvent("download");
  await page.keyboard.press("Enter");
  expect((await download).suggestedFilename()).toMatch(
    /^violet-hansen-soknadsbrev-nordic-digital-\d{4}\.docx$/,
  );
});
