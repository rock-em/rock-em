import type { Problem } from "../problems/model";

export type TestResult = { passed: boolean; input: unknown[]; expected: unknown; actual?: unknown; error?: string };

const TIMEOUT_MS = 3000;

export function compareKey(value: unknown, unordered: boolean): string {
  if (unordered && Array.isArray(value)) return JSON.stringify(value.map((item) => JSON.stringify(item)).sort());
  return JSON.stringify(value);
}

export type Output = { index: number; name: string; prefix: boolean };

// In-place problems are checked on the changed argument, or its first k items
// when the solution returns k.
export function checkedValue(returned: unknown, input: unknown[], output?: Output): unknown {
  if (!output) return returned;
  const changed = input[output.index];
  return output.prefix && Array.isArray(changed) ? changed.slice(0, Number(returned)) : changed;
}

function sandboxSource(payload: string) {
  return `<!doctype html><html><body><script>
    const payload = ${payload};
    const compareKey = ${compareKey};
    const checkedValue = ${checkedValue};
    const results = [];
    try {
      const solution = new Function(payload.code + "\\nreturn " + payload.functionName + ";")();
      if (typeof solution !== "function") throw new Error("Define a function named " + payload.functionName);
      for (const test of payload.tests) {
        const input = JSON.parse(JSON.stringify(test.input));
        try {
          const actual = checkedValue(solution(...input), input, payload.output);
          results.push({ passed: compareKey(actual, payload.unordered) === compareKey(test.expected, payload.unordered), input: test.input, expected: test.expected, actual });
        } catch (error) {
          results.push({ passed: false, input: test.input, expected: test.expected, error: String(error) });
        }
      }
    } catch (error) {
      results.push({ passed: false, input: [], expected: "Valid JavaScript solution", error: String(error) });
    }
    parent.postMessage({ token: payload.token, results }, "*");
  </script></body></html>`;
}

// A lightweight demo runner, not a production-grade secure judge.
export function runTests(
  problem: Pick<Problem, "functionName" | "tests" | "compare" | "output">,
  code: string,
): Promise<TestResult[]> {
  return new Promise((resolve) => {
    const iframe = document.createElement("iframe");
    iframe.style.display = "none";
    iframe.setAttribute("sandbox", "allow-scripts");
    document.body.appendChild(iframe);
    const token = crypto.randomUUID();

    const finish = (results: TestResult[]) => {
      window.removeEventListener("message", receive);
      window.clearTimeout(timer);
      iframe.remove();
      resolve(results);
    };
    const receive = (event: MessageEvent) => {
      if (event.source === iframe.contentWindow && event.data?.token === token) finish(event.data.results);
    };
    const timer = window.setTimeout(() => {
      finish([
        {
          passed: false,
          input: [],
          expected: "Completed within 3 seconds",
          error: "Execution timed out. Check for an infinite loop.",
        },
      ]);
    }, TIMEOUT_MS);
    window.addEventListener("message", receive);

    const payload = JSON.stringify({
      code,
      functionName: problem.functionName,
      tests: problem.tests,
      unordered: problem.compare === "unordered",
      output: problem.output,
      token,
    });
    iframe.srcdoc = sandboxSource(payload.replace(/</g, "\\u003c"));
  });
}

// What an in-place problem's expected and received values refer to.
export function outputLabel(output?: Output): string | undefined {
  if (!output) return undefined;
  return output.prefix ? `first k items of ${output.name}` : `${output.name} after the call`;
}

export function allPassed(results: TestResult[], expectedCount: number) {
  return results.length === expectedCount && results.every((result) => result.passed);
}

export function formatValue(value: unknown): string {
  if (value === undefined) return "undefined";
  try {
    return JSON.stringify(value);
  } catch {
    return String(value);
  }
}
