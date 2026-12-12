#!/usr/bin/env node
// kiln check <Dockerfile> --files <list|-> [--changed <list>] [--ignore <.dockerignore>] [--no-git]
//   [--format text|markdown|json|dockerfile|dockerignore] [--fail-on high|medium|low|never]

import { existsSync, readFileSync } from 'node:fs'
import { analyze, SEVERITY_ORDER, textReport, type Severity } from './index.ts'

const USAGE = 'usage: kiln check <Dockerfile> --files <list|-> [--changed <list>] [--ignore <.dockerignore>] [--no-git] [--format text|markdown|json|dockerfile|dockerignore] [--fail-on high|medium|low|never]'

function main(argv: string[]): number {
  const [cmd, file, ...rest] = argv
  const opts: Record<string, string> = {}
  let git = true
  for (let i = 0; i < rest.length; i++) {
    const a = rest[i]!
    if (a === '--no-git') git = false
    else if (a.startsWith('--') && rest[i + 1] !== undefined) opts[a.slice(2)] = rest[++i]!
    else return usage()
  }
  if (cmd !== 'check' || !file || !opts.files) return usage()
  const failOn = (opts['fail-on'] ?? 'high') as Severity | 'never'
  if (failOn !== 'never' && !SEVERITY_ORDER.includes(failOn)) return usage()
  const read = (p: string) => readFileSync(p === '-' ? 0 : p, 'utf8')
  const ignorePath = opts.ignore ?? '.dockerignore'
  const r = analyze({
    dockerfile: read(file),
    files: read(opts.files),
    changed: opts.changed ? read(opts.changed) : '',
    dockerignore: existsSync(ignorePath) ? readFileSync(ignorePath, 'utf8') : '',
    git,
  })
  if (opts.format === 'json') console.log(JSON.stringify({ verdict: r.verdict, seconds: r.current.build.seconds, suggested: r.suggestion.side.build.seconds, findings: r.findings }, null, 2))
  else if (opts.format === 'dockerfile') process.stdout.write(r.suggestion.dockerfile)
  else if (opts.format === 'dockerignore') process.stdout.write(r.suggestion.dockerignore)
  else process.stdout.write(textReport(r, opts.format === 'markdown'))
  if (r.verdict === 'empty') return 2
  if (failOn === 'never') return 0
  const limit = SEVERITY_ORDER.indexOf(failOn)
  return r.findings.some((f) => SEVERITY_ORDER.indexOf(f.severity) <= limit) ? 1 : 0
}

function usage(): number {
  console.error(USAGE)
  return 2
}

process.exitCode = main(process.argv.slice(2))
