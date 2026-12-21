import { logoClair, logoSombre } from './logo'
/**
 * Coquille de l'application : barre latérale (matières), en-tête mobile,
 * recherche globale et aiguillage vers la bonne page.
 */
import { useEffect, useState } from 'react'
import { BookA, Home, Menu, Search, Settings, Cloud, CloudOff } from 'lucide-react'
import { cn } from '@/lib/utils'
import { subjectMastery, subjects } from '@/lib/content'
import { initServerSync, useProgress, useSyncStatus } from '@/lib/store'
import { navigate, useRoute, type Route } from '@/lib/router'
import { useApplyTheme } from '@/lib/theme'
import { HomePage } from '@/pages/HomePage'
import { SubjectPage } from '@/pages/SubjectPage'
import { LessonPage } from '@/pages/LessonPage'
import { QuizPage } from '@/pages/QuizPage'
import { CardsPage } from '@/pages/CardsPage'
import { SettingsPage } from '@/pages/SettingsPage'
import { FichePage } from '@/pages/FichePage'
import { GlossaryPage } from '@/pages/GlossaryPage'
import { SearchDialog } from '@/components/SearchDialog'
import { Kbd, subjectStyle } from '@/components/bits'
import { Sheet, SheetContent, SheetTitle } from '@/components/ui/sheet'

export default function App() {
  useApplyTheme()
  const route = useRoute()
  const [searchOpen, setSearchOpen] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)

  useEffect(() => {
    initServerSync()
  }, [])

  // Ctrl+K / Cmd+K ou « / » : recherche
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const typing = ['INPUT', 'TEXTAREA'].includes((e.target as HTMLElement).tagName)
      if ((e.key === 'k' && (e.ctrlKey || e.metaKey)) || (e.key === '/' && !typing)) {
        e.preventDefault()
        setSearchOpen(true)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  // Les sessions (quiz, cartes) prennent tout l'écran, sans barre latérale
  const focusMode = route.name === 'quiz' || route.name === 'cards'

  return (
    <div className="min-h-screen">
      {!focusMode && (
        <aside className="no-print fixed inset-y-0 left-0 z-30 hidden w-64 border-r bg-card lg:block">
          <Sidebar route={route} onSearch={() => setSearchOpen(true)} />
        </aside>
      )}

      {/* En-tête mobile */}
      {!focusMode && (
        <header className="no-print sticky top-0 z-20 flex h-14 items-center justify-between border-b bg-background/95 px-4 backdrop-blur lg:hidden">
          <button onClick={() => setMenuOpen(true)} className="-ml-2 p-2" aria-label="Ouvrir le menu">
            <Menu className="h-5 w-5" />
          </button>
          <button onClick={() => navigate({ name: 'home' })} aria-label="Accueil">
            <Logo className="h-7" />
          </button>
          <button onClick={() => setSearchOpen(true)} className="-mr-2 p-2" aria-label="Rechercher">
            <Search className="h-5 w-5" />
          </button>
        </header>
      )}
      <Sheet open={menuOpen} onOpenChange={setMenuOpen}>
        <SheetContent side="left" className="w-72 p-0">
          <SheetTitle className="sr-only">Menu</SheetTitle>
          <Sidebar route={route} onSearch={() => { setMenuOpen(false); setSearchOpen(true) }} onNavigate={() => setMenuOpen(false)} />
        </SheetContent>
      </Sheet>

      <main className={cn('app-main px-4 py-6 sm:px-6 lg:py-10', !focusMode && 'lg:ml-64 lg:px-10')}>
        <div className={cn('mx-auto', focusMode ? 'max-w-3xl' : 'max-w-6xl')}>
          <Page route={route} />
        </div>
      </main>

      <SearchDialog open={searchOpen} onOpenChange={setSearchOpen} />
    </div>
  )
}

