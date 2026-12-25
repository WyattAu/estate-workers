// Tests for the qualifications-redirect worker mapping (the map carries
// all search-console signals for the hub domain — see estate-workers
// README). Each case: request URL -> expected 301 target.

import { describe, expect, test } from "bun:test";
import worker from "./src/index.mjs";

const origin = "https://qualifications.wyattau.com";

function probe(path: string): { status: number; location: string } {
  const res = worker.fetch(new Request(origin + path)) as unknown as {
    status: number;
    headers: Headers;
  };
  return { status: res.status, location: res.headers.get("location") ?? "" };
}

describe("redirect map", () => {
  const cases: [string, number, string][] = [
    ["/highers/maths", 301, "https://highers.wyattau.com/maths"],
    ["/highers/", 301, "https://highers.wyattau.com/"],
    ["/gcse/biology", 301, "https://gcse.wyattau.com/biology"],
    ["/ilc/chemistry", 301, "https://leaving-cert.wyattau.com/chemistry"],
    ["/cbse/flashcards-physics-class12", 301, "https://cbse.wyattau.com/flashcards-physics-class12"],
    ["/llms.txt", 301, "https://wyattau.com/llms.txt"],
    ["/llms-full.txt", 301, "https://wyattau.com/llms-full.txt"],
    ["/", 301, "https://wyattau.com/"],
    ["/unknown-section/page", 301, "https://wyattau.com/unknown-section/page"],
  ];

  for (const [path, wantStatus, wantLocation] of cases) {
    test(`${path} -> ${wantLocation}`, () => {
      const res = worker.fetch(new Request(origin + path)) as unknown as {
        status: number;
        headers: Headers;
      };
      expect(res.status).toBe(wantStatus);
      expect(res.headers.get("location")).toBe(wantLocation);
    });
  }

  test("preserves query strings", () => {
    const res = worker.fetch(new Request(origin + "/highers/maths?x=1")) as unknown as {
      headers: Headers;
    };
    expect(res.headers.get("location")).toBe("https://highers.wyattau.com/maths?x=1");
  });

  test("security headers present on redirects", () => {
    const res = worker.fetch(new Request(origin + "/highers/maths/")) as unknown as {
      headers: Headers;
    };
    expect(res.headers.get("x-content-type-options")).toBe("nosniff");
    expect(res.headers.get("strict-transport-security")).toContain("max-age");
  });
});
