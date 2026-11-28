import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react'
import type {
  AccessResource,
  Booking,
  DateBlock,
  MaintenanceRecord,
  Modality,
  Profile,
  SearchFilters,
  SlotKind,
  Space,
  SpaceType,
} from '../lib/types'
import { SPACES, SPACE_TYPE_LABELS } from '../data/spaces'
import { defaultFilters } from '../lib/filters'
import { photoPromptsFor } from '../lib/media'
import { addDaysIso, nextSaturday, toMinutes, toTime } from '../lib/time'
import { evaluateRequest } from '../lib/availability'

const STORAGE_KEY = 'abre-espaco:v1'

export const DEMO_SPACE_ID = 'quadra-do-ipe'
export const DEMO_START = '09:00'
export const DEMO_DURATION_HOURS = 2
export const DEMO_PARTICIPANTS = 18
export const DEMO_ACTIVITY = 'Vôlei de bairro'
export const DEMO_REQUESTER = 'Marlene Souza — moradora do Setor Leste'
export const DEMO_MIN_HOURS = 1
export const DEMO_MAX_HOURS = 3

export interface ActionResult {
  ok: boolean
  message: string
  tone: 'success' | 'error' | 'info'
  reason?: 'capacidade' | 'ocupado' | 'fora-do-horario'
  suggestion?: { date: string; start: number; end: number } | null
  /** Id do recurso criado, quando aplicável (ex.: anúncio recém-publicado). */
  id?: string
}

export interface NewSpaceWindow {
  weekday: number
  start: string
  end: string
}

export interface NewSpaceBlock {
  /** ISO yyyy-MM-dd */
  date: string
  start?: string
  end?: string
  note: string
}

export interface NewSpaceInput {
  name: string
  institution: string
  type: SpaceType
  capacity: number
  areaM2: number
  modality: Modality
  pricePerHour?: number
  address: string
  neighborhood: string
  city: string
  description: string
  allowedActivities: string[]
  equipment: string[]
  access: string[]
  resources: AccessResource[]
  restrictions: string[]
  photos: string[]
  windows: NewSpaceWindow[]
  blockedDates?: NewSpaceBlock[]
}

export interface RequestBookingInput {
  spaceId: string
  date: string
  start: string
  durationHours: number
  people: number
  activity: string
  requester: string
  note?: string
}

interface Notice {
  id: string
  message: string
  tone: 'success' | 'error' | 'info'
}

interface AppState {
  profile: Profile
  filters: SearchFilters
  spaces: Space[]
  bookings: Booking[]
  maintenance: MaintenanceRecord[]
  dateBlocks: DateBlock[]
  favorites: string[]
  selectedSpaceId: string | null
  demo: { saturdayIso: string; durationHours: number }
}

interface AppContextValue extends AppState {
  notice: Notice | null
  notify: (message: string, tone?: Notice['tone']) => void
  dismissNotice: () => void
  setProfile: (profile: Profile) => void
  setFilters: (patch: Partial<SearchFilters>) => void
  resetFilters: () => void
  selectSpace: (id: string | null) => void
  toggleFavorite: (id: string) => void
  resetAll: () => ActionResult
  seedDemoScenario: () => ActionResult
  createDemoRequest: () => ActionResult
  advanceAfterEvent: () => ActionResult
  setDemoEventDuration: (hours: number) => ActionResult
  requestBooking: (input: RequestBookingInput) => ActionResult
  approveBooking: (id: string) => ActionResult
  rejectBooking: (id: string, note?: string) => ActionResult
  cancelBooking: (id: string) => ActionResult
  registerRealization: (id: string) => ActionResult
  addSpace: (input: NewSpaceInput) => ActionResult
  addCommunityWindow: (
    spaceId: string,
    weekday: number,
    start: string,
    end: string,
    label?: string,
  ) => ActionResult
  blockPeriod: (
    spaceId: string,
    weekday: number,
    start: string,
    end: string,
    kind: Extract<SlotKind, 'institucional' | 'manutencao'>,
    label?: string,
  ) => ActionResult
  registerMaintenance: (
    spaceId: string,
    weekday: number,
    start: string,
    end: string,
    note: string,
  ) => ActionResult
  blockDate: (
    spaceId: string,
    date: string,
    start: string | undefined,
    end: string | undefined,
    note: string,
  ) => ActionResult
}

