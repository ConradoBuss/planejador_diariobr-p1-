import React, { useState } from 'react'
import {
  format,
  startOfWeek,
  endOfWeek,
  eachDayOfInterval,
  addWeeks,
  subWeeks,
  isSameDay,
  isToday,
  parseISO,
} from 'date-fns'
import { ptBR } from 'date-fns/locale'
import { usePlanner } from '@/context/PlannerContext'
import {
  ChevronLeft,
  ChevronRight,
  Calendar as CalendarIcon,
  CheckCircle2,
  Clock,
  Plus,
  Trash2,
  Check,
  CalendarRange,
} from 'lucide-react'
import { Priority, SCHEDULE_HOURS } from '@/types/planner'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'

export default function CalendarPage() {
  const { data, addTask, toggleTask, deleteTask, addEvent, deleteEvent, openQuickAction } =
    usePlanner()

  const [currentWeekDate, setCurrentWeekDate] = useState<Date>(new Date())
  const [selectedDayDate, setSelectedDayDate] = useState<Date>(new Date())

  // Inline creation in expanded panel
  const [newDayTaskTitle, setNewDayTaskTitle] = useState('')
  const [newDayTaskPriority, setNewDayTaskPriority] = useState<Priority>('media')
  const [newDayEventTitle, setNewDayEventTitle] = useState('')
  const [newDayEventTime, setNewDayEventTime] = useState('09:00')

  // Week range start on Monday (weekStartsOn: 1)
  const weekStart = startOfWeek(currentWeekDate, { weekStartsOn: 1 })
  const weekEnd = endOfWeek(currentWeekDate, { weekStartsOn: 1 })
  const daysOfWeek = eachDayOfInterval({ start: weekStart, end: weekEnd })

  const weekLabel = `Semana de ${format(weekStart, 'dd/MM', { locale: ptBR })} a ${format(
    weekEnd,
    'dd/MM',
    { locale: ptBR },
  )}`

  const selectedDayKey = format(selectedDayDate, 'yyyy-MM-dd')
  const selectedDayTasks = data.tasks.filter((t) => t.date === selectedDayKey)
  const selectedDayEvents = data.events.filter((e) => e.date === selectedDayKey)

  const handlePrevWeek = () => {
    setCurrentWeekDate((prev) => subWeeks(prev, 1))
  }

  const handleNextWeek = () => {
    setCurrentWeekDate((prev) => addWeeks(prev, 1))
  }

  const handleToday = () => {
    const today = new Date()
    setCurrentWeekDate(today)
    setSelectedDayDate(today)
  }

  const handleAddDayTask = (e: React.FormEvent) => {
    e.preventDefault()
    if (!newDayTaskTitle.trim()) return
    addTask(newDayTaskTitle.trim(), newDayTaskPriority, selectedDayKey)
    setNewDayTaskTitle('')
  }

  const handleAddDayEvent = (e: React.FormEvent) => {
    e.preventDefault()
    if (!newDayEventTitle.trim()) return
    addEvent(newDayEventTitle.trim(), newDayEventTime, selectedDayKey)
    setNewDayEventTitle('')
  }

  const getPriorityDot = (p: Priority) => {
    switch (p) {
      case 'alta':
        return 'bg-red-500'
      case 'media':
        return 'bg-amber-500'
      case 'baixa':
        return 'bg-emerald-500'
    }
  }

  return (
    <div className="space-y-6 pb-12 animate-fade-in">
      {/* Top Navigation & Controls */}
      <div className="bg-card text-card-foreground rounded-2xl border border-border p-5 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 dark:bg-indigo-950 dark:text-indigo-400">
              <CalendarRange className="h-4 w-4" />
            </span>
            <h2 className="text-xl font-bold tracking-tight text-foreground">Visão Semanal</h2>
          </div>
          <p className="text-xs text-muted-foreground mt-1">
            Planeje sua semana de segunda a domingo e clique em qualquer dia para ver os detalhes
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={handleToday}
            className="rounded-xl text-xs h-9 font-medium"
          >
            Hoje
          </Button>

          <div className="flex items-center bg-muted/60 rounded-xl p-1 border border-border/60">
            <button
              type="button"
              onClick={handlePrevWeek}
              aria-label="Semana anterior"
              className="p-1.5 rounded-lg hover:bg-card text-muted-foreground hover:text-foreground transition-colors"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <span className="px-3 font-semibold text-xs text-foreground tracking-tight select-none">
              {weekLabel}
            </span>
            <button
              type="button"
              onClick={handleNextWeek}
              aria-label="Próxima semana"
              className="p-1.5 rounded-lg hover:bg-card text-muted-foreground hover:text-foreground transition-colors"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

      {/* 7 Days of the Week Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-3">
        {daysOfWeek.map((day) => {
          const dayKey = format(day, 'yyyy-MM-dd')
          const isSelected = isSameDay(day, selectedDayDate)
          const isCurrentDay = isToday(day)

          const dayTasks = data.tasks.filter((t) => t.date === dayKey)
          const dayEvents = data.events.filter((e) => e.date === dayKey)
          const completedDayTasks = dayTasks.filter((t) => t.completed).length

          // Day name in pt-BR short, e.g. "Seg", "Ter"
          const dayNameShort = format(day, 'EEE', { locale: ptBR }).replace('.', '').toUpperCase()
          const dayNumber = format(day, 'd')

          return (
            <div
              key={dayKey}
              onClick={() => setSelectedDayDate(day)}
              className={`p-3.5 rounded-2xl border transition-all duration-200 cursor-pointer flex flex-col justify-between min-h-[190px] ${
                isSelected
                  ? 'ring-2 ring-primary border-primary bg-indigo-50/50 dark:bg-indigo-950/40 shadow-sm'
                  : isCurrentDay
                    ? 'border-indigo-400/80 bg-card hover:bg-muted/30 shadow-xs'
                    : 'bg-card border-border/80 hover:border-indigo-300 dark:hover:border-indigo-800 hover:shadow-xs'
              }`}
            >
              {/* Day Header */}
              <div>
                <div className="flex items-center justify-between pb-2 border-b border-border/60">
                  <div>
                    <span className="text-[11px] font-bold tracking-wider text-muted-foreground">
                      {dayNameShort}
                    </span>
                    <p
                      className={`text-lg font-extrabold leading-tight ${
                        isCurrentDay ? 'text-indigo-600 dark:text-indigo-400' : 'text-foreground'
                      }`}
                    >
                      {dayNumber}
                    </p>
                  </div>

                  <div className="flex flex-col items-end gap-1">
                    {isCurrentDay && (
                      <span className="text-[9px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded-full bg-indigo-600 text-white">
                        Hoje
                      </span>
                    )}

                    {dayEvents.length > 0 && (
                      <Badge
                        variant="secondary"
                        className="text-[10px] font-mono px-1.5 py-0 h-4 bg-indigo-100 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300 border-0"
                      >
                        {dayEvents.length} {dayEvents.length === 1 ? 'evento' : 'eventos'}
                      </Badge>
                    )}
                  </div>
                </div>

                {/* Mini Task List */}
                <div className="mt-2.5 space-y-1.5 max-h-[85px] overflow-y-auto">
                  {dayTasks.length === 0 ? (
                    <p className="text-[11px] text-muted-foreground/60 italic">Sem tarefas</p>
                  ) : (
                    dayTasks.slice(0, 3).map((task) => (
                      <div
                        key={task.id}
                        className="flex items-center gap-1.5 text-xs text-foreground/90 truncate"
                        onClick={(e) => {
                          e.stopPropagation()
                          toggleTask(task.id)
                        }}
                      >
                        <button
                          type="button"
                          className={`h-3 w-3 rounded-full flex items-center justify-center shrink-0 ${
                            task.completed
                              ? 'bg-emerald-500 text-white'
                              : 'border border-muted-foreground/40'
                          }`}
                        >
                          {task.completed && <Check className="h-2 w-2 stroke-[3]" />}
                        </button>
                        <span
                          className={`truncate text-[11px] ${
                            task.completed ? 'line-through text-muted-foreground/60' : ''
                          }`}
                        >
                          {task.title}
                        </span>
                      </div>
                    ))
                  )}

                  {dayTasks.length > 3 && (
                    <span className="text-[10px] text-muted-foreground font-medium block">
                      +{dayTasks.length - 3} mais...
                    </span>
                  )}
                </div>
              </div>

              {/* Day footer summary */}
              <div className="pt-2 border-t border-border/50 flex items-center justify-between text-[11px] text-muted-foreground">
                <span>
                  {completedDayTasks}/{dayTasks.length} concluídas
                </span>
                <span className="text-[10px] font-semibold text-primary">Ver dia &rarr;</span>
              </div>
            </div>
          )
        })}
      </div>

      {/* Expanded Bottom Panel for Selected Day */}
      <section className="bg-card text-card-foreground rounded-2xl border border-border p-6 shadow-sm space-y-6 animate-fade-in-up">
        {/* Panel Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-border/70">
          <div>
            <span className="text-xs font-semibold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
              Detalhes do dia selecionado
            </span>
            <h3 className="text-xl font-bold tracking-tight text-foreground capitalize">
              {format(selectedDayDate, "EEEE, dd 'de' MMMM 'de' yyyy", { locale: ptBR })}
            </h3>
          </div>

          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => openQuickAction('task')}
              className="rounded-xl text-xs gap-1.5"
            >
              <Plus className="h-3.5 w-3.5 text-primary" />
              <span>Novo Rápido</span>
            </Button>
          </div>
        </div>

        {/* Two Columns: Day Tasks & Day Events */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Tarefas deste dia */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h4 className="font-bold text-sm text-foreground flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                Tarefas deste Dia ({selectedDayTasks.length})
              </h4>
              <span className="text-xs text-muted-foreground font-medium">
                {selectedDayTasks.filter((t) => t.completed).length} concluídas
              </span>
            </div>

            {/* Form inline to add task for this day */}
            <form onSubmit={handleAddDayTask} className="flex items-center gap-2">
              <Input
                placeholder="Adicionar tarefa para este dia..."
                value={newDayTaskTitle}
                onChange={(e) => setNewDayTaskTitle(e.target.value)}
                className="rounded-xl text-xs sm:text-sm h-9"
              />
              <select
                value={newDayTaskPriority}
                onChange={(e) => setNewDayTaskPriority(e.target.value as Priority)}
                className="h-9 px-2 rounded-xl border border-border bg-card text-xs font-medium focus:outline-none focus:ring-2 focus:ring-primary"
              >
                <option value="alta">Alta</option>
                <option value="media">Média</option>
                <option value="baixa">Baixa</option>
              </select>
              <Button
                type="submit"
                size="sm"
                disabled={!newDayTaskTitle.trim()}
                className="h-9 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs"
              >
                <Plus className="h-4 w-4" />
              </Button>
            </form>

            {/* List of day tasks */}
            <div className="space-y-2 max-h-[260px] overflow-y-auto">
              {selectedDayTasks.length === 0 ? (
                <p className="text-xs text-muted-foreground italic py-4 text-center">
                  Nenhuma tarefa atribuída a este dia. Adicione uma acima.
                </p>
              ) : (
                selectedDayTasks.map((task) => (
                  <div
                    key={task.id}
                    className="flex items-center justify-between p-2.5 rounded-xl border border-border/80 hover:bg-muted/30 transition-all text-xs"
                  >
                    <div className="flex items-center gap-2.5 min-w-0 flex-1">
                      <button
                        type="button"
                        onClick={() => toggleTask(task.id)}
                        className={`h-4 w-4 rounded-full flex items-center justify-center shrink-0 ${
                          task.completed
                            ? 'bg-emerald-500 text-white'
                            : 'border-2 border-muted-foreground/40'
                        }`}
                      >
                        {task.completed && <Check className="h-3 w-3 stroke-[3]" />}
                      </button>
                      <span
                        className={`truncate font-medium ${
                          task.completed ? 'line-through text-muted-foreground' : 'text-foreground'
                        }`}
                      >
                        {task.title}
                      </span>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <span className={`w-2 h-2 rounded-full ${getPriorityDot(task.priority)}`} />
                      <button
                        type="button"
                        onClick={() => deleteTask(task.id)}
                        className="text-muted-foreground hover:text-red-500 p-1 rounded-md"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Eventos deste dia */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h4 className="font-bold text-sm text-foreground flex items-center gap-2">
                <Clock className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
                Compromissos Agendados ({selectedDayEvents.length})
              </h4>
            </div>

            {/* Form inline to add event for this day */}
            <form onSubmit={handleAddDayEvent} className="flex items-center gap-2">
              <Input
                placeholder="Título do compromisso..."
                value={newDayEventTitle}
                onChange={(e) => setNewDayEventTitle(e.target.value)}
                className="rounded-xl text-xs sm:text-sm h-9 flex-1"
              />
              <select
                value={newDayEventTime}
                onChange={(e) => setNewDayEventTime(e.target.value)}
                className="h-9 px-2 rounded-xl border border-border bg-card font-mono text-xs focus:outline-none focus:ring-2 focus:ring-primary"
              >
                {SCHEDULE_HOURS.map((hr) => (
                  <option key={hr} value={hr}>
                    {hr}
                  </option>
                ))}
              </select>
              <Button
                type="submit"
                size="sm"
                disabled={!newDayEventTitle.trim()}
                className="h-9 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs"
              >
                <Plus className="h-4 w-4" />
              </Button>
            </form>

            {/* List of day events */}
            <div className="space-y-2 max-h-[260px] overflow-y-auto">
              {selectedDayEvents.length === 0 ? (
                <p className="text-xs text-muted-foreground italic py-4 text-center">
                  Nenhum evento agendado para este dia.
                </p>
              ) : (
                selectedDayEvents.map((ev) => (
                  <div
                    key={ev.id}
                    className="flex items-center justify-between p-2.5 rounded-xl bg-indigo-50/60 dark:bg-indigo-950/40 border border-indigo-200/60 dark:border-indigo-900/60 text-xs"
                  >
                    <div className="flex items-center gap-2.5 min-w-0 flex-1">
                      <span className="font-mono font-bold text-indigo-700 dark:text-indigo-300 shrink-0">
                        {ev.time}
                      </span>
                      <span className="font-medium text-foreground truncate">{ev.title}</span>
                    </div>

                    <button
                      type="button"
                      onClick={() => deleteEvent(ev.id)}
                      className="text-muted-foreground hover:text-red-500 p-1 rounded-md shrink-0"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
