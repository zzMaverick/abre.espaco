// Tipos centrais do Abre Espaço.
// Todos os dados desta demonstração são fictícios e servem apenas para a banca.

export type Profile = 'organizador' | 'gestor'

/** Modalidade de uso do ambiente. */
export type Modality = 'gratuito' | 'pago'

/** Tipos de ambiente ofertados (uma categoria por tipo na vitrine). */
export type SpaceType =
  | 'quadra'
  | 'sala-aula'
  | 'auditorio'
  | 'patio'
  | 'atelie'
  | 'estudio'
  | 'salao'

/** Natureza da instituição responsável. */
export type InstitutionKind = 'publico' | 'privado'

/** O que um bloco de agenda representa. */
export type SlotKind = 'institucional' | 'comunidade' | 'manutencao'

/** Um bloco de agenda semanal. */
export interface AgendaSlot {
  id: string
  /** 0 = domingo ... 6 = sábado (mesma convenção de Date.getDay) */
  weekday: number
  /** "08:00" */
  start: string
  /** "12:00" */
  end: string
  kind: SlotKind
  label?: string
}

export type WeekAgenda = Record<number, AgendaSlot[]>

export type AccessResource =
  | 'rampa'
  | 'banheiro-adaptado'
  | 'acesso-cadeira-rodas'
  | 'vaga-pcd'
  | 'sinalizacao-tatil'
  | 'elevador'

/** Elemento interativo da proposta de ativação do pátio. */
export interface ActivationItem {
  id: string
  label: string
  /** Problema que o elemento resolve, em uma frase. */
  problem: string
}

/** Uma etapa da programação do sábado com quem responde por ela. */
export interface ActivationStep {
  time: string
  task: string
  responsible: string
}

export interface ActivationPlan {
  intro: string
  hypothesis: string
  items: ActivationItem[]
  saturday: ActivationStep[]
}

export interface Space {
  id: string
  /** Ordem de destaque na vitrine (usada como desempate na relevância). */
  rank?: number
  name: string
  institution: string
  institutionKind: InstitutionKind
  type: SpaceType
  description: string
  capacity: number
  /** Metragem aproximada do ambiente, em m². */
  areaM2: number
  modality: Modality
  /** Presente quando modality = 'pago' */
  pricePerHour?: number
  address: string
  /** Bairro e cidade exibidos no card (ex.: "Leste Universitário, Goiânia"). */
  neighborhood: string
  city: string
  /** Caminhada a pé desde a Praça Universitária. */
  walkMinutes: number
  /** Descrições (prompts) das fotografias do anúncio. A primeira abre o card. */
  photos: string[]
  allowedActivities: string[]
  equipment: string[]
  access: string[]
  resources: AccessResource[]
  restrictions: string[]
  /** Posição no mapa esquemático (viewBox 0 0 600 420). */
  map: { x: number; y: number }
  agenda: WeekAgenda
  activationPlan?: ActivationPlan
}

export type BookingKind = 'gratuito' | 'pago'

export type BookingStatus =
  | 'pendente'
  | 'aprovado'
  | 'recusado'
  | 'cancelado'
  | 'realizado'

export interface Booking {
  id: string
  spaceId: string
  spaceName: string
  institution: string
  /** ISO yyyy-MM-dd */
  date: string
  start: string
  end: string
  people: number
  activity: string
  requester: string
  kind: BookingKind
  pricePerHour?: number
  /** Valor total do período, quando pago. */
  total?: number
  status: BookingStatus
  createdAt: string
  note?: string
}

/**
 * Bloqueio pontual de uma data específica na agenda.
 * Usado quando o responsável marca um dia (e não uma faixa semanal recorrente).
 */
export interface DateBlock {
  id: string
  spaceId: string
  /** ISO yyyy-MM-dd */
  date: string
  /** "08:00" — ausente significa o dia inteiro */
  start?: string
  end?: string
  note: string
  createdAt: string
}

/** Registro de manutenção que bloqueia a agenda. */
export interface MaintenanceRecord {
  id: string
  spaceId: string
  weekday: number
  start: string
  end: string
  note: string
  createdAt: string
}

/** Critério de ordenação da vitrine. */
export type SortOrder = 'relevancia' | 'preco'

export interface SearchFilters {
  /** ISO yyyy-MM-dd */
  date: string
  /** "09:00" */
  start: string
  durationHours: number
  people: number
  types: SpaceType[]
  onlyFree: boolean
  resources: AccessResource[]
  query: string
  sort: SortOrder
}
