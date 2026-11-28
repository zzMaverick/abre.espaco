import { useState } from 'react'
import { Link } from 'react-router-dom'
import {
  AlertTriangle,
  CalendarDays,
  CheckCircle2,
  Clock3,
  Lightbulb,
  Send,
  ShieldCheck,
} from 'lucide-react'
import type { Space } from '@/lib/types'
import { evaluateRequest } from '@/lib/availability'
import { DURATION_LABELS, DURATION_OPTIONS, TIME_OPTIONS } from '@/lib/filters'
import {
  addMinutes,
  brl,
  dateKey,
  fmtLongDate,
  fmtRange,
  fmtTime,
  formatHours,
  parseISO,
  toTime,
} from '@/lib/time'
import { useApp } from '@/store/store'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Calendar } from '@/components/ui/calendar'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Separator } from '@/components/ui/separator'
import { format } from 'date-fns'
import { ptBR } from 'date-fns/locale'

/**
 * Quadro de reserva do anúncio: preço, data, hora inicial, duração, pessoas,
 * total e o botão de envio. Em cessões gratuitas, o botão vira "Solicitar uso"
 * e o pedido depende da aprovação da instituição.
 */
export function RequestPanel({
  space,
  defaults,
  idPrefix = 'pedido',
  onSubmitted,
}: {
  space: Space
  defaults: { date: string; start: string; durationHours: number; people: number }
  idPrefix?: string
  onSubmitted?: () => void
}) {
  const { bookings, dateBlocks, requestBooking } = useApp()
  const [date, setDate] = useState(defaults.date)
  const [start, setStart] = useState(defaults.start)
  const [durationHours, setDurationHours] = useState(defaults.durationHours)
  const [people, setPeople] = useState(defaults.people)
  const [activity, setActivity] = useState('')
  const [calendarOpen, setCalendarOpen] = useState(false)
  const [reviewOpen, setReviewOpen] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(null)

  const isFree = space.modality === 'gratuito'
  const requesterName = 'Marlene Souza'
  const contact = '(62) 9 8888-1234'
  const evaluation = evaluateRequest(
    space,
    bookings,
    { date, start, durationHours, people },
    dateBlocks,
  )
  const end = addMinutes(start, durationHours * 60)
  const total = isFree ? null : Math.round((space.pricePerHour ?? 0) * durationHours)

  const priceLabel = isFree ? 'Uso gratuito' : `R$ ${space.pricePerHour ?? 0} / hora`

  const applySuggestion = () => {
    if (!evaluation.suggestion) return
    setDate(evaluation.suggestion.date)
    setStart(toTime(evaluation.suggestion.start))
    setError(null)
  }

  const submit = () => {
    const result = requestBooking({
      spaceId: space.id,
      date,
      start,
      durationHours,
      people,
      activity: activity.trim() || 'Atividade comunitária',
      requester: `${requesterName} · ${contact}`,
    })
    if (!result.ok) {
      setError(result.message)
      return
    }
    setReviewOpen(false)
    setError(null)
    setSuccess(
      isFree
        ? `Pedido enviado para ${space.institution}. A cessão depende da aprovação da instituição; acompanhe a resposta em "Meus pedidos".`
        : `Proposta enviada para ${space.institution}. Acompanhe a resposta em "Meus pedidos".`,
    )
    onSubmitted?.()
  }

  return (
    <div className="grid gap-4 rounded-2xl border border-border bg-card p-5 shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-ink-muted">
            {isFree ? 'Cessão gratuita' : 'Locação por hora'}
          </p>
          <p className="mt-0.5 text-2xl font-bold text-ink">{priceLabel}</p>
        </div>
        {!isFree && (
          <span className="rounded-full bg-lilac px-3 py-1 text-xs font-semibold text-ink">{`Mín. 2h`}</span>
        )}
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <div className="grid gap-1.5 sm:col-span-2">
          <Label htmlFor={`${idPrefix}-data`}>Data</Label>
          <Popover open={calendarOpen} onOpenChange={setCalendarOpen}>
            <PopoverTrigger asChild>
              <Button
                id={`${idPrefix}-data`}
                type="button"
                variant="outline"
                className="h-11 justify-start font-normal"
              >
                <CalendarDays className="size-4 text-ink-muted" aria-hidden="true" />
                {format(parseISO(date), "EEEE, d 'de' MMMM", { locale: ptBR })}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0" align="start">
              <Calendar
                mode="single"
                selected={parseISO(date)}
                onSelect={(day) => {
                  if (!day) return
                  setDate(dateKey(day))
                  setCalendarOpen(false)
                  setError(null)
                }}
                initialFocus
              />
            </PopoverContent>
          </Popover>
        </div>

        <div className="grid gap-1.5">
          <Label htmlFor={`${idPrefix}-inicio`}>Hora inicial</Label>
          <Select
            value={start}
            onValueChange={(value) => {
              setStart(value)
              setError(null)
            }}
          >
            <SelectTrigger id={`${idPrefix}-inicio`} className="h-11">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {TIME_OPTIONS.map((time) => (
                <SelectItem key={time} value={time}>
                  {fmtTime(time)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="grid gap-1.5">
          <Label htmlFor={`${idPrefix}-duracao`}>Duração</Label>
          <Select
            value={String(durationHours)}
            onValueChange={(value) => {
              setDurationHours(Number(value))
              setError(null)
            }}
          >
            <SelectTrigger id={`${idPrefix}-duracao`} className="h-11">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {DURATION_OPTIONS.map((hours) => (
                <SelectItem key={hours} value={String(hours)}>
                  {DURATION_LABELS[hours] ?? formatHours(hours)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="grid gap-1.5 sm:col-span-2">
          <Label htmlFor={`${idPrefix}-pessoas`}>Quantidade de pessoas</Label>
          <Input
            id={`${idPrefix}-pessoas`}
            type="number"
            min={1}
            max={space.capacity}
            inputMode="numeric"
            className="h-11"
            value={people}
            onChange={(event) => {
              setPeople(Math.max(1, Number(event.target.value) || 1))
              setError(null)
            }}
          />
          <p className="text-xs text-ink-muted">Capacidade do ambiente: {space.capacity} pessoas</p>
        </div>

        <div className="grid gap-1.5 sm:col-span-2">
          <Label htmlFor={`${idPrefix}-atividade`}>Atividade pretendida</Label>
          <Input
            id={`${idPrefix}-atividade`}
            className="h-11"
            value={activity}
            placeholder="Ex.: vôlei de bairro, oficina de bordado"
            onChange={(event) => setActivity(event.target.value)}
          />
        </div>
      </div>

      <div className="rounded-xl border border-border bg-muted p-4">
        <div className="flex items-center gap-1.5 text-sm text-ink-soft">
          <Clock3 className="size-4 shrink-0" aria-hidden="true" />
          {fmtLongDate(date)} · {fmtRange(start, end)} · {formatHours(durationHours)}
        </div>
        <Separator className="my-3" />
        {isFree ? (
          <p className="text-sm font-bold text-ink">Sem custo — cessão aprovada pela instituição</p>
        ) : (
          <dl className="grid gap-1.5 text-sm">
            <div className="flex items-center justify-between">
              <dt className="text-ink-soft">{formatHours(durationHours)} × R$ {space.pricePerHour}</dt>
              <dd className="text-ink">{brl(total ?? 0)}</dd>
            </div>
            <div className="flex items-center justify-between border-t border-border pt-2">
              <dt className="font-semibold text-ink">Total do período</dt>
              <dd className="text-xl font-bold text-ink">{brl(total ?? 0)}</dd>
            </div>
          </dl>
        )}
      </div>

      {!evaluation.ok && (
        <Alert variant={evaluation.reason === 'capacidade' ? 'danger' : 'warning'}>
          <AlertTriangle aria-hidden="true" />
          <AlertTitle>
            {evaluation.reason === 'capacidade'
              ? 'Grupo maior que a capacidade do ambiente'
              : evaluation.reason === 'fora-do-horario'
                ? 'Fora dos horários abertos à comunidade'
                : 'Intervalo já ocupado'}
          </AlertTitle>
          <AlertDescription>
            <p>{evaluation.message}</p>
            {evaluation.suggestion && (
              <div className="mt-3 flex flex-wrap items-center gap-2">
                <Lightbulb className="size-4" aria-hidden="true" />
                <span className="font-semibold">
                  Próximo intervalo compatível: {fmtLongDate(evaluation.suggestion.date)},{' '}
                  {fmtRange(toTime(evaluation.suggestion.start), toTime(evaluation.suggestion.end))}
                </span>
                <Button type="button" size="sm" variant="outline" onClick={applySuggestion}>
                  Usar este horário
                </Button>
              </div>
            )}
          </AlertDescription>
        </Alert>
      )}

      {success && (
        <Alert variant="success">
          <CheckCircle2 aria-hidden="true" />
          <AlertTitle>Pedido registrado</AlertTitle>
          <AlertDescription>
            <p>{success}</p>
            <Button asChild size="sm" variant="outline" className="mt-3">
              <Link to="/reservas">Ver meus pedidos</Link>
            </Button>
          </AlertDescription>
        </Alert>
      )}

      {error && (
        <Alert variant="danger">
          <AlertTitle>Não foi possível enviar</AlertTitle>
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      <Button type="button" size="lg" disabled={!evaluation.ok} onClick={() => setReviewOpen(true)}>
        <Send className="size-4" aria-hidden="true" />
        {isFree ? 'Solicitar uso' : 'Enviar proposta'}
      </Button>

      {isFree && (
        <p className="flex items-start gap-1.5 text-xs text-ink-muted">
          <ShieldCheck className="mt-0.5 size-3.5 shrink-0" aria-hidden="true" />
          A cessão gratuita depende da aprovação de {space.institution}. O pedido fica pendente até a
          resposta.
        </p>
      )}
      {!isFree && (
        <p className="flex items-start gap-1.5 text-xs text-ink-muted">
          <ShieldCheck className="mt-0.5 size-3.5 shrink-0" aria-hidden="true" />
          O valor só é cobrado após a aprovação da proposta pela instituição.
        </p>
      )}

      <Dialog open={reviewOpen} onOpenChange={setReviewOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{isFree ? 'Confirmar solicitação de uso' : 'Confirmar proposta'}</DialogTitle>
            <DialogDescription>
              Confira o intervalo, as condições do ambiente e o valor antes de enviar.
            </DialogDescription>
          </DialogHeader>

          <dl className="grid gap-2 rounded-xl border border-border bg-muted p-4 text-sm">
            <div className="flex items-start justify-between gap-4">
              <dt className="text-ink-soft">Ambiente</dt>
              <dd className="text-right font-semibold text-ink">
                {space.name}
                <span className="block text-xs font-normal text-ink-soft">{space.institution}</span>
              </dd>
            </div>
            <div className="flex items-start justify-between gap-4">
              <dt className="text-ink-soft">Data e horário</dt>
              <dd className="text-right font-semibold text-ink">
                {fmtLongDate(date)}
                <span className="block text-xs font-normal text-ink-soft">
                  {fmtRange(start, end)} · {formatHours(durationHours)}
                </span>
              </dd>
            </div>
            <div className="flex items-start justify-between gap-4">
              <dt className="text-ink-soft">Atividade</dt>
              <dd className="text-right font-semibold text-ink">
                {activity.trim() || 'Atividade comunitária'}
              </dd>
            </div>
            <div className="flex items-start justify-between gap-4">
              <dt className="text-ink-soft">Pessoas</dt>
              <dd className="text-right font-semibold text-ink">
                {people} de {space.capacity} lugares
              </dd>
            </div>
            <div className="flex items-start justify-between gap-4">
              <dt className="text-ink-soft">Valor</dt>
              <dd className="text-right font-semibold text-ink">
                {isFree ? 'Gratuito' : `${brl(total ?? 0)} (${formatHours(durationHours)} × R$ ${space.pricePerHour})`}
              </dd>
            </div>
            <div className="flex items-start justify-between gap-4">
              <dt className="text-ink-soft">Quem solicita</dt>
              <dd className="text-right text-xs text-ink-soft">
                {requesterName} · {contact}
              </dd>
            </div>
          </dl>

          <p className="flex items-center gap-2 text-xs text-ink-muted">
            <Clock3 className="size-3.5" aria-hidden="true" />
            {isFree
              ? 'Depois do envio, o pedido aparece como pendente até a instituição aprovar.'
              : 'Depois do envio, a proposta aparece como pendente no painel da instituição.'}
          </p>

          <DialogFooter>
            <Button type="button" variant="ghost" onClick={() => setReviewOpen(false)}>
              Voltar
            </Button>
            <Button type="button" onClick={submit}>
              {isFree ? 'Enviar solicitação' : 'Enviar proposta'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
