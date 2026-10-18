/* 404 Page - Displays when a user attempts to access a non-existent route - translate to the language of the user */
import { useLocation } from 'react-router-dom'
import { useEffect } from 'react'

const NotFound = () => {
  const location = useLocation()

  useEffect(() => {
    console.error('404 Error: User attempted to access non-existent route:', location.pathname)
  }, [location.pathname])

  return (
    <div className="min-h-screen flex items-center justify-center bg-background text-foreground p-4">
      <div className="text-center space-y-4 max-w-md p-8 rounded-2xl bg-card border border-border shadow-md">
        <h1 className="text-6xl font-extrabold text-indigo-600 dark:text-indigo-400">404</h1>
        <p className="text-lg font-medium text-foreground">Página não encontrada</p>
        <p className="text-xs text-muted-foreground">
          O caminho solicitado não existe ou foi movido.
        </p>
        <div className="pt-2">
          <a
            href="/"
            className="inline-flex items-center justify-center px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-medium text-sm transition-all"
          >
            Voltar para Visão do Dia
          </a>
        </div>
      </div>
    </div>
  )
}

export default NotFound
