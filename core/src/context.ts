// The build context: the files sent to the builder after .dockerignore, and which of them a
// COPY source matches. Patterns follow Docker's rules: Go filepath.Match plus `**`, `!` exceptions,
// last match wins, and a pattern that matches a directory covers everything under it.

export interface Ignore {
  pattern: string
  negate: boolean
  re: RegExp
}

function clean(p: string): string {
  return p
    .trim()
    .replace(/^\.\/+/, '')
    .replace(/^\/+/, '')
    .replace(/\/+$/, '')
    .replace(/\/\.\//g, '/')
}

/** A glob as a regular expression that also matches everything under a matching directory. */
export function globToRegExp(glob: string): RegExp {
  const g = clean(glob)
  if (g === '' || g === '.') return /^.*$/
  let re = ''
  for (let i = 0; i < g.length; i++) {
    const c = g[i]!
    if (c === '*') {
      if (g[i + 1] === '*') {
        // `**/` matches zero or more directories; a trailing `**` matches anything.
        if (g[i + 2] === '/') {
          re += '(?:.*/)?'
          i += 2
        } else {
          re += '.*'
          i++
        }
      } else re += '[^/]*'
    } else if (c === '?') re += '[^/]'
    else if (c === '[') {
      const end = g.indexOf(']', i + 1)
      if (end < 0) re += '\\['
      else {
        re += '[' + g.slice(i + 1, end).replace(/^!/, '^').replace(/\\/g, '\\\\') + ']'
        i = end
      }
    } else re += c.replace(/[.+^${}()|\\]/g, '\\$&')
  }
  return new RegExp(`^${re}(?:/.*)?$`)
}

export function parseIgnore(text: string): Ignore[] {
  return text
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l && !l.startsWith('#'))
    .map((l) => {
      const negate = l.startsWith('!')
      const pattern = clean(negate ? l.slice(1) : l)
      return { pattern, negate, re: globToRegExp(pattern) }
    })
    .filter((x) => x.pattern)
}

export function ignored(rules: Ignore[], path: string): boolean {
  let out = false
  for (const r of rules) if (r.re.test(path)) out = !r.negate
  return out
}

/** Paths from `git ls-files` or `find`, cleaned and de-duplicated. */
export function parseFileList(text: string): string[] {
  const seen = new Set<string>()
  for (const l of text.split(/\r?\n/)) {
    const p = clean(l)
    if (p && !p.startsWith('#') && !p.endsWith('/')) seen.add(p)
  }
  return [...seen]
}

/** The files a COPY/ADD source pulls from the context. Sources are relative to the context root. */
export function matching(files: string[], source: string): string[] {
  const re = globToRegExp(source)
  return files.filter((f) => re.test(f))
}

export const isRemote = (s: string) => /^(https?:\/\/|git@)/.test(s)

/** A COPY source that sends the whole context: `.`, `./`, `*`, `/`. */
export const isWholeContext = (s: string) => ['.', './', '*', '/', './*'].includes(s.trim())
