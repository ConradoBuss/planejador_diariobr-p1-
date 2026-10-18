import React, { useState, useRef } from 'react'
import { usePlanner } from '@/context/PlannerContext'
import {
  User,
  Moon,
  Sun,
  Download,
  Upload,
  Trash2,
  Info,
  ShieldAlert,
  Save,
  CheckCircle2,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { toast } from 'sonner'
import { AppData } from '@/types/planner'

export default function SettingsPage() {
  const { data, setUserName, setTheme, resetData, exportData, importData } = usePlanner()

  // Profile name state
  const [nameInput, setNameInput] = useState(data.userName)

  // Clear data dialog state
  const [clearModalOpen, setClearModalOpen] = useState(false)
  const [confirmInput, setConfirmInput] = useState('')

  // File input ref for import
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleSaveName = (e: React.FormEvent) => {
    e.preventDefault()
    setUserName(nameInput)
  }

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    const reader = new FileReader()
    reader.onload = (event) => {
      try {
        const text = event.target?.result as string
        const parsed = JSON.parse(text) as AppData
        const success = importData(parsed)
        if (success) {
          setNameInput(parsed.userName || 'Você')
        }
      } catch (err) {
        console.error(err)
        toast.error('Erro ao ler arquivo .json. Verifique o formato.')
      }
    }
    reader.readAsText(file)
    // reset input
    e.target.value = ''
  }

  const handleConfirmClear = () => {
    if (confirmInput.trim().toUpperCase() !== 'EXCLUIR') {
      toast.error('Digite a palavra EXCLUIR para confirmar a limpeza.')
      return
    }
    resetData()
    setNameInput('Você')
    setConfirmInput('')
    setClearModalOpen(false)
  }

  return (
    <div className="space-y-6 max-w-4xl pb-16 animate-fade-in">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-bold tracking-tight text-foreground">Configurações</h2>
        <p className="text-sm text-muted-foreground mt-1">
          Gerencie seu perfil, preferências visuais e faça backup dos seus dados
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6">
        {/* 1. SEÇÃO PERFIL */}
        <section className="bg-card text-card-foreground rounded-2xl border border-border p-6 shadow-xs space-y-4">
          <div className="flex items-center gap-3 pb-3 border-b border-border/70">
            <div className="h-9 w-9 rounded-xl bg-indigo-50 text-indigo-600 dark:bg-indigo-950 dark:text-indigo-400 flex items-center justify-center">
              <User className="h-5 w-5" />
            </div>
            <div>
              <h3 className="font-bold text-base text-foreground">Perfil de Usuário</h3>
              <p className="text-xs text-muted-foreground">
                Nome exibido nas saudações e no cabeçalho do app
              </p>
            </div>
          </div>

          <form onSubmit={handleSaveName} className="space-y-4 pt-1 max-w-md">
            <div className="space-y-2">
              <Label htmlFor="display-name" className="text-sm font-medium">
                Nome de exibição
              </Label>
              <div className="flex items-center gap-2">
                <Input
                  id="display-name"
                  value={nameInput}
                  onChange={(e) => setNameInput(e.target.value)}
                  placeholder="Ex: João Silva ou Você"
                  className="rounded-xl"
                />
                <Button
                  type="submit"
                  className="bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs gap-1.5 shrink-0"
                >
                  <Save className="h-3.5 w-3.5" />
                  <span>Salvar</span>
                </Button>
              </div>
            </div>
          </form>
        </section>

        {/* 2. SEÇÃO APARÊNCIA */}
        <section className="bg-card text-card-foreground rounded-2xl border border-border p-6 shadow-xs space-y-4">
          <div className="flex items-center gap-3 pb-3 border-b border-border/70">
            <div className="h-9 w-9 rounded-xl bg-amber-50 text-amber-600 dark:bg-amber-950 dark:text-amber-400 flex items-center justify-center">
              {data.theme === 'dark' ? <Moon className="h-5 w-5" /> : <Sun className="h-5 w-5" />}
            </div>
            <div>
              <h3 className="font-bold text-base text-foreground">Aparência do Tema</h3>
              <p className="text-xs text-muted-foreground">
                Alterne entre modo claro e modo escuro para maior conforto visual
              </p>
            </div>
          </div>

          <div className="pt-2 flex flex-wrap gap-4">
            <button
              type="button"
              onClick={() => setTheme('light')}
              className={`flex-1 sm:max-w-[200px] p-4 rounded-xl border-2 text-left transition-all ${
                data.theme === 'light'
                  ? 'border-indigo-600 bg-indigo-50/40 dark:bg-indigo-950/20 shadow-xs'
                  : 'border-border hover:border-muted-foreground/30 bg-background'
              }`}
            >
              <div className="flex items-center justify-between mb-2">
                <Sun className="h-5 w-5 text-amber-500" />
                {data.theme === 'light' && (
                  <CheckCircle2 className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
                )}
              </div>
              <p className="font-semibold text-sm text-foreground">Modo Claro</p>
              <p className="text-xs text-muted-foreground mt-0.5">Fundo gelado e tons suaves</p>
            </button>

            <button
              type="button"
              onClick={() => setTheme('dark')}
              className={`flex-1 sm:max-w-[200px] p-4 rounded-xl border-2 text-left transition-all ${
                data.theme === 'dark'
                  ? 'border-indigo-600 bg-indigo-50/40 dark:bg-indigo-950/20 shadow-xs'
                  : 'border-border hover:border-muted-foreground/30 bg-background'
              }`}
            >
              <div className="flex items-center justify-between mb-2">
                <Moon className="h-5 w-5 text-indigo-400" />
                {data.theme === 'dark' && (
                  <CheckCircle2 className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
                )}
              </div>
              <p className="font-semibold text-sm text-foreground">Modo Escuro</p>
              <p className="text-xs text-muted-foreground mt-0.5">Alto contraste para a noite</p>
            </button>
          </div>
        </section>

        {/* 3. SEÇÃO DADOS & BACKUP */}
        <section className="bg-card text-card-foreground rounded-2xl border border-border p-6 shadow-xs space-y-4">
          <div className="flex items-center gap-3 pb-3 border-b border-border/70">
            <div className="h-9 w-9 rounded-xl bg-emerald-50 text-emerald-600 dark:bg-emerald-950 dark:text-emerald-400 flex items-center justify-center">
              <Download className="h-5 w-5" />
            </div>
            <div>
              <h3 className="font-bold text-base text-foreground">Gerenciamento de Dados</h3>
              <p className="text-xs text-muted-foreground">
                Faça download dos seus registros ou restaure um backup anterior
              </p>
            </div>
          </div>

          <div className="pt-2 grid grid-cols-1 sm:grid-cols-3 gap-3">
            {/* Exportar */}
            <Button
              type="button"
              variant="outline"
              onClick={exportData}
              className="h-12 rounded-xl flex items-center justify-center gap-2 border-border hover:border-indigo-500 hover:bg-indigo-50/40 dark:hover:bg-indigo-950/20 text-xs font-semibold"
            >
              <Download className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
              <span>Exportar Dados (.json)</span>
            </Button>

            {/* Importar */}
            <Button
              type="button"
              variant="outline"
              onClick={() => fileInputRef.current?.click()}
              className="h-12 rounded-xl flex items-center justify-center gap-2 border-border hover:border-emerald-500 hover:bg-emerald-50/40 dark:hover:bg-emerald-950/20 text-xs font-semibold"
            >
              <Upload className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
              <span>Importar Dados (.json)</span>
            </Button>
            <input
              ref={fileInputRef}
              type="file"
              accept=".json,application/json"
              onChange={handleFileChange}
              className="hidden"
            />

            {/* Limpar Todos os Dados */}
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                setConfirmInput('')
                setClearModalOpen(true)
              }}
              className="h-12 rounded-xl flex items-center justify-center gap-2 border-red-200 dark:border-red-900/60 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30 text-xs font-semibold"
            >
              <Trash2 className="h-4 w-4" />
              <span>Limpar Todos os Dados</span>
            </Button>
          </div>

          <div className="p-3 bg-muted/40 rounded-xl border border-border/60 text-xs text-muted-foreground space-y-1">
            <p>
              • <strong>Chave localStorage:</strong>{' '}
              <code className="font-mono text-foreground font-semibold">meu-dia-app-dados</code>
            </p>
            <p>
              • Total salvo no seu navegador: {data.tasks.length} tarefas, {data.events.length}{' '}
              compromissos, {data.habits.length} hábitos monitorados.
            </p>
          </div>
        </section>

        {/* 4. SEÇÃO SOBRE */}
        <section className="bg-card text-card-foreground rounded-2xl border border-border p-6 shadow-xs space-y-4">
          <div className="flex items-center gap-3 pb-3 border-b border-border/70">
            <div className="h-9 w-9 rounded-xl bg-blue-50 text-blue-600 dark:bg-blue-950 dark:text-blue-400 flex items-center justify-center">
              <Info className="h-5 w-5" />
            </div>
            <div>
              <h3 className="font-bold text-base text-foreground">Sobre o Aplicativo</h3>
              <p className="text-xs text-muted-foreground">
                Informações de sistema e licença de uso pessoal
              </p>
            </div>
          </div>

          <div className="space-y-3 text-xs text-muted-foreground leading-relaxed pt-1">
            <p>
              O <strong>Meu Dia</strong> foi desenvolvido para trazer o máximo de foco, velocidade e
              simplicidade à sua rotina diária. Ele consolida tarefas prioritárias, agenda horária
              minuto a minuto, hábitos com streaks contínuos e notas livres em um único painel
              coeso.
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-2">
              <div className="p-2.5 rounded-xl bg-muted/40 border border-border/50">
                <span className="text-[10px] uppercase font-bold text-muted-foreground">
                  Versão
                </span>
                <p className="font-mono font-semibold text-foreground text-xs mt-0.5">1.0.0</p>
              </div>
              <div className="p-2.5 rounded-xl bg-muted/40 border border-border/50">
                <span className="text-[10px] uppercase font-bold text-muted-foreground">
                  Localidade
                </span>
                <p className="font-mono font-semibold text-foreground text-xs mt-0.5">pt-BR</p>
              </div>
              <div className="p-2.5 rounded-xl bg-muted/40 border border-border/50">
                <span className="text-[10px] uppercase font-bold text-muted-foreground">
                  Persistência
                </span>
                <p className="font-mono font-semibold text-foreground text-xs mt-0.5">
                  localStorage
                </p>
              </div>
              <div className="p-2.5 rounded-xl bg-muted/40 border border-border/50">
                <span className="text-[10px] uppercase font-bold text-muted-foreground">
                  Design
                </span>
                <p className="font-mono font-semibold text-foreground text-xs mt-0.5">
                  Tailwind + Shadcn
                </p>
              </div>
            </div>
          </div>
        </section>
      </div>

      {/* Modal de Limpeza em Duas Etapas (Digitar EXCLUIR) */}
      <Dialog open={clearModalOpen} onOpenChange={setClearModalOpen}>
        <DialogContent className="sm:max-w-[440px] rounded-2xl p-6">
          <DialogHeader className="space-y-2">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-red-100 text-red-600 dark:bg-red-950 dark:text-red-400 mx-auto sm:mx-0">
              <ShieldAlert className="h-6 w-6" />
            </div>
            <DialogTitle className="text-lg font-bold text-foreground">
              Limpar Todos os Dados Permanentemente
            </DialogTitle>
            <DialogDescription className="text-xs text-muted-foreground space-y-2 pt-1">
              <p>
                Esta operação apagará todas as suas tarefas, notas, eventos e hábitos salvos no
                navegador e restaurará o estado inicial padrão.
              </p>
              <p className="font-semibold text-foreground">
                Para confirmar com segurança, digite a palavra{' '}
                <span className="text-red-500 font-mono">EXCLUIR</span> no campo abaixo:
              </p>
            </DialogDescription>
          </DialogHeader>

          <div className="py-2">
            <Input
              value={confirmInput}
              onChange={(e) => setConfirmInput(e.target.value)}
              placeholder="Digite EXCLUIR"
              className="font-mono text-center tracking-widest text-sm rounded-xl border-red-300 dark:border-red-900 focus-visible:ring-red-500"
              autoFocus
            />
          </div>

          <DialogFooter className="gap-2 sm:gap-0 pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setClearModalOpen(false)}
              className="rounded-xl text-xs"
            >
              Cancelar
            </Button>
            <Button
              type="button"
              disabled={confirmInput.trim().toUpperCase() !== 'EXCLUIR'}
              onClick={handleConfirmClear}
              className="bg-red-600 hover:bg-red-700 disabled:opacity-40 text-white rounded-xl text-xs font-semibold shadow-xs"
            >
              Confirmar Exclusão
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
