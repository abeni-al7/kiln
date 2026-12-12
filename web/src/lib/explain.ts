// The Explain prompt: the Dockerfile's steps with what reran and why, and the findings numbered so
// the answer can cite them. The file list stays in the tab; changed paths are named only where a
// step copies them.

import { VERDICT_TEXT, type Report } from '@kiln/core'

export function buildPrompt(r: Report): string {
  const lines = ['You are helping an engineer understand why their Docker build is slow to rebuild.', 'Build steps for this change (cached or rebuilt, estimated seconds):']
  for (const st of r.current.build.stages) {
    const stage = r.current.df.stages[st.stage]!
    lines.push(`Stage ${stage.name ?? st.stage} FROM ${stage.image}${st.needed ? '' : ' (not needed for the target)'}`)
    for (const s of st.steps) lines.push(`  line ${s.step.line}: ${s.step.text.slice(0, 120)} -> ${s.status}${s.status === 'rebuilt' ? `, ~${s.seconds}s, ${s.reason}` : ''}`)
  }
  lines.push(`Estimated rebuild: ${r.current.build.seconds}s now, ${r.suggestion.side.build.seconds}s with the suggested Dockerfile.`, `Verdict: ${VERDICT_TEXT[r.verdict].title}.`, 'Findings:')
  r.findings.forEach((f, i) => lines.push(`F${i + 1} (${f.severity}, line ${f.line}): ${f.title}. ${f.detail} Fix: ${f.fix}`.replaceAll('`', '')))
  lines.push(
    '',
    'In plain English, under 160 words:',
    '1. Why this change reruns the steps it does, naming the step where the cache was lost, citing findings as [F1], [F2].',
    '2. What to change first.',
    'Seconds are estimates; do not present them as measurements. Cite only findings that exist. No headings, no bold.',
  )
  return lines.join('\n')
}

export function citations(text: string, count: number): { known: number[]; unknown: number[] } {
  const seen = new Set<number>()
  for (const m of text.matchAll(/\bF(\d{1,3})\b/g)) seen.add(Number(m[1]))
  const all = [...seen].sort((a, b) => a - b)
  return { known: all.filter((n) => n >= 1 && n <= count), unknown: all.filter((n) => n < 1 || n > count) }
}