function Page({ route }: { route: Route }) {
  switch (route.name) {
    case 'home': return <HomePage />
    case 'subject': return <SubjectPage key={route.id} id={route.id} tab={route.tab} />
    case 'lesson': return <LessonPage key={`${route.subjectId}/${route.chapterId}`} subjectId={route.subjectId} chapterId={route.chapterId} />
    case 'quiz': return <QuizPage key={route.key} session={route.session} />
    case 'cards': return <CardsPage key={route.key} session={route.session} />
    case 'settings': return <SettingsPage />
    case 'fiche': return <FichePage key={route.subjectId} subjectId={route.subjectId} />
    case 'glossary': return <GlossaryPage key={route.term ?? ''} term={route.term} />
  }
}

function Sidebar({ route, onSearch, onNavigate }: { route: Route; onSearch: () => void; onNavigate?: () => void }) {
  const progress = useProgress()
  const sync = useSyncStatus()
  const activeSubject =
    route.name === 'subject' ? route.id : route.name === 'lesson' || route.name === 'fiche' ? route.subjectId : null
  const go = (r: Route) => {
    navigate(r)
    onNavigate?.()
  }

  return (
    <div className="flex h-full flex-col">
      <button onClick={() => go({ name: 'home' })} className="px-5 pb-4 pt-6 text-left">
        <Logo className="h-10" />
        <span className="label-caps mt-2 block">Révisions M1 · Semestre 1</span>
      </button>

      <div className="px-3">
        <button
          onClick={onSearch}
          className="flex w-full items-center gap-2 rounded-md border bg-background px-3 py-2 text-sm text-muted-foreground hover:text-foreground"
        >
          <Search className="h-4 w-4" />
          <span className="flex-1 text-left">Rechercher</span>
          <Kbd>Ctrl K</Kbd>
        </button>
      </div>

      <nav className="mt-4 flex-1 overflow-y-auto px-3 pb-4">
        <NavItem active={route.name === 'home'} onClick={() => go({ name: 'home' })}>
          <Home className="h-4 w-4" /> Tableau de bord
        </NavItem>
        <NavItem active={route.name === 'glossary'} onClick={() => go({ name: 'glossary' })}>
          <BookA className="h-4 w-4" /> Glossaire
        </NavItem>

        <p className="label-caps mb-1 mt-5 px-2">Matières</p>
        <ul className="space-y-px">
          {subjects.map((s) => {
            const m = subjectMastery(s, progress)
            return (
              <li key={s.id} style={subjectStyle(s)}>
                <NavItem active={activeSubject === s.id} onClick={() => go({ name: 'subject', id: s.id, tab: 'chapitres' })}>
                  <span className="subject-tab h-4 w-1 shrink-0 rounded-full" aria-hidden />
                  <span className="w-11 shrink-0 font-mono text-[11px] font-bold">{s.code}</span>
                  <span className="min-w-0 flex-1 truncate text-[13px]">{s.name}</span>
                  <span className="tabular text-[11px] text-muted-foreground">{Math.round(m.value * 100)}%</span>
                </NavItem>
              </li>
            )
          })}
        </ul>
      </nav>

      <div className="border-t px-3 py-3">
        <NavItem active={route.name === 'settings'} onClick={() => go({ name: 'settings' })}>
          <Settings className="h-4 w-4" /> Réglages
          <span className="ml-auto text-muted-foreground" title={sync === 'local' ? 'Sauvegarde locale' : 'Synchronisé'}>
            {sync === 'local' || sync === 'error' ? <CloudOff className="h-3.5 w-3.5" /> : <Cloud className="h-3.5 w-3.5" />}
          </span>
        </NavItem>
      </div>
    </div>
  )
}

function NavItem({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      onClick={onClick}
      className={cn(
        'flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left text-sm transition-colors',
        active ? 'bg-accent font-semibold text-accent-foreground' : 'text-foreground/80 hover:bg-muted',
      )}
      aria-current={active ? 'page' : undefined}
    >
      {children}
    </button>
  )
}

/** Logo CRYPTIS : version à anneau foncé en thème clair, anneau clair en thème sombre. */
function Logo({ className = '' }: { className?: string }) {
  return (
    <>
      <img src={logoClair} alt="CRYPTIS – Révisions M1" className={`${className} w-auto dark:hidden`} />
      <img src={logoSombre} alt="CRYPTIS – Révisions M1" className={`${className} hidden w-auto dark:block`} />
    </>
  )
}
