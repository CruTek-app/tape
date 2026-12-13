// Tape: a slim row above the prompt. It reads the session's own figures and draws
// them. It calls no model, opens no connection, and reads or writes no file.

import { atom, read, update } from 'claude-code'
import type { EngineInterface, Register } from 'claude-code'

import type { TapeResumed, TapeSnap } from '../types'
import { drawApp } from './draw-app'
import { drawTerminal } from './draw-terminal'
import { brief, marksFrom, plain, viewOf } from './facts'

const LOOK_EVERY = 15_000

const snapAtom = atom({ plugin: 'tape', key: 'snap' } as const, null, { shape: 'snap-1' })
const resumedAtom = atom({ plugin: 'tape', key: 'resumed' } as const, null, { shape: 'resumed-1' })
const openAtom = atom({ plugin: 'tape', key: 'isOpen' } as const, false)
const beatAtom = atom({ plugin: 'tape', key: 'beat' } as const, 0)

const numberOr = (value: unknown): number | null => (typeof value === 'number' && Number.isFinite(value) ? value : null)

async function snapOf($: EngineInterface, before: TapeSnap | null): Promise<TapeSnap> {
  // The plain call: the status line's figures. It costs nothing and sends nothing.
  const usage = await $.session.usage()
  const model = await $.session.model().catch(() => null)
  const cache = usage.promptCache
  const expiresAt = numberOr(cache?.expiresAt)
  const isSameCache = before?.cache != null && before.cache.expiresAt === expiresAt

  return {
    tokens: numberOr(usage.context?.tokens),
    resend: numberOr(cache?.recacheTokens),
    window: numberOr(usage.context?.window),
    limits: (usage.rateLimits ?? []).flatMap(one => {
      const resetsAt = one.resetsAt === undefined ? NaN : Date.parse(one.resetsAt)

      return numberOr(one.percentUsed) === null
        ? []
        : [{ kind: one.kind, used: one.percentUsed, resetsAt: numberOr(resetsAt) }]
    }),
    // The main conversation's cache alone: a subagent has its own and moves nothing here.
    cache:
      cache === undefined
        ? null
        : { isWarm: cache.isWarm, expiresAt, ttl: cache.ttl, model: isSameCache ? (before?.cache?.model ?? model) : model },
    model,
  }
}

let marks = marksFrom({})
let timer: { cancel: () => void } | null = null
let lastWords = ''

/** Reads the figures again and redraws only if a word on the tape changed. */
async function look($: EngineInterface): Promise<void> {
  try {
    const before = await read($, snapAtom)
    const snap = await snapOf($, before)

    if (JSON.stringify(snap) !== JSON.stringify(before)) {
      await update($, snapAtom, () => snap)
    }
    if ((snap.tokens !== null || snap.cache !== null) && (await read($, resumedAtom)) !== null) {
      await update($, resumedAtom, () => null)
    }
    const words = plain(viewOf(snap, await read($, resumedAtom), await $.clock.now(), marks))

    if (words !== lastWords) {
      lastWords = words
      await update($, beatAtom, beat => beat + 1)
    }
  } catch {
    // A look that fails leaves the tape as it was; the next one tries again.
  }
}

function start($: EngineInterface): void {
  timer ??= $.clock.every(LOOK_EVERY, () => void look($))
}

export const register: Register = (on, options) => {
  marks = marksFrom(options)

  on('session.start', async ($, e, next) => {
    start($)
    await look($)
    try {
      await $.command.register({ name: 'tape', description: 'Open or fold the tape. On a phone: your numbers in words, or /tape more', immediate: true })
    } catch (error) {
      // Another command may hold the name. The Show button still works.
      $.ui.log(`tape: /tape is not available: ${String(error)}`)
    }

    return next(e)
  })

  // A resumed chat says how big it was and how long ago it last answered.
  on('classic.SessionStart', async ($, e, next) => {
    try {
      const ago = numberOr(e.seconds_since_last_response)
      const now = await $.clock.now()
      const resumed: TapeResumed | null =
        e.source === 'resume' || e.source === 'fork'
          ? {
              tokens: numberOr(e.context_tokens),
              lastAt: ago === null ? null : now - ago * 1000,
              isExpired: e.prompt_cache_likely_expired ?? null,
            }
          : null

      await update($, resumedAtom, () => resumed)
      await look($)
    } catch {
      // Without it the tape says "no reading yet" until the first reply.
    }

    return next(e)
  })

  on('session.measure', async ($, e, next) => {
    start($)
    await look($)

    return next(e)
  })

  on('command.run', { command: 'tape' }, async ($, e) => {
    await look($)

    // Typed from a phone or the web, where no tape is drawn: answer in words,
    // and leave the tape on the computer as it was.
    if (e.origin.kind === 'bridge') {
      const view = viewOf(await read($, snapAtom), await read($, resumedAtom), await $.clock.now(), marks)
      const isMore = String(e.args ?? '').trim().toLowerCase() === 'more'

      return { text: isMore ? plain(view) : brief(view), isTextDisplayOnly: true }
    }
    await update($, openAtom, value => !value)

    return {}
  })

  on('ui.render', { component: 'AbovePrompt' }, async ($, e, next) => {
    if (e.props.hasSurvey) {
      return next(e)
    }
    await read($, beatAtom)
    const isOpen = await read($, openAtom)
    const view = viewOf(await read($, snapAtom), await read($, resumedAtom), await $.clock.now(), marks)
    const press = {
      isOpen,
      isWorking: e.props.isWorking,
      columns: e.props.bodyColumns,
      onPress: () => update($, openAtom, value => !value),
    }

    return e.surface === 'terminal' ? drawTerminal($.ui.resolve(e), view, press) : drawApp($.ui.resolve(e), view, press)
  }).catch(($, e, next) => next(e))
}
