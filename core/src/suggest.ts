// A suggested Dockerfile and .dockerignore: dependency manifests copied and installed before the
// rest of the project, apt-get update joined to its install with the lists removed, and the
// noisy paths ignored. Edits are made on the original lines so comments and layout survive.

import { isWholeContext } from './context.ts'
import { installOf } from './findings.ts'
import type { Dockerfile, Step } from './dockerfile.ts'

export interface Suggestion {
  dockerfile: string
  dockerignore: string
  /** One line per change, for the list beside the replay. */
  changes: string[]
}

const APT_INSTALL = /\bapt-get\s+(-\S+\s+)*install\b/
const CLEAN = 'rm -rf /var/lib/apt/lists/*'

/** A RUN line laid out one command per line, the way people write long ones. */
function runText(flags: string, parts: string[]): string {
  const head = `RUN ${flags ? flags + ' ' : ''}`
  return parts.length > 1 ? `${head}${parts[0]} \\\n    && ${parts.slice(1).join(' \\\n    && ')}` : `${head}${parts[0]}`
}

const flagText = (s: Step) =>
  Object.entries(s.flags)
    .flatMap(([k, v]) => v.split(' ').map((x) => (x === 'true' ? `--${k}` : `--${k}=${x}`)))
    .join(' ')

const andParts = (cmd: string) => cmd.split(/\s*&&\s*/).map((p) => p.trim()).filter(Boolean)

export function suggest(df: Dockerfile, source: string, contextFiles: string[], listed: string[], ignoreText: string, gitInContext: boolean): Suggestion {
  const lines = source.replace(/\r\n?/g, '\n').split('\n')
  const files = new Set(contextFiles)
  const changes: string[] = []
  // Each stage becomes a list of text blocks: its FROM chunk, then one chunk per step. A chunk is the
  // step's own lines plus the comments and blank lines just above it.
  const out: string[] = []
  let cursor = 0
  const chunk = (end: number) => {
    const text = lines.slice(cursor, end).join('\n')
    cursor = end
    return text
  }
  for (const st of df.stages) {
    out.push(chunk(st.end))
    const blocks: { step?: Step; text: string }[] = st.steps.map((s) => ({ step: s, text: chunk(s.end) }))

    // 1. apt-get update on its own, followed by the install: join them.
    for (let i = 0; i < blocks.length; i++) {
      const s = blocks[i]!.step
      if (!s || s.instruction !== 'RUN') continue
      const parts = andParts(s.args)
      const lead = blocks[i]!.text.slice(0, blocks[i]!.text.length - lines.slice(s.line - 1, s.end).join('\n').length)
      if (parts.length === 1 && /\bapt-get\s+update\b/.test(parts[0]!)) {
        const next = blocks[i + 1]?.step
        if (next?.instruction === 'RUN' && APT_INSTALL.test(next.args)) {
          const merged = [parts[0]!, ...andParts(next.args)]
          if (!merged.some((p) => p.includes('/var/lib/apt/lists'))) merged.push(CLEAN)
          blocks[i] = { step: s, text: lead + runText(flagText(next), merged) }
          blocks.splice(i + 1, 1)
          changes.push(`Joined \`apt-get update\` (line ${s.line}) to the install on line ${next.line} and removed the package lists.`)
          continue
        }
      }
      if (APT_INSTALL.test(s.args) && !s.args.includes('/var/lib/apt/lists') && !/type=cache/.test(s.flags.mount ?? '')) {
        const p = /\bapt-get\s+update\b/.test(s.args) ? parts : ['apt-get update', ...parts]
        blocks[i] = { step: s, text: lead + runText(flagText(s), [...p, CLEAN]) }
        changes.push(`Line ${s.line}: ${p === parts ? '' : 'ran `apt-get update` in the same step and '}removed the package lists after installing.`)
      }
    }

    // 2. The whole project copied before an install that needs only manifests: copy those first.
    const wi = blocks.findIndex((b) => b.step && (b.step.instruction === 'COPY' || b.step.instruction === 'ADD') && !b.step.flags.from && b.step.sources?.some(isWholeContext))
    if (wi >= 0) {
      const whole = blocks[wi]!.step!
      const dest = whole.dest === '.' ? './' : whole.dest!.endsWith('/') ? whole.dest! : `${whole.dest}/`
      for (let j = wi + 1; j < blocks.length; j++) {
        const s = blocks[j]!.step
        if (!s || s.instruction !== 'RUN') continue
        const parts = andParts(s.args)
        const at = parts.findIndex((p) => installOf(p))
        let manifests: string[] = []
        let install: string[] = []
        let rest: string[] = []
        if (at >= 0) {
          manifests = installOf(parts[at]!)!.manifests(files, parts[at]!)
          install = parts.slice(0, at + 1)
          rest = parts.slice(at + 1)
        } else if (parts.some((p) => /\bgo\s+build\b/.test(p)) && files.has('go.mod')) {
          manifests = ['go.mod', 'go.sum'].filter((f) => files.has(f))
          install = ['go mod download']
          rest = parts
        }
        if (!manifests.length) continue
        const already = blocks.slice(0, wi).some((b) => b.step?.instruction === 'COPY' && b.step.sources?.some((x) => manifests.includes(x.replace(/^\.\//, ''))))
        if (already) break
        const flags = flagText(s)
        const moved = [`COPY ${manifests.join(' ')} ${dest}`, runText(flags, install)].join('\n')
        blocks.splice(wi, 0, { text: moved })
        const k = j + 1
        if (rest.length) {
          const own = lines.slice(s.line - 1, s.end).join('\n')
          const lead = blocks[k]!.text.slice(0, blocks[k]!.text.length - own.length)
          blocks[k] = { step: s, text: lead + runText(flags, rest) }
        } else blocks.splice(k, 1)
        changes.push(`Copied ${manifests.map((m) => `\`${m}\``).join(', ')} and ran \`${install.join(' && ')}\` before line ${whole.line} copies the whole project, so source changes no longer reinstall.`)
        break
      }
    }
    out.push(...blocks.map((b) => b.text))
  }
  out.push(lines.slice(cursor).join('\n'))
  const dockerfile = out.filter((x, i) => x !== '' || i === out.length - 1).join('\n').replace(/\n*$/, '\n')

  // 3. .dockerignore for what changes all the time or should never ship.
  const add: string[] = []
  const present = (re: RegExp) => listed.some((f) => re.test(f)) && contextFiles.some((f) => re.test(f))
  if (gitInContext) add.push('.git')
  if (present(/^node_modules\//)) add.push('node_modules')
  for (const d of ['dist', 'build', 'target', 'out', '.next']) if (present(new RegExp(`^${d.replace('.', '\\.')}/`))) add.push(d)
  if (present(/(^|\/)\.env(\.|$)/)) add.push('.env', '.env.*')
  if (present(/\.log$/)) add.push('*.log')
  let dockerignore = ignoreText
  if (add.length) {
    dockerignore = `${ignoreText.trimEnd()}${ignoreText.trim() ? '\n' : ''}${add.join('\n')}\n`
    changes.push(`Added ${add.map((a) => `\`${a}\``).join(', ')} to \`.dockerignore\`.`)
  }
  return { dockerfile, dockerignore, changes }
}
