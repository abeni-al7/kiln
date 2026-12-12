// Rough seconds per step, from what a RUN line calls. These are estimates for comparing two
// builds of the same Dockerfile, not predictions; a `# kiln: 90s` comment overrides them.

import type { Step } from './dockerfile.ts'

const COSTS: [RegExp, number, string][] = [
  [/\bcargo\s+(build|install)\b/, 90, 'Rust compile'],
  [/\b(mvn|\.\/mvnw)\b[^&;]*\b(package|install|verify)\b|\bgradle\w*\b[^&;]*\b(build|assemble|bootJar)\b/, 60, 'JVM build'],
  [/\b(npm\s+(ci|install|i)\b|yarn(\s+install)?\s*($|&&|;|--)|pnpm\s+(install|i)\b|bun\s+install\b)/, 45, 'JavaScript packages'],
  [/\b(pip3?|uv\s+pip)\s+install\b|\bpoetry\s+install\b|\buv\s+sync\b|\bpipenv\s+install\b/, 40, 'Python packages'],
  [/\bbundle\s+install\b/, 40, 'Ruby gems'],
  [/\bcomposer\s+install\b/, 30, 'PHP packages'],
  [/\b(apt-get|apt)\s+install\b|\bapk\s+add\b|\b(yum|dnf|microdnf)\s+install\b/, 25, 'system packages'],
  [/\bgo\s+build\b/, 25, 'Go compile'],
  [/\bgo\s+mod\s+download\b/, 20, 'Go modules'],
  [/\bdotnet\s+(restore)\b/, 30, '.NET restore'],
  [/\bdotnet\s+(publish|build)\b/, 40, '.NET build'],
  [/\b(npm|yarn|pnpm|bun)\s+(run\s+)?build\b|\b(tsc|vite\s+build|next\s+build|webpack|esbuild)\b/, 20, 'front-end build'],
  [/\b(apt-get|apt)\s+update\b|\bapk\s+update\b/, 8, 'package index'],
  [/\b(curl|wget)\b/, 5, 'download'],
  [/\b(make)\b/, 20, 'make'],
]

export interface Cost {
  seconds: number
  /** What the estimate is based on, or "your comment" when overridden. */
  basis: string
  estimated: boolean
}

/** `go build` with no `go mod download` before it in the stage also downloads every module. */
export const GO_DOWNLOAD = 20

export function cost(step: Step, copiedFiles = 0, modulesReady = true): Cost {
  if (step.seconds !== undefined) return { seconds: step.seconds, basis: 'your comment', estimated: false }
  if (step.instruction === 'RUN') {
    // Each command in a chain costs on its own.
    let seconds = 0
    const basis: string[] = []
    for (const part of step.args.split(/&&|;|\|\||\n/)) {
      const hit = COSTS.find(([re]) => re.test(part))
      if (hit) {
        seconds += hit[1]
        if (!basis.includes(hit[2])) basis.push(hit[2])
      }
    }
    if (!modulesReady && /\bgo\s+build\b/.test(step.args)) {
      seconds += GO_DOWNLOAD
      basis.push('Go modules, downloaded by go build')
    }
    return seconds ? { seconds, basis: basis.join(', '), estimated: true } : { seconds: 2, basis: 'short command', estimated: true }
  }
  if (step.instruction === 'COPY' || step.instruction === 'ADD') {
    if (step.sources?.some((s) => /^https?:/.test(s))) return { seconds: 5, basis: 'download', estimated: true }
    return { seconds: Math.min(8, 1 + Math.round(copiedFiles / 400)), basis: 'copy', estimated: true }
  }
  return { seconds: 0, basis: 'metadata only', estimated: true }
}