const AppContext = createContext<AppContextValue | null>(null)

function clone<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T
}

function makeId(prefix: string): string {
  return `${prefix}-${Math.random().toString(36).slice(2, 9)}`
}

function hoursBetween(start: string, end: string): number {
  return (toMinutes(end) - toMinutes(start)) / 60
}

function initialBookings(saturdayIso: string): Booking[] {
  const now = new Date().toISOString()
  return [
    {
      id: 'seed-feira',
      spaceId: 'patio-das-figueiras',
      spaceName: 'Pátio das Figueiras',
      institution: 'Colégio Estadual Praça Universitária',
      date: saturdayIso,
      start: '10:00',
      end: '12:00',
      people: 25,
      activity: 'Feira de artesanato do bairro',
      requester: 'Coletivo Cores do Leste',
      kind: 'gratuito',
      status: 'pendente',
      createdAt: now,
    },
    {
      id: 'seed-curso',
      spaceId: 'sala-12-bloco-b',
      spaceName: 'Sala 12 — Bloco B',
      institution: 'Escola Estadual Ipê Amarelo',
      date: addDaysIso(saturdayIso, 3),
      start: '19:00',
      end: '21:00',
      people: 22,
      activity: 'Curso livre de informática básica',
      requester: 'Associação de Moradores do Setor Leste',
      kind: 'gratuito',
      status: 'aprovado',
      createdAt: now,
    },
    {
      id: 'seed-palestra',
      spaceId: 'auditorio-das-mangueiras',
      spaceName: 'Auditório das Mangueiras',
      institution: 'Faculdade Leste de Goiânia',
      date: addDaysIso(saturdayIso, -7),
      start: '13:00',
      end: '16:00',
      people: 90,
      activity: 'Ciclo de palestras sobre acessibilidade',
      requester: 'Instituto Cidade Acessível',
      kind: 'pago',
      pricePerHour: 90,
      total: 270,
      status: 'realizado',
      createdAt: now,
    },
  ]
}

export function createInitialState(): AppState {
  const saturdayIso = nextSaturday()
  return {
    profile: 'organizador',
    filters: defaultFilters(),
    spaces: clone(SPACES),
    bookings: initialBookings(saturdayIso),
    maintenance: [],
    dateBlocks: [],
    favorites: ['quadra-do-ipe'],
    selectedSpaceId: null,
    demo: { saturdayIso, durationHours: DEMO_DURATION_HOURS },
  }
}

/** Preenche campos ausentes em espaços salvos por versões anteriores do protótipo. */
function normalizeSpaces(spaces: Space[]): Space[] {
  return spaces.map((space) => ({
    ...space,
    type: space.type && space.type in SPACE_TYPE_LABELS ? space.type : 'sala-aula',
    institutionKind: space.institutionKind ?? (space.modality === 'pago' ? 'privado' : 'publico'),
    areaM2: space.areaM2 ?? 0,
    neighborhood: space.neighborhood ?? 'Leste Universitário',
    city: space.city ?? 'Goiânia',
    walkMinutes: space.walkMinutes ?? 5,
    photos: space.photos?.length ? space.photos : photoPromptsFor(space.type),
    allowedActivities: space.allowedActivities ?? [],
    equipment: space.equipment ?? [],
    access: space.access ?? [],
    resources: space.resources ?? [],
    restrictions: space.restrictions ?? [],
    map: space.map ?? { x: 300, y: 210 },
    agenda: space.agenda ?? {},
  }))
}

