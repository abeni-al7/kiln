// Everything the page and the CLI show, from the four inputs.

import { contextFiles, replay, type Build } from './build.ts'
import { ignored, parseFileList, parseIgnore } from './context.ts'
import { parseDockerfile, type Dockerfile } from './dockerfile.ts'
import { findings, type Finding } from './findings.ts'
import { suggest, type Suggestion } from './suggest.ts'

export interface Inputs {
  dockerfile: string
  dockerignore: string
  /** The project's files, one path per line (`git ls-files`). */
  files: string
  /** The files a commit changes, one per line. */
  changed: string
  /** The context is a git checkout, so `.git` is sent unless ignored. */
  git: boolean
}

/** Files under .git that every commit rewrites. */
export const GIT_FILES = ['.git/HEAD', '.git/index', '.git/logs/HEAD', '.git/ORIG_HEAD']

export interface Side {
  df: Dockerfile
  ignoreText: string
  context: string[]
  build: Build
}

export interface Report {
  inputs: Inputs
  listed: string[]
  changed: string[]
  /** Changed paths that are not in the file list, so they cannot bust anything. */
  unknownChanged: string[]
  gitInContext: boolean
  current: Side
  findings: Finding[]
  suggestion: Suggestion & { side: Side }
  verdict: 'empty' | 'slow' | 'busted' | 'fine'
  /** Seconds saved on this change by the suggestion. */
  saved: number
}

export const VERDICT_TEXT: Record<Report['verdict'], { title: string; line: string }> = {
  empty: { title: 'Paste a Dockerfile', line: 'Add the Dockerfile, the project’s file list and the files a commit changes.' },
  slow: { title: 'This change rebuilds work that did not change', line: 'A step that only depends on files you did not touch runs again because something above it was busted. The suggested Dockerfile avoids it.' },
  busted: { title: 'Every commit rebuilds from the copy', line: 'Files that change on every commit are copied into the image, so the cache is lost after that line whatever you change.' },
  fine: { title: 'Only what changed rebuilds', line: 'The steps that rerun are the ones that copy or depend on the changed files.' },
}

function side(df: Dockerfile, ignoreText: string, listed: string[], changed: Set<string>, git: boolean): Side {
  const rules = parseIgnore(ignoreText)
  const all = git ? [...listed, ...GIT_FILES] : listed
  const context = contextFiles(all, rules)
  return { df, ignoreText, context, build: replay({ df, context, changed }) }
}

export function analyze(inputs: Inputs): Report {
  const df = parseDockerfile(inputs.dockerfile)
  const listed = parseFileList(inputs.files)
  const changed = parseFileList(inputs.changed)
  const known = new Set(listed)
  const unknownChanged = changed.filter((c) => !known.has(c))
  const changedSet = new Set(changed)
  if (inputs.git) for (const g of GIT_FILES) changedSet.add(g)
  const current = side(df, inputs.dockerignore, listed, changedSet, inputs.git)
  const gitInContext = inputs.git && !ignored(parseIgnore(inputs.dockerignore), '.git/HEAD')
  const found = findings({ df, context: current.context, gitInContext })
  const s = suggest(df, inputs.dockerfile, current.context, listed, inputs.dockerignore, gitInContext)
  const sdf = parseDockerfile(s.dockerfile)
  const suggestion = { ...s, side: side(sdf, s.dockerignore, listed, changedSet, inputs.git) }

  let verdict: Report['verdict'] = 'fine'
  if (!df.stages.length) verdict = 'empty'
  else if (gitInContext && current.build.firstMiss?.changed?.some((f) => f.startsWith('.git/'))) verdict = 'busted'
  else if (suggestion.side.build.seconds < current.build.seconds) verdict = 'slow'
  return { inputs, listed, changed, unknownChanged, gitInContext, current, findings: found, suggestion, verdict, saved: Math.max(0, current.build.seconds - suggestion.side.build.seconds) }
}

/** Ready-made changes from the file list: one source file, the lockfile, the README. */
export function presets(files: string): { id: string; label: string; changed: string }[] {
  const list = parseFileList(files)
  const out: { id: string; label: string; changed: string }[] = []
  const src = list.find((f) => /^(src|app|lib|cmd|internal|pkg)\/.+\.(ts|tsx|js|py|go|rb|rs|java|kt|cs|php)$/.test(f)) ?? list.find((f) => /\.(ts|js|py|go|rb|rs)$/.test(f))
  if (src) out.push({ id: 'source', label: 'One source file', changed: src })
  const lock = list.find((f) => /^(package-lock\.json|yarn\.lock|pnpm-lock\.yaml|requirements\.txt|poetry\.lock|go\.sum|Cargo\.lock|Gemfile\.lock)$/.test(f))
  if (lock) out.push({ id: 'lock', label: 'The lockfile', changed: lock })
  const doc = list.find((f) => /^README(\.md)?$/i.test(f))
  if (doc) out.push({ id: 'docs', label: 'The README', changed: doc })
  return out
}
