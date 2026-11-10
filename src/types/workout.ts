/* Workout plan definition (PPL + Upper/Lower) and log types */

export type WorkoutTag = 'PUSH' | 'PULL' | 'LEGS' | 'UPPER' | 'LOWER' | 'OFF'

export interface Exercise {
  id: string
  name: string
  muscle: string
}

export interface WorkoutDay {
  /** 0 = domingo ... 6 = sábado (Date.getDay()) */
  weekday: number
  short: string
  long: string
  tag: WorkoutTag
  title: string
  subtitle: string
  exercises: Exercise[]
}

export const SETS_PER_EXERCISE = 3
export const REP_MIN = 6
export const REP_MAX = 8

export const WORKOUT_PLAN: WorkoutDay[] = [
  {
    weekday: 1,
    short: 'SEG',
    long: 'Segunda-feira',
    tag: 'PUSH',
    title: 'Peito, ombro e tríceps',
    subtitle: 'Peito · Ombro · Tríceps',
    exercises: [
      { id: 'crucifixo-maquina', name: 'Crucifixo na máquina', muscle: 'Peito' },
      { id: 'supino-inclinado', name: 'Supino inclinado', muscle: 'Peito sup.' },
      { id: 'elevacao-frontal', name: 'Elevação frontal', muscle: 'Ombro' },
      { id: 'elevacao-lateral', name: 'Elevação lateral', muscle: 'Ombro' },
      { id: 'triceps-corda', name: 'Tríceps corda', muscle: 'Tríceps' },
      { id: 'triceps-frances', name: 'Tríceps francês', muscle: 'Tríceps' },
    ],
  },
  {
    weekday: 2,
    short: 'TER',
    long: 'Terça-feira',
    tag: 'PULL',
    title: 'Costas e bíceps',
    subtitle: 'Costas · Bíceps',
    exercises: [
      { id: 'remada-unilateral', name: 'Remada unilateral', muscle: 'Costas' },
      { id: 'puxada-supinada', name: 'Puxada supinada', muscle: 'Dorsal' },
      { id: 'remada-baixa-barra', name: 'Remada baixa com barra', muscle: 'Costas' },
      { id: 'encolhimento', name: 'Encolhimento', muscle: 'Trapézio' },
      { id: 'rosca-martelo', name: 'Rosca martelo', muscle: 'Bíceps' },
      { id: 'rosca-scott', name: 'Rosca scott', muscle: 'Bíceps' },
    ],
  },
  {
    weekday: 3,
    short: 'QUA',
    long: 'Quarta-feira',
    tag: 'LEGS',
    title: 'Inferior completo',
    subtitle: 'Inferior completo',
    exercises: [
      { id: 'rdl', name: 'RDL', muscle: 'Posterior' },
      { id: 'leg-press', name: 'Leg press', muscle: 'Quadríceps' },
      { id: 'cadeira-flexora', name: 'Cadeira flexora', muscle: 'Posterior' },
      { id: 'cadeira-extensora', name: 'Cadeira extensora', muscle: 'Quadríceps' },
      { id: 'elevacao-pelvica', name: 'Elevação pélvica', muscle: 'Glúteo' },
      { id: 'panturrilha-sentado', name: 'Panturrilha sentado', muscle: 'Panturrilha' },
    ],
  },
  {
    weekday: 4,
    short: 'QUI',
    long: 'Quinta-feira',
    tag: 'OFF',
    title: 'Descanso',
    subtitle: 'Recuperação',
    exercises: [],
  },
  {
    weekday: 5,
    short: 'SEX',
    long: 'Sexta-feira',
    tag: 'UPPER',
    title: 'Superior completo',
    subtitle: 'Superior completo',
    exercises: [
      { id: 'supino-reto', name: 'Supino reto', muscle: 'Peito' },
      { id: 'desenvolvimento', name: 'Desenvolvimento', muscle: 'Ombro' },
      { id: 'puxada-aberta', name: 'Puxada aberta', muscle: 'Dorsal' },
      { id: 'rosca-banco-inclinado', name: 'Rosca no banco inclinado', muscle: 'Bíceps' },
      { id: 'triceps-testa', name: 'Tríceps testa', muscle: 'Tríceps' },
      { id: 'elevacao-lateral-polia', name: 'Elevação lateral na polia', muscle: 'Ombro' },
    ],
  },
  {
    weekday: 6,
    short: 'SÁB',
    long: 'Sábado',
    tag: 'LOWER',
    title: 'Inferior completo',
    subtitle: 'Inferior completo',
    exercises: [
      { id: 'cadeira-abdutora', name: 'Cadeira abdutora', muscle: 'Glúteo' },
      { id: 'cadeira-adutora', name: 'Cadeira adutora', muscle: 'Adutores' },
      { id: 'afundo-smith', name: 'Afundo no smith', muscle: 'Quad. · Glúteo' },
      { id: 'stiff', name: 'Stiff', muscle: 'Posterior' },
      {
        id: 'agachamento-frontal-calcanhar',
        name: 'Agachamento frontal com calcanhar elevado',
        muscle: 'Quadríceps',
      },
      {
        id: 'panturrilha-perna-esticada',
        name: 'Panturrilha com perna esticada',
        muscle: 'Panturrilha',
      },
    ],
  },
  {
    weekday: 0,
    short: 'DOM',
    long: 'Domingo',
    tag: 'OFF',
    title: 'Descanso',
    subtitle: 'Recuperação',
    exercises: [],
  },
]

