import { useMemo, useState } from 'react'
import {
  AlertTriangle,
  Ban,
  Building2,
  CalendarPlus,
  CalendarRange,
  CheckCircle2,
  Clock3,
  Flag,
  LayoutDashboard,
  PlusCircle,
  ShieldCheck,
  Users,
  Wrench,
  XCircle,
} from 'lucide-react'
import type {
  Booking,
  Modality,
  Space,
  SpaceType,
  SlotKind,
} from '@/lib/types'
import {
  WEEKDAY_TITLE,
  fmtLongDate,
  fmtMediumDate,
  fmtRange,
  fmtTime,
  formatHours,
  toMinutes,
  toTime,
  weekDays,
} from '@/lib/time'
import { dayTimeline, evaluateRequest, type Segment, type SegmentKind } from '@/lib/availability'
import { TIME_OPTIONS } from '@/lib/filters'
import { MODALITY_LABELS, SPACE_TYPE_OPTIONS } from '@/data/spaces'
import { photoPromptsFor } from '@/lib/media'
import { DEMO_SPACE_ID, useApp, type ActionResult } from '@/store/store'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Separator } from '@/components/ui/separator'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Textarea } from '@/components/ui/textarea'
import { DayTimeline } from '@/components/DayTimeline'
import { IndicatorsPanel } from '@/components/IndicatorsPanel'
import { StatusBadge } from '@/components/StatusBadge'
import { cn } from '@/lib/utils'

const SEGMENT_LABEL: Record<SegmentKind, string> = {
  livre: 'livre',
  pendente: 'aguardando decisão',
  aprovado: 'reservado',
  realizado: 'realizado',
  institucional: 'uso institucional',
  manutencao: 'manutenção',
}

function hoursBetween(start: string, end: string): number {
  return (toMinutes(end) - toMinutes(start)) / 60
}

function segmentsText(segments: Segment[]): string {
  if (segments.length === 0) return 'Sem horários abertos à comunidade neste dia.'
  return segments
    .map((seg) => {
      const range = fmtRange(toTime(seg.start), toTime(seg.end))
      const label = SEGMENT_LABEL[seg.kind]
      const detail = seg.kind !== 'livre' && seg.label ? ` (${seg.label})` : ''
      return `${range} ${label}${detail}`
    })
    .join(' · ')
}

