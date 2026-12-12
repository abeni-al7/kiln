import { Check, Copy } from 'lucide-react'
import { useMemo } from 'react'
import type { Report } from '@kiln/core'
import { changedLines } from '../lib/diff.ts'
import { Coded } from './Coded.tsx'
import { useCopied } from './useCopied.ts'

function FileView({ name, before, after }: { name: string; before: string; after: string }) {
  const { copied, copy } = useCopied()
  const lines = after.replace(/\n$/, '').split('\n')
  const changed = useMemo(() => changedLines(before, after), [before, after])
  return (
    <div className="file">
      <div className="file-head">
        <h3 className="mono">{name}</h3>
        <button type="button" className="btn btn-quiet" onClick={() => copy(after)}>
          {copied ? <Check size={16} aria-hidden="true" /> : <Copy size={16} aria-hidden="true" />}
          {copied ? 'Copied' : `Copy ${name}`}
        </button>
      </div>
      <div className="code-scroll">
        <table className="code-lines">
          <caption className="visually-hidden">{name}, corrected lines marked</caption>
          <tbody>
            {lines.map((line, i) => (
              <tr key={i} className={changed[i] ? 'is-changed' : ''}>
                <td className="ln mono">{i + 1}</td>
                <td className="chg">{changed[i] ? <span className="chg-word">new</span> : ''}</td>
                <td className="src mono">{line || ' '}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

export function Suggested({ report }: { report: Report }) {
  const s = report.suggestion
  if (!s.changes.length) return null
  return (
    <section className="panel" id="suggested" aria-labelledby="suggested-h">
      <h2 id="suggested-h" className="panel-title">
        The corrected prep list
      </h2>
      <ul className="changes">
        {s.changes.map((c) => (
          <li key={c}>
            <Coded text={c} />
          </li>
        ))}
      </ul>
      <div className="files">
        <FileView name="Dockerfile" before={report.inputs.dockerfile} after={s.dockerfile} />
        {s.dockerignore !== report.inputs.dockerignore && <FileView name=".dockerignore" before={report.inputs.dockerignore} after={s.dockerignore} />}
      </div>
    </section>
  )
}
