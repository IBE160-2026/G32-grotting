import {
  cpSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { vocabularySchema } from "@/shared/core/vocabulary";
import {
  checkAllLetters,
  checkSavedLetter,
  formatLetterReports,
  longestCopiedRun,
} from "./qa-letter-checks";

const EXAMPLE = "example-nordic-digital";
const dir = `data/fixtures/${EXAMPLE}`;
const cvText = readFileSync(`${dir}/cv.txt`, "utf8");
const jobAd = readFileSync(`${dir}/ad.txt`, "utf8");
const meta = JSON.parse(readFileSync(`${dir}/meta.json`, "utf8")) as {
  jobTitle: string;
  employer: string;
};
const vocabulary = vocabularySchema.parse(
  JSON.parse(readFileSync("data/vocabulary/nb.json", "utf8")),
);
const adWords = jobAd.split(/\s+/).filter(Boolean);

describe("L3 the longest run copied from the ad", () => {
  it("counts the words in a row, ignoring case and punctuation", () => {
    const run = longestCopiedRun(
      "Jeg elsker Å jobbe, med: TO ukers sprinter og mye mer.",
      "Vi jobber med to ukers sprinter og kaffe.",
    );
    expect(run).toEqual({ length: 5, text: "med to ukers sprinter og" });
  });

  it("is 0 when the Letter and the ad share no word", () => {
    expect(longestCopiedRun("alfa beta", "gamma delta")).toEqual({
      length: 0,
      text: "",
    });
  });

  it("leaves the sign-off token out", () => {
    expect(
      longestCopiedRun("{{signatur}} hei", "hei {{signatur}}").length,
    ).toBe(1);
  });
});

describe("L7 flags on a saved Letter", () => {
  const base = {
    id: EXAMPLE,
    file: "letter-formell.json",
    jobAd,
    cvText,
    jobTitle: meta.jobTitle,
    employer: meta.employer,
    gaps: null,
    vocabulary,
  };

  it("flags a Missing keyword the Letter names, from either list", () => {
    const letter = "Jeg har mye erfaring med TypeScript.";
    const fromCode = checkSavedLetter({
      ...base,
      letter,
      missingLists: [["TypeScript"], []],
    });
    const fromKey = checkSavedLetter({
      ...base,
      letter,
      missingLists: [[], ["TypeScript"]],
    });
    expect(fromCode.flags.map(({ term }) => term)).toEqual(["TypeScript"]);
    expect(fromKey.flags).toEqual(fromCode.flags);
  });

  it("gives no flag for a Letter that names no Missing keyword", () => {
    const report = checkSavedLetter({
      ...base,
      letter: "Hei. Jeg liker å jobbe med mennesker.",
      missingLists: [["TypeScript"]],
    });
    expect(report.flags).toEqual([]);
    expect(report.words).toBe(7);
  });
});

describe("the committed Cached Letters", () => {
  it("copy no 8 words from the ad and carry no flag", async () => {
    const { text, failed } = await checkAllLetters({});
    expect(failed).toBe(false);
    expect(text).toContain(`${EXAMPLE}/letter-formell.json`);
    expect(text).toContain("L3: no Letter copies 8 or more words from the ad");
    expect(text).toContain("L7: no Letter has a flag");
  });
});

describe("a folder of recorded runs", () => {
  const folders: string[] = [];
  afterEach(() => {
    for (const folder of folders.splice(0)) {
      rmSync(folder, { recursive: true, force: true });
    }
  });

  function runWith(letterText: string): string {
    const root = mkdtempSync(join(tmpdir(), "qa-letters-"));
    folders.push(root);
    mkdirSync(join(root, EXAMPLE));
    cpSync(`${dir}/cached/gaps.json`, join(root, EXAMPLE, "gaps.json"));
    writeFileSync(
      join(root, EXAMPLE, "letter-formell.json"),
      JSON.stringify({ data: { text: letterText } }),
    );
    return root;
  }

  it("fails a Letter that copies 8 words in a row from the ad", async () => {
    const copied = adWords.slice(10, 19).join(" ");
    const { text, failed } = await checkAllLetters({
      outputsDir: runWith(`Hei. ${copied}. {{signatur}}`),
    });
    expect(failed).toBe(true);
    expect(text).toContain("L3 FAIL");
    expect(text).toContain("L3: 1 Letter copy 8 or more words from the ad");
  });

  it("fails a Letter with a flag and names the keyword", async () => {
    const { text, failed } = await checkAllLetters({
      outputsDir: runWith("Hei. Jeg har mye erfaring med TypeScript."),
    });
    expect(failed).toBe(true);
    expect(text).toContain("UNSUPPORTED_CLAIM «TypeScript»");
  });

  it("passes a short Letter with neither", async () => {
    const { text, failed } = await checkAllLetters({
      outputsDir: runWith("Hei. Jeg liker å jobbe med mennesker."),
    });
    expect(failed).toBe(false);
    expect(text).toContain("L7 no flags");
  });
});

describe("the report", () => {
  it("says so when no Letter was checked", () => {
    expect(formatLetterReports([], ["a"])).toContain(
      "L3, L7: no Letter was checked",
    );
  });
});
