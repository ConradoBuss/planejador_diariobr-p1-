/* Workout state persisted in localStorage (separate key from the planner data) */
import { useCallback, useEffect, useState } from 'react'
import {
  type CardioOption,
  type RepRange,
  DEFAULT_RANGE,
  type SessionLog,
  type SetLog,
  type WorkoutData,
  type WorkoutTag,
  emptySets,
} from '@/types/workout'

const STORAGE_KEY = 'meu-dia-treino-v1'

const DEFAULT_DATA: WorkoutData = {
  sessions: {},
  cardioOption: 'curto',
  restSeconds: 120,
  repRanges: {},
}

function load(): WorkoutData {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return DEFAULT_DATA
    const parsed = JSON.parse(raw) as Partial<WorkoutData>
    return {
      sessions: parsed.sessions ?? {},
      cardioOption: parsed.cardioOption === 'longo' ? 'longo' : 'curto',
      restSeconds: typeof parsed.restSeconds === 'number' ? parsed.restSeconds : 120,
      repRanges: parsed.repRanges ?? {},
    }
  } catch {
    return DEFAULT_DATA
  }
}

export function useWorkout() {
  const [data, setData] = useState<WorkoutData>(load)

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data))
    } catch {
      /* storage indisponível: segue só em memória */
    }
  }, [data])

  const ensureSession = (prev: WorkoutData, date: string, tag: WorkoutTag): SessionLog =>
    prev.sessions[date] ?? { date, tag, sets: {}, cardioMinutes: null, finished: false }

  const updateSet = useCallback(
    (date: string, tag: WorkoutTag, exerciseId: string, index: number, patch: Partial<SetLog>) => {
      setData((prev) => {
        const session = ensureSession(prev, date, tag)
        const sets = [...(session.sets[exerciseId] ?? emptySets())]
        sets[index] = { ...sets[index], ...patch }
        return {
          ...prev,
          sessions: {
            ...prev.sessions,
            [date]: { ...session, tag, sets: { ...session.sets, [exerciseId]: sets } },
          },
        }
      })
    },
    [],
  )

  const setCardio = useCallback((date: string, tag: WorkoutTag, minutes: number | null) => {
    setData((prev) => {
      const session = ensureSession(prev, date, tag)
      return {
        ...prev,
        sessions: { ...prev.sessions, [date]: { ...session, cardioMinutes: minutes } },
      }
    })
  }, [])

  const setFinished = useCallback((date: string, tag: WorkoutTag, finished: boolean) => {
    setData((prev) => {
      const session = ensureSession(prev, date, tag)
      return { ...prev, sessions: { ...prev.sessions, [date]: { ...session, tag, finished } } }
    })
  }, [])

  const resetSession = useCallback((date: string) => {
    setData((prev) => {
      const { [date]: _removed, ...rest } = prev.sessions
      return { ...prev, sessions: rest }
    })
  }, [])

  const setCardioOption = useCallback((cardioOption: CardioOption) => {
    setData((prev) => ({ ...prev, cardioOption }))
  }, [])

  const setRestSeconds = useCallback((restSeconds: number) => {
    setData((prev) => ({ ...prev, restSeconds }))
  }, [])

  const getRange = useCallback(
    (exerciseId: string): RepRange => data.repRanges[exerciseId] ?? DEFAULT_RANGE,
    [data.repRanges],
  )

  const setRange = useCallback((exerciseId: string, range: RepRange | null) => {
    setData((prev) => {
      const { [exerciseId]: _old, ...rest } = prev.repRanges
      return { ...prev, repRanges: range ? { ...rest, [exerciseId]: range } : rest }
    })
  }, [])

  const setAllRanges = useCallback((repRanges: Record<string, RepRange>) => {
    setData((prev) => ({ ...prev, repRanges }))
  }, [])

  /** Última sessão anterior a `beforeDate` em que o exercício teve séries concluídas */
  const getLastSets = useCallback(
    (exerciseId: string, beforeDate: string): { date: string; sets: SetLog[] } | null => {
      const dates = Object.keys(data.sessions)
        .filter((d) => d < beforeDate)
        .sort()
        .reverse()
      for (const d of dates) {
        const sets = data.sessions[d].sets[exerciseId]
        if (sets?.some((s) => s.done)) return { date: d, sets }
      }
      return null
    },
    [data.sessions],
  )

  return {
    data,
    updateSet,
    setCardio,
    setFinished,
    resetSession,
    setCardioOption,
    setRestSeconds,
    getLastSets,
    getRange,
    setRange,
    setAllRanges,
  }
}
