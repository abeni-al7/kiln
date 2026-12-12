import { ChevronDown, FileText, Link2, MessageSquareText } from 'lucide-react'
import { useCallback, useDeferredValue, useEffect, useMemo, useRef, useState } from 'react'
import { EXAMPLES, analyze, fromFragment, type Inputs } from '@kiln/core'
import { ChangePanel, DockerfilePanel, FilesPanel } from './components/Inputs.tsx'
import { ExplainPanel, SharePanel } from './components/Panels.tsx'
import { Suggested } from './components/Suggested.tsx'
import { Rail } from './components/Ticket.tsx'
import { Findings, VerdictBand } from './components/Verdict.tsx'

const FIRST = EXAMPLES[0]!
const EMPTY: Inputs = { dockerfile: '', dockerignore: '', files: '', changed: '', git: true }

function exampleFromUrl(): string | null {
  const id = new URLSearchParams(location.search).get('e')
  return EXAMPLES.some((e) => e.id === id) ? id : null
}

export function App() {
  const shared = location.hash.startsWith('#k=')
  const startId = exampleFromUrl() ?? (shared ? null : FIRST.id)
  const [inputs, setInputs] = useState<Inputs>(EXAMPLES.find((e) => e.id === startId)?.inputs ?? EMPTY)
  const [exampleId, setExampleId] = useState<string | null>(startId)
  const [lit, setLit] = useState<number | null>(null)
  const [tab, setTab] = useState<'share' | 'explain'>('share')
  const [menu, setMenu] = useState(false)
  const [loadError, setLoadError] = useState('')
  const tabsRef = useRef<HTMLElement>(null)

  const deferred = useDeferredValue(inputs)
  const report = useMemo(() => analyze(deferred), [deferred])

  useEffect(() => {
    if (!shared) return
    void fromFragment(location.hash).then((v) => (v === null ? setLoadError('This link could not be read. It may have been cut short when it was copied.') : setInputs(v)))
  }, [shared])

  useEffect(() => {
    if (!menu) return
    const close = (e: MouseEvent) => !(e.target as Element).closest('.menu-wrap') && setMenu(false)
    document.addEventListener('click', close)
    return () => document.removeEventListener('click', close)
  }, [menu])

  const change = (patch: Partial<Inputs>) => {
    setInputs((v) => ({ ...v, ...patch }))
    setExampleId(null)
    setLit(null)
  }

  const openExample = (id: string) => {
    setInputs(EXAMPLES.find((x) => x.id === id)!.inputs)
    setExampleId(id)
    setLit(null)
    setMenu(false)
    history.replaceState(null, '', `/?e=${id}`)
  }

  const cite = useCallback((n: number) => {
    setLit(n)
    document.getElementById(`finding-${n}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' })
  }, [])

  const openTab = (t: 'share' | 'explain') => {
    setTab(t)
    tabsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  const example = EXAMPLES.find((e) => e.id === exampleId)
  const has = report.current.df.stages.length > 0

  return (
    <div className="app">
      <header className="topbar">
        <a className="wordmark" href="/" aria-label="Kiln home">
          <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true">
            <path d="M3 21V9l9-6 9 6v12z" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="miter" />
            <path d="M8 21v-6h8v6" fill="none" stroke="currentColor" strokeWidth="1.8" />
          </svg>
          Kiln
        </a>
        <p className="tagline">See which Docker layers one change rebuilds</p>
        <nav className="topbar-actions" aria-label="Page actions">
          <div className="menu-wrap">
            <button type="button" className="btn btn-bar" aria-expanded={menu} aria-haspopup="true" onClick={() => setMenu((m) => !m)}>
              Examples <ChevronDown size={16} aria-hidden="true" />
            </button>
            {menu && (
              <ul className="menu" onKeyDown={(e) => e.key === 'Escape' && setMenu(false)}>
                {EXAMPLES.map((e) => (
                  <li key={e.id}>
                    <button type="button" onClick={() => openExample(e.id)} autoFocus={e.id === FIRST.id}>
                      <strong>{e.title}</strong>
                      <span>{e.story}</span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
          <button type="button" className="btn btn-bar" onClick={() => openTab('share')} disabled={!has}>
            <Link2 size={16} aria-hidden="true" /> Share
          </button>
          <button type="button" className="btn btn-bar" onClick={() => openTab('explain')} disabled={!has}>
            <MessageSquareText size={16} aria-hidden="true" /> Explain
          </button>
        </nav>
      </header>

      <main className="work">
        {loadError && (
          <p className="form-error page-error" role="alert">
            {loadError}
          </p>
        )}
        <div className="col-left">
          <DockerfilePanel inputs={inputs} report={report} onChange={change} />
          {example && (
            <p className="example-story">
              <FileText size={14} aria-hidden="true" /> Example with a made-up project: {example.story}
            </p>
          )}
          <ChangePanel inputs={inputs} report={report} onChange={change} />
          <FilesPanel inputs={inputs} report={report} onChange={change} />
          {has && (
            <section className="panel tabs" ref={tabsRef} aria-label="Share and explain">
              <div className="tablist" role="tablist">
                <button type="button" role="tab" aria-selected={tab === 'share'} className={tab === 'share' ? 'is-on' : ''} onClick={() => setTab('share')}>
                  Share
                </button>
                <button type="button" role="tab" aria-selected={tab === 'explain'} className={tab === 'explain' ? 'is-on' : ''} onClick={() => setTab('explain')}>
                  Explain
                </button>
              </div>
              {tab === 'share' ? <SharePanel inputs={deferred} /> : <ExplainPanel report={report} onFinding={cite} />}
            </section>
          )}
        </div>
        <div className="col-right">
          {!has ? (
            <section className="panel empty-state">
              <h2>Paste a Dockerfile to see what one change rebuilds</h2>
              <p>Add the Dockerfile, the project’s files from <code>git ls-files</code> and the files a commit changes, or open one of the examples.</p>
            </section>
          ) : (
            <>
              <VerdictBand report={report} />
              <Rail report={report} />
              <Findings report={report} lit={lit} />
              <Suggested report={report} />
            </>
          )}
        </div>
      </main>
      <footer className="footer">
        <p>Kiln replays BuildKit’s cache rules on your files: which steps are reused, the first one that is not and why, and everything after it. Seconds are estimates from what each step runs, to compare two builds of the same change. Nothing leaves this tab unless you share or explain.</p>
      </footer>
    </div>
  )
}