export function ManagerPanelPage() {
  const {
    spaces,
    bookings,
    demo,
    profile,
    setProfile,
    approveBooking,
    rejectBooking,
    registerRealization,
    cancelBooking,
    advanceAfterEvent,
    notify,
  } = useApp()

  const [agendaSpaceId, setAgendaSpaceId] = useState(DEMO_SPACE_ID)
  const [selectedBookingId, setSelectedBookingId] = useState<string | null>(null)

  const agendaSpace = spaces.find((s) => s.id === agendaSpaceId) ?? spaces[0]
  const week = useMemo(() => weekDays(demo.saturdayIso), [demo.saturdayIso])

  const pending = useMemo(
    () =>
      bookings
        .filter((b) => b.status === 'pendente')
        .sort((a, b) => (a.date === b.date ? toMinutes(a.start) - toMinutes(b.start) : a.date < b.date ? -1 : 1)),
    [bookings],
  )

  const approved = useMemo(
    () => bookings.filter((b) => b.status === 'aprovado').sort((a, b) => (a.date < b.date ? -1 : 1)),
    [bookings],
  )

  const selectedBooking = selectedBookingId
    ? bookings.find((b) => b.id === selectedBookingId) ?? null
    : null

  const apply = (result: ActionResult) => notify(result.message, result.tone)

  const handleApprove = (booking: Booking) => {
    apply(approveBooking(booking.id))
    setSelectedBookingId(null)
  }

  const handleReject = (booking: Booking, note: string) => {
    apply(rejectBooking(booking.id, note.trim() || undefined))
    setSelectedBookingId(null)
  }

  return (
    <div className="grid gap-6">
      <section className="rounded-xl border border-border bg-card p-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <Badge variant="lilac" className="mb-2">
              <LayoutDashboard className="h-3.5 w-3.5" aria-hidden="true" />
              Painel do gestor
            </Badge>
            <h1 className="text-2xl font-bold text-ink sm:text-3xl">Gerencie seus ambientes</h1>
            <p className="mt-2 max-w-3xl text-sm text-ink-soft">
              Acompanhe a agenda da semana, decida sobre os pedidos pendentes e registre a realização
              das atividades. Toda aprovação atualiza a agenda e os dois perfis imediatamente.
            </p>
          </div>
          {profile !== 'gestor' && (
            <Alert variant="warning" className="max-w-sm">
              <AlertTriangle aria-hidden="true" />
              <AlertTitle>Você está no perfil Organizador</AlertTitle>
              <AlertDescription>
                <p>Algumas ações exigem o perfil Gestor.</p>
                <Button size="sm" className="mt-2" onClick={() => setProfile('gestor')}>
                  <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                  Mudar para Gestor
                </Button>
              </AlertDescription>
            </Alert>
          )}
        </div>
      </section>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2">
              <CalendarRange className="h-5 w-5 text-sky-link" aria-hidden="true" />
              Agenda da semana
            </CardTitle>
            <p className="text-sm text-ink-soft">
              Uso institucional, horas abertas à comunidade e reservas confirmadas, dia a dia.
            </p>
          </CardHeader>
          <CardContent className="grid gap-4">
            <div className="grid gap-1.5 sm:max-w-sm">
              <Label htmlFor="agenda-ambiente">Ambiente</Label>
              <Select value={agendaSpace?.id} onValueChange={setAgendaSpaceId}>
                <SelectTrigger id="agenda-ambiente">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {spaces.map((space) => (
                    <SelectItem key={space.id} value={space.id}>
                      {space.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {agendaSpace ? (
              <ul className="grid gap-3">
                {week.map((iso) => {
                  const segments = dayTimeline(agendaSpace, bookings, iso)
                  const weekday = toWeekday(iso)
                  const isDemo = iso === demo.saturdayIso
                  return (
                    <li
                      key={iso}
                      className={cn(
                        'rounded-lg border px-3 py-3',
                        isDemo ? 'border-sky/50 bg-sky/5' : 'border-border bg-card',
                      )}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <p className="text-sm font-bold text-ink">
                          {WEEKDAY_TITLE[weekday]}
                          <span className="ml-2 font-normal text-ink-soft">{fmtMediumDate(iso)}</span>
                        </p>
                        {isDemo && <Badge variant="info">Sábado da demonstração</Badge>}
                      </div>
                      <DayTimeline segments={segments} showList={false} className="mt-2" />
                      <p className="mt-2 text-xs text-ink-soft">{segmentsText(segments)}</p>
                    </li>
                  )
                })}
              </ul>
            ) : (
              <p className="text-sm text-ink-soft">Nenhum ambiente cadastrado.</p>
            )}
          </CardContent>
        </Card>

        <div className="grid gap-6">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2">
                <Clock3 className="h-5 w-5 text-sky-link" aria-hidden="true" />
                Pedidos que exigem decisão
                {pending.length > 0 && (
                  <Badge variant="warning" className="ml-1">
                    {pending.length}
                  </Badge>
                )}
              </CardTitle>
              <p className="text-sm text-ink-soft">
                Selecione um pedido para ver atividade, participantes, duração e compatibilidade com
                as regras do ambiente.
              </p>
            </CardHeader>
            <CardContent className="grid gap-3">
              {pending.length === 0 ? (
                <p className="rounded-lg border border-dashed border-border p-4 text-sm text-ink-soft">
                  Nenhum pedido aguardando decisão. Use o roteiro de demonstração para gerar um
                  pedido.
                </p>
              ) : (
                pending.map((booking) => (
                  <button
                    key={booking.id}
                    type="button"
                    onClick={() =>
                      setSelectedBookingId((current) => (current === booking.id ? null : booking.id))
                    }
                    aria-pressed={selectedBookingId === booking.id}
                    className={cn(
                      'w-full rounded-lg border px-3 py-2.5 text-left transition-colors',
                      selectedBookingId === booking.id
                        ? 'border-sky bg-sky/5'
                        : 'border-border bg-card hover:bg-secondary',
                    )}
                  >
                    <span className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-sm font-bold text-ink">{booking.activity}</span>
                      <StatusBadge status={booking.status} />
                    </span>
                    <span className="mt-1 block text-sm text-ink-soft">
                      {booking.spaceName} · {fmtMediumDate(booking.date)} ·{' '}
                      {fmtRange(booking.start, booking.end)}
                    </span>
                    <span className="mt-0.5 block text-xs text-ink-muted">
                      {booking.people} participantes · {booking.requester}
                    </span>
                  </button>
                ))
              )}
            </CardContent>
          </Card>

          {selectedBooking && (
            <DecisionDetail
              booking={selectedBooking}
              spaces={spaces}
              bookings={bookings}
              onApprove={handleApprove}
              onReject={handleReject}
            />
          )}

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2">
                <CheckCircle2 className="h-5 w-5 text-sky-link" aria-hidden="true" />
                Reservas aprovadas
              </CardTitle>
              <p className="text-sm text-ink-soft">
                Registre a realização ao final da atividade ou cancele para liberar o horário.
              </p>
            </CardHeader>
            <CardContent className="grid gap-3">
              {approved.length === 0 ? (
                <p className="rounded-lg border border-dashed border-border p-4 text-sm text-ink-soft">
                  Nenhuma reserva aprovada no momento.
                </p>
              ) : (
                approved.map((booking) => (
                  <div
                    key={booking.id}
                    className="rounded-lg border border-border bg-card px-3 py-2.5"
                  >
                    <p className="flex flex-wrap items-center justify-between gap-2 text-sm font-bold text-ink">
                      {booking.activity}
                      <StatusBadge status={booking.status} />
                    </p>
                    <p className="mt-1 text-sm text-ink-soft">
                      {booking.spaceName} · {fmtLongDate(booking.date)} ·{' '}
                      {fmtRange(booking.start, booking.end)}
                    </p>
                    <div className="mt-2 flex flex-wrap items-center gap-2">
                      <Button
                        size="sm"
                        variant="secondary"
                        onClick={() => apply(registerRealization(booking.id))}
                      >
                        <Flag className="h-4 w-4" aria-hidden="true" />
                        Registrar realização
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => apply(cancelBooking(booking.id))}
                      >
                        <Ban className="h-4 w-4" aria-hidden="true" />
                        Cancelar
                      </Button>
                    </div>
                  </div>
                ))
              )}
            </CardContent>
          </Card>
        </div>
      </div>

      {agendaSpace && (
        <div className="grid gap-4">
          <IndicatorsPanel space={agendaSpace} date={demo.saturdayIso} />
          <div className="flex flex-wrap items-center gap-3 rounded-xl border border-border bg-card p-4">
            <Button
              type="button"
              onClick={() => {
                setProfile('gestor')
                apply(advanceAfterEvent())
              }}
            >
              <Flag className="h-4 w-4" aria-hidden="true" />
              Avançar para depois do evento
            </Button>
            <p className="text-sm text-ink-soft">
              Registra que a atividade do sábado <strong className="text-ink">
                {fmtLongDate(demo.saturdayIso)}
              </strong>{' '}
              aconteceu e atualiza os indicadores.
            </p>
          </div>
        </div>
      )}

      <ManagementTools />
    </div>
  )
}

function toWeekday(iso: string): number {
  const [y, m, d] = iso.split('-').map(Number)
  return new Date(y, m - 1, d).getDay()
}

function DecisionDetail({
  booking,
  spaces,
  bookings,
  onApprove,
  onReject,
}: {
  booking: Booking
  spaces: Space[]
  bookings: Booking[]
  onApprove: (booking: Booking) => void
  onReject: (booking: Booking, note: string) => void
}) {
  const [note, setNote] = useState('')
  const space = spaces.find((s) => s.id === booking.spaceId)
  const duration = hoursBetween(booking.start, booking.end)

  if (!space) {
    return (
      <Alert variant="danger">
        <AlertTitle>Ambiente não encontrado</AlertTitle>
        <AlertDescription>Este pedido aponta para um ambiente que não existe mais.</AlertDescription>
      </Alert>
    )
  }

  const others = bookings.filter((b) => b.id !== booking.id)
  const evaluation = evaluateRequest(space, others, {
    date: booking.date,
    start: booking.start,
    durationHours: duration,
    people: booking.people,
  })

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle>Analisar pedido</CardTitle>
        <p className="text-sm text-ink-soft">
          {booking.activity} · {booking.spaceName}
        </p>
      </CardHeader>
      <CardContent className="grid gap-4">
        <dl className="grid grid-cols-2 gap-3 text-sm">
          <div className="rounded-lg border border-border bg-muted p-3">
            <dt className="text-xs font-semibold uppercase tracking-wide text-ink-muted">Atividade</dt>
            <dd className="mt-1 font-semibold text-ink">{booking.activity}</dd>
          </div>
          <div className="rounded-lg border border-border bg-muted p-3">
            <dt className="text-xs font-semibold uppercase tracking-wide text-ink-muted">Cliente</dt>
            <dd className="mt-1 text-ink">{booking.requester}</dd>
          </div>
          <div className="rounded-lg border border-border bg-muted p-3">
            <dt className="text-xs font-semibold uppercase tracking-wide text-ink-muted">
              Participantes
            </dt>
            <dd className="mt-1 inline-flex items-center gap-1.5 text-ink">
              <Users className="h-4 w-4 text-ink-muted" aria-hidden="true" />
              {booking.people} de {space.capacity} lugares
            </dd>
          </div>
          <div className="rounded-lg border border-border bg-muted p-3">
            <dt className="text-xs font-semibold uppercase tracking-wide text-ink-muted">Duração</dt>
            <dd className="mt-1 text-ink">
              {fmtRange(booking.start, booking.end)} · {formatHours(duration)}
            </dd>
          </div>
        </dl>

        <p className="text-sm text-ink-soft">
          {fmtLongDate(booking.date)} · {space.institution}
        </p>

        <div className="rounded-lg border border-border bg-card p-3">
          <h3 className="mb-1.5 text-sm font-bold text-ink">Regras do ambiente</h3>
          <ul className="grid gap-1 text-sm text-ink-soft">
            {space.restrictions.map((rule) => (
              <li key={rule}>• {rule}</li>
            ))}
          </ul>
        </div>

        {evaluation.ok ? (
          <Alert variant="success">
            <CheckCircle2 aria-hidden="true" />
            <AlertTitle>Compatível com as regras do ambiente</AlertTitle>
            <AlertDescription>
              O grupo cabe na capacidade e o intervalo está livre. Pode aprovar.
            </AlertDescription>
          </Alert>
        ) : (
          <Alert variant="danger">
            <XCircle aria-hidden="true" />
            <AlertTitle>Não é possível aprovar como está</AlertTitle>
            <AlertDescription>
              <p>{evaluation.message}</p>
              {evaluation.suggestion && (
                <p className="mt-1">
                  Próximo intervalo compatível: {fmtLongDate(evaluation.suggestion.date)},{' '}
                  {fmtRange(toTime(evaluation.suggestion.start), toTime(evaluation.suggestion.end))}.
                </p>
              )}
            </AlertDescription>
          </Alert>
        )}

        <Separator />

        <div className="grid gap-2">
          <Label htmlFor="motivo-recusa">Motivo da recusa (opcional)</Label>
          <Textarea
            id="motivo-recusa"
            value={note}
            placeholder="Ex.: já há uso institucional nesse horário"
            onChange={(event) => setNote(event.target.value)}
          />
        </div>

        <div className="flex flex-wrap gap-2">
          <Button type="button" disabled={!evaluation.ok} onClick={() => onApprove(booking)}>
            <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
            Aprovar pedido
          </Button>
          <Button type="button" variant="outline" onClick={() => onReject(booking, note)}>
            <XCircle className="h-4 w-4" aria-hidden="true" />
            Recusar pedido
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}

function ManagementTools() {
  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2">
          <Building2 className="h-5 w-5 text-sky-link" aria-hidden="true" />
          Gestão dos ambientes
        </CardTitle>
        <p className="text-sm text-ink-soft">
          Cadastre ambientes, abra faixas de horário, bloqueie períodos e registre manutenções.
        </p>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="cadastrar">
          <TabsList aria-label="Ferramentas de gestão">
            <TabsTrigger value="cadastrar">
              <PlusCircle className="h-4 w-4" aria-hidden="true" />
              Cadastrar ambiente
            </TabsTrigger>
            <TabsTrigger value="abrir">
              <CalendarPlus className="h-4 w-4" aria-hidden="true" />
              Abrir faixa de horários
            </TabsTrigger>
            <TabsTrigger value="bloquear">
              <Ban className="h-4 w-4" aria-hidden="true" />
              Bloquear período
            </TabsTrigger>
            <TabsTrigger value="manutencao">
              <Wrench className="h-4 w-4" aria-hidden="true" />
              Manutenção
            </TabsTrigger>
          </TabsList>

          <TabsContent value="cadastrar">
            <NewSpaceForm />
          </TabsContent>
          <TabsContent value="abrir">
            <ScheduleForm mode="abrir" />
          </TabsContent>
          <TabsContent value="bloquear">
            <ScheduleForm mode="bloquear" />
          </TabsContent>
          <TabsContent value="manutencao">
            <ScheduleForm mode="manutencao" />
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  )
}

function NewSpaceForm() {
  const { addSpace, notify } = useApp()
  const [name, setName] = useState('')
  const [institution, setInstitution] = useState('')
  const [type, setType] = useState<SpaceType>('sala-aula')
  const [capacity, setCapacity] = useState(20)
  const [modality, setModality] = useState<Modality>('gratuito')
  const [pricePerHour, setPricePerHour] = useState(50)
  const [address, setAddress] = useState('')
  const [description, setDescription] = useState('')

  const submit = () => {
    if (!name.trim() || !institution.trim() || !address.trim()) {
      notify('Preencha nome, instituição e endereço do ambiente.', 'error')
      return
    }
    const result = addSpace({
      name: name.trim(),
      institution: institution.trim(),
      type,
      capacity: Math.max(1, capacity),
      areaM2: Math.max(20, Math.round(Math.max(1, capacity) * 2)),
      modality,
      pricePerHour: modality === 'pago' ? Math.max(0, pricePerHour) : undefined,
      address: address.trim(),
      // Campos não coletados no cadastro rápido recebem valores padrão.
      neighborhood: 'Leste Universitário',
      city: 'Goiânia',
      description: description.trim(),
      allowedActivities: [],
      equipment: [],
      access: [],
      resources: [],
      restrictions: [],
      photos: photoPromptsFor(type),
      windows: [],
    })
    notify(result.message, result.tone)
    if (result.ok) {
      setName('')
      setInstitution('')
      setAddress('')
      setDescription('')
    }
  }

  return (
    <div className="grid gap-3 sm:grid-cols-2">
      <div className="grid gap-1.5">
        <Label htmlFor="novo-nome">Nome do ambiente</Label>
        <Input id="novo-nome" value={name} onChange={(e) => setName(e.target.value)} placeholder="Ex.: Sala de dança" />
      </div>
      <div className="grid gap-1.5">
        <Label htmlFor="novo-instituicao">Instituição</Label>
        <Input
          id="novo-instituicao"
          value={institution}
          onChange={(e) => setInstitution(e.target.value)}
          placeholder="Ex.: Associação do bairro"
        />
      </div>
      <div className="grid gap-1.5">
        <Label htmlFor="novo-tipo">Tipo de ambiente</Label>
        <Select value={type} onValueChange={(value) => setType(value as SpaceType)}>
          <SelectTrigger id="novo-tipo">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {SPACE_TYPE_OPTIONS.map((option) => (
              <SelectItem key={option.value} value={option.value}>
                {option.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <div className="grid gap-1.5">
        <Label htmlFor="novo-capacidade">Capacidade (pessoas)</Label>
        <Input
          id="novo-capacidade"
          type="number"
          min={1}
          value={capacity}
          onChange={(e) => setCapacity(Number(e.target.value) || 1)}
        />
      </div>
      <div className="grid gap-1.5">
        <Label htmlFor="novo-modalidade">Modalidade</Label>
        <Select value={modality} onValueChange={(value) => setModality(value as Modality)}>
          <SelectTrigger id="novo-modalidade">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="gratuito">{MODALITY_LABELS.gratuito}</SelectItem>
            <SelectItem value="pago">{MODALITY_LABELS.pago}</SelectItem>
          </SelectContent>
        </Select>
      </div>
      {modality === 'pago' && (
        <div className="grid gap-1.5">
          <Label htmlFor="novo-preco">Preço por hora (R$)</Label>
          <Input
            id="novo-preco"
            type="number"
            min={0}
            value={pricePerHour}
            onChange={(e) => setPricePerHour(Number(e.target.value) || 0)}
          />
        </div>
      )}
      <div className="grid gap-1.5 sm:col-span-2">
        <Label htmlFor="novo-endereco">Endereço</Label>
        <Input
          id="novo-endereco"
          value={address}
          onChange={(e) => setAddress(e.target.value)}
          placeholder="Ex.: Rua 261, Setor Leste Universitário"
        />
      </div>
      <div className="grid gap-1.5 sm:col-span-2">
        <Label htmlFor="novo-descricao">Descrição</Label>
        <Textarea
          id="novo-descricao"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="O que o ambiente oferece e em que condições"
        />
      </div>
      <div className="sm:col-span-2">
        <Button type="button" onClick={submit}>
          <PlusCircle className="h-4 w-4" aria-hidden="true" />
          Cadastrar ambiente
        </Button>
      </div>
    </div>
  )
}

function ScheduleForm({ mode }: { mode: 'abrir' | 'bloquear' | 'manutencao' }) {
  const { spaces, addCommunityWindow, blockPeriod, registerMaintenance, notify } = useApp()
  const [spaceId, setSpaceId] = useState(spaces[0]?.id ?? '')
  const [weekday, setWeekday] = useState(6)
  const [start, setStart] = useState('08:00')
  const [end, setEnd] = useState('12:00')
  const [label, setLabel] = useState('')
  const [kind, setKind] = useState<Extract<SlotKind, 'institucional' | 'manutencao'>>('institucional')

  const submit = () => {
    if (!spaceId) {
      notify('Cadastre um ambiente antes de abrir horários.', 'error')
      return
    }
    let result: ActionResult
    if (mode === 'abrir') {
      result = addCommunityWindow(spaceId, weekday, start, end, label.trim() || 'Aberto à comunidade')
    } else if (mode === 'bloquear') {
      result = blockPeriod(spaceId, weekday, start, end, kind, label.trim() || undefined)
    } else {
      result = registerMaintenance(spaceId, weekday, start, end, label.trim() || 'Manutenção')
    }
    notify(result.message, result.tone)
    if (result.ok) setLabel('')
  }

  const heading =
    mode === 'abrir'
      ? 'Abrir faixa de horários à comunidade'
      : mode === 'bloquear'
        ? 'Bloquear período na agenda'
        : 'Registrar necessidade de manutenção'

  return (
    <div className="grid gap-3">
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <div className="grid gap-1.5">
          <Label htmlFor="faixa-ambiente">Ambiente</Label>
          <Select value={spaceId} onValueChange={setSpaceId}>
            <SelectTrigger id="faixa-ambiente">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {spaces.map((space) => (
                <SelectItem key={space.id} value={space.id}>
                  {space.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="grid gap-1.5">
          <Label htmlFor="faixa-dia">Dia da semana</Label>
          <Select value={String(weekday)} onValueChange={(value) => setWeekday(Number(value))}>
            <SelectTrigger id="faixa-dia">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {[6, 0, 1, 2, 3, 4, 5].map((day) => (
                <SelectItem key={day} value={String(day)}>
                  {WEEKDAY_TITLE[day]}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="grid gap-1.5">
          <Label htmlFor="faixa-inicio">Início</Label>
          <Select value={start} onValueChange={setStart}>
            <SelectTrigger id="faixa-inicio">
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
          <Label htmlFor="faixa-fim">Fim</Label>
          <Select value={end} onValueChange={setEnd}>
            <SelectTrigger id="faixa-fim">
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
      </div>

      {mode === 'bloquear' && (
        <div className="grid gap-1.5 sm:max-w-xs">
          <Label htmlFor="bloqueio-tipo">Tipo de bloqueio</Label>
          <Select
            value={kind}
            onValueChange={(value) => setKind(value as Extract<SlotKind, 'institucional' | 'manutencao'>)}
          >
            <SelectTrigger id="bloqueio-tipo">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="institucional">Uso institucional</SelectItem>
              <SelectItem value="manutencao">Manutenção</SelectItem>
            </SelectContent>
          </Select>
        </div>
      )}

      <div className="grid gap-1.5">
        <Label htmlFor="faixa-rotulo">
          {mode === 'manutencao' ? 'O que precisa ser feito' : 'Rótulo (opcional)'}
        </Label>
        <Input
          id="faixa-rotulo"
          value={label}
          placeholder={mode === 'abrir' ? 'Ex.: aberto à comunidade' : 'Ex.: uso institucional'}
          onChange={(e) => setLabel(e.target.value)}
        />
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <Button type="button" onClick={submit}>
          {mode === 'abrir' ? (
            <CalendarPlus className="h-4 w-4" aria-hidden="true" />
          ) : mode === 'bloquear' ? (
            <Ban className="h-4 w-4" aria-hidden="true" />
          ) : (
            <Wrench className="h-4 w-4" aria-hidden="true" />
          )}
          {heading}
        </Button>
        <p className="text-xs text-ink-muted">
          {mode === 'abrir'
            ? 'A faixa aparece como horário aberto à comunidade na agenda.'
            : mode === 'bloquear'
              ? 'O período deixa de aparecer como livre para a comunidade.'
              : 'O horário afetado é bloqueado automaticamente na agenda.'}
        </p>
      </div>
    </div>
  )
}
