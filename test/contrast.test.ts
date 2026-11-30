import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

// Story 7.2 (NFR-2, UX-DR47): the «contrast tool». WCAG 2.x relative luminance
// on the design values read from `globals.css`, for every pair the interface
// uses. The pairs are listed in `docs/qa/timing-accessibility-language.md`;
// `e2e/accessibility.spec.ts` checks in a browser that the controls are really
// bounded by the tokens assumed here.
const css = readFileSync("src/app/globals.css", "utf8");

const TOKENS = new Map(
  [...css.matchAll(/--color-([a-z0-9-]+): (#[0-9a-f]{6});/g)].map(
    ([, name, hex]) => [name as string, hex as string],
  ),
);

type Rgb = [number, number, number];

function rgb(token: string): Rgb {
  // The plate behind a plot label: the ground at 0.94 over an ink line.
  if (token === "label-plate") {
    const over = rgb("ground");
    const under = rgb("ink");
    return over.map((value, i) =>
      Math.round(value * 0.94 + (under[i] as number) * 0.06),
    ) as Rgb;
  }
  const hex = TOKENS.get(token);
  if (hex === undefined) throw new Error(`no colour token «${token}»`);
  return [1, 3, 5].map((at) =>
    Number.parseInt(hex.slice(at, at + 2), 16),
  ) as Rgb;
}

function luminance(token: string): number {
  const [r, g, b] = rgb(token).map((value) => {
    const c = value / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  }) as Rgb;
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrast(a: string, b: string): number {
  const [high, low] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return ((high as number) + 0.05) / ((low as number) + 0.05);
}

// [foreground, the grounds it sits on, where]
type Pairs = readonly (readonly [string, readonly string[], string])[];

const TEXT: Pairs = [
  [
    "ink",
    ["ground", "lift", "lift-2", "field", "hover", "alert-ground"],
    "body text, letter, typed text, rows, errors, pressed buttons",
  ],
  ["ink", ["label-plate"], "plot labels and state words"],
  [
    "ink-2",
    ["ground", "lift", "lift-2", "hover"],
    "hints, ledes, banner note, tone hints, row employer, nav links",
  ],
  ["ink-2", ["label-plate"], "plot paragraph numbers"],
  ["placeholder", ["field", "ground"], "placeholder"],
  [
    "ground",
    ["ink", "button-primary-hover", "sand"],
    "primary button (rest, hover, pressed), skip link",
  ],
  [
    "ground",
    ["moss", "rust", "amber", "sand"],
    "code strips «Funnet», «Mangler», «Omformulerbart gap», «Testmodus»; selection",
  ],
  ["rust", ["ground", "alert-ground"], "the «Feil» and «Sjekk» strips"],
];

const NON_TEXT: Pairs = [
  [
    "edge",
    ["ground", "field", "lift", "lift-2", "hover", "alert-ground"],
    "control boundaries: buttons, fields, picker, disclosure, tone choice, radio; link underline",
  ],
  ["edge-hover", ["field", "ground"], "hovered field border"],
  [
    "ink",
    ["ground", "field", "lift", "lift-2", "hover"],
    "primary-button fill, focused and hovered borders, checked radio, dialog edge, plot lines",
  ],
  [
    "button-primary-hover",
    ["ground"],
    "primary-button fill on hover (`sand` when pressed)",
  ],
  ["sand", ["ground"], "primary-button fill when pressed"],
  [
    "amber",
    ["ground", "lift", "lift-2", "hover", "alert-ground", "board", "field"],
    "focus ring, current page, selected tone, radio mark, Evidence underline, link hover, progress trace, disclosure chevron",
  ],
  ["ink-2", ["ground"], "progress baseline, compact-plot leaders"],
  [
    "rust",
    ["ground", "field", "lift", "alert-ground"],
    "error and alert borders, letter-flag underline, «Mangler» plot marker",
  ],
  ["moss", ["ground", "label-plate"], "«Funnet» plot marker"],
  ["rust", ["label-plate"], "«Mangler» plot marker on its plate"],
  ["mute", ["board"], "scrollbar thumb on its track"],
];

// Below the floor, or not held to it: each with its reason.
const EXEMPT: readonly (readonly [string, string, string])[] = [
  ["disabled-ink", "ground", "label of an inactive control (WCAG 1.4.3)"],
  ["disabled-ink", "lift", "label of an inactive control (WCAG 1.4.3)"],
  ["disabled-edge", "ground", "border of an inactive control (WCAG 1.4.11)"],
  ["rule", "ground", "divider only, never the boundary of a control"],
  ["rule", "lift", "outline of the letter view, which is not a control"],
  ["plot-flat", "ground", "flat preview plot, decoration, aria-hidden"],
  ["mute", "ground", "the «·» in catalogue headings, decoration, aria-hidden"],
  ["amber", "ink", "never adjacent: the ring sits outside, over a ground gap"],
  ["amber", "sand", "never adjacent: the ring sits outside, over a ground gap"],
];

describe("NFR-2 text contrast is at least 4.5:1", () => {
  for (const [fg, grounds, where] of TEXT) {
    for (const bg of grounds) {
      it(`${fg} on ${bg} (${where})`, () => {
        expect(contrast(fg, bg)).toBeGreaterThanOrEqual(4.5);
      });
    }
  }
});

describe("NFR-2 non-text contrast is at least 3:1", () => {
  for (const [fg, grounds, where] of NON_TEXT) {
    for (const bg of grounds) {
      it(`${fg} on ${bg} (${where})`, () => {
        expect(contrast(fg, bg)).toBeGreaterThanOrEqual(3);
      });
    }
  }
});

describe("NFR-2 the values the tables are computed from", () => {
  // A token written another way (`#FFF`, `rgb(…)`) would otherwise drop out.
  it("parses every colour declaration in globals.css", () => {
    const declared = [...css.matchAll(/--color-([^\s:;()]+)\s*:/g)]
      .map(([, name]) => name)
      .filter((name) => name !== "*");
    expect(declared.length).toBeGreaterThan(20);
    expect([...TOKENS.keys()]).toEqual(declared);
  });

  it("computes the ratios DESIGN.md lists, in either order", () => {
    expect(contrast("ink", "ink")).toBe(1);
    // DESIGN.md, Measured contrast.
    expect(contrast("ink", "ground")).toBeCloseTo(14.94, 2);
    expect(contrast("ground", "ink")).toBeCloseTo(14.94, 2);
    expect(contrast("edge", "ground")).toBeCloseTo(5.66, 2);
  });
});

describe("NFR-2 the exempt pairs", () => {
  it("names a reason for every pair that is not held to a floor", () => {
    for (const [fg, bg, reason] of EXEMPT) {
      expect(contrast(fg, bg), `${fg} on ${bg}`).toBeGreaterThan(1);
      expect(reason).not.toBe("");
    }
  });

  it("keeps every colour token in the tables, bar the dialog scrim", () => {
    const listed = new Set(
      [...TEXT, ...NON_TEXT].flatMap(([fg, grounds]) => [fg, ...grounds]),
    );
    for (const [fg, bg] of EXEMPT) listed.add(fg).add(bg);
    expect([...TOKENS.keys()].filter((name) => !listed.has(name))).toEqual([
      "scrim",
    ]);
  });
});

// Every component source file, so a new use of a weak colour is seen here.
function sources(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) return sources(path);
    return /\.tsx?$/.test(entry.name) && !entry.name.includes(".test.")
      ? [path.replaceAll("\\", "/")]
      : [];
  });
}

