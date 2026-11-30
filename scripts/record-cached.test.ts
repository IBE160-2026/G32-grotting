import {
  cpSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import { aiResultMetaSchema } from "@/modules/ai/contracts";
import { stripContactDetails } from "@/modules/ai/core/strip-contact";
import { AiProviderError } from "@/modules/ai/server/adapters/live";
import { createMockAdapter } from "@/modules/ai/server/adapters/mock";
import { analyseInputs } from "@/modules/application";
import {
  PROMPT_VERSION as GAPS_PROMPT_VERSION,
  gapsPromptBuilder,
} from "@/modules/gaps/server/prompts/gaps";
import { PROMPT_VERSION as KEYWORDS_PROMPT_VERSION } from "@/modules/keywords/server/prompts/keywords";
import { PROMPT_VERSION } from "@/modules/letter/server/prompts/letter";
import { answerKeySchema } from "@/shared/core/answer-key";
import { vocabularySchema } from "@/shared/core/vocabulary";
import { compareAll } from "./qa-compare";
import {
  gapsMissingList,
  parseArgs,
  RecordUsageError,
  recordCached,
  testModeMissingTerms,
} from "./record-cached";

const EXAMPLE = "example-nordic-digital";
const NOW = new Date("2026-11-19T12:00:00.000Z");
const KEY = "SENTINEL-KEY-hemmelig";
const folders: string[] = [];

// A copy of the Example pair Fixture, so the real folder is never written.
function fixturesCopy(ids: readonly string[] = [EXAMPLE]): string {
  const root = mkdtempSync(join(tmpdir(), "record-cached-"));
  folders.push(root);
  for (const id of ids) {
    cpSync(`data/fixtures/${id}`, join(root, id), {
      recursive: true,
      filter: (source) => !source.includes("cached"),
    });
  }
  return root;
}

afterEach(() => {
  for (const folder of folders.splice(0)) {
    rmSync(folder, { recursive: true, force: true });
  }
});

const letterText = "Hei Nordic Digital.\n\nJeg søker.\n\n{{SIGNATUR}}";

function setup(respond?: (prompt: string) => unknown) {
  const prompts: string[] = [];
  const adapter = createMockAdapter({
    respond: (args) => {
      prompts.push(args.prompt);
      return respond ? respond(args.prompt) : { text: letterText };
    },
  });
  return { adapter, prompts, fixturesDir: fixturesCopy() };
}

describe("FR-27 record-cached arguments", () => {
  it("takes a Fixture id and an optional Tone", () => {
    expect(parseArgs([EXAMPLE])).toEqual({
      fixtureId: EXAMPLE,
      tone: undefined,
      keywords: false,
      gaps: false,
    });
    expect(parseArgs([EXAMPLE, "--tone", "Direkte"])).toEqual({
      fixtureId: EXAMPLE,
      tone: "Direkte",
      keywords: false,
      gaps: false,
    });
  });

  it("FR-5b takes --keywords, but not together with --tone", () => {
    expect(parseArgs([EXAMPLE, "--keywords"])).toEqual({
      fixtureId: EXAMPLE,
      tone: undefined,
      keywords: true,
      gaps: false,
    });
    expect(() =>
      parseArgs([EXAMPLE, "--keywords", "--tone", "Direkte"]),
    ).toThrow(/cannot be combined/);
  });

  it("refuses no id, two ids, a bad Tone and an unknown flag", () => {
    expect(() => parseArgs([])).toThrow(RecordUsageError);
    expect(() => parseArgs(["a", "b"])).toThrow(RecordUsageError);
    expect(() => parseArgs([EXAMPLE, "--tone", "Kort"])).toThrow(
      /--tone takes one of/,
    );
    expect(() => parseArgs([EXAMPLE, "--live"])).toThrow(/Unknown argument/);
  });
});

describe("FR-27 recordCached", () => {
  it("writes one raw Cached Letter per Tone with its meta, and nothing else", async () => {
    const { adapter, fixturesDir } = setup();
    const files = await recordCached({
      args: {
        fixtureId: EXAMPLE,
        tone: undefined,
        keywords: false,
        gaps: false,
      },
      env: {},
      fixturesDir,
      now: NOW,
      adapter,
    });
    const cached = join(fixturesDir, EXAMPLE, "cached");
    expect(readdirSync(cached).sort()).toEqual([
      "letter-direkte.json",
      "letter-formell.json",
      "letter-personlig.json",
    ]);
    expect(
      files.map((file) => file.replace(/\\/g, "/").split("/").pop()),
    ).toEqual([
      "letter-formell.json",
      "letter-personlig.json",
      "letter-direkte.json",
    ]);
    const written = JSON.parse(
      readFileSync(join(cached, "letter-formell.json"), "utf8"),
    );
    // The raw answer: no normaliseLetter, no guard.
    expect(written.data).toEqual({ text: letterText });
    expect(written.meta).toEqual({
      source: "live",
      provider: "mock",
      model: "mock-1",
      promptVersion: PROMPT_VERSION,
      createdAt: "2026-11-19T12:00:00.000Z",
    });
    expect(aiResultMetaSchema.safeParse(written.meta).success).toBe(true);
    // Nothing else in the Fixture changed.
    expect(readdirSync(join(fixturesDir, EXAMPLE)).sort()).toEqual([
      "ad.txt",
      "answer-key.json",
      "cached",
      "cv.pdf",
      "cv.txt",
      "meta.json",
    ]);
  });

  it("keeps a raw answer that breaks a rule: it is the tests that judge it", async () => {
    const { adapter, fixturesDir } = setup(() => ({ text: "Kort." }));
    await recordCached({
      args: {
        fixtureId: EXAMPLE,
        tone: "Formell",
        keywords: false,
        gaps: false,
      },
      env: {},
      fixturesDir,
      now: NOW,
      adapter,
    });
    const written = JSON.parse(
      readFileSync(
        join(fixturesDir, EXAMPLE, "cached", "letter-formell.json"),
        "utf8",
      ),
    );
    expect(written.data).toEqual({ text: "Kort." });
  });

  it("makes the prompt of generateLetter: the Tone, the Matched keywords, no contact details", async () => {
    const { adapter, prompts, fixturesDir } = setup();
    await recordCached({
      args: {
        fixtureId: EXAMPLE,
        tone: undefined,
        keywords: false,
        gaps: false,
      },
      env: {},
      fixturesDir,
      now: NOW,
      adapter,
    });
    expect(prompts).toHaveLength(3);
    const vocabulary = vocabularySchema.parse(
      JSON.parse(readFileSync("data/vocabulary/nb.json", "utf8")),
    );
    const folder = `data/fixtures/${EXAMPLE}`;
    // The Letters were recorded with the code-only list.
    const analysed = await analyseInputs(
      {
        cvText: readFileSync(`${folder}/cv.txt`, "utf8"),
        jobAd: readFileSync(`${folder}/ad.txt`, "utf8"),
        jobTitle: "Junior frontendutvikler",
        employer: "Nordic Digital",
      },
      vocabulary,
      { keywordFallback: false },
    );
    if (!analysed.ok) throw new Error("expected ok");
    const matched = analysed.value.result.matched.map(({ term }) => term);
    expect(matched.length).toBeGreaterThan(0);
    for (const prompt of prompts) {
      expect(prompt).toContain(
        matched
          .slice(0, 8)
          .map((term) => `- ${term}`)
          .join("\n"),
      );
      expect(prompt).toContain("Nordic Digital");
      expect(prompt).not.toMatch(/\S+@\S+\.\S+/);
    }
    expect(prompts.map((prompt) => /Tone: (\w+)\./.exec(prompt)?.[1])).toEqual([
      "Formell",
      "Personlig",
      "Direkte",
    ]);
  });

  it("records one Tone when asked", async () => {
    const { adapter, prompts, fixturesDir } = setup();
    await recordCached({
      args: {
        fixtureId: EXAMPLE,
        tone: "Personlig",
        keywords: false,
        gaps: false,
      },
      env: {},
      fixturesDir,
      now: NOW,
      adapter,
    });
    expect(prompts).toHaveLength(1);
    expect(readdirSync(join(fixturesDir, EXAMPLE, "cached"))).toEqual([
      "letter-personlig.json",
    ]);
  });

  it("writes nothing for a Tone whose request fails, and keeps the earlier ones", async () => {
    const fixturesDir = fixturesCopy();
    let calls = 0;
    const adapter = createMockAdapter({
      respond: () => {
        if (++calls === 2) throw new Error("provider said SENTINEL-ERR");
        return { text: letterText };
      },
    });
    await expect(
      recordCached({
        args: {
          fixtureId: EXAMPLE,
          tone: undefined,
          keywords: false,
          gaps: false,
        },
        env: {},
        fixturesDir,
        now: NOW,
        adapter,
      }),
    ).rejects.toThrow();
    expect(readdirSync(join(fixturesDir, EXAMPLE, "cached"))).toEqual([
      "letter-formell.json",
    ]);
  });

  it("refuses an answer with no text and writes nothing", async () => {
    const { adapter, fixturesDir } = setup(() => ({ nope: 1 }));
    await expect(
      recordCached({
        args: {
          fixtureId: EXAMPLE,
          tone: undefined,
          keywords: false,
          gaps: false,
        },
        env: {},
        fixturesDir,
        now: NOW,
        adapter,
      }),
    ).rejects.toThrow("no text");
    expect(existsSync(join(fixturesDir, EXAMPLE, "cached"))).toBe(false);
  });
});

describe("FR-5b recordCached --keywords", () => {
  const keywordArgs = {
    fixtureId: EXAMPLE,
    tone: undefined,
    keywords: true,
    gaps: false,
  };
  const answer = { keywords: ["React", "TypeScript", "Git"] };

  it("makes one request with the Job ad and no CV, and writes the raw answer to keywords.json", async () => {
    const { adapter, prompts, fixturesDir } = setup(() => answer);
    const files = await recordCached({
      args: keywordArgs,
      env: {},
      fixturesDir,
      now: NOW,
      adapter,
    });
    expect(prompts).toHaveLength(1);
    const folder = `data/fixtures/${EXAMPLE}`;
    expect(prompts[0]).toContain(
      readFileSync(`${folder}/ad.txt`, "utf8").trim().slice(0, 60),
    );
    // The CV never goes into the Keyword request (FR-26).
    const cvLines = readFileSync(`${folder}/cv.txt`, "utf8")
      .split("\n")
      .filter((line) => line.trim().length > 40);
    expect(cvLines.length).toBeGreaterThan(0);
    for (const line of cvLines) expect(prompts[0]).not.toContain(line.trim());
    expect(
      files.map((file) => file.replace(/\\/g, "/").split("/").pop()),
    ).toEqual(["keywords.json"]);
    const written = JSON.parse(
      readFileSync(
        join(fixturesDir, EXAMPLE, "cached", "keywords.json"),
        "utf8",
      ),
    );
    expect(written.data).toEqual(answer);
    expect(written.meta).toEqual({
      source: "live",
      provider: "mock",
      model: "mock-1",
      promptVersion: KEYWORDS_PROMPT_VERSION,
      createdAt: "2026-11-19T12:00:00.000Z",
    });
    expect(aiResultMetaSchema.safeParse(written.meta).success).toBe(true);
    expect(readdirSync(join(fixturesDir, EXAMPLE, "cached"))).toEqual([
      "keywords.json",
    ]);
  });

  it("keeps a term the ad does not contain: the raw answer is judged later", async () => {
    const { adapter, fixturesDir } = setup(() => ({
      keywords: ["Kubernetes-som-ikke-står-i-annonsen"],
    }));
    await recordCached({ args: keywordArgs, env: {}, fixturesDir, adapter });
    const written = JSON.parse(
      readFileSync(
        join(fixturesDir, EXAMPLE, "cached", "keywords.json"),
        "utf8",
      ),
    );
    expect(written.data.keywords).toEqual([
      "Kubernetes-som-ikke-står-i-annonsen",
    ]);
  });

  it("refuses an answer with no keywords and writes nothing", async () => {
    const { adapter, fixturesDir } = setup(() => ({ nope: 1 }));
    await expect(
      recordCached({ args: keywordArgs, env: {}, fixturesDir, adapter }),
    ).rejects.toThrow("no keywords");
    expect(existsSync(join(fixturesDir, EXAMPLE, "cached"))).toBe(false);
  });

  it("refuses an empty list and writes nothing", async () => {
    const { adapter, fixturesDir } = setup(() => ({ keywords: [] }));
    await expect(
      recordCached({ args: keywordArgs, env: {}, fixturesDir, adapter }),
    ).rejects.toThrow("no keywords");
    expect(existsSync(join(fixturesDir, EXAMPLE, "cached"))).toBe(false);
  });

  it("is refused in a test run, like the Letters", async () => {
    const { adapter, fixturesDir } = setup(() => answer);
    await expect(
      recordCached({
        args: keywordArgs,
        env: { VITEST: "true" },
        fixturesDir,
        adapter,
      }),
    ).rejects.toThrow(/test run/);
  });
});

describe("FR-16 gapsMissingList", () => {
  it("puts the Answer key's words first and drops duplicates, ignoring case and white space", () => {
    expect(
      gapsMissingList(
        ["TypeScript", "REST-API", "testing"],
        ["testing", "  typescript ", "REST API-er", "Testing", "Git"],
      ),
    ).toEqual(["TypeScript", "REST-API", "testing", "REST API-er", "Git"]);
  });

  it("is the Answer key's list when phase 1 adds nothing", () => {
    expect(gapsMissingList(["A", "B"], [])).toEqual(["A", "B"]);
    expect(gapsMissingList(["A", "B"], ["b", "a"])).toEqual(["A", "B"]);
  });
});

describe("FR-13 recordCached --gaps (Story 4.3)", () => {
  const gapsArgs = {
    fixtureId: EXAMPLE,
    tone: undefined,
    keywords: false,
    gaps: true,
  };
  const answer = {
    gaps: [
      { keyword: "TypeScript", kind: "real", explanation: "e", citation: null },
    ],
  };
  const FIXTURES = [
    EXAMPLE,
    "held-out-regnskap-kvale",
    "nursing-sarvurdering",
    "two-column-fjord-analytics",
  ];

  it("takes --gaps alone", () => {
    expect(parseArgs([EXAMPLE, "--gaps"])).toEqual(gapsArgs);
    expect(() => parseArgs([EXAMPLE, "--gaps", "--keywords"])).toThrow(
      /cannot be combined/,
    );
    expect(() => parseArgs([EXAMPLE, "--gaps", "--tone", "Direkte"])).toThrow(
      /cannot be combined/,
    );
  });

  it("makes exactly one request with no retry, and writes the raw answer to gaps.json with its meta", async () => {
    const generate = vi.fn();
    const { adapter, fixturesDir, prompts } = setup(() => answer);
    const spy = vi.spyOn(adapter, "generate").mockImplementation(async (a) => {
      generate(a.maxRetries);
      prompts.push(a.prompt);
      return {
        output: answer,
        usage: { inputTokens: null, outputTokens: null },
      };
    });
    const files = await recordCached({
      args: gapsArgs,
      env: {},
      fixturesDir,
      now: NOW,
      adapter,
    });
    expect(spy).toHaveBeenCalledTimes(1);
    expect(generate).toHaveBeenCalledWith(0);
    expect(
      files.map((file) => file.replace(/\\/g, "/").split("/").pop()),
    ).toEqual(["gaps.json"]);
    const written = JSON.parse(
      readFileSync(join(fixturesDir, EXAMPLE, "cached", "gaps.json"), "utf8"),
    );
    expect(written.data).toEqual(answer);
    expect(written.meta).toEqual({
      source: "live",
      provider: "mock",
      model: "mock-1",
      promptVersion: GAPS_PROMPT_VERSION,
      createdAt: "2026-11-19T12:00:00.000Z",
    });
    expect(aiResultMetaSchema.safeParse(written.meta).success).toBe(true);
    expect(readdirSync(join(fixturesDir, EXAMPLE, "cached"))).toEqual([
      "gaps.json",
    ]);
  });

  it.each(FIXTURES)(
    "%s: asks about the Answer key's Missing keywords first, then phase 1's in Test mode, once each, with the stripped CV",
    async (id) => {
      const fixturesDir = fixturesCopy([id]);
      // The saved AI Keyword list is what phase 1 uses in Test mode.
      mkdirSync(join(fixturesDir, id, "cached"), { recursive: true });
      cpSync(
        `data/fixtures/${id}/cached/keywords.json`,
        join(fixturesDir, id, "cached", "keywords.json"),
      );
      const prompts: string[] = [];
      const adapter = createMockAdapter({
        respond: (args) => {
          prompts.push(args.prompt);
          return answer;
        },
      });
      await recordCached({
        args: { ...gapsArgs, fixtureId: id },
        env: {},
        fixturesDir,
        now: NOW,
        adapter,
      });
      const folder = `data/fixtures/${id}`;
      const key = answerKeySchema.parse(
        JSON.parse(readFileSync(`${folder}/answer-key.json`, "utf8")),
      );
      expect(prompts).toHaveLength(1);
      const listed = prompts[0]
        ?.split("Missing keywords, in this order:\n")[1]
        ?.split("\n\n")[0]
        ?.split("\n")
        .map((line) => line.replace(/^- /, ""));
      // The Answer key's Missing keywords come first, in its order.
      expect(listed?.slice(0, key.keywords.missing.length)).toEqual(
        key.keywords.missing,
      );
      // Nothing is listed twice.
      const keys = (listed ?? []).map((term) => term.toLowerCase());
      expect(new Set(keys).size).toBe(keys.length);
      // Then the Missing keywords of phase 1 in Test mode that are not there.
      const vocabulary = vocabularySchema.parse(
        JSON.parse(readFileSync("data/vocabulary/nb.json", "utf8")),
      );
      const phaseOne = await testModeMissingTerms(
        folder,
        readFileSync(`${folder}/cv.txt`, "utf8"),
        readFileSync(`${folder}/ad.txt`, "utf8"),
        vocabulary,
      );
      expect(listed).toEqual(gapsMissingList(key.keywords.missing, phaseOne));
      // The prompt is the one `analyseGaps` builds with rewording on.
      expect(prompts[0]).toBe(
        gapsPromptBuilder({
          jobAd: readFileSync(`${folder}/ad.txt`, "utf8"),
          missingTerms: listed ?? [],
          rewording: true,
        })(stripContactDetails(readFileSync(`${folder}/cv.txt`, "utf8"))),
      );
      expect(prompts[0]).toContain('"suggestion"');
    },
  );

  it("without a Cached Keyword list, phase 1 is the code-only one", async () => {
    const id = EXAMPLE;
    const vocabulary = vocabularySchema.parse(
      JSON.parse(readFileSync("data/vocabulary/nb.json", "utf8")),
    );
    const terms = await testModeMissingTerms(
      join(fixturesCopy([id]), id),
      readFileSync(`data/fixtures/${id}/cv.txt`, "utf8"),
      readFileSync(`data/fixtures/${id}/ad.txt`, "utf8"),
      vocabulary,
    );
    // The copy has no `cached/` folder; the code list still finds Missing
    // words in the Example pair.
    expect(terms.length).toBeGreaterThan(0);
  });

  it("writes nothing when the request fails, and does not try again", async () => {
    const fixturesDir = fixturesCopy();
    const generate = vi.fn(async () => {
      throw new AiProviderError("HTTP_500");
    });
    const adapter = {
      ...createMockAdapter({ respond: () => answer }),
      generate,
    };
    await expect(
      recordCached({ args: gapsArgs, env: {}, fixturesDir, adapter }),
    ).rejects.toBeInstanceOf(AiProviderError);
    expect(generate).toHaveBeenCalledTimes(1);
    expect(existsSync(join(fixturesDir, EXAMPLE, "cached"))).toBe(false);
  });

  it("writes the adapter's output as it came back, malformed items included", async () => {
    const odd = {
      gaps: [
        {
          keyword: "TypeScript",
          kind: "real",
          explanation: null,
          citation: null,
        },
        { keyword: "REST-API", kind: 3 },
      ],
    };
    const { adapter, fixturesDir } = setup(() => odd);
    await recordCached({ args: gapsArgs, env: {}, fixturesDir, adapter });
    const written = JSON.parse(
      readFileSync(join(fixturesDir, EXAMPLE, "cached", "gaps.json"), "utf8"),
    );
    expect(written.data).toEqual(odd);
  });

  it("refuses an answer with no list and writes nothing", async () => {
    const { adapter, fixturesDir } = setup(() => ({ nope: 1 }));
    await expect(
      recordCached({ args: gapsArgs, env: {}, fixturesDir, adapter }),
    ).rejects.toThrow("no list of gaps");
    expect(existsSync(join(fixturesDir, EXAMPLE, "cached"))).toBe(false);
  });

  it("is refused in a test run", async () => {
    const { adapter, fixturesDir } = setup(() => answer);
    await expect(
      recordCached({
        args: gapsArgs,
        env: { VITEST: "true" },
        fixturesDir,
        adapter,
      }),
    ).rejects.toThrow(/test run/);
  });
});

describe("FR-27 recordCached refuses what it must", () => {
  const args = {
    fixtureId: EXAMPLE,
    tone: undefined,
    keywords: false,
    gaps: false,
  };

  it.each([
    ["VITEST", { VITEST: "true" }],
    ["E2E", { E2E: "1" }],
    ["TEST_MODE", { TEST_MODE: "true" }],
  ])("a test run (%s), even with a key", async (_name, env) => {
    const { adapter, fixturesDir } = setup();
    await expect(
      recordCached({
        args,
        env: {
          ...env,
          AI_PROVIDER: "openrouter",
          AI_MODEL: "m",
          AI_API_KEY: KEY,
        },
        fixturesDir,
        adapter,
      }),
    ).rejects.toThrow(/test run/);
    expect(existsSync(join(fixturesDir, EXAMPLE, "cached"))).toBe(false);
  });

  it("a missing key, naming the setting and no value", async () => {
    const fixturesDir = fixturesCopy();
    const error = await recordCached({
      args,
      env: { AI_PROVIDER: "openrouter", AI_MODEL: "some/model" },
      fixturesDir,
    }).catch((e: Error) => e);
    expect(error).toBeInstanceOf(RecordUsageError);
    expect((error as Error).message).toBe("Missing setting: AI_API_KEY");
    expect(existsSync(join(fixturesDir, EXAMPLE, "cached"))).toBe(false);
  });

  it("an empty key counts as missing", async () => {
    await expect(
      recordCached({
        args,
        env: { AI_PROVIDER: "openrouter", AI_MODEL: "m", AI_API_KEY: "" },
        fixturesDir: fixturesCopy(),
      }),
    ).rejects.toThrow("Missing setting: AI_API_KEY");
  });

  it.each(["../x", "_planted", "A/b", "a b", ""])(
    "the Fixture id «%s»",
    async (fixtureId) => {
      const { adapter, fixturesDir } = setup();
      await expect(
        recordCached({
          args: { fixtureId, tone: undefined, keywords: false, gaps: false },
          env: {},
          fixturesDir,
          adapter,
        }),
      ).rejects.toThrow(RecordUsageError);
    },
  );

  it("a Fixture that does not exist", async () => {
    const { adapter, fixturesDir } = setup();
    await expect(
      recordCached({
        args: {
          fixtureId: "no-such-fixture",
          tone: undefined,
          keywords: false,
          gaps: false,
        },
        env: {},
        fixturesDir,
        adapter,
      }),
    ).rejects.toThrow("No Fixture no-such-fixture");
  });

  it("never makes a network request", async () => {
    const fetchSpy = vi.spyOn(globalThis, "fetch");
    const { adapter, fixturesDir } = setup();
    await recordCached({ args, env: {}, fixturesDir, now: NOW, adapter });
    expect(fetchSpy).not.toHaveBeenCalled();
    fetchSpy.mockRestore();
  });
});

describe("FR-27 recordCached --out (Story 7.1)", () => {
  const HELD_OUT = "held-out-regnskap-kvale";
  const noTask = { tone: undefined, keywords: false, gaps: false };
  const gapsAnswer = {
    gaps: [
      { keyword: "TypeScript", kind: "real", explanation: "e", citation: null },
    ],
  };

  const tempFolder = (prefix: string) => {
    const folder = mkdtempSync(join(tmpdir(), prefix));
    folders.push(folder);
    return folder;
  };

  // A copy of one Fixture with its `cached/` folder, so a write there would show.
  function fullCopy(id: string): string {
    const root = tempFolder("record-cached-full-");
    cpSync(`data/fixtures/${id}`, join(root, id), { recursive: true });
    return root;
  }

  // Every file under a folder with its bytes.
  const snapshot = (folder: string) =>
    readdirSync(folder, { recursive: true, withFileTypes: true })
      .filter((entry) => entry.isFile())
      .map((entry) => join(entry.parentPath, entry.name))
      .sort()
      .map((file) => [file, readFileSync(file, "base64")]);

  it("takes --out with a folder, before or after the other arguments", () => {
    expect(parseArgs([EXAMPLE, "--out", "mappe"])).toEqual({
      ...noTask,
      fixtureId: EXAMPLE,
      out: "mappe",
    });
    expect(parseArgs(["--out", "mappe", EXAMPLE, "--gaps"])).toEqual({
      ...noTask,
      fixtureId: EXAMPLE,
      gaps: true,
      out: "mappe",
    });
    expect(parseArgs([EXAMPLE]).out).toBeUndefined();
  });

  it.each([
    ["is the last argument", [EXAMPLE, "--out"]],
    ["is followed by a flag", [EXAMPLE, "--out", "--gaps"]],
    ["has an empty value", [EXAMPLE, "--out", ""]],
  ])("refuses --out that %s", (_name, argv) => {
    // `parseArgs` is pure and runs before `recordCached`: nothing is read or
    // requested.
    expect(() => parseArgs(argv)).toThrow(RecordUsageError);
    expect(() => parseArgs(argv)).toThrow("--out takes a folder");
  });

  it("writes one Letter per Tone to <out>/<id>/ and leaves the Fixture as it was", async () => {
    const fixturesDir = fullCopy(EXAMPLE);
    const before = snapshot(join(fixturesDir, EXAMPLE));
    const out = tempFolder("record-out-");
    const adapter = createMockAdapter({
      respond: () => ({ text: letterText }),
    });
    const files = await recordCached({
      args: { ...noTask, fixtureId: EXAMPLE, out },
      env: {},
      fixturesDir,
      now: NOW,
      adapter,
    });
    const names = [
      "letter-formell.json",
      "letter-personlig.json",
      "letter-direkte.json",
    ];
    expect(files).toEqual(names.map((name) => join(out, EXAMPLE, name)));
    expect(readdirSync(out)).toEqual([EXAMPLE]);
    expect(readdirSync(join(out, EXAMPLE)).sort()).toEqual([...names].sort());
    const written = JSON.parse(
      readFileSync(join(out, EXAMPLE, "letter-formell.json"), "utf8"),
    );
    expect(written.data).toEqual({ text: letterText });
    expect(written.meta.promptVersion).toBe(PROMPT_VERSION);
    expect(snapshot(join(fixturesDir, EXAMPLE))).toEqual(before);
  });

  it("writes keywords.json to <out>/<id>/ and leaves the Fixture as it was", async () => {
    const fixturesDir = fullCopy(EXAMPLE);
    const before = snapshot(join(fixturesDir, EXAMPLE));
    const out = tempFolder("record-out-");
    const answer = { keywords: ["React", "TypeScript", "Git"] };
    const files = await recordCached({
      args: { ...noTask, fixtureId: EXAMPLE, keywords: true, out },
      env: {},
      fixturesDir,
      now: NOW,
      adapter: createMockAdapter({ respond: () => answer }),
    });
    expect(files).toEqual([join(out, EXAMPLE, "keywords.json")]);
    expect(
      JSON.parse(readFileSync(join(out, EXAMPLE, "keywords.json"), "utf8"))
        .data,
    ).toEqual(answer);
    expect(snapshot(join(fixturesDir, EXAMPLE))).toEqual(before);
  });

  it("writes gaps.json to <out>/<id>/, asks with the Fixture's cached Keyword list, and qa:compare reads the folder", async () => {
    const fixturesDir = fullCopy(HELD_OUT);
    const before = snapshot(join(fixturesDir, HELD_OUT));
    // A folder that does not exist yet, as `run-1` before its first request.
    const out = join(tempFolder("record-out-"), "run-1");
    const prompts: string[] = [];
    const adapter = createMockAdapter({
      respond: (args) => {
        prompts.push(args.prompt);
        return gapsAnswer;
      },
    });
    const files = await recordCached({
      args: { ...noTask, fixtureId: HELD_OUT, gaps: true, out },
      env: {},
      fixturesDir,
      now: NOW,
      adapter,
    });
    expect(files).toEqual([join(out, HELD_OUT, "gaps.json")]);
    expect(snapshot(join(fixturesDir, HELD_OUT))).toEqual(before);

    // Phase 1 read `cached/keywords.json` of the Fixture, not of `out`: for this
    // Fixture the saved list and the code-only one ask about different words.
    const folder = `data/fixtures/${HELD_OUT}`;
    const cvText = readFileSync(`${folder}/cv.txt`, "utf8");
    const jobAd = readFileSync(`${folder}/ad.txt`, "utf8");
    const vocabulary = vocabularySchema.parse(
      JSON.parse(readFileSync("data/vocabulary/nb.json", "utf8")),
    );
    const missingOfKey = answerKeySchema.parse(
      JSON.parse(readFileSync(`${folder}/answer-key.json`, "utf8")),
    ).keywords.missing;
    const askedWith = async (inputs: string) =>
      gapsPromptBuilder({
        jobAd,
        missingTerms: gapsMissingList(
          missingOfKey,
          await testModeMissingTerms(inputs, cvText, jobAd, vocabulary),
        ),
        rewording: true,
      })(stripContactDetails(cvText));
    expect(prompts).toEqual([await askedWith(folder)]);
    expect(prompts[0]).not.toBe(await askedWith(tempFolder("no-cached-")));

    const { text } = await compareAll({ outputsDir: out });
    expect(text).toContain(`${HELD_OUT}: `);
    expect(text).toContain(`G4 ${HELD_OUT}: 0 of 4`);
    expect(text).toContain(`${EXAMPLE}: no gaps output found, skipped`);
    expect(text).not.toContain("could not be read");
  });

  it.each([
    ["a Letter", {}, "letter-direkte.json"],
    ["the Keyword list", { keywords: true }, "keywords.json"],
    ["the Gaps", { gaps: true }, "gaps.json"],
  ])(
    "refuses to write over %s under <out>, with no request",
    async (_name, task, file) => {
      const out = tempFolder("record-out-");
      mkdirSync(join(out, EXAMPLE));
      writeFileSync(join(out, EXAMPLE, file), "first answer");
      const before = snapshot(out);
      const adapter = createMockAdapter({
        respond: () => ({ text: letterText }),
      });
      const generate = vi.spyOn(adapter, "generate");
      const error = await recordCached({
        args: { ...noTask, ...task, fixtureId: EXAMPLE, out },
        env: {},
        fixturesDir: fullCopy(EXAMPLE),
        adapter,
      }).catch((e: Error) => e);
      expect(error).toBeInstanceOf(RecordUsageError);
      expect((error as Error).message).toContain(file);
      expect((error as Error).message).not.toContain(out);
      expect(generate).not.toHaveBeenCalled();
      expect(snapshot(out)).toEqual(before);
    },
  );

  it("with --tone writes just that file, next to the Tones already there", async () => {
    const fixturesDir = fullCopy(EXAMPLE);
    const out = tempFolder("record-out-");
    const adapter = createMockAdapter({
      respond: () => ({ text: letterText }),
    });
    const record = (tone: "Personlig" | "Direkte") =>
      recordCached({
        args: { ...noTask, tone, fixtureId: EXAMPLE, out },
        env: {},
        fixturesDir,
        adapter,
      });
    await record("Personlig");
    expect(readdirSync(join(out, EXAMPLE))).toEqual(["letter-personlig.json"]);
    const first = snapshot(out);
    expect(await record("Direkte")).toEqual([
      join(out, EXAMPLE, "letter-direkte.json"),
    ]);
    expect(readdirSync(join(out, EXAMPLE)).sort()).toEqual([
      "letter-direkte.json",
      "letter-personlig.json",
    ]);
    expect(snapshot(out)).toEqual(expect.arrayContaining(first));
  });

  it("keeps the first Letter and writes no other when the second Tone fails", async () => {
    const out = tempFolder("record-out-");
    let calls = 0;
    const adapter = createMockAdapter({
      respond: () => {
        if (++calls === 2) throw new Error("provider failed");
        return { text: letterText };
      },
    });
    await expect(
      recordCached({
        args: { ...noTask, tone: undefined, fixtureId: EXAMPLE, out },
        env: {},
        fixturesDir: fullCopy(EXAMPLE),
        adapter,
      }),
    ).rejects.toThrow();
    expect(calls).toBe(2);
    expect(readdirSync(join(out, EXAMPLE))).toEqual(["letter-formell.json"]);
  });

  it("without --out still writes over the file in cached/", async () => {
    const fixturesDir = fullCopy(EXAMPLE);
    await recordCached({
      args: { ...noTask, tone: "Formell", fixtureId: EXAMPLE },
      env: {},
      fixturesDir,
      adapter: createMockAdapter({ respond: () => ({ text: letterText }) }),
    });
    const file = join(fixturesDir, EXAMPLE, "cached", "letter-formell.json");
    expect(JSON.parse(readFileSync(file, "utf8")).data.text).toBe(letterText);
  });

  it("writes nothing under <out> when the request fails", async () => {
    const fixturesDir = fullCopy(EXAMPLE);
    const before = snapshot(join(fixturesDir, EXAMPLE));
    const out = tempFolder("record-out-");
    const generate = vi.fn(async () => {
      throw new AiProviderError("HTTP_500");
    });
    const adapter = {
      ...createMockAdapter({ respond: () => gapsAnswer }),
      generate,
    };
    for (const task of [{}, { keywords: true }, { gaps: true }]) {
      await expect(
        recordCached({
          args: { ...noTask, ...task, fixtureId: EXAMPLE, out },
          env: {},
          fixturesDir,
          adapter,
        }),
      ).rejects.toBeInstanceOf(AiProviderError);
    }
    expect(generate).toHaveBeenCalledTimes(3);
    expect(readdirSync(out)).toEqual([]);
    expect(snapshot(join(fixturesDir, EXAMPLE))).toEqual(before);
  });
});
