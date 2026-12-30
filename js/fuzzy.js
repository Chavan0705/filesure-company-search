// Use Unicode code points, so a supplementary character counts as one edit.
export function typoLimit(word) {
  const length = Array.from(word).length;
  if (length <= 3) return 0;
  return length <= 7 ? 1 : 2;
}

// Full, unrestricted Damerau–Levenshtein distance with unit edit costs.
// Unlike Optimal String Alignment, a transposed character can be edited again.
export function damerauLevenshtein(source, target) {
  if (source === target) return 0;
  const a = Array.from(source);
  const b = Array.from(target);
  const m = a.length;
  const n = b.length;
  if (!m || !n) return m + n;

  // Cell [i+1][j+1] measures the first i and j characters. The extra
  // sentinel row and column make nonexistent transpositions too expensive.
  const d = Array.from({ length: m + 2 }, () => new Uint32Array(n + 2));
  const sentinel = m + n;
  for (let i = 0; i <= m; i++) {
    d[i + 1][0] = sentinel;
    d[i + 1][1] = i;
  }
  for (let j = 0; j <= n; j++) {
    d[0][j + 1] = sentinel;
    d[1][j + 1] = j;
  }

  const lastRow = new Map();
  for (let i = 1; i <= m; i++) {
    let lastColumn = 0;
    for (let j = 1; j <= n; j++) {
      const previousRow = lastRow.get(b[j - 1]) ?? 0;
      const previousColumn = lastColumn;
      const equal = a[i - 1] === b[j - 1];
      if (equal) lastColumn = j;

      // Remove intervening source characters, swap the pair, then insert
      // any intervening target characters. An adjacent swap costs just one.
      const swap = d[previousRow][previousColumn]
        + (i - previousRow - 1) + 1 + (j - previousColumn - 1);

      d[i + 1][j + 1] = Math.min(
        d[i][j + 1] + 1,          // deletion
        d[i + 1][j] + 1,          // insertion
        d[i][j] + (equal ? 0 : 1), // match or substitution
        swap
      );
    }
    lastRow.set(a[i - 1], i);
  }
  return d[m + 1][n + 1];
}
