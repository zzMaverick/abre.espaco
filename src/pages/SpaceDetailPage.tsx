import { useEffect, useMemo, useState, type ReactNode } from 'react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import {
  Accessibility,
  Armchair,
  ArrowLeft,
  BadgeCheck,
  CalendarDays,
  Car,
  CheckCircle2,
  ChevronDown,
  CupSoda,
  DoorOpen,
  MapPin,
  MoveVertical,
  Projector,
  Ruler,
  ShieldAlert,
  Sparkles,
  Umbrella,
  Users,
  Utensils,
  Volume2,
  Wifi,
  Wind,
  type LucideIcon,
} from 'lucide-react'
import type { ActivationPlan, Space } from '@/lib/types'
import { ACCESS_RESOURCE_LABELS, SPACE_CATEGORY_LABELS } from '@/data/spaces'
import { dayTimeline, freeWindows } from '@/lib/availability'
import { filtersFromParams } from '@/lib/filters'
import {
  WEEKDAY_TITLE,
  dateKey,
  fmtDayMonth,
  fmtLongDate,
  fmtRange,
  fmtTime,
  parseISO,
  toTime,
} from '@/lib/time'
import { useApp } from '@/store/store'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Calendar } from '@/components/ui/calendar'
import { Label } from '@/components/ui/label'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { Separator } from '@/components/ui/separator'
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet'
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
  type CarouselApi,
} from '@/components/ui/carousel'
import { DayTimeline, SegmentLegend } from '@/components/DayTimeline'
import { RequestPanel } from '@/components/RequestPanel'
import { SpacePhoto } from '@/components/SpaceIllustration'
import { cn } from '@/lib/utils'

/** Ícone de comodidade escolhido pelo texto do item. */
const AMENITY_ICONS: { match: RegExp; Icon: LucideIcon }[] = [
  { match: /projet|tela/i, Icon: Projector },
  { match: /wi-?fi|internet/i, Icon: Wifi },
  { match: /banheiro|acessív|acessiv|rampa|cadeira/i, Icon: Accessibility },
  { match: /cobertura|coberto|telhado|sombra/i, Icon: Umbrella },
  { match: /som|áudio|audio|microfon/i, Icon: Volume2 },
  { match: /ar-condicionado|climat|ventil/i, Icon: Wind },
  { match: /cozinha|pia|fogão|refei/i, Icon: Utensils },
  { match: /bebedouro|água|agua/i, Icon: CupSoda },
  { match: /estacion|vaga/i, Icon: Car },
  { match: /elevador|piso|tablado|palco/i, Icon: MoveVertical },
  {
    match: /mesa|cadeira|banco|carteira|arquibancada|estante|bancada|mesas/i,
    Icon: Armchair,
  },
]

function amenityIcon(label: string): LucideIcon {
  const found = AMENITY_ICONS.find((entry) => entry.match.test(label))
  return found ? found.Icon : CheckCircle2
}

