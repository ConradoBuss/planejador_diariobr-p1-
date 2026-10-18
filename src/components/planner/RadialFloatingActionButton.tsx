import React, { useState } from 'react'
import { Plus, CheckSquare, Calendar, StickyNote, X } from 'lucide-react'
import { usePlanner } from '@/context/PlannerContext'

export const RadialFloatingActionButton: React.FC = () => {
  const [open, setOpen] = useState(false)
  const { openQuickAction, taskInputRefTrigger, focusNotesTrigger } = usePlanner()

  const handleAction = (action: 'task' | 'event' | 'note') => {
    setOpen(false)
    if (action === 'task') {
      taskInputRefTrigger()
      // also open quick action if user prefers modal or is not in view
      openQuickAction('task')
    } else if (action === 'event') {
      openQuickAction('event')
    } else if (action === 'note') {
      focusNotesTrigger()
      openQuickAction('note')
    }
  }

  return (
    <div className="fixed bottom-6 right-6 z-40 flex flex-col items-end">
      {/* Backdrop overlay when open */}
      {open && (
        <div
          onClick={() => setOpen(false)}
          className="fixed inset-0 bg-background/40 backdrop-blur-[2px] z-30 transition-opacity"
        />
      )}

      {/* Radial / Pop-up Action Items */}
      <div
        className={`flex flex-col items-end gap-2.5 mb-3 transition-all duration-300 z-40 ${
          open
            ? 'opacity-100 translate-y-0 pointer-events-auto'
            : 'opacity-0 translate-y-4 pointer-events-none'
        }`}
      >
        {/* Nova Nota */}
        <button
          type="button"
          onClick={() => handleAction('note')}
          className="flex items-center gap-2.5 px-3.5 py-2 rounded-xl bg-card border border-border shadow-lg hover:bg-muted text-xs font-semibold text-foreground transition-all hover:scale-105 group"
        >
          <span className="text-muted-foreground group-hover:text-foreground">Nova Nota</span>
          <span className="h-8 w-8 rounded-lg bg-indigo-100 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-400 flex items-center justify-center">
            <StickyNote className="h-4 w-4" />
          </span>
        </button>

        {/* Novo Evento */}
        <button
          type="button"
          onClick={() => handleAction('event')}
          className="flex items-center gap-2.5 px-3.5 py-2 rounded-xl bg-card border border-border shadow-lg hover:bg-muted text-xs font-semibold text-foreground transition-all hover:scale-105 group"
        >
          <span className="text-muted-foreground group-hover:text-foreground">Novo Evento</span>
          <span className="h-8 w-8 rounded-lg bg-indigo-600 text-white flex items-center justify-center">
            <Calendar className="h-4 w-4" />
          </span>
        </button>

        {/* Nova Tarefa */}
        <button
          type="button"
          onClick={() => handleAction('task')}
          className="flex items-center gap-2.5 px-3.5 py-2 rounded-xl bg-card border border-border shadow-lg hover:bg-muted text-xs font-semibold text-foreground transition-all hover:scale-105 group"
        >
          <span className="text-muted-foreground group-hover:text-foreground">Nova Tarefa</span>
          <span className="h-8 w-8 rounded-lg bg-emerald-500 text-white flex items-center justify-center">
            <CheckSquare className="h-4 w-4" />
          </span>
        </button>
      </div>

      {/* Main Trigger Button */}
      <button
        type="button"
        onClick={() => setOpen(!open)}
        aria-label="Ações rápidas"
        className={`h-14 w-14 rounded-full bg-indigo-600 hover:bg-indigo-700 text-white flex items-center justify-center shadow-xl shadow-indigo-500/30 transition-all duration-300 z-40 focus:outline-none focus:ring-4 focus:ring-indigo-500/20 active:scale-95 ${
          open ? 'rotate-45 bg-indigo-700' : 'hover:scale-105'
        }`}
      >
        {open ? <X className="h-6 w-6" /> : <Plus className="h-6 w-6 stroke-[2.5]" />}
      </button>
    </div>
  )
}
