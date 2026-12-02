import { describe, expect, it } from "vitest";

// macOS and Windows resolve "./RecentViews" to recentViews.ts when both
// RecentViews.tsx and recentViews.ts exist, which breaks the build there while
// Linux CI passes. Names in one folder must differ by more than case.
describe("source file names", () => {
  it("never differ only by case within a folder", () => {
    const files = Object.keys(import.meta.glob("/src/**/*.{ts,tsx,css}"));
    const stems = new Map<string, Set<string>>();
    for (const file of files) {
      const slash = file.lastIndexOf("/");
      const stem = file.slice(slash + 1).split(".")[0];
      const key = file.slice(0, slash + 1) + stem.toLowerCase();
      stems.set(key, (stems.get(key) ?? new Set()).add(stem));
    }
    const clashes = [...stems.entries()]
      .filter(([, names]) => names.size > 1)
      .map(([key, names]) => `${key}: ${[...names].join(", ")}`);
    expect(clashes).toEqual([]);
  });
});
