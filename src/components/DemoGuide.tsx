import { useNavigate } from 'react-router-dom'
import {
  ArrowRight,
  CheckCircle2,
  CircleDashed,
  Info,
  RefreshCcw,
  ShieldCheck,
  Sparkles,
  UserRound,
} from 'lucide-react'
import { useState } from 'react'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Badge } from '@/components/ui/badge'
import {
  DEMO_ACTIVITY,
  DEMO_MAX_HOURS,
  DEMO_MIN_HOURS,
  DEMO_PARTICIPANTS,
  DEMO_REQUESTER,
  DEMO_SPACE_ID,
  DEMO_START,
  useApp,
} from '@/store/store'
import { fmtLongDate, fmtTime, toTime, toMinutes } from '@/lib/time'
import { cn } from '@/lib/utils'

export function DemoGuide({
  open,
  onOpenChange,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  const {
    bookings,
    demo,
    seedDemoScenario,
    createDemoRequest,
    approveBooking,
    advanceAfterEvent,
    setDemoEventDuration,
    setProfile,
  } = useApp()
  const navigate = useNavigate()
  const [confirmReset, setConfirmReset] = useState(false)
  const [notice, setNotice] = useState<string | null>(null)

  const saturday = demo.saturdayIso
  const duration = demo.durationHours
  const demoBooking = bookings.find(
    (booking) =>
      booking.spaceId === DEMO_SPACE_ID && booking.date === saturday && booking.requester === DEMO_REQUESTER,
  )
  const end = toTime(toMinutes(DEMO_START) + duration * 60)

  const steps = [
    {
      title: '1. Carga de demonstração',
      body: `Restaura o cenário inicial: a quadra da escola abre das 8h às 12h, quatro horas ofertadas à comunidade. Sábado usado: ${fmtLongDate(saturday)}.`,
      done: true,
      icon: RefreshCcw,
    },
    {
      title: '2. Moradora solicita o horário',
      body: `Perfil Organizador: ${DEMO_PARTICIPANTS} pessoas, das ${fmtTime(DEMO_START)} às ${fmtTime(end)}, para ${DEMO_ACTIVITY.toLowerCase()}.`,
      done: Boolean(demoBooking),
      icon: UserRound,
    },
    {
      title: '3. Escola aprova o pedido',
      body: 'Perfil Gestor: a agenda passa a mostrar 8h–9h livre, 9h–11h reservado e 11h–12h livre.',
      done: demoBooking?.status === 'aprovado' || demoBooking?.status === 'realizado',
      icon: ShieldCheck,
    },
    {
      title: '4. Avançar para depois do evento',
      body: 'O gestor registra que a atividade aconteceu: 2h de uso realizado e 50% de aproveitamento das horas ofertadas.',
      done: demoBooking?.status === 'realizado',
      icon: Sparkles,
    },
  ]

  const apply = (result: { ok: boolean; message: string }) => setNotice(result.message)

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>Roteiro de demonstração · Abra o Sábado</DialogTitle>
          <DialogDescription>
            Sequência de 90 segundos para a banca. Os números vêm da mesma agenda que alimenta as
            reservas.
          </DialogDescription>
        </DialogHeader>

        <ol className="grid gap-3">
          {steps.map((step) => (
            <li
              key={step.title}
              className={cn(
                'flex gap-3 rounded-lg border px-4 py-3',
                step.done ? 'border-[#BEDFC9] bg-[#F2F9F4]' : 'border-border bg-card',
              )}
            >
              {step.done ? (
                <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[#1C6B3A]" aria-hidden="true" />
              ) : (
                <CircleDashed className="mt-0.5 h-5 w-5 shrink-0 text-ink-muted" aria-hidden="true" />
              )}
              <div className="min-w-0">
                <p className="text-sm font-bold text-ink">{step.title}</p>
                <p className="mt-0.5 text-sm text-ink-soft">{step.body}</p>
              </div>
            </li>
          ))}
        </ol>

        <div className="rounded-lg border border-border bg-muted px-4 py-3">
          <p className="text-sm font-semibold text-ink">Duração do evento (afeta os indicadores)</p>
          <div className="mt-2 flex flex-wrap gap-2">
            {Array.from({ length: DEMO_MAX_HOURS - DEMO_MIN_HOURS + 1 }, (_, i) => DEMO_MIN_HOURS + i).map(
              (hours) => (
                <Button
                  key={hours}
                  type="button"
                  size="sm"
                  variant={hours === duration ? 'default' : 'outline'}
                  aria-pressed={hours === duration}
                  onClick={() => apply(setDemoEventDuration(hours))}
                >
                  {hours}h
                </Button>
              ),
            )}
            <span className="self-center text-xs text-ink-muted">
              Período: {fmtTime(DEMO_START)} às {fmtTime(end)} no sábado selecionado.
            </span>
          </div>
        </div>

        {notice && (
          <Alert variant="info">
            <Info aria-hidden="true" />
            <AlertTitle>Passo aplicado</AlertTitle>
            <AlertDescription>{notice}</AlertDescription>
          </Alert>
        )}

        {confirmReset ? (
          <Alert variant="warning">
            <AlertTitle>Restaurar o cenário inicial?</AlertTitle>
            <AlertDescription>
              <p>
                A carga de demonstração apaga as solicitações registradas e devolve a agenda original
                dos seis ambientes. Sábado de referência: {fmtLongDate(saturday)}.
              </p>
              <div className="mt-3 flex gap-2">
                <Button
                  size="sm"
                  onClick={() => {
                    apply(seedDemoScenario())
                    setConfirmReset(false)
                  }}
                >
                  Confirmar carga de demonstração
                </Button>
                <Button size="sm" variant="ghost" onClick={() => setConfirmReset(false)}>
                  Cancelar
                </Button>
              </div>
            </AlertDescription>
          </Alert>
        ) : (
          <div className="grid gap-2">
            <Button
              variant="outline"
              onClick={() => {
                setConfirmReset(true)
                setNotice(null)
              }}
            >
              <RefreshCcw className="h-4 w-4" aria-hidden="true" />
              Carga de demonstração (restaurar cenário)
            </Button>

            <div className="grid gap-2 sm:grid-cols-3">
              <Button
                variant="secondary"
                onClick={() => {
                  setProfile('organizador')
                  const existing = bookings.find(
                    (booking) =>
                      booking.spaceId === DEMO_SPACE_ID &&
                      booking.date === saturday &&
                      booking.requester === DEMO_REQUESTER,
                  )
                  apply(existing ? { ok: true, message: 'Pedido da moradora já está registrado.' } : createDemoRequest())
                }}
              >
                <UserRound className="h-4 w-4" aria-hidden="true" />
                2. Solicitar
              </Button>

              <Button
                variant="secondary"
                disabled={!demoBooking || demoBooking.status !== 'pendente'}
                onClick={() => {
                  setProfile('gestor')
                  if (!demoBooking) return
                  apply(approveBooking(demoBooking.id))
                  navigate('/gestor')
                }}
              >
                <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                3. Aprovar
              </Button>

              <Button
                variant="secondary"
                disabled={!demoBooking || demoBooking.status !== 'aprovado'}
                onClick={() => {
                  setProfile('gestor')
                  apply(advanceAfterEvent())
                  navigate('/gestor')
                }}
              >
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
                4. Registrar realização
              </Button>
            </div>
          </div>
        )}

        <DialogFooter className="items-center sm:justify-between">
          <Badge variant="muted">Dados demonstrativos</Badge>
          <Button variant="ghost" onClick={() => onOpenChange(false)}>
            Fechar
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
