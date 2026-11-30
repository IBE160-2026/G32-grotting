import { describe, expect, it } from "vitest";
import { messages } from "./messages.nb";

// Every fixed string, with its place in the object. These rules cover fixed
// strings only: a message built by a function is not read here.
function strings(value: unknown, path: string): [string, string][] {
  if (typeof value === "string") return [[path, value]];
  if (typeof value !== "object" || value === null) return [];
  return Object.entries(value).flatMap(([key, child]) =>
    strings(child, path === "" ? key : `${path}.${key}`),
  );
}

const ALL = strings(messages, "");

describe("NFR-1 the voice rules in every fixed interface string", () => {
  it("reads the whole object", () => {
    expect(ALL.length).toBeGreaterThan(150);
  });

  it("has no exclamation mark, emoji or straight quotation mark", () => {
    for (const [path, text] of ALL) {
      expect(text, path).not.toMatch(/[!"]|\p{Extended_Pictographic}/u);
    }
  });

  it("writes a space as the thousands separator", () => {
    for (const [path, text] of ALL) {
      expect(text, path).not.toMatch(/\d{4}/);
    }
  });

  it("puts a space before the percent sign", () => {
    for (const [path, text] of ALL) {
      expect(text, path).not.toMatch(/\d%/);
    }
  });
});

describe("NFR-1 the compact plot caption is grammatical for one paragraph", () => {
  const { compactCaption } = messages.plot;

  it("names one paragraph of several in the singular", () => {
    expect(compactCaption(1, 4)).toBe(
      "Viser det ene av 4 avsnitt som har nøkkelord. Tallet til venstre er avsnittet.",
    );
  });

  it("names an ad of one paragraph", () => {
    expect(compactCaption(1, 1)).toBe(
      "Viser det ene avsnittet, som har nøkkelord. Tallet til venstre er avsnittet.",
    );
  });

  it("keeps the plural wording otherwise", () => {
    expect(compactCaption(6, 14)).toBe(
      "Viser de 6 av 14 avsnittene som har nøkkelord. Tallet til venstre er avsnittet.",
    );
  });
});
