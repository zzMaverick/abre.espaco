import type {
  AgendaSlot,
  Booking,
  BookingStatus,
  DateBlock,
  SearchFilters,
  Space,
} from './types'
import { addDaysIso, dateKey, parseISO, toMinutes, weekdayOf } from './time'

export interface Interval {
  start: number
  end: number
}

/** Status que efetivamente ocupam a agenda. */
export const OCCUPYING_STATUSES: BookingStatus[] = ['pendente', 'aprovado', 'realizado']

export function isOccupying(status: BookingStatus): boolean {
  return OCCUPYING_STATUSES.includes(status)
}

/** Totalmente realizado (conta como uso efetivo). */
export function isRealized(status: BookingStatus): boolean {
  return status === 'realizado'
}

export interface AvailableWindow {
  /** ISO yyyy-MM-dd */
  date: string
  /** minutos */
  start: number
  /** minutos */
  end: number
}

function slotInterval(slot: AgendaSlot): Interval {
  return { start: toMinutes(slot.start), end: toMinutes(slot.end) }
}

export function mergeIntervals(list: Interval[]): Interval[] {
  const sorted = [...list].sort((a, b) => a.start - b.start)
  const out: Interval[] = []
  for (const iv of sorted) {
    if (iv.end <= iv.start) continue
    const last = out[out.length - 1]
    if (last && iv.start <= last.end) last.end = Math.max(last.end, iv.end)
    else out.push({ ...iv })
  }
  return out
}

export function subtractIntervals(base: Interval[], cuts: Interval[]): Interval[] {
  const mergedCuts = mergeIntervals(cuts)
  let result = base.map((b) => ({ ...b }))
  for (const cut of mergedCuts) {
    const next: Interval[] = []
    for (const iv of result) {
      if (cut.end <= iv.start || cut.start >= iv.end) {
        next.push(iv)
        continue
      }
      if (cut.start > iv.start) next.push({ start: iv.start, end: cut.start })
      if (cut.end < iv.end) next.push({ start: cut.end, end: iv.end })
    }
    result = next
  }
  return result.filter((iv) => iv.end > iv.start)
}

export function sumIntervals(list: Interval[]): number {
  return mergeIntervals(list).reduce((acc, iv) => acc + (iv.end - iv.start), 0)
}

/** Horas ofertadas à comunidade (em minutos) para o dia. */
export function communityIntervals(space: Space, weekday: number): Interval[] {
  const slots = (space.agenda[weekday] ?? []).filter((s) => s.kind === 'comunidade')
  return mergeIntervals(slots.map(slotInterval))
}

/** Bloqueios institucionais e de manutenção, juntos. */
export function blockIntervals(space: Space, weekday: number): Interval[] {
  const slots = (space.agenda[weekday] ?? []).filter((s) => s.kind !== 'comunidade')
  return mergeIntervals(slots.map(slotInterval))
}

export function bookingsFor(bookings: Booking[], spaceId: string, iso: string): Booking[] {
  return bookings.filter((b) => b.spaceId === spaceId && b.date === iso)
}

/** Bloqueios pontuais que valem só para uma data específica. */
export function dateBlockIntervals(
  dateBlocks: DateBlock[],
  spaceId: string,
  iso: string,
): Interval[] {
  return mergeIntervals(
    dateBlocks
      .filter((block) => block.spaceId === spaceId && block.date === iso)
      .map((block) => ({
        start: block.start ? toMinutes(block.start) : 0,
        end: block.end ? toMinutes(block.end) : 24 * 60,
      })),
  )
}

export function occupyingIntervals(bookings: Booking[]): Interval[] {
  return mergeIntervals(
    bookings
      .filter((b) => isOccupying(b.status))
      .map((b) => ({ start: toMinutes(b.start), end: toMinutes(b.end) })),
  )
}

