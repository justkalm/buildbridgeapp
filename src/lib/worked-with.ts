// src/lib/worked-with.ts
//
// "Worked with": the developers a contractor has built for, taken from the
// developerName that admin typed on each approved project (after cross-checking
// the project with that developer on a call). Shown on the browse card and the
// profile header.
//
// Never shown for demo contractors: their developer names are made up by the
// seed script, and a made-up "worked with" line next to a real-sounding
// developer would be a false claim.

// Distinct names in the order they first appear, trimmed, blanks dropped.
// Two names that differ only in capitals or spacing count as one.
// Entries that aren't a developer's name: their own project, "N/A", "-"
// and the like (5 Dec 2026, e.g. "Self develop"). They're hidden from
// "Worked with" rather than shown as if they were a client.
const PLACEHOLDER = /^(self|self[\s-]*(develop(ed|ment|er)?|project|owned|funded)|own|own project|our own|personal|private|confidential|not disclosed|undisclosed|n\/?a|na|nil|none|nothing|various|multiple|others?|client|-+|\.+|0)$/i;

export function isPlaceholderDeveloper(name: string): boolean {
  return PLACEHOLDER.test(name.trim().replace(/[.\s]+$/, ''));
}

export function workedWithNames(
  projects: { developerName: string | null }[],
  isDemo: boolean
): string[] {
  if (isDemo) return [];
  const seen = new Set<string>();
  const names: string[] = [];
  for (const p of projects) {
    const name = p.developerName?.trim().replace(/\s+/g, ' ');
    if (!name || isPlaceholderDeveloper(name)) continue;
    const key = name.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    names.push(name);
  }
  return names;
}

// "A, B, C" for the first `limit` names, plus how many were left out.
export function workedWithSummary(names: string[], limit: number): { shown: string; more: number } {
  return { shown: names.slice(0, limit).join(', '), more: Math.max(0, names.length - limit) };
}
