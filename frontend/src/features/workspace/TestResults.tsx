import { formatValue, outputLabel, type Output, type TestResult } from "./runner";

export function TestResults({ results, output }: { results: TestResult[]; output?: Output }) {
  const passed = results.filter((result) => result.passed).length;
  const label = outputLabel(output);
  const suffix = label ? ` (${label})` : "";
  return (
    <div className="test-results">
      <h2>
        Test results{" "}
        <span>
          {passed} / {results.length} passed
        </span>
      </h2>
      {results.map((result, index) => (
        <div className={`test-case ${result.passed ? "test-pass" : "test-fail"}`} key={index}>
          <strong>
            {result.passed ? "✓" : "✕"} Test {index + 1}
          </strong>
          <div>
            Input: <code>{formatValue(result.input)}</code>
          </div>
          <div>
            Expected{suffix}: <code>{formatValue(result.expected)}</code>
          </div>
          {result.error ? (
            <div>
              Error: <code>{result.error}</code>
            </div>
          ) : (
            <div>
              Received{suffix}: <code>{formatValue(result.actual)}</code>
            </div>
          )}
        </div>
      ))}
    </div>
  );
}
