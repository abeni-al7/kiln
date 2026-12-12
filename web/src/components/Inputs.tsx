import { presets, type Inputs, type Report } from '@kiln/core'

type Set = (patch: Partial<Inputs>) => void

export function DockerfilePanel({ inputs, report, onChange }: { inputs: Inputs; report: Report; onChange: Set }) {
  const problems = report.current.df.problems
  return (
    <section className="panel p-df" aria-labelledby="df-h">
      <h2 id="df-h" className="panel-title">
        Dockerfile
      </h2>
      <div className="panel-body">
        <label className="visually-hidden" htmlFor="df-input">
          Dockerfile
        </label>
        <textarea id="df-input" className="code-input df-input" spellCheck={false} autoCapitalize="off" autoCorrect="off" wrap="off" value={inputs.dockerfile} onChange={(e) => onChange({ dockerfile: e.target.value })} placeholder={'FROM node:22\nWORKDIR /app\nCOPY . .\nRUN npm ci'} />
        <p className="hint">
          A <code># kiln: 90s</code> line above a step replaces its estimate with your own timing.
        </p>
        {problems.length > 0 && (
          <ul className="problems" aria-label="Lines Kiln could not read">
            {problems.slice(0, 6).map((p, i) => (
              <li key={i}>
                <span className="mono">line {p.line}</span> {p.message}
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  )
}

export function ChangePanel({ inputs, report, onChange }: { inputs: Inputs; report: Report; onChange: Set }) {
  const quick = presets(inputs.files)
  return (
    <section className="panel p-change" aria-labelledby="change-h">
      <h2 id="change-h" className="panel-title">
        The order
      </h2>
      <div className="panel-body">
        <div className="field">
          <label className="field-label" htmlFor="changed-input">
            Files this commit changes
          </label>
          <div className="presets" role="group" aria-label="Ready-made changes">
            {quick.map((p) => (
              <button key={p.id} type="button" className={`chip${inputs.changed.trim() === p.changed ? ' is-on' : ''}`} aria-pressed={inputs.changed.trim() === p.changed} onClick={() => onChange({ changed: p.changed + '\n' })}>
                {p.label}
              </button>
            ))}
          </div>
          <textarea id="changed-input" className="code-input small-input" spellCheck={false} wrap="off" value={inputs.changed} onChange={(e) => onChange({ changed: e.target.value })} placeholder="src/routes/orders.ts" aria-describedby="changed-hint" />
          <p id="changed-hint" className="hint">
            One path per line, as <code>git diff --name-only</code> prints them.
            {report.unknownChanged.length > 0 && (
              <>
                {' '}
                Not in the file list, so nothing copies {report.unknownChanged.length === 1 ? 'it' : 'them'}: <span className="mono">{report.unknownChanged.slice(0, 3).join(', ')}</span>.
              </>
            )}
          </p>
        </div>
      </div>
    </section>
  )
}

export function FilesPanel({ inputs, report, onChange }: { inputs: Inputs; report: Report; onChange: Set }) {
  const sent = report.current.context.length - (inputs.git && report.gitInContext ? 4 : 0)
  return (
    <section className="panel p-files" aria-labelledby="files-h">
      <h2 id="files-h" className="panel-title">
        The build context
      </h2>
      <div className="panel-body">
        <div className="field">
          <label className="field-label" htmlFor="files-input">
            Project files
          </label>
          <textarea id="files-input" className="code-input files-input" spellCheck={false} wrap="off" value={inputs.files} onChange={(e) => onChange({ files: e.target.value })} placeholder={'package.json\nsrc/server.ts'} aria-describedby="files-hint" />
          <p id="files-hint" className="hint">
            The output of <code>git ls-files</code>, plus anything untracked that sits in the folder (<code>node_modules</code>, <code>dist</code>, <code>.env</code>). {report.listed.length} listed, {sent} sent to the builder.
          </p>
        </div>
        <div className="field">
          <label className="field-label" htmlFor="ignore-input">
            .dockerignore
          </label>
          <textarea id="ignore-input" className="code-input small-input" spellCheck={false} wrap="off" value={inputs.dockerignore} onChange={(e) => onChange({ dockerignore: e.target.value })} placeholder="Empty: everything in the folder is sent" />
        </div>
        <label className="check">
          <input type="checkbox" checked={inputs.git} onChange={(e) => onChange({ git: e.target.checked })} />
          <span>
            The folder is a git checkout, so <code>.git</code> is in it and changes on every commit
          </span>
        </label>
      </div>
    </section>
  )
}
