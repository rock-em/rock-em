import type { ProblemListItem } from "../problems/model";

export type TopicCoverage = { name: string; total: number; solved: number; attempted: number };
export type CoverageSort = "remaining" | "completion" | "name";
export type CoverageFilter = "all" | "started" | "unfinished" | "complete";

export function buildCoverage(
  problems: readonly ProblemListItem[],
  solved: ReadonlySet<string>,
  attempted: ReadonlySet<string>,
): TopicCoverage[] {
  const topics = new Map<string, TopicCoverage>();
  const seen = new Set<string>();
  for (const problem of problems) {
    if (seen.has(problem.id)) continue;
    seen.add(problem.id);
    for (const name of new Set(problem.topics)) {
      const topic = topics.get(name) ?? { name, total: 0, solved: 0, attempted: 0 };
      topic.total++;
      if (solved.has(problem.id)) topic.solved++;
      if (attempted.has(problem.id) || solved.has(problem.id)) topic.attempted++;
      topics.set(name, topic);
    }
  }
  return [...topics.values()];
}

export function completion(topic: TopicCoverage) {
  return topic.total ? Math.round((topic.solved / topic.total) * 100) : 0;
}

export function selectCoverage(
  topics: readonly TopicCoverage[],
  query: string,
  filter: CoverageFilter,
  sort: CoverageSort,
) {
  const words = query.toLowerCase().trim().split(/\s+/).filter(Boolean);
  return topics
    .filter((topic) => {
      if (!words.every((word) => topic.name.toLowerCase().includes(word))) return false;
      if (filter === "started") return topic.attempted > 0;
      if (filter === "unfinished") return topic.solved < topic.total;
      if (filter === "complete") return topic.total > 0 && topic.solved === topic.total;
      return true;
    })
    .sort((a, b) => {
      const difference =
        sort === "remaining"
          ? b.total - b.solved - (a.total - a.solved)
          : sort === "completion"
            ? b.solved / b.total - a.solved / a.total
            : 0;
      return difference || a.name.localeCompare(b.name);
    });
}

export function topicPracticeHref(topic: TopicCoverage) {
  const params = new URLSearchParams({ topic: topic.name });
  if (topic.solved < topic.total) params.set("status", "todo");
  return `/?${params}`;
}
