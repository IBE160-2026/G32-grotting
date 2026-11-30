import { createServer, type Server } from "node:http";
import type { AddressInfo } from "node:net";
import { afterEach, describe, expect, it } from "vitest";
import {
  isTestModeWithAccounts,
  LIMIT_MS,
  loadFixtures,
  main,
  passed,
  RUNS,
  tableHead,
  verdict,
} from "./time-score";

// The payload of a page as the root layout sends it: JSON inside a JS string.
function page(testMode: boolean, accounts = true, hosted = false) {
  const runMode = JSON.stringify({ testMode, hosted, features: { accounts } });
  return `<script>self.__next_f.push([1,${JSON.stringify(runMode)}])</script>`;
}

let server: Server | undefined;

async function serve(html: string) {
  const requests: string[] = [];
  server = createServer((request, response) => {
    requests.push(`${request.method} ${request.url}`);
    response.setHeader("content-type", "text/html");
    response.end(html);
  });
  await new Promise<void>((resolve) => server?.listen(0, resolve));
  const { port } = server.address() as AddressInfo;
  return { base: `http://localhost:${port}`, requests };
}

afterEach(() => {
  server?.close();
  server = undefined;
});

describe("NFR-4 the timing script runs only against Test mode", () => {
  it("accepts a local Test-mode page with accounts on", () => {
    expect(isTestModeWithAccounts(page(true))).toBe(true);
  });

  it.each([
    ["live AI", page(false)],
    ["accounts off", page(true, false)],
    ["Hosted", page(true, true, true)],
    ["a page that is not the app", "<h1>Hei</h1>"],
  ])("refuses %s", (_what, html) => {
    expect(isTestModeWithAccounts(html)).toBe(false);
  });

  it("stops after reading the front page of a live server", async () => {
    const { base, requests } = await serve(page(false));
    await expect(main([base])).rejects.toThrow("Nothing was submitted.");
    expect(requests).toEqual(["GET /"]);
  });

  it("asks for the base URL", async () => {
    await expect(main([])).rejects.toThrow("Usage:");
  });
});

describe("NFR-4 SM-7 what the timing script counts", () => {
  it("times the four Fixtures, not the planted outputs", () => {
    expect(loadFixtures().map((fixture) => fixture.id)).toEqual([
      "example-nordic-digital",
      "held-out-regnskap-kvale",
      "nursing-sarvurdering",
      "two-column-fjord-analytics",
    ]);
  });

  it("writes score times only, never a time of the AI sections", () => {
    expect(tableHead()[0]).toBe(
      "| Fixture | First submission, not counted | Run 1 | Run 2 | Run 3 | Run 4 | Run 5 | Score shown | Result |",
    );
  });

  it("passes a run of 2 000 ms and fails a slower one or none", () => {
    expect(passed(LIMIT_MS)).toBe(true);
    expect(passed(LIMIT_MS + 1)).toBe(false);
    expect(passed(null)).toBe(false);
  });
});

// The counted runs of one Fixture; the first submission is not among them.
describe("NFR-4 SM-7 the verdict on one Fixture", () => {
  const run = (ms: number | null = LIMIT_MS, codeOnly = false) => ({
    ms,
    codeOnly,
  });
  const fine = Array.from({ length: RUNS }, () => run());

  it("passes when every counted run is timed, in time and on a saved list", () => {
    expect(verdict(fine)).toBe(true);
  });

  it("fails on one slow run", () => {
    expect(verdict([...fine.slice(1), run(LIMIT_MS + 1)])).toBe(false);
  });

  it("fails on a run that is missing or has no time", () => {
    expect(verdict(fine.slice(1))).toBe(false);
    expect(verdict([...fine.slice(1), run(null)])).toBe(false);
    expect(verdict([])).toBe(false);
  });

  it("fails on a run on the code-only list: the 2 s are for a saved one", () => {
    expect(verdict([...fine.slice(1), run(100, true)])).toBe(false);
  });
});
