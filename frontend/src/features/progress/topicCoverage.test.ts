import { describe, expect, it } from "vitest";
import type { ProblemListItem } from "../problems/model";
import { buildCoverage, completion, selectCoverage, topicPracticeHref } from "./topicCoverage";

const problem = (id: string, topics: string[]): ProblemListItem => ({
  id,
  title: id,
  topic: topics[0] ?? "",
  topics,
  difficulty: "easy",
});
const catalog = [problem("a", ["Array", "Hash Table"]), problem("b", ["Array"]), problem("c", ["Graph"])];
const topics = buildCoverage(catalog, new Set(["a"]), new Set(["b"]));

describe("topic coverage", () => {
  it("counts multi-topic problems in each topic", () => {
    expect(topics.find((topic) => topic.name === "Array")).toEqual({
      name: "Array",
      total: 2,
      solved: 1,
      attempted: 2,
    });
    expect(topics.find((topic) => topic.name === "Hash Table")?.solved).toBe(1);
  });

  it("counts solved problems as attempted even without attempt history", () => {
    expect(topics.find((topic) => topic.name === "Hash Table")?.attempted).toBe(1);
  });

  it("ignores duplicate problem IDs and duplicate topic labels", () => {
    const item = problem("a", ["Array", "Array"]);
    expect(buildCoverage([item, item], new Set(), new Set())).toEqual([
      { name: "Array", total: 1, solved: 0, attempted: 0 },
    ]);
  });

  it("ignores unknown solved IDs and handles empty catalogs", () => {
    expect(buildCoverage([], new Set(["missing"]), new Set())).toEqual([]);
    expect(buildCoverage(catalog, new Set(["missing"]), new Set()).every((topic) => topic.solved === 0)).toBe(true);
  });

  it("calculates rounded completion", () => {
    expect(completion({ name: "Array", total: 3, solved: 1, attempted: 2 })).toBe(33);
    expect(completion({ name: "Empty", total: 0, solved: 0, attempted: 0 })).toBe(0);
  });

  it("filters by case-insensitive words and status", () => {
    expect(selectCoverage(topics, "TABLE hash", "complete", "name").map((topic) => topic.name)).toEqual(["Hash Table"]);
    expect(selectCoverage(topics, "", "started", "name").map((topic) => topic.name)).toEqual(["Array", "Hash Table"]);
    expect(selectCoverage(topics, "", "unfinished", "name").map((topic) => topic.name)).toEqual(["Array", "Graph"]);
  });

  it("sorts by completion without modifying the input", () => {
    const before = topics.map((topic) => topic.name);
    expect(selectCoverage(topics, "", "all", "completion").map((topic) => topic.name)).toEqual([
      "Hash Table",
      "Array",
      "Graph",
    ]);
    expect(topics.map((topic) => topic.name)).toEqual(before);
  });

  it("links to unsolved problems or the complete topic", () => {
    expect(topicPracticeHref({ name: "Hash Table", total: 2, solved: 1, attempted: 1 })).toBe(
      "/?topic=Hash+Table&status=todo",
    );
    expect(topicPracticeHref({ name: "Hash Table", total: 1, solved: 1, attempted: 1 })).toBe("/?topic=Hash+Table");
  });
});