/** Janelas realmente livres para a comunidade num dia. */
export function freeWindows(
  space: Space,
  bookings: Booking[],
  iso: string,
  dateBlocks: DateBlock[] = [],
): Interval[] {
  const weekday = weekdayOf(iso)
  const community = communityIntervals(space, weekday)
  const cuts = [
    ...blockIntervals(space, weekday),
    ...dateBlockIntervals(dateBlocks, space.id, iso),
    ...occupyingIntervals(bookingsFor(bookings, space.id, iso)),
  ]
  return subtractIntervals(community, cuts)
}

export function capacityFits(space: Space, people: number): boolean {
  return people <= space.capacity
}

export interface RequestInput {
  date: string
  start: string
  durationHours: number
  people: number
}

export interface RequestEvaluation {
  ok: boolean
  reason?: 'capacidade' | 'ocupado' | 'fora-do-horario'
  message: string
  suggestion?: AvailableWindow | null
}

/** Próxima janela livre com duração suficiente, a partir da data/hora pedidas. */
export function nextAvailable(
  space: Space,
  bookings: Booking[],
  fromIso: string,
  durationMinutes: number,
  people: number,
  fromStartMin = 0,
  maxDays = 21,
  dateBlocks: DateBlock[] = [],
): AvailableWindow | null {
  if (!capacityFits(space, people)) return null
  let iso = fromIso
  for (let i = 0; i <= maxDays; i += 1) {
    const windows = freeWindows(space, bookings, iso, dateBlocks)
    for (const w of windows) {
      if (w.end - w.start < durationMinutes) continue
      const start = i === 0 ? Math.max(w.start, fromStartMin) : w.start
      if (start + durationMinutes > w.end) continue
      return { date: iso, start, end: start + durationMinutes }
    }
    iso = addDaysIso(iso, 1)
  }
  return null
}

/** Primeira janela livre (sem duração mínima) a partir da data indicada. */
export function nextOpenWindow(
  space: Space,
  bookings: Booking[],
  fromIso: string,
  maxDays = 21,
  dateBlocks: DateBlock[] = [],
): AvailableWindow | null {
  let iso = fromIso
  for (let i = 0; i <= maxDays; i += 1) {
    const windows = freeWindows(space, bookings, iso, dateBlocks)
    if (windows.length) return { date: iso, start: windows[0].start, end: windows[0].end }
    iso = addDaysIso(iso, 1)
  }
  return null
}

export function evaluateRequest(
  space: Space,
  bookings: Booking[],
  input: RequestInput,
  dateBlocks: DateBlock[] = [],
): RequestEvaluation {
  const start = toMinutes(input.start)
  const end = start + input.durationHours * 60
  const durationMinutes = input.durationHours * 60

  if (!capacityFits(space, input.people)) {
    return {
      ok: false,
      reason: 'capacidade',
      message: `Capacidade insuficiente: ${space.name} comporta até ${space.capacity} pessoas e o grupo tem ${input.people}.`,
      suggestion: null,
    }
  }

  const weekday = weekdayOf(input.date)
  const community = communityIntervals(space, weekday)
  const withinOffering = community.some((w) => w.start <= start && w.end >= end)
  const windows = freeWindows(space, bookings, input.date, dateBlocks)
  const free = windows.some((w) => w.start <= start && w.end >= end)

  if (free) {
    return { ok: true, message: 'Horário livre dentro das horas ofertadas à comunidade.' }
  }

  const suggestion = nextAvailable(
    space,
    bookings,
    input.date,
    durationMinutes,
    input.people,
    start,
    21,
    dateBlocks,
  )

  if (!withinOffering) {
    return {
      ok: false,
      reason: 'fora-do-horario',
      message: `Esse intervalo está fora das horas que ${space.name} abre à comunidade.`,
      suggestion,
    }
  }

  return {
    ok: false,
    reason: 'ocupado',
    message: 'O intervalo já está reservado ou bloqueado pela instituição.',
    suggestion,
  }
}

