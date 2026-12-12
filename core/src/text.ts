// The report as plain text or markdown, for the CLI and CI comments.

import { VERDICT_TEXT, type Report } from './report.ts'
import type { Build } from './build.ts'

const strip = (s: string) => s.replace(/`/g, '')

function steps(b: Build): string[] {
  const out: string[] = []
  for (const st of b.stages)
    for (const r of st.steps)
      if (r.status === 'rebuilt') out.push(`  line ${r.step.line}  ${r.step.text.slice(0, 70)}  ~${r.seconds}s  (${r.reason})`)
  return out
}

export function textReport(r: Report, markdown = false): string {
  const v = VERDICT_TEXT[r.verdict]
  const out = [markdown ? `## ${v.title}` : v.title.toUpperCase(), v.line, '']
  out.push(`This change rebuilds about ${r.current.build.seconds}s of ${r.current.build.cold}s.`)
  out.push(...steps(r.current.build))
  if (r.suggestion.changes.length) {
    out.push('', `With the suggested Dockerfile: about ${r.suggestion.side.build.seconds}s.`)
    for (const c of r.suggestion.changes) out.push(`- ${strip(c)}`)
  }
  if (r.findings.length) {
    out.push('', markdown ? '### Findings' : 'Findings')
    r.findings.forEach((f, i) => out.push(`${i + 1}. [${f.severity}] ${strip(f.title)} (line ${f.line})`, `   ${strip(f.detail)}`, `   Fix: ${strip(f.fix)}`))
  }
  for (const p of r.current.df.problems.slice(0, 6)) out.push(`Line ${p.line}: ${p.message}`)
  out.push('', 'Seconds are estimates from what each step runs, for comparing builds.')
  return out.join('\n') + '\n'
}
