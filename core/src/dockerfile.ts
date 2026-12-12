// Reads a Dockerfile into stages and steps with line numbers, the way BuildKit's parser does for
// the parts that decide caching: continuations, comments, heredocs, flags, JSON and shell forms.

export const INPUT_LIMIT = 200_000

export interface Step {
  /** Index within its stage. */
  index: number
  stage: number
  line: number
  /** Last line of the step, after continuations and heredocs. */
  end: number
  instruction: string
  /** Everything after the instruction and its flags, continuations joined. */
  args: string
  flags: Record<string, string>
  /** The instruction as written, continuations joined, for display. */
  text: string
  /** For COPY and ADD: sources and destination. */
  sources?: string[]
  dest?: string
  /** Seconds from a `# kiln: 90s` comment above the step. */
  seconds?: number
}

export interface Stage {
  index: number
  name?: string
  image: string
  line: number
  end: number
  steps: Step[]
}

export interface Problem {
  line: number
  message: string
}

export interface Dockerfile {
  stages: Stage[]
  /** ARG lines before the first FROM. */
  globalArgs: string[]
  problems: Problem[]
}

const KNOWN = new Set(['FROM', 'RUN', 'CMD', 'LABEL', 'MAINTAINER', 'EXPOSE', 'ENV', 'ADD', 'COPY', 'ENTRYPOINT', 'VOLUME', 'USER', 'WORKDIR', 'ARG', 'ONBUILD', 'STOPSIGNAL', 'HEALTHCHECK', 'SHELL'])

/** Splits `--flag=value` options off the front of an instruction's arguments. */
function takeFlags(rest: string): { flags: Record<string, string>; args: string } {
  const flags: Record<string, string> = {}
  let s = rest
  for (;;) {
    const m = /^--([a-z-]+)(?:=("[^"]*"|\S+))?\s*/.exec(s)
    if (!m) break
    const v = m[2] ?? 'true'
    flags[m[1]!] = flags[m[1]!] ? `${flags[m[1]!]} ${v}` : v
    s = s.slice(m[0].length)
  }
  return { flags, args: s.trim() }
}

/** COPY/ADD arguments in JSON form (`["a", "b", "/dst"]`) or shell form (`a b /dst`). */
export function copyParts(args: string): { sources: string[]; dest: string } | null {
  let parts: string[]
  if (args.startsWith('[')) {
    try {
      const j = JSON.parse(args)
      if (!Array.isArray(j) || !j.every((x) => typeof x === 'string')) return null
      parts = j
    } catch {
      return null
    }
  } else parts = args.split(/\s+/).filter(Boolean)
  if (parts.length < 2) return null
  return { sources: parts.slice(0, -1), dest: parts[parts.length - 1]! }
}

export function parseDockerfile(text: string): Dockerfile {
  const problems: Problem[] = []
  const stages: Stage[] = []
  const globalArgs: string[] = []
  if (text.length > INPUT_LIMIT) return { stages, globalArgs, problems: [{ line: 1, message: `The Dockerfile is over ${INPUT_LIMIT / 1000} KB.` }] }
  const lines = text.replace(/\r\n?/g, '\n').split('\n')
  let escape = '\\'
  // Parser directives are only read from the top comment lines.
  for (const l of lines) {
    const m = /^#\s*escape\s*=\s*(\S)\s*$/i.exec(l)
    if (m) escape = m[1]!
    else if (!/^#\s*\w+\s*=/.test(l)) break
  }
  let seconds: number | undefined
  for (let i = 0; i < lines.length; i++) {
    const raw = lines[i]!
    const trimmed = raw.trim()
    if (!trimmed) continue
    if (trimmed.startsWith('#')) {
      const k = /^#\s*kiln:\s*(\d+(?:\.\d+)?)\s*s\b/i.exec(trimmed)
      if (k) seconds = Number(k[1])
      continue
    }
    const start = i + 1
    // Join continuation lines; comment lines inside a continuation are dropped, as BuildKit does.
    let joined = trimmed
    while (joined.endsWith(escape) && i + 1 < lines.length) {
      joined = joined.slice(0, -1)
      i++
      while (i < lines.length && /^\s*#/.test(lines[i]!)) i++
      if (i < lines.length) joined += ' ' + lines[i]!.trim()
    }
    // Heredocs: RUN <<EOF … EOF. The body becomes part of the step text.
    const here = /<<-?(["']?)([A-Za-z_][\w]*)\1/.exec(joined)
    if (here && /^(RUN|COPY|ADD)\b/i.test(joined)) {
      const word = here[2]!
      const body: string[] = []
      while (i + 1 < lines.length && lines[i + 1]!.trim() !== word) body.push(lines[++i]!)
      if (i + 1 < lines.length) i++
      else problems.push({ line: start, message: `The heredoc ${word} is never closed.` })
      joined += '\n' + body.join('\n')
    }
    const m = /^(\S+)\s*([\s\S]*)$/.exec(joined)!
    const instruction = m[1]!.toUpperCase()
    if (!KNOWN.has(instruction)) {
      problems.push({ line: start, message: `${m[1]} is not a Dockerfile instruction.` })
      seconds = undefined
      continue
    }
    const { flags, args } = takeFlags(m[2] ?? '')
    if (instruction === 'FROM') {
      const f = /^(\S+)(?:\s+AS\s+(\S+))?\s*$/i.exec(args)
      if (!f) {
        problems.push({ line: start, message: 'FROM needs an image.' })
        continue
      }
      stages.push({ index: stages.length, name: f[2]?.toLowerCase(), image: f[1]!, line: start, end: i + 1, steps: [] })
      seconds = undefined
      continue
    }
    if (!stages.length) {
      if (instruction === 'ARG') globalArgs.push(args)
      else problems.push({ line: start, message: `${instruction} comes before the first FROM.` })
      continue
    }
    const stage = stages[stages.length - 1]!
    const step: Step = { index: stage.steps.length, stage: stage.index, line: start, end: i + 1, instruction, args, flags, text: joined.split('\n')[0]! }
    if (seconds !== undefined) step.seconds = seconds
    seconds = undefined
    if (instruction === 'COPY' || instruction === 'ADD') {
      const parts = here ? { sources: [], dest: args.split(/\s+/).pop() ?? '' } : copyParts(args)
      if (!parts) problems.push({ line: start, message: `${instruction} needs a source and a destination.` })
      else Object.assign(step, parts)
    }
    stage.steps.push(step)
  }
  if (!stages.length && !problems.length && text.trim()) problems.push({ line: 1, message: 'There is no FROM line.' })
  return { stages, globalArgs, problems }
}

/** Finds the stage a `--from=` or `FROM` names: a stage name, a stage index, or nothing (an image). */
export function stageRef(df: Dockerfile, ref: string, before: number): Stage | undefined {
  const lower = ref.toLowerCase()
  if (/^\d+$/.test(ref)) {
    const n = Number(ref)
    return n < before ? df.stages[n] : undefined
  }
  return df.stages.slice(0, before).find((s) => s.name === lower)
}