export type SegmentKind =
  | 'livre'
  | 'pendente'
  | 'aprovado'
  | 'realizado'
  | 'institucional'
  | 'manutencao'

export interface Segment {
  start: number
  end: number
  kind: SegmentKind
  label: string
}

const SEGMENT_RANK: Record<SegmentKind, number> = {
  livre: 1,
  pendente: 2,
  aprovado: 3,
  realizado: 4,
  institucional: 5,
  manutencao: 6,
}

interface TimelineEvent extends Interval {
  kind: SegmentKind
  label: string
}

/** Linha do tempo do dia: oferta, bloqueios e reservas sobrepostos. */
export function dayTimeline(
  space: Space,
  bookings: Booking[],
  iso: string,
  dateBlocks: DateBlock[] = [],
): Segment[] {
  const weekday = weekdayOf(iso)
  const events: TimelineEvent[] = []

  for (const iv of communityIntervals(space, weekday)) {
    events.push({ ...iv, kind: 'livre', label: 'Aberto à comunidade' })
  }

  for (const slot of space.agenda[weekday] ?? []) {
    if (slot.kind === 'institucional') {
      events.push({
        ...slotInterval(slot),
        kind: 'institucional',
        label: slot.label || 'Uso institucional',
      })
    }
    if (slot.kind === 'manutencao') {
      events.push({
        ...slotInterval(slot),
        kind: 'manutencao',
        label: slot.label || 'Manutenção',
      })
    }
  }

  for (const block of dateBlocks.filter((item) => item.spaceId === space.id && item.date === iso)) {
    events.push({
      start: block.start ? toMinutes(block.start) : 0,
      end: block.end ? toMinutes(block.end) : 24 * 60,
      kind: 'manutencao',
      label: block.note || 'Data bloqueada',
    })
  }

  for (const b of bookingsFor(bookings, space.id, iso)) {
    if (!isOccupying(b.status)) continue
    const kind: SegmentKind =
      b.status === 'pendente' ? 'pendente' : b.status === 'realizado' ? 'realizado' : 'aprovado'
    events.push({
      start: toMinutes(b.start),
      end: toMinutes(b.end),
      kind,
      label: b.activity,
    })
  }

  if (events.length === 0) return []

  const points = Array.from(new Set(events.flatMap((e) => [e.start, e.end]))).sort(
    (a, b) => a - b,
  )

  const segments: Segment[] = []
  for (let i = 0; i < points.length - 1; i += 1) {
    const a = points[i]
    const b = points[i + 1]
    const covering = events.filter((e) => e.start <= a && e.end >= b)
    if (covering.length === 0) continue
    const top = covering.reduce(
      (acc, e) => (SEGMENT_RANK[e.kind] > SEGMENT_RANK[acc.kind] ? e : acc),
      covering[0],
    )
    const seg: Segment = { start: a, end: b, kind: top.kind, label: top.label }
    const last = segments[segments.length - 1]
    if (last && last.end === seg.start && last.kind === seg.kind && last.label === seg.label) {
      last.end = seg.end
    } else {
      segments.push(seg)
    }
  }
  return segments
}

/** Horas ofertadas à comunidade num dia. */
export function offeredHours(space: Space, iso: string): number {
  return sumIntervals(communityIntervals(space, weekdayOf(iso))) / 60
}

export interface DayIndicators {
  date: string
  weekday: number
  offered: number
  reserved: number
  pending: number
  done: number
  available: number
  /** 0..1 */
  utilization: number
}