export function SpaceDetailPage() {
  const { id } = useParams<{ id: string }>()
  const [searchParams] = useSearchParams()
  const { spaces, bookings, dateBlocks } = useApp()

  const space = spaces.find((item) => item.id === id)
  const defaults = useMemo(() => {
    const fromParams = filtersFromParams(searchParams)
    return {
      date: fromParams.date,
      start: fromParams.start,
      durationHours: fromParams.durationHours,
      people: fromParams.people,
    }
  }, [searchParams])

  const [agendaDate, setAgendaDate] = useState(defaults.date)
  const [calendarOpen, setCalendarOpen] = useState(false)
  const [bookingOpen, setBookingOpen] = useState(false)

  if (!space) {
    return (
      <Card>
        <CardContent className="flex flex-col items-center gap-3 py-12 text-center">
          <ShieldAlert className="h-8 w-8 text-ink-muted" aria-hidden="true" />
          <p className="text-lg font-bold text-ink">Espaço não encontrado</p>
          <p className="text-sm text-ink-soft">
            Este ambiente não está mais na lista desta demonstração.
          </p>
          <Button asChild variant="outline">
            <Link to="/">Voltar à busca</Link>
          </Button>
        </CardContent>
      </Card>
    )
  }

  const segments = dayTimeline(space, bookings, agendaDate, dateBlocks)
  const windows = freeWindows(space, bookings, agendaDate, dateBlocks)
  const amenities = [
    ...space.equipment,
    ...space.resources.map((resource) => ACCESS_RESOURCE_LABELS[resource]),
  ]
  const priceLabel =
    space.modality === 'gratuito' ? 'Uso gratuito' : `R$ ${space.pricePerHour ?? 0} / hora`

  return (
    <div className="grid gap-6 pb-24 lg:pb-0">
      <Button asChild variant="ghost" size="sm" className="w-fit">
        <Link to="/">
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Voltar à busca
        </Link>
      </Button>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
        <div className="grid gap-6">
          <Gallery space={space} />

          <section className="grid gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="lilac">{SPACE_CATEGORY_LABELS[space.type]}</Badge>
              <Badge variant={space.modality === 'gratuito' ? 'success' : 'outline'}>
                {priceLabel}
              </Badge>
              {space.institutionKind === 'publico' && (
                <Badge variant="muted">
                  <BadgeCheck className="h-3.5 w-3.5" aria-hidden="true" />
                  Cessão sujeita a autorização
                </Badge>
              )}
            </div>
            <h1 className="text-2xl font-bold text-ink sm:text-3xl">{space.name}</h1>
            <p className="flex items-center gap-1.5 text-sm text-ink-soft">
              <MapPin className="h-4 w-4 text-ink-muted" aria-hidden="true" />
              {space.neighborhood}, {space.city}
            </p>
            <dl className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-ink-soft">
              <div className="inline-flex items-center gap-1.5">
                <Users className="h-4 w-4 text-ink-muted" aria-hidden="true" />
                <dt className="sr-only">Capacidade</dt>
                <dd>Até {space.capacity} pessoas</dd>
              </div>
              <div className="inline-flex items-center gap-1.5">
                <Ruler className="h-4 w-4 text-ink-muted" aria-hidden="true" />
                <dt className="sr-only">Metragem</dt>
                <dd>{space.areaM2} m²</dd>
              </div>
              <div className="inline-flex items-center gap-1.5">
                <MapPin className="h-4 w-4 text-ink-muted" aria-hidden="true" />
                <dt className="sr-only">Instituição</dt>
                <dd>
                  {space.institution} · {space.walkMinutes} min a pé da Praça Universitária
                </dd>
              </div>
            </dl>
            <p className="text-sm text-ink">{space.description}</p>
          </section>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle>O que o espaço oferece</CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="grid gap-3 sm:grid-cols-2">
                {amenities.map((item) => {
                  const Icon = amenityIcon(item)
                  return (
                    <li key={item} className="flex items-center gap-2.5 text-sm text-ink">
                      <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-lilac">
                        <Icon className="size-4 text-ink" aria-hidden="true" />
                      </span>
                      {item}
                    </li>
                  )
                })}
              </ul>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle>Atividades permitidas</CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="grid gap-2 sm:grid-cols-2">
                {space.allowedActivities.map((activity) => (
                  <li key={activity} className="flex items-start gap-2 text-sm text-ink-soft">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-sky-link" aria-hidden="true" />
                    {activity}
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2">
                <CalendarDays className="h-5 w-5 text-sky-link" aria-hidden="true" />
                Horários disponíveis
              </CardTitle>
              <p className="text-sm text-ink-soft">
                Faixas abertas à comunidade e o que já está ocupado no dia consultado.
              </p>
            </CardHeader>
            <CardContent className="grid gap-4">
              <div className="grid gap-1.5 sm:max-w-xs">
                <Label htmlFor="agenda-data">Dia consultado</Label>
                <Popover open={calendarOpen} onOpenChange={setCalendarOpen}>
                  <PopoverTrigger asChild>
                    <Button
                      id="agenda-data"
                      type="button"
                      variant="outline"
                      className="justify-start font-normal"
                    >
                      <CalendarDays className="h-4 w-4 text-ink-muted" aria-hidden="true" />
                      {fmtLongDate(agendaDate)}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0" align="start">
                    <Calendar
                      mode="single"
                      selected={parseISO(agendaDate)}
                      onSelect={(day) => {
                        if (!day) return
                        setAgendaDate(dateKey(day))
                        setCalendarOpen(false)
                      }}
                      initialFocus
                    />
                  </PopoverContent>
                </Popover>
              </div>

              <SegmentLegend />
              <DayTimeline segments={segments} />

              <Separator />

              <div>
                <h3 className="mb-2 text-sm font-bold text-ink">Janelas livres neste dia</h3>
                {windows.length ? (
                  <ul className="flex flex-wrap gap-2">
                    {windows.map((window) => (
                      <li key={`${window.start}-${window.end}`}>
                        <Badge variant="info">
                          {fmtRange(toTime(window.start), toTime(window.end))}
                        </Badge>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-sm text-ink-soft">
                    Não há janela livre para a comunidade em {fmtDayMonth(agendaDate)}.
                  </p>
                )}
              </div>

              <div>
                <h3 className="mb-2 text-sm font-bold text-ink">Faixas semanais</h3>
                <ul className="grid gap-1.5 text-sm text-ink-soft">
                  {Object.entries(space.agenda)
                    .flatMap(([weekday, slots]) =>
                      slots
                        .filter((slot) => slot.kind === 'comunidade')
                        .map((slot) => (
                          <li key={slot.id}>
                            {WEEKDAY_TITLE[Number(weekday)]}, das {fmtTime(slot.start)} às{' '}
                            {fmtTime(slot.end)}
                          </li>
                        )),
                    )}
                </ul>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle>Regras de uso</CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="grid gap-2">
                {space.restrictions.map((rule) => (
                  <li key={rule} className="flex items-start gap-2 text-sm text-ink-soft">
                    <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-ink-muted" aria-hidden="true" />
                    {rule}
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>

          {space.activationPlan && <ActivationSection plan={space.activationPlan} />}
        </div>

        <div className="hidden lg:block lg:sticky lg:top-24 lg:self-start">
          <RequestPanel space={space} defaults={defaults} />
        </div>
      </div>

      {/* Barra inferior no celular: preço e acesso aos horários. */}
      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-border bg-card/95 px-4 py-3 shadow-[0_-4px_16px_rgba(24,36,110,0.08)] backdrop-blur lg:hidden">
        <div className="mx-auto flex max-w-[1320px] items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="truncate text-sm font-bold text-ink">{priceLabel}</p>
            <p className="truncate text-xs text-ink-soft">Próxima faixa: {fmtLongDate(agendaDate)}</p>
          </div>
          <Button type="button" size="lg" onClick={() => setBookingOpen(true)}>
            Ver horários
          </Button>
        </div>
      </div>

      <Sheet open={bookingOpen} onOpenChange={setBookingOpen}>
        <SheetContent side="bottom" className="max-h-[90vh] overflow-y-auto">
          <SheetHeader>
            <SheetTitle>{space.name}</SheetTitle>
            <SheetDescription>
              {space.modality === 'gratuito' ? 'Solicitar uso' : 'Enviar proposta'} · {priceLabel}
            </SheetDescription>
          </SheetHeader>
          <div className="mt-4">
            <RequestPanel
              space={space}
              defaults={{ ...defaults, date: agendaDate }}
              idPrefix="pedido-mobile"
            />
          </div>
        </SheetContent>
      </Sheet>
    </div>
  )
}

function Gallery({ space }: { space: Space }) {
  const [api, setApi] = useState<CarouselApi>()
  const [index, setIndex] = useState(0)
  const photos = space.photos.length ? space.photos : [space.photos[0] ?? '']

  useEffect(() => {
    if (!api) return
    const onSelect = () => setIndex(api.selectedScrollSnap())
    onSelect()
    api.on('select', onSelect)
    return () => {
      api.off('select', onSelect)
    }
  }, [api])

  return (
    <Carousel
      className="overflow-hidden rounded-2xl border border-border bg-card"
      opts={{ align: 'start' }}
      setApi={setApi}
    >
      <CarouselContent className="ml-0">
        {photos.map((prompt, photoIndex) => (
          <CarouselItem key={photoIndex} className="pl-0">
            <div className="relative aspect-[16/10] w-full">
              <SpacePhoto
                prompt={prompt}
                type={space.type}
                alt={`Imagem ilustrativa ${photoIndex + 1} de ${photos.length} para ${space.name}`}
                size="landscape_4_3"
                priority={photoIndex === 0}
              />
              <span
                aria-hidden="true"
                className="absolute bottom-3 left-3 rounded-full bg-card/90 px-2.5 py-1 text-xs font-semibold text-ink shadow-sm backdrop-blur"
              >
                Imagem ilustrativa
              </span>
            </div>
          </CarouselItem>
        ))}
      </CarouselContent>
      {photos.length > 1 && (
        <>
          <CarouselPrevious className="left-3 border-0 bg-card/90 shadow-sm" />
          <CarouselNext className="right-3 border-0 bg-card/90 shadow-sm" />
          <div className="absolute bottom-3 right-3 rounded-full bg-ink/70 px-2.5 py-1 text-xs font-semibold text-white">
            {index + 1} / {photos.length}
          </div>
        </>
      )}
    </Carousel>
  )
}

function ActivationSection({ plan }: { plan: ActivationPlan }) {
  const [open, setOpen] = useState(false)

  return (
    <Card>
      <button
        type="button"
        onClick={() => setOpen((current) => !current)}
        aria-expanded={open}
        className="flex w-full items-center justify-between gap-3 px-6 py-5 text-left"
      >
        <span>
          <span className="flex items-center gap-2 text-lg font-bold text-ink">
            <Sparkles className="h-5 w-5 text-sky-link" aria-hidden="true" />
            Como o espaço será ativado
          </span>
          <span className="mt-1 block text-sm text-ink-soft">{plan.intro}</span>
        </span>
        <ChevronDown
          className={cn('h-5 w-5 shrink-0 text-ink-soft transition-transform', open && 'rotate-180')}
          aria-hidden="true"
        />
      </button>

      {open && (
        <CardContent className="grid gap-4 border-t border-border pt-5">
          <Alert variant="info">
            <Sparkles aria-hidden="true" />
            <AlertTitle>Hipótese a verificar em campo</AlertTitle>
            <AlertDescription>{plan.hypothesis}</AlertDescription>
          </Alert>

          <SectionBlock title="Elementos da proposta">
            <ul className="grid gap-2 sm:grid-cols-2">
              {plan.items.map((item) => (
                <li key={item.id} className="rounded-lg border border-border bg-card px-3 py-2 text-sm">
                  <span className="flex items-center gap-1.5 font-semibold text-ink">
                    <DoorOpen className="h-4 w-4 text-sky-link" aria-hidden="true" />
                    {item.label}
                  </span>
                  <span className="mt-0.5 block text-xs text-ink-soft">{item.problem}</span>
                </li>
              ))}
            </ul>
          </SectionBlock>

          <SectionBlock title="Responsáveis pela abertura e manutenção (sábado)">
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-sm">
                <caption className="sr-only">
                  Etapas do sábado, tarefas e quem responde por cada uma
                </caption>
                <thead>
                  <tr className="border-b border-border text-left text-xs uppercase tracking-wide text-ink-muted">
                    <th scope="col" className="py-2 pr-4 font-semibold">
                      Horário
                    </th>
                    <th scope="col" className="py-2 pr-4 font-semibold">
                      Etapa
                    </th>
                    <th scope="col" className="py-2 font-semibold">
                      Responsável
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {plan.saturday.map((step) => (
                    <tr
                      key={`${step.time}-${step.task}`}
                      className="border-b border-border/60 align-top"
                    >
                      <td className="whitespace-nowrap py-2.5 pr-4 font-semibold text-ink">
                        {step.time}
                      </td>
                      <td className="py-2.5 pr-4 text-ink">{step.task}</td>
                      <td className="py-2.5 text-ink-soft">{step.responsible}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </SectionBlock>

          <p className="text-xs text-ink-muted">
            Proposta do piloto para a entrada independente e o ponto de espera à sombra. Estudo
            conceitual.
          </p>
        </CardContent>
      )}
    </Card>
  )
}

function SectionBlock({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div>
      <h3 className="mb-2 text-sm font-bold text-ink">{title}</h3>
      {children}
    </div>
  )
}
