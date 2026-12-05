// src/lib/display-name.ts
//
// How a contractor's business name is shown on public pages (5 Dec 2026).
// Names are typed in by contractors and the team, so they arrive in every
// style: "PROLINE CONSTRUCTIONS", "creative infotech", "Schach engineers".
// On the site and in Google that looks careless, so public pages show a
// tidied version. The stored name is not changed (admin shows it as typed),
// and names that already use capitals on purpose ("iCare", "MHK Paints")
// are left alone.
//
// Rules:
//  - Spaces tidied (no doubles, none at the ends).
//  - A name in ALL CAPITALS becomes Title Case, except short letter groups
//    that are probably abbreviations (MHK, SK, LLP, K.A), which stay.
//  - In any other name, words written entirely in lower case get a capital
//    first letter ("plumbing" -> "Plumbing"), and long words in capitals
//    are tidied ("ELECTECH" -> "Electech"); short ones stay (KAECO).
//    Small joining words ("and", "of") stay lower case inside a name.
//  - Company suffixes are written the usual way: Pvt, Ltd, LLP, Co.

const SUFFIXES: Record<string, string> = { pvt: 'Pvt', ltd: 'Ltd', llp: 'LLP', co: 'Co', inc: 'Inc' };
const JOINERS = new Set(['and', 'of', 'the', 'for', 'in', 'on', 'by', 'to', 'at', 'a', 'an']);
// Short words that are ordinary words, not abbreviations, in an ALL CAPS name.
const SHORT_WORDS = new Set(['and', 'of', 'the', 'for', 'in', 'on', 'by', 'to', 'at', 'a', 'an', 'new', 'one', 'pro', 'top', 'all', 'sun', 'sai', 'om', 'jai', 'shri', 'sri', 'raj', 'ram', 'dev']);

function letters(word: string): string {
  return word.replace(/[^A-Za-z]/g, '');
}

function titleWord(word: string): string {
  // Capitalise the first letter, lower-case the rest of the letters.
  let seen = false;
  return word.replace(/[A-Za-z]/g, (ch) => {
    if (!seen) {
      seen = true;
      return ch.toUpperCase();
    }
    return ch.toLowerCase();
  });
}

function fixSuffix(word: string): string | null {
  const key = letters(word).toLowerCase();
  if (!(key in SUFFIXES)) return null;
  return word.replace(/[A-Za-z]+/, SUFFIXES[key]);
}

export function displayName(raw: string): string {
  const name = raw.replace(/\s+/g, ' ').trim();
  if (!name) return name;
  const allCaps = /[A-Z]/.test(name) && !/[a-z]/.test(name);
  const words = name.split(' ');
  return words
    .map((word, i) => {
      const l = letters(word);
      if (!l) return word; // "&", "-", numbers
      const suffix = fixSuffix(word);
      if (suffix) return suffix;
      if (allCaps) {
        const lower = l.toLowerCase();
        // Short letter groups are probably abbreviations: MHK, SK, K.A, W.C
        if (l.length <= 3 && !SHORT_WORDS.has(lower)) return word;
        if (i > 0 && JOINERS.has(lower)) return word.toLowerCase();
        return titleWord(word);
      }
      // Mixed-case name: a long word in capitals is shouting, not an
      // abbreviation ("ELECTECH" -> "Electech"); short ones stay (KAECO, BKB).
      if (l === l.toUpperCase()) return l.length >= 6 ? titleWord(word) : word;
      // Otherwise only fix words typed entirely in lower case.
      if (l !== l.toLowerCase()) return word;
      if (i > 0 && JOINERS.has(l)) return word;
      return titleWord(word);
    })
    .join(' ');
}
