import type { Build, Report, Side } from '@kiln/core'

/** One build as a kitchen ticket: line items held (cached) or fired (rebuilt), stage by stage. */
function Ticket({ title, side, order, corrected, seq }: { title: string; side: Side; order: string[]; corrected?: Set<string>; seq: string }) {
  const b: Build = side.build
  const stamped = b.firstMiss
  return (
    <article className={`ticket${corrected ? ' is-corrected' : ''}`} aria-label={`${title}: about ${b.seconds} seconds fired`}>
      <header className="ticket-head">
        <span className="ticket-seq mono">{seq}</span>
        <h3>{title}</h3>
        <p className="ticket-order mono">
          Order: {order.length ? (order.length > 2 ? `${order.slice(0, 2).join(', ')} +${order.length - 2}` : order.join(', ')) : 'no change'}
        </p>
      </header>
      {b.stages.map((st) => {
        const stage = side.df.stages[st.stage]!
        return (
          <section key={st.stage} className={`ticket-stage${st.needed ? '' : ' is-skipped'}`} aria-label={`Stage ${stage.name ?? st.stage}`}>
            <p className="tear mono">
              <span>
                FROM {stage.image}
                {stage.name ? ` AS ${stage.name}` : ''}
              </span>
              {!st.needed && <span>not on this order</span>}
            </p>
            <ol className="items">
              {st.steps.map((r) => {
                const fired = r.status === 'rebuilt'
                const moved = corrected?.has(r.step.text)
                return (
                  <li key={r.step.line} className={`item is-${r.status}${moved ? ' is-moved' : ''}`}>
                    <span className="item-line mono">{r.step.line}</span>
                    <span className="item-text mono">{r.step.text}</span>
                    <span className="item-state mono">{r.status === 'skipped' ? '' : fired ? (r.seconds ? `fire ${r.seconds}s` : 'fire') : 'held'}</span>
                    {r === stamped && (
                      <span className="stamp">
                        Prep lost here: <span className="mono">{r.reason}</span>
                      </span>
                    )}
                    {moved && <span className="pencil">corrected</span>}
                  </li>
                )
              })}
            </ol>
          </section>
        )
      })}
      <footer className="ticket-foot">
        <span>Fire time</span>
        <span className="mono">
          ~{b.seconds}s <span className="of">of {b.cold}s</span>
        </span>
      </footer>
    </article>
  )
}

export function Rail({ report }: { report: Report }) {
  const changedSteps = new Set(
    report.suggestion.side.df.stages.flatMap((s) => s.steps.map((x) => x.text)).filter((t) => !report.current.df.stages.some((s) => s.steps.some((x) => x.text === t))),
  )
  const same = report.suggestion.changes.length === 0
  return (
    <section className="panel" id="rail" aria-labelledby="rail-h">
      <h2 id="rail-h" className="panel-title">
        The rail
      </h2>
      <p className="panel-intro">Each ticket is one build of this change. Held steps come from the cache; fired steps run again, with the seconds they roughly take. The stamp marks the step where the cache was lost.</p>
      <div className={`rail${same ? ' is-single' : ''}`}>
        <Ticket title="This Dockerfile" side={report.current} order={report.changed} seq="No. 1" />
        {!same && <Ticket title="Corrected" side={report.suggestion.side} order={report.changed} corrected={changedSteps} seq="No. 2" />}
      </div>
      {same && <p className="panel-intro rail-note">Nothing to correct: the same order fires the same steps with any reordering Kiln knows.</p>}
    </section>
  )
}
