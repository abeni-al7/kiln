// Which lines of the fixed workflow are new or changed, by a longest-common-subsequence diff.

export const DIFF_LIMIT = 2500

/** For each line of `after`, whether it is unchanged from `before`. Large files are compared line by line only. */
export function changedLines(before: string, after: string): boolean[] {
  const a = before.replace(/\n$/, '').split('\n')
  const b = after.replace(/\n$/, '').split('\n')
  if (a.length > DIFF_LIMIT || b.length > DIFF_LIMIT) return b.map((line, i) => a[i] !== line)
  const n = a.length
  const m = b.length
  // lcs[i][j] for the suffixes a[i:] and b[j:], one row at a time from the end.
  const rows: Uint16Array[] = Array.from({ length: n + 1 }, () => new Uint16Array(m + 1))
  for (let i = n - 1; i >= 0; i--) {
    for (let j = m - 1; j >= 0; j--) rows[i]![j] = a[i] === b[j] ? rows[i + 1]![j + 1]! + 1 : Math.max(rows[i + 1]![j]!, rows[i]![j + 1]!)
  }
  const changed = new Array<boolean>(m).fill(true)
  let i = 0
  let j = 0
  while (i < n && j < m) {
    if (a[i] === b[j]) {
      changed[j] = false
      i++
      j++
    } else if (rows[i + 1]![j]! >= rows[i]![j + 1]!) i++
    else j++
  }
  return changed
}
