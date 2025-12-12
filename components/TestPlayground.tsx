"use client";

import { useMemo, useState } from "react";
import { runSuite, TestDefinition, TestResult } from "@/lib/testRunner";

type Scenario = "math" | "strings" | "arrays";

const mathTests: TestDefinition<{ a: number; b: number }, number>[] = [
  {
    id: "sum-basic",
    name: "Addition Basics",
    description: "Ensures adding two integers works as expected.",
    input: { a: 2, b: 5 },
    expected: 7,
    execute: ({ a, b }) => a + b
  },
  {
    id: "difference-basic",
    name: "Subtraction Basics",
    description: "Difference between two numbers.",
    input: { a: 10, b: 4 },
    expected: 6,
    execute: ({ a, b }) => a - b
  },
  {
    id: "multiply-basic",
    name: "Multiplication Basics",
    description: "Gauge multiplication retains precision.",
    input: { a: 3, b: 7 },
    expected: 21,
    execute: ({ a, b }) => a * b
  }
];

const stringTests: TestDefinition<string, string>[] = [
  {
    id: "trim",
    name: "Trimming",
    description: "Whitespace should be removed from both ends.",
    input: "   Hello Test   ",
    expected: "Hello Test",
    execute: (value) => value.trim()
  },
  {
    id: "upper",
    name: "Uppercase",
    description: "Strings should convert to upper case.",
    input: "agentic",
    expected: "AGENTIC",
    execute: (value) => value.toUpperCase()
  },
  {
    id: "split",
    name: "Split Words",
    description: "Split phrase into constituents.",
    input: "fast reliable tests",
    expected: ["fast", "reliable", "tests"].join(" "),
    execute: (value) => value.split(" ").join(" ")
  }
];

const arrayTests: TestDefinition<number[], number[]>[] = [
  {
    id: "sort-asc",
    name: "Ascending Sort",
    description: "Sorts values ascending without mutation.",
    input: [3, 1, 5, 2],
    expected: [1, 2, 3, 5],
    execute: (value) => [...value].sort((a, b) => a - b)
  },
  {
    id: "filter-even",
    name: "Filter Even",
    description: "Filters only even numbers.",
    input: [1, 2, 3, 4, 5, 6],
    expected: [2, 4, 6],
    execute: (value) => value.filter((num) => num % 2 === 0)
  },
  {
    id: "map-double",
    name: "Double Map",
    description: "Maps values to their double.",
    input: [1, 2, 3],
    expected: [2, 4, 6],
    execute: (value) => value.map((num) => num * 2)
  }
];

const scenarios: Record<Scenario, TestDefinition<any, any>[]> = {
  math: mathTests,
  strings: stringTests,
  arrays: arrayTests
};

const scenarioDescriptions: Record<Scenario, string> = {
  math: "Quick arithmetic checks to validate baseline operations.",
  strings: "Inspect transformations across trimming, casing, and formatting.",
  arrays: "Ensure list operations stay predictable and immutable."
};

export function TestPlayground() {
  const [activeScenario, setActiveScenario] = useState<Scenario>("math");
  const [results, setResults] = useState<TestResult<any, any>[]>([]);
  const [hasExecuted, setHasExecuted] = useState(false);

  const tests = useMemo(() => scenarios[activeScenario], [activeScenario]);

  const run = () => {
    const suiteResults = runSuite(tests);
    setResults(suiteResults);
    setHasExecuted(true);
  };

  return (
    <section className="playground-card">
      <header className="playground-header">
        <div>
          <h2>Scenario Explorer</h2>
          <p>{scenarioDescriptions[activeScenario]}</p>
        </div>
        <div className="scenario-selector">
          {(
            Object.keys(scenarios) as Scenario[]
          ).map((scenario) => (
            <button
              key={scenario}
              type="button"
              className={
                scenario === activeScenario ? "chip chip-active" : "chip"
              }
              onClick={() => setActiveScenario(scenario)}
            >
              {scenario}
            </button>
          ))}
        </div>
        <button type="button" className="run-button" onClick={run}>
          Run Suite
        </button>
      </header>

      <div className="results-grid">
        {tests.map((test) => {
          const result = results.find((item) => item.id === test.id);
          const status = result?.status ?? (hasExecuted ? "fail" : "pending");
          return (
            <article
              key={test.id}
              className={`result-card status-${status}`}
              aria-live="polite"
            >
              <div className="result-heading">
                <span className="result-name">{test.name}</span>
                <span className="status-badge">
                  {status === "pending" ? "Not run" : status.toUpperCase()}
                </span>
              </div>
              <p className="result-description">{test.description}</p>
              <dl className="result-details">
                <div>
                  <dt>Input</dt>
                  <dd>{formatValue(test.input)}</dd>
                </div>
                <div>
                  <dt>Expected</dt>
                  <dd>{formatValue(test.expected)}</dd>
                </div>
                <div>
                  <dt>Received</dt>
                  <dd>{formatValue(result?.received ?? "—")}</dd>
                </div>
                <div>
                  <dt>Latency</dt>
                  <dd>{formatDuration(result?.durationMs)}</dd>
                </div>
              </dl>
            </article>
          );
        })}
      </div>
    </section>
  );
}

function formatValue(value: unknown): string {
  if (typeof value === "string") {
    return value;
  }

  try {
    return JSON.stringify(value, null, 0);
  } catch {
    return String(value);
  }
}

function formatDuration(value: number | undefined): string {
  if (typeof value !== "number" || Number.isNaN(value)) {
    return "—";
  }

  if (value < 1) {
    return `${Math.round(value * 1000)} μs`;
  }

  return `${value.toFixed(2)} ms`;
}
