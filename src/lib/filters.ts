import type { AccessResource, SearchFilters, SortOrder, SpaceType } from './types'
import { nextSaturday, toTime } from './time'

export const TIME_OPTIONS: string[] = Array.from({ length: 17 }, (_, i) => toTime((6 + i) * 60))

export const DURATION_OPTIONS: number[] = [1, 2, 3, 4, 5, 6]

export const DURATION_LABELS: Record<number, string> = {
  1: '1 hora',
  2: '2 horas',
  3: '3 horas',
  4: '4 horas',
  5: '5 horas',
  6: '6 horas',
}

const ALL_TYPES: SpaceType[] = [
  'quadra',
  'sala-aula',
  'auditorio',
  'patio',
  'atelie',
  'estudio',
  'salao',
]

const ALL_RESOURCES: AccessResource[] = [
  'rampa',
  'banheiro-adaptado',
  'acesso-cadeira-rodas',
  'vaga-pcd',
  'sinalizacao-tatil',
  'elevador',
]

export function defaultFilters(): SearchFilters {
  return {
    date: nextSaturday(),
    start: '09:00',
    durationHours: 2,
    people: 12,
    types: [],
    onlyFree: false,
    resources: [],
    query: '',
    sort: 'relevancia',
  }
}

export function filtersToQuery(filters: SearchFilters): string {
  const params = new URLSearchParams()
  params.set('data', filters.date)
  params.set('hora', filters.start)
  params.set('duracao', String(filters.durationHours))
  params.set('pessoas', String(filters.people))
  if (filters.types.length) params.set('tipos', filters.types.join(','))
  if (filters.resources.length) params.set('recursos', filters.resources.join(','))
  if (filters.onlyFree) params.set('gratuito', '1')
  if (filters.query) params.set('q', filters.query)
  if (filters.sort !== 'relevancia') params.set('ordem', filters.sort)
  return params.toString()
}

export function filtersFromParams(params: URLSearchParams): SearchFilters {
  const base = defaultFilters()
  const types = (params.get('tipos') ?? '')
    .split(',')
    .filter((t): t is SpaceType => ALL_TYPES.includes(t as SpaceType))
  const resources = (params.get('recursos') ?? '')
    .split(',')
    .filter((r): r is AccessResource => ALL_RESOURCES.includes(r as AccessResource))
  const duration = Number(params.get('duracao'))
  const people = Number(params.get('pessoas'))
  const sort: SortOrder = params.get('ordem') === 'preco' ? 'preco' : 'relevancia'
  return {
    date: params.get('data') || base.date,
    start: params.get('hora') || base.start,
    durationHours: Number.isFinite(duration) && duration > 0 ? duration : base.durationHours,
    people: Number.isFinite(people) && people > 0 ? people : base.people,
    types,
    resources,
    onlyFree: params.get('gratuito') === '1',
    query: params.get('q') ?? '',
    sort,
  }
}

export { ALL_TYPES, ALL_RESOURCES }
