import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { TestResults } from "./TestResults";

const result = { passed: false, input: [[1, 0], 1, [2], 1], expected: [1, 2], actual: [1, 0] };

describe("TestResults", () => {
  it("keeps the plain labels for ordinary problems", () => {
    render(<TestResults results={[result]} />);
    expect(screen.getByText(/^Expected:/)).toBeInTheDocument();
    expect(screen.getByText(/^Received:/)).toBeInTheDocument();
  });

  it("names the changed argument for in-place problems", () => {
    render(<TestResults results={[result]} output={{ index: 0, name: "nums1", prefix: false }} />);
    expect(screen.getByText(/^Expected \(nums1 after the call\):/)).toBeInTheDocument();
    expect(screen.getByText(/^Received \(nums1 after the call\):/)).toBeInTheDocument();
  });
});