/** Indicadores derivados da mesma agenda que alimenta as reservas. */
export function dayIndicators(space: Space, bookings: Booking[], iso: string): DayIndicators {
  const dayBookings = bookingsFor(bookings, space.id, iso).filter((b) => isOccupying(b.status))
  const hoursOf = (b: Booking) => (toMinutes(b.end) - toMinutes(b.start)) / 60

  const offered = offeredHours(space, iso)
  const reserved = dayBookings
    .filter((b) => b.status === 'aprovado' || b.status === 'realizado')
    .reduce((acc, b) => acc + hoursOf(b), 0)
  const pending = dayBookings
    .filter((b) => b.status === 'pendente')
    .reduce((acc, b) => acc + hoursOf(b), 0)
  const done = dayBookings
    .filter((b) => isRealized(b.status))
    .reduce((acc, b) => acc + hoursOf(b), 0)
  const available = Math.max(0, offered - reserved)

  return {
    date: iso,
    weekday: weekdayOf(iso),
    offered,
    reserved,
    pending,
    done,
    available,
    utilization: offered > 0 ? done / offered : 0,
  }
}

export interface SpaceAvailability {
  space: Space
  fits: boolean
  free: boolean
  perHour: number | null
  total: number | null
  nextFree: AvailableWindow | null
  /** Primeira janela aberta à comunidade, independente da busca. */
  openWindow: AvailableWindow | null
  reason: 'capacidade' | 'ocupado' | 'fora-do-horario' | null
}

/** Filtra e ordena os espaços conforme a busca. */
export function searchSpaces(
  spaces: Space[],
  bookings: Booking[],
  filters: SearchFilters,
  dateBlocks: DateBlock[] = [],
): SpaceAvailability[] {
  const start = toMinutes(filters.start)
  const end = start + filters.durationHours * 60
  const query = filters.query.trim().toLowerCase()

  const results: SpaceAvailability[] = []

  for (const space of spaces) {
    if (filters.types.length && !filters.types.includes(space.type)) continue
    if (filters.resources.length && !filters.resources.every((r) => space.resources.includes(r)))
      continue
    if (filters.onlyFree && space.modality !== 'gratuito') continue
    if (query) {
      const haystack = `${space.name} ${space.institution} ${space.neighborhood} ${space.city} ${space.description} ${space.allowedActivities.join(' ')}`.toLowerCase()
      if (!haystack.includes(query)) continue
    }

    const fits = capacityFits(space, filters.people)
    const windows = freeWindows(space, bookings, filters.date, dateBlocks)
    const free = fits && windows.some((w) => w.start <= start && w.end >= end)

    let reason: SpaceAvailability['reason'] = null
    if (!fits) reason = 'capacidade'
    else if (!free) reason = 'ocupado'

    const perHour = space.modality === 'pago' ? space.pricePerHour ?? null : null
    const total = perHour != null ? perHour * filters.durationHours : null

    results.push({
      space,
      fits,
      free,
      perHour,
      total,
      nextFree: free
        ? null
        : nextAvailable(
            space,
            bookings,
            filters.date,
            filters.durationHours * 60,
            filters.people,
            start,
            21,
            dateBlocks,
          ),
      openWindow: nextOpenWindow(space, bookings, filters.date, 21, dateBlocks),
      reason,
    })
  }

  results.sort((a, b) => {
    if (filters.sort === 'preco') {
      const priceA = a.space.modality === 'pago' ? a.space.pricePerHour ?? 0 : 0
      const priceB = b.space.modality === 'pago' ? b.space.pricePerHour ?? 0 : 0
      if (priceA !== priceB) return priceA - priceB
      return a.space.walkMinutes - b.space.walkMinutes
    }
    // Relevância: disponíveis primeiro, depois cessões gratuitas, depois proximidade.
    if (a.free !== b.free) return a.free ? -1 : 1
    const rankA = a.space.rank ?? 999
    const rankB = b.space.rank ?? 999
    if (rankA !== rankB) return rankA - rankB
    if (a.space.modality !== b.space.modality) return a.space.modality === 'gratuito' ? -1 : 1
    return a.space.walkMinutes - b.space.walkMinutes
  })

  return results
}

export { dateKey, parseISO, toMinutes, weekdayOf }
