import { useState } from 'react'
import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import {
  CalendarCheck2,
  Compass,
  Heart,
  LayoutDashboard,
  PlayCircle,
  Plus,
  ShieldCheck,
  UserRound,
  X,
} from 'lucide-react'
import type { Profile } from '@/lib/types'
import { useApp } from '@/store/store'
import { Button } from '@/components/ui/button'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { Separator } from '@/components/ui/separator'
import { DemoGuide } from '@/components/DemoGuide'
import { cn } from '@/lib/utils'

/** Marca "Abre Espaço": porta entreaberta. */
export function DoorGlyph({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
      <path
        d="M5 20V5.2A1.2 1.2 0 0 1 6.2 4h9.1a1.2 1.2 0 0 1 1.2 1.2V20"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M14.2 6.6 8 7.9v11.3l6.2-1.4z"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      <circle cx="12.5" cy="13" r="0.9" fill="currentColor" />
      <path
        d="M17 17.5a8 8 0 0 1-1.6 4.6"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        opacity="0.55"
      />
    </svg>
  )
}

const MENU_LINKS = [
  { to: '/', label: 'Explorar espaços', icon: Compass, end: true },
  { to: '/reservas', label: 'Meus pedidos', icon: CalendarCheck2, end: false },
  { to: '/gestor', label: 'Meus espaços', icon: LayoutDashboard, end: false },
  { to: '/?favoritos=1', label: 'Favoritos', icon: Heart, end: false },
]

const PROFILE_LABEL: Record<Profile, string> = {
  organizador: 'Organizador',
  gestor: 'Gestor',
}

