// What in a Dockerfile and its context costs cache hits, image size or safety.

import { isRemote, isWholeContext } from './context.ts'
import { stageRef, type Dockerfile, type Step } from './dockerfile.ts'

export type Severity = 'high' | 'medium' | 'low'
export const SEVERITY_ORDER: Severity[] = ['high', 'medium', 'low']

export interface Finding {
  id: string
  kind: string
  severity: Severity
  line: number
  title: string
  detail: string
  fix: string
}

/** Dependency installs that need only manifest files, with the manifests they read. */
export const INSTALLS: { re: RegExp; manifests: (files: Set<string>, cmd: string) => string[]; name: string }[] = [
  { name: 'npm', re: /\bnpm\s+(ci|install|i)\b/, manifests: (f) => ['package.json', 'package-lock.json', 'npm-shrinkwrap.json', '.npmrc'].filter((x) => f.has(x)) },
  { name: 'Yarn', re: /\byarn(\s+install)?\b(?!\s+(run|build))/, manifests: (f) => ['package.json', 'yarn.lock', '.yarnrc.yml'].filter((x) => f.has(x)) },
  { name: 'pnpm', re: /\bpnpm\s+(install|i)\b/, manifests: (f) => ['package.json', 'pnpm-lock.yaml', 'pnpm-workspace.yaml', '.npmrc'].filter((x) => f.has(x)) },
  {
    name: 'pip',
    re: /\bpip3?\s+install\b[^&;]*\s-r\s+\S+/,
    manifests: (f, cmd) => [...cmd.matchAll(/-r\s+(\S+)/g)].map((m) => m[1]!.replace(/^\.\//, '')).filter((x) => f.has(x)),
  },
  { name: 'Bundler', re: /\bbundle\s+install\b/, manifests: (f) => ['Gemfile', 'Gemfile.lock'].filter((x) => f.has(x)) },
  { name: 'Go modules', re: /\bgo\s+mod\s+download\b/, manifests: (f) => ['go.mod', 'go.sum'].filter((x) => f.has(x)) },
]

export const installOf = (cmd: string) => INSTALLS.find((i) => i.re.test(cmd))

const SECRET_NAME = /(TOKEN|SECRET|PASSWORD|PASSWD|API_?KEY|PRIVATE_?KEY|ACCESS_?KEY|CREDENTIALS?)\b/i

/** Names set by ARG or ENV in either the `K=V` or the legacy `K V` form. */
function names(step: Step): string[] {
  if (step.instruction === 'ARG') return [step.args.split('=')[0]!.trim()]
  if (/^\w+\s+[^=]*$/.test(step.args) && !step.args.includes('=')) return [step.args.split(/\s+/)[0]!]
  return [...step.args.matchAll(/(\w+)=/g)].map((m) => m[1]!)
}

export interface FindingInput {
  df: Dockerfile
  /** Context files after .dockerignore. */
  context: string[]
  /** The context is a git checkout and .git is not ignored. */
  gitInContext: boolean
}

export function findings({ df, context, gitInContext }: FindingInput): Finding[] {
  const out: Finding[] = []
  const files = new Set(context)
  const last = df.stages.length - 1

  for (const st of df.stages) {
    // Base images.
    const isStage = Boolean(stageRef(df, st.image, st.index))
    if (!isStage && st.image !== 'scratch' && !st.image.includes('@sha256:')) {
      const tag = /:([^/:]+)$/.exec(st.image)?.[1]
      if (!tag || tag === 'latest')
        out.push({
          id: `base:${st.index}`,
          kind: 'base',
          severity: 'medium',
          line: st.line,
          title: `\`${st.image}\` has ${tag ? 'the `latest` tag' : 'no tag'}`,
          detail: 'The image changes under you: one day’s build gets a new major version, and the cache for every step after FROM is lost when it moves.',
          fix: `Name a version, for example \`${st.image.replace(/:latest$/, '')}:<version>\`, or pin a digest with \`@sha256:…\`.`,
        })
    }

    const whole = st.steps.find((s) => (s.instruction === 'COPY' || s.instruction === 'ADD') && !s.flags.from && s.sources?.some(isWholeContext))

    for (const s of st.steps) {
      const cmd = s.instruction === 'RUN' ? s.args : ''
      // The whole context copied before dependencies install.
      if (whole && s.instruction === 'RUN' && s.index > whole.index) {
        const inst = installOf(cmd)
        const wanted = inst ? inst.manifests(files, cmd) : []
        const manifestCopied = st.steps.some((c) => c.index < whole.index && c.instruction === 'COPY' && !c.flags.from && c.sources?.some((x) => wanted.includes(x.replace(/^\.\//, ''))))
        if (inst && !manifestCopied && !s.flags.mount?.includes('type=bind'))
          out.push({
            id: `order:${st.index}:${s.index}`,
            kind: 'order',
            severity: 'high',
            line: s.line,
            title: `${inst.name} install runs after the whole project is copied in`,
            detail: `Line ${whole.line} copies every file, so a change to any source file busts its cache and this install runs again from nothing, though the dependencies did not change.`,
            fix: `Copy only ${inst.manifests(files, cmd).map((m) => `\`${m}\``).join(', ') || 'the dependency manifests'} first, install, then copy the rest.`,
          })
        if (!inst && /\bgo\s+build\b/.test(cmd) && files.has('go.mod') && !st.steps.some((c) => c.index < s.index && /\bgo\s+mod\s+download\b/.test(c.args)))
          out.push({
            id: `order:${st.index}:${s.index}`,
            kind: 'order',
            severity: 'high',
            line: s.line,
            title: '`go build` downloads every module again after any source change',
            detail: `Line ${whole.line} copies every file before modules are downloaded, so the module download is part of the step that rebuilds on every change.`,
            fix: 'Copy `go.mod` and `go.sum`, run `go mod download`, then copy the rest.',
          })
      }
      if (s.instruction === 'RUN') {
        if (/\bapt-get\s+update\b/.test(cmd) && !/\bapt-get\s+(-\S+\s+)*install\b/.test(cmd))
          out.push({
            id: `apt-update:${s.line}`,
            kind: 'apt-update',
            severity: 'medium',
            line: s.line,
            title: '`apt-get update` runs in a layer of its own',
            detail: 'The cached update is reused for months while the install line changes, so a new package is looked up in an old index and fails, or installs an old version.',
            fix: 'Run update and install in the same RUN: `apt-get update && apt-get install -y … && rm -rf /var/lib/apt/lists/*`.',
          })
        if (/\bapt-get\s+(-\S+\s+)*install\b/.test(cmd) && !/\/var\/lib\/apt\/lists/.test(cmd) && !/type=cache/.test(s.flags.mount ?? ''))
          out.push({
            id: `apt-lists:${s.line}`,
            kind: 'apt-lists',
            severity: 'low',
            line: s.line,
            title: 'Package lists stay in the image',
            detail: 'The apt index (tens of MB) is written into this layer and shipped with every image.',
            fix: 'End the same RUN with `rm -rf /var/lib/apt/lists/*`, or use a cache mount.',
          })
        if (/\b(curl|wget)\b[^|;&]*\|\s*(sudo\s+)?(ba|z)?sh\b/.test(cmd))
          out.push({
            id: `pipe-sh:${s.line}`,
            kind: 'pipe-sh',
            severity: 'medium',
            line: s.line,
            title: 'A script from the network is piped into a shell',
            detail: 'Whatever the server returns runs as root in the build, and the cache hides changes to it: the step reruns only when the line changes.',
            fix: 'Download a pinned version, check its checksum, then run it; or install from the distribution’s packages.',
          })
      }
      if (s.instruction === 'ADD' && s.sources) {
        const remote = s.sources.filter(isRemote)
        if (remote.length && !s.flags.checksum)
          out.push({
            id: `add-remote:${s.line}`,
            kind: 'add-remote',
            severity: 'medium',
            line: s.line,
            title: '`ADD` downloads a URL without a checksum',
            detail: 'The file can change on the server and the build takes it without noticing.',
            fix: 'Add `--checksum=sha256:…`, or download with curl and check it in a RUN.',
          })
        else if (!remote.length && !s.sources.some((x) => /\.(tar|tgz|tar\.\w+)$/.test(x)))
          out.push({
            id: `add-local:${s.line}`,
            kind: 'add-local',
            severity: 'low',
            line: s.line,
            title: '`ADD` used for local files',
            detail: '`ADD` also unpacks archives and fetches URLs, so a later change to the source can change what it does.',
            fix: 'Use `COPY` for local files.',
          })
      }
      if (s.instruction === 'ARG' || s.instruction === 'ENV')
        for (const n of names(s))
          if (SECRET_NAME.test(n))
            out.push({
              id: `secret:${s.line}:${n}`,
              kind: 'secret',
              severity: 'high',
              line: s.line,
              title: `\`${n}\` is passed as ${s.instruction === 'ARG' ? 'a build argument' : 'an environment variable'}`,
              detail:
                s.instruction === 'ARG'
                  ? 'Build arguments are recorded in the image history, so anyone who can pull the image can read the value.'
                  : 'ENV values are stored in the image config and visible to anyone who can pull it.',
              fix: `Use a secret mount for the step that needs it: \`RUN --mount=type=secret,id=${n.toLowerCase()} …\`, and pass it with \`--secret\`.`,
            })
    }

    if (whole && st.index === last) {
      const noisy: [string, string][] = []
      if (gitInContext) noisy.push(['.git', 'changes on every commit, so this copy and everything after it rebuild every time'])
      const has = (re: RegExp) => context.some((f) => re.test(f))
      if (has(/^node_modules\//)) noisy.push(['node_modules', 'is the host’s, built for another platform, and large'])
      if (has(/^(dist|build|target|out|\.next)\//)) noisy.push(['build output', 'changes on every local build'])
      if (has(/(^|\/)\.env(\.|$)/)) noisy.push(['.env files', 'put local secrets into the image'])
      if (noisy.length)
        out.push({
          id: `context:${whole.line}`,
          kind: 'context',
          severity: noisy.some(([k]) => k === '.git' || k === '.env files') ? 'high' : 'medium',
          line: whole.line,
          title: `The context sends ${noisy.map(([k]) => k).join(', ')} into this copy`,
          detail: noisy.map(([k, why]) => `${k} ${why}.`).join(' '),
          fix: 'Add them to `.dockerignore`.',
        })
    }
  }

  // The final stage's user.
  const fin = df.stages[last]
  if (fin && fin.image !== 'scratch') {
    const users = fin.steps.filter((s) => s.instruction === 'USER')
    const u = users[users.length - 1]?.args.split(':')[0]
    if (!u || u === 'root' || u === '0')
      out.push({
        id: 'root',
        kind: 'root',
        severity: 'medium',
        line: users[users.length - 1]?.line ?? fin.line,
        title: 'The container runs as root',
        detail: 'A process that is broken into can write anywhere in the container, and with a misconfigured mount, on the host.',
        fix: 'Create a user and switch to it before CMD: `USER 10001` or a named user.',
      })
  }

  return out.sort((a, b) => SEVERITY_ORDER.indexOf(a.severity) - SEVERITY_ORDER.indexOf(b.severity) || a.line - b.line)
}
