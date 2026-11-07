import { createSignal, Show } from "solid-js";
import { calculateMolecularWeight } from "@wikisites/shared";

/** One-letter amino acid codes accepted by the calculator. */
const VALID_AA = new Set("GAVLIFWMSTCYPYNHQKRDE");

export default function MWCalculator() {
  const [input, setInput] = createSignal("");
  const [result, setResult] = createSignal<{
    mw: number;
    residueCount: number;
    composition: string;
  } | null>(null);

  const calculate = () => {
    const seq = input()
      .toUpperCase()
      .split("")
      .filter((c) => VALID_AA.has(c))
      .join("");
    if (seq.length === 0) return;

    const mw = calculateMolecularWeight(seq);
    const counts: Record<string, number> = {};
    for (const aa of seq) {
      counts[aa] = (counts[aa] ?? 0) + 1;
    }
    const composition = Object.entries(counts)
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([aa, count]) => `${aa}${count > 1 ? count : ""}`)
      .join(" ");

    setResult({ mw, residueCount: seq.length, composition });
  };

  return (
    <div>
      <p class="text-sm text-[var(--lab-ink-muted)] mb-4">
        Enter a peptide sequence using one-letter amino acid codes (G, A, V, L, I, P, F, W, M, S, T,
        C, Y, H, D, E, N, Q, K, R)
      </p>
      <div class="flex gap-2">
        <input
          type="text"
          class="flex-1 px-4 py-2 border border-[var(--lab-line)] rounded-[var(--lab-radius)] text-sm bg-[var(--lab-base)] text-[var(--lab-ink)] focus:border-[var(--lab-accent)] focus:outline-none transition-colors"
          style={{ "font-family": "var(--font-data)" }}
          placeholder="e.g., GSH, CYIQNCPLG"
          value={input()}
          onInput={(e) => setInput(e.currentTarget.value)}
          aria-label="Peptide sequence input"
        />
        <button type="button" class="btn btn-primary" onClick={calculate}>
          Calculate
        </button>
      </div>
      <Show when={result()}>
        <div class="mt-4 grid grid-cols-3 gap-4">
          <div class="p-3 bg-[var(--lab-base)] rounded-[var(--lab-radius)] border border-[var(--lab-line)]">
            <div
              class="text-xl font-semibold text-[var(--lab-ink)]"
              style={{ "font-family": "var(--font-data)" }}
            >
              {result()!.mw}
            </div>
            <div class="mono-label">Da</div>
          </div>
          <div class="p-3 bg-[var(--lab-base)] rounded-[var(--lab-radius)] border border-[var(--lab-line)]">
            <div
              class="text-xl font-semibold text-[var(--lab-ink)]"
              style={{ "font-family": "var(--font-data)" }}
            >
              {result()!.residueCount}
            </div>
            <div class="mono-label">residues</div>
          </div>
          <div class="p-3 bg-[var(--lab-base)] rounded-[var(--lab-radius)] border border-[var(--lab-line)]">
            <div
              class="text-sm text-[var(--lab-ink)]"
              style={{ "font-family": "var(--font-data)" }}
            >
              {result()!.composition}
            </div>
            <div class="mono-label">composition</div>
          </div>
        </div>
      </Show>
    </div>
  );
}
