import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { parseListQuery, queryParams } from "../src/catalog.ts";

const rules = readFileSync(join(import.meta.dirname, "../public/robots.txt"), "utf8")
  .split("\n")
  .map((line) => line.match(/^(Allow|Disallow): (\S+)$/))
  .filter((m) => m !== null)
  .map((m) => ({ allow: m[1] === "Allow", path: m[2]! }));

/** As crawlers read it: the longest rule that matches wins; no match is allowed. */
function allowed(path: string): boolean {
  const matches = rules.filter((r) => {
    const pattern = r.path.split("*").map((part) => part.replace(/[.?+^$()[\]{}|\\]/g, "\\$&")).join(".*");
    return new RegExp(`^${pattern}`).test(path);
  });
  return matches.sort((a, b) => b.path.length - a.path.length)[0]?.allow ?? true;
}

/** The address the site itself links to for a set of filters. */
const link = (query: string, page = 1) => `/?${queryParams(parseListQuery(new URLSearchParams(query)), { page })}`;

describe("robots.txt", () => {
  it("leaves the list, its pages and the albums open", () => {
    for (const path of ["/", link("", 2), "/albums/12", "/about", "/assets/css/styles.css"]) {
      expect([path, allowed(path)]).toEqual([path, true]);
    }
  });

  it("closes searches, filters, sorting and views, on any page", () => {
    for (const query of ["q=cure", "artist=Keane", "decade=1980", "genre=Pop", "sort=title", "view=list"]) {
      for (const path of [link(query), link(query, 2)]) expect([path, allowed(path)]).toEqual([path, false]);
    }
    expect(allowed("/random?genre=Pop")).toBe(false);
    expect(allowed("/api/albums?q=cure")).toBe(false);
  });

  it("gives a set of filters one address, whatever the order", () => {
    expect(link("genre=Pop&decade=1980")).toBe(link("decade=1980&genre=Pop"));
  });
});
