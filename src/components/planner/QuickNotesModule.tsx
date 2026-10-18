import React, { useState, useEffect, useRef } from 'react'
import { StickyNote, CheckCheck, List, Strikethrough } from 'lucide-react'
import { usePlanner } from '@/context/PlannerContext'

export const QuickNotesModule: React.FC = () => {
  const { data, updateNotes, registerFocusNotes } = usePlanner()
  const [localText, setLocalText] = useState(data.quickNotes || '')
  const [savedStatus, setSavedStatus] = useState(false)
  const textareaRef = useRef<HTMLTextAreaElement>(null)
  const debounceTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => {
    registerFocusNotes(() => {
      textareaRef.current?.focus()
    })
  }, [registerFocusNotes])

  // Synchronize if changed elsewhere
  useEffect(() => {
    if (data.quickNotes !== localText && debounceTimerRef.current === null) {
      setLocalText(data.quickNotes || '')
    }
  }, [data.quickNotes, localText])

  const handleTextChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const val = e.target.value
    setLocalText(val)

    if (debounceTimerRef.current) {
      clearTimeout(debounceTimerRef.current)
    }

    // Debounce 1 second
    debounceTimerRef.current = setTimeout(() => {
      updateNotes(val)
      debounceTimerRef.current = null
      setSavedStatus(true)
      setTimeout(() => {
        setSavedStatus(false)
      }, 2000)
    }, 1000)
  }

  // Insert bullet list formatting
  const handleInsertBullet = () => {
    if (!textareaRef.current) return
    const textarea = textareaRef.current
    const start = textarea.selectionStart
    const end = textarea.selectionEnd
    const text = localText

    const before = text.substring(0, start)
    const after = text.substring(end)
    const newText = `${before}\n• ${after}`

    setLocalText(newText)
    updateNotes(newText)
    setSavedStatus(true)
    setTimeout(() => setSavedStatus(false), 1500)

    setTimeout(() => {
      textarea.focus()
      textarea.setSelectionRange(start + 3, start + 3)
    }, 0)
  }

  // Strike through selected text or toggle
  const handleStrikethrough = () => {
    if (!textareaRef.current) return
    const textarea = textareaRef.current
    const start = textarea.selectionStart
    const end = textarea.selectionEnd
    const text = localText

    if (start === end) return

    const selected = text.substring(start, end)
    const before = text.substring(0, start)
    const after = text.substring(end)
    const replacement = `~${selected}~`
    const newText = before + replacement + after

    setLocalText(newText)
    updateNotes(newText)
    setSavedStatus(true)
    setTimeout(() => setSavedStatus(false), 1500)
  }

  return (
    <div className="bg-card text-card-foreground rounded-2xl border border-border shadow-xs hover:shadow-md transition-shadow duration-300 flex flex-col h-full overflow-hidden">
      {/* Header */}
      <div className="p-5 border-b border-border/70 flex items-center justify-between">
        <div>
          <h2 className="font-bold text-base sm:text-lg text-foreground tracking-tight flex items-center gap-2">
            <StickyNote className="h-4.5 w-4.5 text-indigo-600 dark:text-indigo-400" />
            Notas Rápidas
          </h2>
          <p className="text-xs text-muted-foreground mt-0.5">
            Pensamentos, lembretes instantâneos e ideias do dia
          </p>
        </div>

        {/* Toolbar & Saved status */}
        <div className="flex items-center gap-2">
          {savedStatus && (
            <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/60 px-2 py-0.5 rounded-md animate-fade-in">
              <CheckCheck className="h-3 w-3" /> Salvo
            </span>
          )}

          <div className="flex items-center bg-muted/60 rounded-lg p-0.5 border border-border/50">
            <button
              type="button"
              onClick={handleInsertBullet}
              title="Inserir lista com bullets (•)"
              className="p-1 rounded text-muted-foreground hover:text-foreground hover:bg-card transition-colors"
            >
              <List className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={handleStrikethrough}
              title="Riscado no texto selecionado (~texto~)"
              className="p-1 rounded text-muted-foreground hover:text-foreground hover:bg-card transition-colors"
            >
              <Strikethrough className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Textarea without visible borders */}
      <div className="flex-1 p-4 sm:p-5 flex flex-col">
        <textarea
          ref={textareaRef}
          value={localText}
          onChange={handleTextChange}
          placeholder="Escreva algo que não quer esquecer..."
          rows={6}
          className="w-full flex-1 bg-transparent border-0 focus:ring-0 focus:outline-none resize-none text-sm text-foreground placeholder:text-muted-foreground/60 leading-relaxed font-sans"
        />
      </div>

      {/* Footer with characters counter */}
      <div className="px-5 py-2.5 bg-muted/20 border-t border-border/70 flex items-center justify-between text-xs text-muted-foreground">
        <span>Autosave contínuo (1s)</span>
        <span className="font-mono text-[11px] font-medium">{localText.length} caracteres</span>
      </div>
    </div>
  )
}