const source = (path: string) => readFileSync(path, "utf8");

describe("NFR-2 the components use the tokens the tables assume", () => {
  it("sets readable text in no decorative or disabled colour", () => {
    const users = sources("src").filter((path) =>
      /\btext-(mute|rule|plot-flat|disabled-ink|disabled-edge)\b/.test(
        source(path),
      ),
    );
    // The disabled button, and the hidden «·» of the catalogue heading.
    expect(users.sort()).toEqual([
      "src/shared/ui/components/button.tsx",
      "src/shared/ui/components/catalogue-heading.tsx",
    ]);
    expect(source("src/shared/ui/components/catalogue-heading.tsx")).toMatch(
      /aria-hidden="true" className="[^"]*text-mute/,
    );
  });

  it("bounds each kind of control with edge, ink or rust", () => {
    const expected: [string, string[]][] = [
      [
        "src/shared/ui/components/button.tsx",
        ["border-ink bg-ink", "border-edge bg-transparent"],
      ],
      [
        "src/shared/ui/components/text-field.tsx",
        ["border-rust", "border-edge hover:border-edge-hover focus:border-ink"],
      ],
      [
        "src/shared/ui/components/file-picker.tsx",
        ['"border-rust" : "border-edge"'],
      ],
      [
        "src/modules/letter/ui/tone-choice.tsx",
        ["border border-edge", "border border-edge bg-field"],
      ],
      [
        "src/modules/application/ui/cv-disclosure.tsx",
        ["group border border-edge"],
      ],
      ["src/shared/ui/components/dialog.tsx", ["border border-ink bg-ground"]],
    ];
    for (const [path, classes] of expected) {
      for (const name of classes) expect(source(path), path).toContain(name);
    }
  });

  it("draws the focus ring and the scrollbar in the listed tokens", () => {
    expect(css).toContain("outline: 2px solid var(--color-amber);");
    expect(css).toContain(
      "scrollbar-color: var(--color-mute) var(--color-board);",
    );
  });
});
