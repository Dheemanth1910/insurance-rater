import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, it, expect } from "vitest";
import { extractPages } from "./extract";

const loadFixture = (name: string) =>
  readFileSync(path.join(__dirname, "../../fixtures", name));

// Joins one page's text and removes all whitespace
async function pageText(file: string, pageNumber: number) {
  const pages = await extractPages(loadFixture(file));
  const page = pages.find((p) => p.page === pageNumber);

  return (page?.lines ?? [])
    .flatMap((line) => line.items.map((item) => item.text))
    .join("")
    .replace(/\s+/g, "");
}

describe("extractPages", () => {
  it("reads the Go Digit registration number from page 1", async () => {
    const text = await pageText("go-digit-sample-policy.pdf", 1);

    expect(text).toContain("UP78FZ1372");
  }, 30_000);

  it("reads the HDFC registration and net OD premium from page 1", async () => {
    const text = await pageText("hdfc-sample-policy.pdf", 1);

    expect(text).toContain("HR-26-FB-8239");
    expect(text).toContain("8053");
  }, 30_000);

  it("orders lines from top to bottom and items from left to right", async () => {
    const pages = await extractPages(loadFixture("go-digit-sample-policy.pdf"));

    for (const page of pages) {
      const ys = page.lines.map((line) => line.y);
      expect(ys).toEqual([...ys].sort((a, b) => b - a));

      for (const line of page.lines) {
        const xs = line.items.map((item) => item.x);
        expect(xs).toEqual([...xs].sort((a, b) => a - b));
      }
    }
  }, 30_000);
});