import { describe, expect, it } from 'vitest'
import { EXAMPLES, analyze, fromFragment, globToRegExp, ignored, parseDockerfile, parseIgnore, replay, toFragment, type Inputs } from '../src/index.ts'

const ex = (id: string) => EXAMPLES.find((e) => e.id === id)!.inputs

describe('reading a Dockerfile', () => {
  it('joins continuations, skips comments inside them, and reads flags and both COPY forms', () => {
    const df = parseDockerfile(`FROM alpine:3.20 AS base
RUN apk add --no-cache \\
# a comment in the middle
    curl git
COPY --chown=app:app ["a b.txt", "c.txt", "/dst/"]
COPY --from=base /etc/os-release /x
`)
    const [run, json, from] = df.stages[0]!.steps
    expect(run!.args).toBe('apk add --no-cache  curl git')
    expect(run!.line).toBe(2)
    expect(run!.end).toBe(4)
    expect(json!.sources).toEqual(['a b.txt', 'c.txt'])
    expect(json!.flags.chown).toBe('app:app')
    expect(from!.flags.from).toBe('base')
  })

  it('reads a heredoc body into the step and a kiln comment as seconds', () => {
    const df = parseDockerfile(['FROM debian:12', '# kiln: 90s', 'RUN <<EOF', 'apt-get update', 'apt-get install -y curl', 'EOF', 'CMD ["sh"]', ''].join('\n'))
    const [run, cmd] = df.stages[0]!.steps
    expect(run!.seconds).toBe(90)
    expect(run!.args).toContain('apt-get install -y curl')
    expect(cmd!.line).toBe(7)
  })

  it('reports lines it cannot read', () => {
    expect(parseDockerfile('RUN echo hi\n').problems[0]!.message).toMatch(/before the first FROM/)
    expect(parseDockerfile('FROM x:1\nRUNN echo\n').problems[0]!.line).toBe(2)
  })
})

describe('.dockerignore', () => {
  it('follows Docker’s rules: directories cover their contents, ** spans folders, last match wins', () => {
    const rules = parseIgnore('node_modules\n**/*.log\n*.md\n!README.md\n/dist/\n')
    expect(ignored(rules, 'node_modules/pg/index.js')).toBe(true)
    expect(ignored(rules, 'logs/deep/app.log')).toBe(true)
    expect(ignored(rules, 'CHANGELOG.md')).toBe(true)
    expect(ignored(rules, 'README.md')).toBe(false)
    expect(ignored(rules, 'dist/a.js')).toBe(true)
    expect(ignored(rules, 'src/dist.ts')).toBe(false)
    expect(globToRegExp('src/*.ts').test('src/a/b.ts')).toBe(false)
  })
})

describe('replaying a build', () => {
  it('rebuilds from the first COPY that copies a changed file, and only stages the target needs', () => {
    const df = parseDockerfile(`FROM node:22 AS deps
COPY package.json ./
RUN npm ci
FROM node:22 AS docs
COPY docs ./docs
RUN npm run build
FROM node:22
COPY --from=deps /node_modules ./node_modules
COPY src ./src
CMD ["node", "src/a.js"]
`)
    const context = ['package.json', 'src/a.js', 'docs/x.md']
    const b = replay({ df, context, changed: new Set(['src/a.js']) })
    expect(b.stages[1]!.needed).toBe(false)
    expect(b.stages[0]!.steps.map((s) => s.status)).toEqual(['cached', 'cached'])
    expect(b.stages[2]!.steps.map((s) => s.status)).toEqual(['cached', 'rebuilt', 'rebuilt'])
    expect(b.firstMiss!.step.line).toBe(9)

    const lock = replay({ df, context, changed: new Set(['package.json']) })
    expect(lock.stages[2]!.steps[0]!.reason).toBe('stage deps rebuilt')
  })

  it('treats .git as changed on every commit unless it is ignored', () => {
    const node = analyze(ex('node'))
    expect(node.verdict).toBe('busted')
    expect(node.current.build.firstMiss!.changed).toContain('.git/HEAD')
    const readme = analyze({ ...ex('node'), changed: 'README.md' })
    expect(readme.current.build.seconds).toBeGreaterThan(60)
  })
})

describe('findings and the suggestion', () => {
  it('finds the order, context, secret, tag, root and apt problems in the Node example', () => {
    const kinds = analyze(ex('node')).findings.map((f) => f.kind)
    expect(kinds).toEqual(expect.arrayContaining(['context', 'order', 'secret', 'base', 'root', 'apt-update', 'apt-lists']))
  })

  it('moves the manifests and npm ci above the copy and keeps the build after it', () => {
    const r = analyze(ex('node'))
    const lines = r.suggestion.dockerfile.split('\n')
    const at = (s: string) => lines.findIndex((l) => l.startsWith(s))
    expect(at('COPY package.json package-lock.json ./')).toBeLessThan(at('COPY . .'))
    expect(at('RUN npm ci')).toBeLessThan(at('COPY . .'))
    expect(at('RUN npm run build')).toBeGreaterThan(at('COPY . .'))
    expect(r.suggestion.dockerignore).toContain('.git\n')
    expect(r.suggestion.side.build.seconds).toBeLessThan(r.current.build.seconds - 40)
    // The suggestion is itself a clean Dockerfile with nothing left to reorder.
    const again = analyze({ ...ex('node'), dockerfile: r.suggestion.dockerfile, dockerignore: r.suggestion.dockerignore })
    expect(again.findings.map((f) => f.kind)).not.toContain('order')
    expect(again.findings.map((f) => f.kind)).not.toContain('context')
    expect(again.current.df.problems).toEqual([])
  })

  it('adds go mod download for Go, and leaves the good Python example alone', () => {
    expect(analyze(ex('go')).suggestion.dockerfile).toContain('COPY go.mod go.sum ./\nRUN go mod download\nCOPY . .')
    const py = analyze(ex('python'))
    expect(py.findings).toEqual([])
    expect(py.suggestion.changes).toEqual([])
    expect(py.verdict).toBe('fine')
  })
})

describe('share', () => {
  it('round-trips the inputs through the fragment and refuses tampered ones', async () => {
    const inputs: Inputs = ex('go')
    expect(await fromFragment('#' + (await toFragment(inputs)))).toEqual(inputs)
    expect(await fromFragment('#k=AAAA')).toBeNull()
  })
})
