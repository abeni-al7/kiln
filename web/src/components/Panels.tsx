import { Check, Copy, Link2 } from 'lucide-react'
import { useEffect, useId, useRef, useState } from 'react'
import { toFragment, type Inputs, type Report } from '@kiln/core'
import { buildPrompt, citations } from '../lib/explain.ts'
import { GeminiError, generate, loadKey, saveKey } from '../lib/gemini.ts'
import { useCopied } from './useCopied.ts'

export function SharePanel({ inputs }: { inputs: Inputs }) {
  const [link, setLink] = useState('')
  const [error, setError] = useState('')
  const { copied, copy } = useCopied()
  useEffect(() => setLink(''), [inputs])
  const make = async () => {
    setError('')
    try {
      setLink(`${location.origin}/#${await toFragment(inputs)}`)
    } catch (e) {
      setError((e as Error).message)
    }
  }
  return (
    <div className="tab-body">
      <p>A link carries the four inputs themselves, compressed into the part of the address after the #. Browsers never send that part to a server, so the Dockerfile and file list go only to whoever opens the link.</p>
      {link ? (
        <div className="inline-row">
          <input className="mono-input" readOnly value={link} aria-label="Shared link" onFocus={(e) => e.currentTarget.select()} />
          <button type="button" className="btn btn-ink" onClick={() => copy(link)}>
            {copied ? <Check size={16} aria-hidden="true" /> : <Copy size={16} aria-hidden="true" />}
            {copied ? 'Copied' : 'Copy link'}
          </button>
        </div>
      ) : (
        <button type="button" className="btn btn-ink" onClick={make}>
          <Link2 size={16} aria-hidden="true" /> Make a link
        </button>
      )}
      {error && (
        <p className="form-error" role="alert">
          {error}
        </p>
      )}
    </div>
  )
}

export function ExplainPanel({ report, onFinding }: { report: Report; onFinding: (n: number) => void }) {
  const id = useId()
  const initial = loadKey()
  const [key, setKey] = useState(initial.key)
  const [remember, setRemember] = useState(initial.remembered)
  const [text, setText] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const abort = useRef<AbortController | null>(null)
  const count = report.findings.length
  useEffect(() => () => abort.current?.abort(), [])
  useEffect(() => {
    abort.current?.abort()
    setText('')
    setError('')
  }, [report])

  const run = async () => {
    saveKey(key.trim(), remember)
    abort.current?.abort()
    const ctl = new AbortController()
    abort.current = ctl
    setBusy(true)
    setError('')
    setText('')
    try {
      await generate(key.trim(), buildPrompt(report), setText, ctl.signal)
    } catch (e) {
      if ((e as Error).name === 'AbortError') return
      setError(e instanceof GeminiError ? e.message : 'Gemini could not answer. Try again.')
    } finally {
      if (abort.current === ctl) setBusy(false)
    }
  }

  const cited = citations(text, count)
  return (
    <div className="tab-body">
      <p>Gemini explains the result in plain words, with your own key. It gets the Dockerfile steps, which ones rebuilt and the findings. The file list is never sent.</p>
      <label htmlFor={`${id}-k`} className="field-label">
        Gemini API key
      </label>
      <input id={`${id}-k`} className="text-input" type="password" autoComplete="off" spellCheck={false} value={key} onChange={(e) => setKey(e.target.value)} placeholder="Paste a key from Google AI Studio" />
      <label className="check">
        <input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} />
        Remember the key on this device
      </label>
      <button type="button" className="btn btn-ink" onClick={run} disabled={busy || !key.trim()}>
        {busy ? 'Explaining' : 'Explain this build'}
      </button>
      {error && (
        <p className="form-error" role="alert">
          {error}
        </p>
      )}
      {text && (
        <div className="answer" aria-live="polite">
          {text.split(/\n{2,}/).map((para, i) => (
            <p key={i}>{linkFindings(para, count, onFinding)}</p>
          ))}
          {!busy && (
            <p className="cites">
              {cited.known.length ? `Cites ${cited.known.map((n) => `F${n}`).join(', ')}.` : 'Cites no findings.'}
              {cited.unknown.length > 0 && <strong> Also cites {cited.unknown.map((n) => `F${n}`).join(', ')}, which do not exist: read those lines with care.</strong>}
            </p>
          )}
        </div>
      )}
    </div>
  )
}

function linkFindings(text: string, count: number, onFinding: (n: number) => void) {
  return text.split(/(\[?F\d{1,3}\]?)/g).map((p, i) => {
    const m = /^\[?F(\d{1,3})\]?$/.exec(p)
    if (!m) return p
    const n = Number(m[1])
    return n >= 1 && n <= count ? (
      <button key={i} type="button" className="cite" onClick={() => onFinding(n)}>
        F{n}
      </button>
    ) : (
      <span key={i} className="cite cite-bad">
        F{n}
      </span>
    )
  })
}