function loadState(): AppState {
  if (typeof window === 'undefined') return createInitialState()
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return createInitialState()
    const parsed = JSON.parse(raw) as Partial<AppState>
    if (!parsed || !Array.isArray(parsed.spaces) || !Array.isArray(parsed.bookings)) {
      return createInitialState()
    }
    return {
      profile: parsed.profile === 'gestor' ? 'gestor' : 'organizador',
      filters: { ...defaultFilters(), ...(parsed.filters ?? {}) },
      spaces: normalizeSpaces(parsed.spaces as Space[]),
      bookings: parsed.bookings as Booking[],
      maintenance: (parsed.maintenance ?? []) as MaintenanceRecord[],
      dateBlocks: Array.isArray(parsed.dateBlocks) ? (parsed.dateBlocks as DateBlock[]) : [],
      favorites: Array.isArray(parsed.favorites) ? (parsed.favorites as string[]) : [],
      selectedSpaceId: parsed.selectedSpaceId ?? null,
      demo: parsed.demo ?? { saturdayIso: nextSaturday(), durationHours: DEMO_DURATION_HOURS },
    }
  } catch {
    return createInitialState()
  }
}

function persist(state: AppState): void {
  if (typeof window === 'undefined') return
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
  } catch {
    /* armazenamento indisponível: a demonstração segue em memória */
  }
}