export type CardioOption = 'curto' | 'longo'

export const CARDIO_OPTIONS: Record<
  CardioOption,
  { label: string; minutes: string; modalities: string; frequency: string }
> = {
  curto: {
    label: 'Opção 01',
    minutes: '15-20',
    modalities: 'Esteira inclinada, escada ou bike',
    frequency: 'Todos os dias · após o treino',
  },
  longo: {
    label: 'Opção 02',
    minutes: '30-40',
    modalities: 'Corrida ou esportes',
    frequency: '2 a 3x na semana',
  },
}

export interface SetLog {
  weight: number | null
  reps: number | null
  done: boolean
}

export interface SessionLog {
  /** yyyy-MM-dd */
  date: string
  tag: WorkoutTag
  /** exerciseId -> sets */
  sets: Record<string, SetLog[]>
  cardioMinutes: number | null
  finished: boolean
}

export interface WorkoutData {
  sessions: Record<string, SessionLog>
  cardioOption: CardioOption
  restSeconds: number
}

export function getPlanForWeekday(weekday: number): WorkoutDay {
  return WORKOUT_PLAN.find((d) => d.weekday === weekday) ?? WORKOUT_PLAN[0]
}

export function emptySets(): SetLog[] {
  return Array.from({ length: SETS_PER_EXERCISE }, () => ({
    weight: null,
    reps: null,
    done: false,
  }))
}

/**
 * Dupla progressão: se todas as séries da última sessão bateram o topo da faixa (8 reps)
 * com a mesma carga, sugere aumentar a carga. Se alguma ficou abaixo de 6, sugere manter/reduzir.
 */
export function progressionHint(sets: SetLog[] | undefined): {
  kind: 'subir' | 'manter' | 'reduzir'
  text: string
} | null {
  if (!sets) return null
  const done = sets.filter((s) => s.done && s.reps != null && s.weight != null)
  if (done.length === 0) return null
  const allTop = done.length === SETS_PER_EXERCISE && done.every((s) => (s.reps ?? 0) >= REP_MAX)
  const anyBelow = done.some((s) => (s.reps ?? 0) < REP_MIN)
  const maxW = Math.max(...done.map((s) => s.weight ?? 0))
  if (allTop)
    return {
      kind: 'subir',
      text: `Bateu ${REP_MAX} reps em tudo — suba a carga (acima de ${maxW} kg)`,
    }
  if (anyBelow)
    return {
      kind: 'reduzir',
      text: `Ficou abaixo de ${REP_MIN} reps — mantenha ou reduza ${maxW} kg`,
    }
  return { kind: 'manter', text: `Mantenha ${maxW} kg e busque mais reps` }
}
