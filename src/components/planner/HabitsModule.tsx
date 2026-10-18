import React, { useState } from 'react'
import { Flame, Check, Plus, Trash2, Award } from 'lucide-react'
import { usePlanner } from '@/context/PlannerContext'
import { calculateHabitStreak, isHabitCompletedToday } from '@/types/planner'
import { Badge } from '@/components/ui/badge'

interface HabitsModuleProps {
  currentDateStr: string
}

export const HabitsModule: React.FC<HabitsModuleProps> = ({ currentDateStr }) => {
  const { data, addHabit, toggleHabit, deleteHabit } = usePlanner()
  const [newHabitName, setNewHabitName] = useState('')

  const totalHabits = data.habits.length
  const completedTodayCount = data.habits.filter((h) =>
    isHabitCompletedToday(h, currentDateStr),
  ).length

  const handleAddHabit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!newHabitName.trim()) return
    addHabit(newHabitName)
    setNewHabitName('')
  }

  return (
    <div className="bg-card text-card-foreground rounded-2xl border border-border shadow-xs hover:shadow-md transition-shadow duration-300 flex flex-col h-full overflow-hidden">
      {/* Header */}
      <div className="p-5 border-b border-border/70 flex items-center justify-between">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="font-bold text-base sm:text-lg text-foreground tracking-tight flex items-center gap-2">
              <span className="flex h-5 w-5 items-center justify-center rounded-md bg-amber-100 text-amber-600 dark:bg-amber-950 dark:text-amber-400">
                <Flame className="h-3.5 w-3.5" />
              </span>
              Hábitos
            </h2>
            <Badge
              variant="outline"
              className="text-amber-600 dark:text-amber-400 border-amber-300 dark:border-amber-800 text-xs font-semibold px-2"
            >
              {completedTodayCount}/{totalHabits} hoje
            </Badge>
          </div>
          <p className="text-xs text-muted-foreground mt-0.5">
            Mantenha suas sequências de consistência ativas
          </p>
        </div>
      </div>

      {/* Habits List */}
      <div className="flex-1 p-4 sm:p-5 overflow-y-auto space-y-2.5 max-h-[320px] min-h-[140px]">
        {data.habits.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-8 text-center text-muted-foreground">
            <Award className="h-8 w-8 text-amber-400/80 mb-2" />
            <p className="text-sm font-medium text-foreground">Nenhum hábito cadastrado</p>
            <p className="text-xs text-muted-foreground">
              Cadastre rituais diários como beber água, leitura ou treino.
            </p>
          </div>
        ) : (
          data.habits.map((habit) => {
            const completed = isHabitCompletedToday(habit, currentDateStr)
            const streak = calculateHabitStreak(habit.completedDates)

            return (
              <div
                key={habit.id}
                className={`group flex items-center justify-between gap-3 p-3 rounded-xl border transition-all duration-200 ${
                  completed
                    ? 'bg-amber-500/5 border-amber-500/20 text-muted-foreground'
                    : 'bg-card border-border/80 hover:border-amber-300 dark:hover:border-amber-900/40 shadow-2xs hover:-translate-y-0.5'
                }`}
              >
                {/* Left check & name */}
                <div className="flex items-center gap-3 flex-1 min-w-0">
                  <button
                    type="button"
                    onClick={() => toggleHabit(habit.id, currentDateStr)}
                    aria-label={completed ? 'Desmarcar hábito' : 'Concluir hábito hoje'}
                    className={`h-6 w-6 rounded-full flex items-center justify-center transition-all duration-200 shrink-0 ${
                      completed
                        ? 'bg-amber-500 text-white shadow-sm ring-2 ring-amber-400/30 scale-100 animate-pulse'
                        : 'border-2 border-muted-foreground/40 hover:border-amber-500 hover:scale-105 bg-background'
                    }`}
                  >
                    {completed && <Check className="h-3.5 w-3.5 stroke-[3]" />}
                  </button>

                  <span
                    className={`text-sm font-medium truncate select-none transition-all ${
                      completed ? 'line-through text-muted-foreground/70' : 'text-foreground'
                    }`}
                  >
                    {habit.name}
                  </span>
                </div>

                {/* Right streak & delete */}
                <div className="flex items-center gap-2 shrink-0">
                  {/* Streak badge */}
                  <span
                    title={`Sequência de ${streak} dias consecutivos`}
                    className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-semibold ${
                      streak > 0
                        ? 'bg-amber-100 text-amber-700 dark:bg-amber-950/70 dark:text-amber-400 border border-amber-200 dark:border-amber-900'
                        : 'bg-muted text-muted-foreground'
                    }`}
                  >
                    <span role="img" aria-label="fogo">
                      🔥
                    </span>{' '}
                    {streak}
                  </span>

                  <button
                    type="button"
                    onClick={() => deleteHabit(habit.id)}
                    title="Excluir hábito"
                    className="opacity-90 sm:opacity-0 sm:group-hover:opacity-100 text-muted-foreground hover:text-red-500 p-1 rounded-lg hover:bg-red-50 dark:hover:bg-red-950/40 transition-all"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            )
          })
        )}
      </div>

      {/* Input bottom */}
      <div className="p-3.5 sm:p-4 bg-muted/20 border-t border-border/70">
        <form onSubmit={handleAddHabit} className="flex items-center gap-2">
          <input
            type="text"
            placeholder="Novo hábito..."
            value={newHabitName}
            onChange={(e) => setNewHabitName(e.target.value)}
            className="flex-1 h-10 px-3.5 rounded-xl border border-border bg-card text-foreground placeholder:text-muted-foreground text-sm focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-transparent transition-all shadow-2xs"
          />
          <button
            type="submit"
            disabled={!newHabitName.trim()}
            className="h-10 px-3.5 rounded-xl bg-amber-500 hover:bg-amber-600 disabled:opacity-40 text-white font-medium text-xs flex items-center justify-center gap-1.5 transition-all shadow-xs"
          >
            <Plus className="h-4 w-4" />
            <span className="hidden sm:inline">Adicionar</span>
          </button>
        </form>
      </div>
    </div>
  )
}
