import { useMemo, useState } from "react";
import { Link } from "../../lib/Link";
import type { ProblemListItem } from "../problems/model";
import {
  buildCoverage,
  completion,
  selectCoverage,
  topicPracticeHref,
  type CoverageFilter,
  type CoverageSort,
} from "./topicCoverage";
import "./TopicCoveragePanel.css";

const PAGE_SIZE = 12;

type Props = {
  problems: readonly ProblemListItem[];
  solved: ReadonlySet<string>;
  attempted: ReadonlySet<string>;
};

export function TopicCoveragePanel({ problems, solved, attempted }: Props) {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<CoverageFilter>("all");
  const [sort, setSort] = useState<CoverageSort>("remaining");
  const [limit, setLimit] = useState(PAGE_SIZE);
  const topics = useMemo(() => buildCoverage(problems, solved, attempted), [problems, solved, attempted]);
  const results = useMemo(() => selectCoverage(topics, query, filter, sort), [topics, query, filter, sort]);
  const started = topics.filter((topic) => topic.attempted > 0).length;
  const complete = topics.filter((topic) => topic.solved === topic.total).length;

  return (
    <section className="topic-coverage" aria-labelledby="topic-coverage-heading">
      <div className="topic-coverage-heading">
        <h2 id="topic-coverage-heading">Topic coverage</h2>
        <span>{topics.length} topics</span>
      </div>
      <div className="topic-coverage-summary">
        <div>
          <strong>{started}</strong>
          <span>Started</span>
        </div>
        <div>
          <strong>{complete}</strong>
          <span>Completed</span>
        </div>
        <div>
          <strong>{topics.length - started}</strong>
          <span>Not started</span>
        </div>
      </div>
      <div className="topic-coverage-controls">
        <label>
          Search topics
          <input
            type="search"
            value={query}
            placeholder="Arrays, graphs…"
            onChange={(event) => {
              setQuery(event.target.value);
              setLimit(PAGE_SIZE);
            }}
          />
        </label>
        <label>
          Status
          <select
            value={filter}
            onChange={(event) => {
              setFilter(event.target.value as CoverageFilter);
              setLimit(PAGE_SIZE);
            }}
          >
            <option value="all">All topics</option>
            <option value="started">Started</option>
            <option value="unfinished">Unfinished</option>
            <option value="complete">Completed</option>
          </select>
        </label>
        <label>
          Sort by
          <select
            value={sort}
            onChange={(event) => {
              setSort(event.target.value as CoverageSort);
              setLimit(PAGE_SIZE);
            }}
          >
            <option value="remaining">Most remaining</option>
            <option value="completion">Highest completion</option>
            <option value="name">Name</option>
          </select>
        </label>
      </div>
      <p className="topic-coverage-count" role="status">
        {results.length} matching topics
      </p>
      <div className="topic-coverage-grid">
        {results.slice(0, limit).map((topic) => (
          <article key={topic.name} className="topic-coverage-tile">
            <div className="topic-coverage-tile-top">
              <h3>{topic.name}</h3>
              <strong>{completion(topic)}%</strong>
            </div>
            <div
              className="topic-coverage-track"
              role="img"
              aria-label={`${topic.solved} solved, ${topic.attempted - topic.solved} attempted but unsolved, ${topic.total - topic.attempted} not attempted`}
            >
              <span className="topic-coverage-solved" style={{ width: `${(topic.solved / topic.total) * 100}%` }} />
              <span
                className="topic-coverage-tried"
                style={{ width: `${((topic.attempted - topic.solved) / topic.total) * 100}%` }}
              />
            </div>
            <div className="topic-coverage-tile-bottom">
              <span>
                {topic.solved} / {topic.total} solved
              </span>
              <Link href={topicPracticeHref(topic)}>{topic.solved === topic.total ? "Review" : "Practice"} →</Link>
            </div>
          </article>
        ))}
      </div>
      {results.length === 0 && <p className="topic-coverage-empty">No topics match your filters.</p>}
      <div className="topic-coverage-footer">
        <span>
          <i className="topic-coverage-solved" /> Solved
        </span>
        <span>
          <i className="topic-coverage-tried" /> Attempted
        </span>
        <span>
          <i className="topic-coverage-untried" /> Not attempted
        </span>
        {results.length > limit && (
          <button type="button" onClick={() => setLimit((value) => value + PAGE_SIZE)}>
            Show more
          </button>
        )}
        {limit > PAGE_SIZE && (
          <button type="button" onClick={() => setLimit(PAGE_SIZE)}>
            Show less
          </button>
        )}
      </div>
    </section>
  );
}