export function AppProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AppState>(() => loadState())
  const stateRef = useRef(state)
  const [notice, setNotice] = useState<Notice | null>(null)

  const notify = useCallback((message: string, tone: Notice['tone'] = 'info') => {
    setNotice({ id: makeId('notice'), message, tone })
  }, [])

  const dismissNotice = useCallback(() => setNotice(null), [])

  const commit = useCallback((next: AppState) => {
    stateRef.current = next
    setState(next)
    persist(next)
  }, [])

  const update = useCallback(
    (recipe: (current: AppState) => AppState) => {
      const next = recipe(stateRef.current)
      commit(next)
      return next
    },
    [commit],
  )

  const setProfile = useCallback(
    (profile: Profile) => update((c) => ({ ...c, profile })),
    [update],
  )

  const setFilters = useCallback(
    (patch: Partial<SearchFilters>) =>
      update((c) => ({ ...c, filters: { ...c.filters, ...patch } })),
    [update],
  )

  const resetFilters = useCallback(
    () => update((c) => ({ ...c, filters: defaultFilters() })),
    [update],
  )

  const selectSpace = useCallback(
    (id: string | null) => update((c) => ({ ...c, selectedSpaceId: id })),
    [update],
  )

  const toggleFavorite = useCallback(
    (id: string) =>
      update((c) => ({
        ...c,
        favorites: c.favorites.includes(id)
          ? c.favorites.filter((item) => item !== id)
          : [...c.favorites, id],
      })),
    [update],
  )

  const resetAll = useCallback((): ActionResult => {
    commit(createInitialState())
    return { ok: true, message: 'Dados demonstrativos restaurados.', tone: 'success' }
  }, [commit])

  const seedDemoScenario = useCallback((): ActionResult => {
    const fresh = createInitialState()
    commit({ ...fresh, profile: 'organizador', demo: { saturdayIso: fresh.demo.saturdayIso, durationHours: DEMO_DURATION_HOURS } })
    return {
      ok: true,
      message: `Cenário restaurado. Sábado usado na demonstração: ${fresh.demo.saturdayIso}.`,
      tone: 'success',
    }
  }, [commit])

  const createDemoRequest = useCallback((): ActionResult => {
    const current = stateRef.current
    const { saturdayIso, durationHours } = current.demo
    const space = current.spaces.find((s) => s.id === DEMO_SPACE_ID)
    if (!space) {
      return { ok: false, message: 'Espaço-piloto não encontrado.', tone: 'error' }
    }

    // Remove pedido anterior da demonstração para manter o cenário previsível.
    const others = current.bookings.filter(
      (b) => !(b.spaceId === DEMO_SPACE_ID && b.date === saturdayIso && b.requester === DEMO_REQUESTER),
    )

    const evaluation = evaluateRequest(space, others, {
      date: saturdayIso,
      start: DEMO_START,
      durationHours,
      people: DEMO_PARTICIPANTS,
    }, current.dateBlocks)
    if (!evaluation.ok) {
      return { ok: false, message: evaluation.message, tone: 'error', reason: evaluation.reason }
    }

    const booking: Booking = {
      id: makeId('demo'),
      spaceId: space.id,
      spaceName: space.name,
      institution: space.institution,
      date: saturdayIso,
      start: DEMO_START,
      end: toTime(toMinutes(DEMO_START) + durationHours * 60),
      people: DEMO_PARTICIPANTS,
      activity: DEMO_ACTIVITY,
      requester: DEMO_REQUESTER,
      kind: space.modality,
      status: 'pendente',
      createdAt: new Date().toISOString(),
      note: 'Pedido criado pelo roteiro de demonstração.',
    }

    update((c) => ({ ...c, bookings: [...others, booking] }))
    return {
      ok: true,
      message: `Pedido de ${DEMO_ACTIVITY} enviado para ${space.name}. Status: pendente.`,
      tone: 'success',
    }
  }, [update])

  const advanceAfterEvent = useCallback((): ActionResult => {
    const current = stateRef.current
    const { saturdayIso } = current.demo
    const target = current.bookings.find(
      (b) => b.spaceId === DEMO_SPACE_ID && b.date === saturdayIso && b.requester === DEMO_REQUESTER,
    )
    if (!target) {
      return {
        ok: false,
        message: 'Nenhum pedido da demonstração encontrado. Faça a solicitação primeiro.',
        tone: 'error',
      }
    }
    if (target.status !== 'aprovado') {
      return {
        ok: false,
        message:
          target.status === 'realizado'
            ? 'A atividade já foi registrada como realizada.'
            : 'Aprove o pedido no painel do gestor antes de registrar a realização.',
        tone: target.status === 'realizado' ? 'info' : 'error',
      }
    }
    update((c) => ({
      ...c,
      bookings: c.bookings.map((b) => (b.id === target.id ? { ...b, status: 'realizado' } : b)),
    }))
    return {
      ok: true,
      message: 'Atividade registrada como realizada. Os indicadores foram atualizados.',
      tone: 'success',
    }
  }, [update])

  const setDemoEventDuration = useCallback(
    (hours: number): ActionResult => {
      const clamped = Math.min(DEMO_MAX_HOURS, Math.max(DEMO_MIN_HOURS, Math.round(hours)))
      const current = stateRef.current
      const { saturdayIso } = current.demo
      const end = toTime(toMinutes(DEMO_START) + clamped * 60)

      let conflicted = false
      update((c) => {
        const hasDemo = c.bookings.some(
          (b) => b.spaceId === DEMO_SPACE_ID && b.date === saturdayIso && b.requester === DEMO_REQUESTER,
        )
        if (hasDemo) {
          // Verifica se a nova duração continua livre (ignorando o próprio pedido).
          const space = c.spaces.find((s) => s.id === DEMO_SPACE_ID)
          if (space) {
            const others = c.bookings.filter(
              (b) => !(b.spaceId === DEMO_SPACE_ID && b.date === saturdayIso && b.requester === DEMO_REQUESTER),
            )
            const ev = evaluateRequest(space, others, {
              date: saturdayIso,
              start: DEMO_START,
              durationHours: clamped,
              people: DEMO_PARTICIPANTS,
            }, c.dateBlocks)
            conflicted = !ev.ok
          }
        }
        return {
          ...c,
          demo: { ...c.demo, durationHours: clamped },
          bookings: hasDemo
            ? c.bookings.map((b) =>
                b.spaceId === DEMO_SPACE_ID && b.date === saturdayIso && b.requester === DEMO_REQUESTER
                  ? { ...b, end }
                  : b,
              )
            : c.bookings,
        }
      })

      if (conflicted) {
        return {
          ok: false,
          message: `Não há ${clamped}h livres nesse sábado; o período conflita com outro uso.`,
          tone: 'error',
        }
      }
      return {
        ok: true,
        message: `Duração do evento ajustada para ${clamped}h (${DEMO_START.replace(':00', 'h')} às ${end.replace(':00', 'h')}).`,
        tone: 'info',
      }
    },
    [update],
  )

  const requestBooking = useCallback(
    (input: RequestBookingInput): ActionResult => {
      const current = stateRef.current
      const space = current.spaces.find((s) => s.id === input.spaceId)
      if (!space) return { ok: false, message: 'Espaço não encontrado.', tone: 'error' }

      const evaluation = evaluateRequest(
        space,
        current.bookings,
        {
          date: input.date,
          start: input.start,
          durationHours: input.durationHours,
          people: input.people,
        },
        current.dateBlocks,
      )

      if (!evaluation.ok) {
        return {
          ok: false,
          message: evaluation.message,
          tone: 'error',
          reason: evaluation.reason,
          suggestion: evaluation.suggestion ?? null,
        }
      }

      const perHour = space.modality === 'pago' ? space.pricePerHour ?? null : null
      const booking: Booking = {
        id: makeId('res'),
        spaceId: space.id,
        spaceName: space.name,
        institution: space.institution,
        date: input.date,
        start: input.start,
        end: toTime(toMinutes(input.start) + input.durationHours * 60),
        people: input.people,
        activity: input.activity,
        requester: input.requester,
        kind: space.modality,
        pricePerHour: perHour ?? undefined,
        total: perHour != null ? perHour * input.durationHours : undefined,
        status: 'pendente',
        createdAt: new Date().toISOString(),
        note: input.note,
      }

      update((c) => ({ ...c, bookings: [...c.bookings, booking] }))
      return {
        ok: true,
        message: 'Solicitação enviada. A instituição vai analisar e responder.',
        tone: 'success',
      }
    },
    [update],
  )

  const approveBooking = useCallback(
    (id: string): ActionResult => {
      const current = stateRef.current
      const booking = current.bookings.find((b) => b.id === id)
      if (!booking) return { ok: false, message: 'Pedido não encontrado.', tone: 'error' }
      const space = current.spaces.find((s) => s.id === booking.spaceId)
      if (!space) return { ok: false, message: 'Espaço não encontrado.', tone: 'error' }

      // Revalida capacidade e disponibilidade, ignorando o próprio pedido.
      const others = current.bookings.filter((b) => b.id !== id)
      const evaluation = evaluateRequest(
        space,
        others,
        {
          date: booking.date,
          start: booking.start,
          durationHours: hoursBetween(booking.start, booking.end),
          people: booking.people,
        },
        current.dateBlocks,
      )
      if (!evaluation.ok) {
        return {
          ok: false,
          message: `Não foi possível aprovar: ${evaluation.message}`,
          tone: 'error',
          reason: evaluation.reason,
        }
      }

      update((c) => ({
        ...c,
        bookings: c.bookings.map((b) => (b.id === id ? { ...b, status: 'aprovado' } : b)),
      }))
      return {
        ok: true,
        message: `Pedido aprovado. A agenda de ${space.name} já mostra o horário reservado.`,
        tone: 'success',
      }
    },
    [update],
  )

  const rejectBooking = useCallback(
    (id: string, note?: string): ActionResult => {
      const current = stateRef.current
      const booking = current.bookings.find((b) => b.id === id)
      if (!booking) return { ok: false, message: 'Pedido não encontrado.', tone: 'error' }
      update((c) => ({
        ...c,
        bookings: c.bookings.map((b) =>
          b.id === id ? { ...b, status: 'recusado', note: note ?? b.note } : b,
        ),
      }))
      return { ok: true, message: 'Pedido recusado. O organizador será avisado.', tone: 'info' }
    },
    [update],
  )

  const cancelBooking = useCallback(
    (id: string): ActionResult => {
      const current = stateRef.current
      const booking = current.bookings.find((b) => b.id === id)
      if (!booking) return { ok: false, message: 'Pedido não encontrado.', tone: 'error' }
      update((c) => ({
        ...c,
        bookings: c.bookings.map((b) => (b.id === id ? { ...b, status: 'cancelado' } : b)),
      }))
      return {
        ok: true,
        message: `Reserva de ${booking.spaceName} cancelada. O horário voltou a ficar livre.`,
        tone: 'info',
      }
    },
    [update],
  )

  const registerRealization = useCallback(
    (id: string): ActionResult => {
      const current = stateRef.current
      const booking = current.bookings.find((b) => b.id === id)
      if (!booking) return { ok: false, message: 'Pedido não encontrado.', tone: 'error' }
      update((c) => ({
        ...c,
        bookings: c.bookings.map((b) => (b.id === id ? { ...b, status: 'realizado' } : b)),
      }))
      return { ok: true, message: 'Realização registrada. Indicadores atualizados.', tone: 'success' }
    },
    [update],
  )

  const addSpace = useCallback(
    (input: NewSpaceInput): ActionResult => {
      const agenda: Space['agenda'] = {}
      for (const window of input.windows) {
        if (toMinutes(window.end) <= toMinutes(window.start)) continue
        agenda[window.weekday] = [
          ...(agenda[window.weekday] ?? []),
          {
            id: makeId('slot'),
            weekday: window.weekday,
            start: window.start,
            end: window.end,
            kind: 'comunidade',
            label: 'Disponível para locação',
          },
        ]
      }

      const space: Space = {
        id: makeId('espaco'),
        name: input.name,
        institution: input.institution,
        institutionKind: input.modality === 'pago' ? 'privado' : 'publico',
        type: input.type,
        description:
          input.description.trim() || 'Ambiente anunciado no Abre Espaço pelos responsáveis.',
        capacity: input.capacity,
        areaM2: input.areaM2,
        modality: input.modality,
        pricePerHour: input.modality === 'pago' ? input.pricePerHour : undefined,
        address: input.address,
        neighborhood: input.neighborhood,
        city: input.city,
        walkMinutes: 5,
        photos: input.photos,
        allowedActivities: input.allowedActivities,
        equipment: input.equipment,
        access: input.access,
        resources: input.resources,
        restrictions: input.restrictions,
        map: { x: 300 + (Math.random() * 120 - 60), y: 210 + (Math.random() * 90 - 45) },
        agenda,
      }

      const newBlocks: DateBlock[] = (input.blockedDates ?? []).map((block) => ({
        id: makeId('bloqueio'),
        spaceId: space.id,
        date: block.date,
        start: block.start,
        end: block.end,
        note: block.note,
        createdAt: new Date().toISOString(),
      }))

      update((c) => ({
        ...c,
        spaces: [space, ...c.spaces],
        dateBlocks: [...newBlocks, ...c.dateBlocks],
      }))
      return { ok: true, message: `Anúncio "${input.name}" publicado no catálogo.`, tone: 'success', id: space.id }
    },
    [update],
  )

  const addCommunityWindow = useCallback(
    (
      spaceId: string,
      weekday: number,
      start: string,
      end: string,
      label = 'Aberto à comunidade',
    ): ActionResult => {
      if (toMinutes(end) <= toMinutes(start)) {
        return { ok: false, message: 'O horário final deve ser depois do inicial.', tone: 'error' }
      }
      update((c) => ({
        ...c,
        spaces: c.spaces.map((s) =>
          s.id === spaceId
            ? {
                ...s,
                agenda: {
                  ...s.agenda,
                  [weekday]: [
                    ...(s.agenda[weekday] ?? []),
                    { id: makeId('slot'), weekday, start, end, kind: 'comunidade', label },
                  ],
                },
              }
            : s,
        ),
      }))
      return { ok: true, message: 'Faixa de horário aberta à comunidade.', tone: 'success' }
    },
    [update],
  )

  const blockPeriod = useCallback(
    (
      spaceId: string,
      weekday: number,
      start: string,
      end: string,
      kind: Extract<SlotKind, 'institucional' | 'manutencao'>,
      label = kind === 'manutencao' ? 'Manutenção' : 'Uso institucional',
    ): ActionResult => {
      if (toMinutes(end) <= toMinutes(start)) {
        return { ok: false, message: 'O horário final deve ser depois do inicial.', tone: 'error' }
      }
      update((c) => ({
        ...c,
        spaces: c.spaces.map((s) =>
          s.id === spaceId
            ? {
                ...s,
                agenda: {
                  ...s.agenda,
                  [weekday]: [
                    ...(s.agenda[weekday] ?? []),
                    { id: makeId('slot'), weekday, start, end, kind, label },
                  ],
                },
              }
            : s,
        ),
      }))
      return {
        ok: true,
        message:
          kind === 'manutencao'
            ? 'Período bloqueado para manutenção.'
            : 'Período bloqueado para uso institucional.',
        tone: 'success',
      }
    },
    [update],
  )

  const registerMaintenance = useCallback(
    (spaceId: string, weekday: number, start: string, end: string, note: string): ActionResult => {
      if (toMinutes(end) <= toMinutes(start)) {
        return { ok: false, message: 'O horário final deve ser depois do inicial.', tone: 'error' }
      }
      const record: MaintenanceRecord = {
        id: makeId('manut'),
        spaceId,
        weekday,
        start,
        end,
        note,
        createdAt: new Date().toISOString(),
      }
      update((c) => ({
        ...c,
        maintenance: [record, ...c.maintenance],
        spaces: c.spaces.map((s) =>
          s.id === spaceId
            ? {
                ...s,
                agenda: {
                  ...s.agenda,
                  [weekday]: [
                    ...(s.agenda[weekday] ?? []),
                    { id: makeId('slot'), weekday, start, end, kind: 'manutencao', label: note },
                  ],
                },
              }
            : s,
        ),
      }))
      return {
        ok: true,
        message: `Manutenção registrada. O horário afetado foi bloqueado na agenda.`,
        tone: 'success',
      }
    },
    [update],
  )

  const blockDate = useCallback(
    (
      spaceId: string,
      date: string,
      start: string | undefined,
      end: string | undefined,
      note: string,
    ): ActionResult => {
      if (start && end && toMinutes(end) <= toMinutes(start)) {
        return { ok: false, message: 'O horário final deve ser depois do inicial.', tone: 'error' }
      }
      const record: DateBlock = {
        id: makeId('bloqueio'),
        spaceId,
        date,
        start,
        end,
        note: note.trim() || 'Data bloqueada',
        createdAt: new Date().toISOString(),
      }
      update((c) => ({ ...c, dateBlocks: [record, ...c.dateBlocks] }))
      return {
        ok: true,
        message: 'Data bloqueada. O dia deixa de aparecer como disponível.',
        tone: 'success',
      }
    },
    [update],
  )

  const value = useMemo<AppContextValue>(
    () => ({
      ...state,
      notice,
      notify,
      dismissNotice,
      setProfile,
      setFilters,
      resetFilters,
      selectSpace,
      toggleFavorite,
      resetAll,
      seedDemoScenario,
      createDemoRequest,
      advanceAfterEvent,
      setDemoEventDuration,
      requestBooking,
      approveBooking,
      rejectBooking,
      cancelBooking,
      registerRealization,
      addSpace,
      addCommunityWindow,
      blockPeriod,
      registerMaintenance,
      blockDate,
    }),
    [
      state,
      notice,
      notify,
      dismissNotice,
      setProfile,
      setFilters,
      resetFilters,
      selectSpace,
      toggleFavorite,
      resetAll,
      seedDemoScenario,
      createDemoRequest,
      advanceAfterEvent,
      setDemoEventDuration,
      requestBooking,
      approveBooking,
      rejectBooking,
      cancelBooking,
      registerRealization,
      addSpace,
      addCommunityWindow,
      blockPeriod,
      registerMaintenance,
      blockDate,
    ],
  )

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>
}

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext)
  if (!ctx) throw new Error('useApp deve ser usado dentro de AppProvider')
  return ctx
}
