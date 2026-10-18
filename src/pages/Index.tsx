import React, { useState, useEffect } from 'react'
import { usePlanner } from '@/context/PlannerContext'
import { formatFullDatePtBR, getGreeting, getTodayKey, MOTIVATIONAL_QUOTES } from '@/types/planner'
import { TasksModule } from '@/components/planner/TasksModule'
import { ScheduleModule } from '@/components/planner/ScheduleModule'
import { HabitsModule } from '@/components/planner/HabitsModule'
import { QuickNotesModule } from '@/components/planner/QuickNotesModule'
import { RadialFloatingActionButton } from '@/components/planner/RadialFloatingActionButton'
import { Sparkles, Calendar, ArrowRight } from 'lucide-react'
import { Link } from 'react-router-dom'

export default function Index() {
  const { data } = usePlanner()
  const todayKey = getTodayKey()

  const [quoteIndex, setQuoteIndex] = useState(0)

  // Rotate motivational quote
  useEffect(() => {
    // Pick an index based on the day or random
    const idx = Math.floor(Math.random() * MOTIVATIONAL_QUOTES.length)
    setQuoteIndex(idx)
  }, [])

  const greeting = getGreeting()

  return (
    <div className="space-y-6 pb-16">
      {/* Top Banner: Greeting, dynamic date, motivational quote */}
      <section className="bg-card text-card-foreground rounded-2xl border border-border p-6 sm:p-7 shadow-xs relative overflow-hidden animate-fade-in-up">
        {/* Decorative background subtle glow */}
        <div className="absolute top-0 right-0 -mr-16 -mt-16 w-64 h-64 rounded-full bg-indigo-500/10 blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 right-1/4 -mb-10 w-48 h-48 rounded-full bg-amber-500/10 blur-2xl pointer-events-none" />

        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-indigo-50 dark:bg-indigo-950/70 text-indigo-700 dark:text-indigo-300 border border-indigo-200/60 dark:border-indigo-800/60">
                <Calendar className="h-3 w-3" />
                {formatFullDatePtBR()}
              </span>
            </div>

            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-foreground">
              {greeting.text},{' '}
              <span className="text-indigo-600 dark:text-indigo-400">{data.userName}</span>!
            </h1>

            <p className="text-sm text-muted-foreground flex items-center gap-2 italic max-w-2xl">
              <Sparkles className="h-4 w-4 text-amber-500 shrink-0 not-italic" />
              <span>&ldquo;{MOTIVATIONAL_QUOTES[quoteIndex]}&rdquo;</span>
            </p>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <Link
              to="/calendario"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:text-indigo-700 hover:underline px-3 py-2 rounded-xl bg-indigo-50 dark:bg-indigo-950/40 border border-indigo-200 dark:border-indigo-900 transition-colors"
            >
              <span>Ver semana no Calendário</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </section>

      {/* Two Column Grid (60 / 40 on desktop, stacked on mobile) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column (60% -> lg:col-span-7) */}
        <div className="lg:col-span-7 space-y-6">
          {/* Tarefas do Dia */}
          <div className="animate-fade-in-up" style={{ animationDelay: '50ms' }}>
            <TasksModule currentDateStr={todayKey} />
          </div>

          {/* Agenda por Horários */}
          <div className="animate-fade-in-up" style={{ animationDelay: '100ms' }}>
            <ScheduleModule currentDateStr={todayKey} />
          </div>
        </div>

        {/* Right Column (40% -> lg:col-span-5) */}
        <div className="lg:col-span-5 space-y-6">
          {/* Hábitos */}
          <div className="animate-fade-in-up" style={{ animationDelay: '150ms' }}>
            <HabitsModule currentDateStr={todayKey} />
          </div>

          {/* Notas Rápidas */}
          <div className="animate-fade-in-up" style={{ animationDelay: '200ms' }}>
            <QuickNotesModule />
          </div>
        </div>
      </div>

      {/* Floating Action Button (Radial Menu) */}
      <RadialFloatingActionButton />
    </div>
  )
}
