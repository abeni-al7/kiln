import { VERDICT_TEXT, type Report } from '@kiln/core'
import { Coded } from './Coded.tsx'

const SEVERITY_WORD = { high: 'High', medium: 'Medium', low: 'Low' } as const

export function VerdictBand({ report }: { report: Report }) {
  const v = VERDICT_TEXT[report.verdict]
  const fired = report.current.build.stages.reduce((n, s) => n + s.steps.filter((x) => x.status === 'rebuilt').length, 0)
  const facts: [string, string, boolean][] = [
    ['Fire time now', `~${report.current.build.seconds}s`, report.saved > 0],
    ['With the corrections', report.suggestion.changes.length ? `~${report.suggestion.side.build.seconds}s` : 'nothing to change', false],
    ['Steps fired', String(fired), false],
    ['Whole build, no cache', `~${report.current.build.cold}s`, false],
  ]
  return (
    <section className={`panel verdict is-${report.verdict}`} aria-labelledby="verdict-h">
      <div className="verdict-text">
        <h2 id="verdict-h">{v.title}</h2>
        <p>{v.line}</p>
      </div>
      <dl className="verdict-facts">
        {facts.map(([k, n, hot]) => (
          <div key={k}>
            <dt>{k}</dt>
            <dd className={`mono${hot ? ' is-hot' : ''}`}>{n}</dd>
          </div>
        ))}
      </dl>
    </section>
  )
}

export function Findings({ report, lit }: { report: Report; lit: number | null }) {
  const findings = report.findings
  return (
    <section className="panel" id="findings" aria-labelledby="findings-h">
      <h2 id="findings-h" className="panel-title">
        Findings <span className="count">{findings.length}</span>
      </h2>
      {findings.length === 0 ? (
        <p className="panel-intro">Nothing to flag: dependencies install before the code is copied, the context is clean, and the image runs as its own user.</p>
      ) : (
        <ol className="findings">
          {findings.map((f, i) => (
            <li key={f.id} id={`finding-${i + 1}`} className={lit === i + 1 ? 'is-lit' : ''}>
              <p className="finding-head">
                <span className="finding-n mono">F{i + 1}</span>
                <span className={`sev sev-${f.severity}`}>{SEVERITY_WORD[f.severity]}</span>
                <strong>
                  <Coded text={f.title} />
                </strong>
              </p>
              <p className="finding-where">
                Dockerfile, <span className="mono">line {f.line}</span>
              </p>
              <p>
                <Coded text={f.detail} />
              </p>
              <p className="fix">
                <strong>Fix</strong> <Coded text={f.fix} />
              </p>
            </li>
          ))}
        </ol>
      )}
    </section>
  )
}