export function AppShell() {
  const { profile, setProfile, notice, dismissNotice } = useApp()
  const [guideOpen, setGuideOpen] = useState(false)
  const navigate = useNavigate()

  return (
    <div className="flex min-h-dvh flex-col bg-background">
      <a href="#conteudo" className="skip-link">
        Pular para o conteúdo
      </a>

      <header className="sticky top-0 z-40 border-b border-border bg-card/95 backdrop-blur no-print">
        <div className="mx-auto flex h-16 max-w-[1320px] items-center gap-3 px-4">
          <NavLink
            to="/"
            className="flex items-center gap-2 rounded-md"
            aria-label="Abre Espaço — início"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-ink text-white">
              <DoorGlyph className="h-5 w-5" />
            </span>
            <span className="text-lg font-bold leading-none text-ink">Abre Espaço</span>
          </NavLink>

          <div className="ml-auto flex items-center gap-1 sm:gap-2">
            <NavLink
              to="/gestor"
              className={({ isActive }) =>
                cn(
                  'hidden rounded-md px-3 py-2 text-sm font-semibold transition-colors sm:inline-flex',
                  isActive ? 'text-ink' : 'text-ink-nav hover:text-ink',
                )
              }
            >
              Anunciar espaço
            </NavLink>

            <Popover>
              <PopoverTrigger asChild>
                <Button className="rounded-full px-5">
                  <UserRound className="h-4 w-4" aria-hidden="true" />
                  Entrar
                </Button>
              </PopoverTrigger>
              <PopoverContent align="end" className="w-72 p-2">
                <div className="px-2 py-2">
                  <p className="text-xs font-semibold uppercase tracking-wide text-ink-muted">
                    Você está como
                  </p>
                  <div className="mt-2 grid grid-cols-2 gap-1 rounded-lg bg-muted p-1">
                    {(['organizador', 'gestor'] as Profile[]).map((value) => (
                      <button
                        key={value}
                        type="button"
                        onClick={() => setProfile(value)}
                        aria-pressed={profile === value}
                        className={cn(
                          'rounded-md px-2 py-1.5 text-sm font-semibold transition-colors',
                          profile === value
                            ? 'bg-card text-ink shadow-sm'
                            : 'text-ink-nav hover:text-ink',
                        )}
                      >
                        {PROFILE_LABEL[value]}
                      </button>
                    ))}
                  </div>
                  <p className="mt-2 text-xs text-ink-soft">
                    {profile === 'gestor'
                      ? 'No perfil Gestor você decide propostas e gerencia os ambientes.'
                      : 'No perfil Organizador você busca, favorita e propõe horários.'}
                  </p>
                </div>

                <Separator className="my-1" />

                <nav aria-label="Área da conta" className="grid gap-0.5">
                  {MENU_LINKS.map((item) => {
                    const Icon = item.icon
                    return (
                      <button
                        key={item.to}
                        type="button"
                        onClick={() => navigate(item.to)}
                        className="flex items-center gap-2.5 rounded-md px-2.5 py-2 text-sm font-semibold text-ink-soft transition-colors hover:bg-lilac/60 hover:text-ink"
                      >
                        <Icon className="h-4 w-4" aria-hidden="true" />
                        {item.label}
                      </button>
                    )
                  })}
                </nav>

                <Separator className="my-1" />

                <button
                  type="button"
                  onClick={() => navigate('/gestor')}
                  className="flex items-center gap-2.5 rounded-md px-2.5 py-2 text-sm font-semibold text-ink-soft transition-colors hover:bg-lilac/60 hover:text-ink sm:hidden"
                >
                  <Plus className="h-4 w-4" aria-hidden="true" />
                  Anunciar espaço
                </button>
                <button
                  type="button"
                  onClick={() => setGuideOpen(true)}
                  className="flex w-full items-center gap-2.5 rounded-md px-2.5 py-2 text-sm font-semibold text-ink-soft transition-colors hover:bg-lilac/60 hover:text-ink"
                >
                  <PlayCircle className="h-4 w-4" aria-hidden="true" />
                  Roteiro de demonstração
                </button>
              </PopoverContent>
            </Popover>
          </div>
        </div>
      </header>

      <div className="border-b border-border bg-muted/60 no-print">
        <p className="mx-auto max-w-[1320px] px-4 py-1 text-[11px] text-ink-soft">
          Protótipo demonstrativo. Instituições, espaços, endereços e valores são fictícios. Perfil
          atual: <strong className="font-semibold text-ink">{PROFILE_LABEL[profile]}</strong>.
        </p>
      </div>

      {notice && (
        <div className="mx-auto w-full max-w-[1320px] px-4 pt-4 no-print" aria-live="polite">
          <div
            className={cn(
              'flex items-start gap-3 rounded-lg border px-4 py-3 text-sm',
              notice.tone === 'success'
                ? 'border-emerald-300 bg-emerald-50 text-emerald-900'
                : notice.tone === 'error'
                  ? 'border-rose-300 bg-rose-50 text-rose-900'
                  : 'border-sky/50 bg-lilac/60 text-ink',
            )}
          >
            <span className="flex-1">{notice.message}</span>
            <button
              type="button"
              onClick={dismissNotice}
              className="rounded-md p-0.5 hover:bg-black/5"
              aria-label="Fechar aviso"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      )}

      <main id="conteudo" className="mx-auto w-full max-w-[1320px] flex-1 px-4 py-6">
        <Outlet />
      </main>

      <footer className="border-t border-border bg-card no-print">
        <div className="mx-auto max-w-[1320px] px-4 py-6 text-xs text-ink-soft">
          <p className="flex items-center gap-2 font-semibold text-ink">
            <ShieldCheck className="h-4 w-4 text-sky-link" aria-hidden="true" />
            Abre Espaço · Ideathon TerritórIA
          </p>
          <p className="mt-1">
            Espaços do Setor Leste Universitário, em Goiânia, referenciados pela Praça Universitária.
            Todos os dados são demonstrativos e o mapa e as plantas são ilustrativos.
          </p>
        </div>
      </footer>

      <DemoGuide open={guideOpen} onOpenChange={setGuideOpen} />
    </div>
  )
}
