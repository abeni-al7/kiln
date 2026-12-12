// Replays one build after a change, step by step, with BuildKit's cache rules:
// - a stage the target does not need is skipped;
// - a step is reused when its instruction is the same and, for COPY/ADD, no copied file changed;
// - after the first step that misses, every later step in the stage misses;
// - a stage built FROM another stage, or a COPY --from it, misses when that stage rebuilt.

import { matching, ignored, isRemote, type Ignore } from './context.ts'
import { stageRef, type Dockerfile, type Step } from './dockerfile.ts'
import { cost } from './timing.ts'

export interface StepRun {
  step: Step
  status: 'cached' | 'rebuilt' | 'skipped'
  /** Why it rebuilt: the change that busted it, or the step above it that did. */
  reason?: string
  /** For a COPY that busted the cache: the changed files it copies. */
  changed?: string[]
  /** For a COPY: how many context files it copies. */
  copies?: number
  seconds: number
  basis: string
  estimated: boolean
}

export interface StageRun {
  stage: number
  needed: boolean
  rebuilt: boolean
  steps: StepRun[]
}

export interface Build {
  stages: StageRun[]
  /** Estimated seconds of work in rebuilt steps. */
  seconds: number
  /** Estimated seconds the whole build costs with no cache. */
  cold: number
  /** The first step that missed, per needed stage. */
  firstMiss?: StepRun
}

export interface BuildInput {
  df: Dockerfile
  /** Context files after .dockerignore. */
  context: string[]
  changed: Set<string>
  target?: number
}

/** The context the builder receives: listed files not excluded by .dockerignore. */
export function contextFiles(files: string[], rules: Ignore[]): string[] {
  return files.filter((f) => !ignored(rules, f))
}

function neededStages(df: Dockerfile, target: number): Set<number> {
  const need = new Set<number>()
  const visit = (i: number) => {
    if (need.has(i)) return
    need.add(i)
    const st = df.stages[i]!
    const base = stageRef(df, st.image, i)
    if (base) visit(base.index)
    for (const s of st.steps) {
      const from = s.flags.from
      if (from) {
        const dep = stageRef(df, from, i)
        if (dep) visit(dep.index)
      }
      const mount = /(?:^|,)from=([^,\s]+)/.exec(s.flags.mount ?? '')
      if (mount) {
        const dep = stageRef(df, mount[1]!, i)
        if (dep) visit(dep.index)
      }
    }
  }
  visit(target)
  return need
}

const list = (xs: string[]) => (xs.length > 3 ? `${xs.slice(0, 3).join(', ')} and ${xs.length - 3} more` : xs.join(', '))

export function replay({ df, context, changed, target }: BuildInput): Build {
  const t = target ?? df.stages.length - 1
  const need = df.stages.length ? neededStages(df, t) : new Set<number>()
  const runs: StageRun[] = []
  let seconds = 0
  let cold = 0
  let firstMiss: StepRun | undefined
  for (const st of df.stages) {
    const needed = need.has(st.index)
    const base = stageRef(df, st.image, st.index)
    let busted: string | undefined = base && runs[base.index]?.rebuilt ? `its base stage ${base.name ?? base.index} rebuilt` : undefined
    const steps: StepRun[] = []
    for (const step of st.steps) {
      let copies: number | undefined
      let changedHere: string[] | undefined
      let reason: string | undefined
      if ((step.instruction === 'COPY' || step.instruction === 'ADD') && step.sources) {
        const from = step.flags.from
        if (from) {
          const dep = stageRef(df, from, st.index)
          if (dep && runs[dep.index]?.rebuilt) reason = `stage ${dep.name ?? dep.index} rebuilt`
        } else {
          const files = step.sources.filter((s) => !isRemote(s)).flatMap((s) => matching(context, s))
          copies = new Set(files).size
          changedHere = [...new Set(files.filter((f) => changed.has(f)))]
          if (changedHere.length) reason = `copies ${list(changedHere)}`
        }
      }
      const mount = /(?:^|,)from=([^,\s]+)/.exec(step.flags.mount ?? '')
      if (mount && step.instruction === 'RUN') {
        const dep = stageRef(df, mount[1]!, st.index)
        if (dep && runs[dep.index]?.rebuilt) reason = `mounts stage ${dep.name ?? dep.index}, which rebuilt`
      }
      const modulesReady = st.steps.some((x) => x.index < step.index && /\bgo\s+mod\s+download\b/.test(x.args))
      const c = cost(step, copies, modulesReady)
      if (needed) cold += c.seconds
      let status: StepRun['status'] = 'cached'
      if (!needed) status = 'skipped'
      else if (busted) {
        status = 'rebuilt'
        reason = busted
      } else if (reason) status = 'rebuilt'
      const run: StepRun = { step, status, seconds: c.seconds, basis: c.basis, estimated: c.estimated }
      if (status === 'rebuilt') {
        run.reason = reason
        if (changedHere?.length && !busted) run.changed = changedHere
        seconds += c.seconds
        if (!busted) {
          busted = `line ${step.line} above it rebuilt`
          if (!firstMiss) firstMiss = run
        }
      }
      if (copies !== undefined) run.copies = copies
      steps.push(run)
    }
    runs.push({ stage: st.index, needed, rebuilt: needed && (steps.some((s) => s.status === 'rebuilt') || Boolean(base && runs[base.index]?.rebuilt)), steps })
  }
  return { stages: runs, seconds, cold, firstMiss }
}
