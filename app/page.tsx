import { TestPlayground } from "@/components/TestPlayground";

export default function Page() {
  return (
    <main className="page">
      <section className="hero">
        <h1>Testing Playground</h1>
        <p>
          Explore lightweight scenarios to sanity-check helpers, string
          utilities, and array transformations. Tap a scenario, run the suite,
          and inspect inputs versus outputs instantly.
        </p>
      </section>
      <TestPlayground />
    </main>
  );
}
