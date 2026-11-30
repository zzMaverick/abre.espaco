import { Flag, MapPin } from 'lucide-react'
import { useState } from 'react'
import type { SpaceAvailability } from '@/lib/availability'
import { SPACE_TYPE_LABELS } from '@/data/spaces'
import { cn } from '@/lib/utils'

const MAP_W = 1600
const MAP_H = 1005

// Paradas seguem o trajeto amarelo desenhado no mapa fornecido pela equipe.
const ROUTE_STOPS = [
  {
    id: 'partida',
    label: 'Partida',
    detail: 'Área destacada em vermelho a oeste do mapa.',
    marker: 'I',
    x: 380,
    y: 650,
  },
  {
    id: 'avenida',
    label: 'Av. Universitária',
    detail: 'Trecho principal do percurso sugerido.',
    marker: '1',
    x: 790,
    y: 500,
  },
  {
    id: 'praca',
    label: 'Praça Universitária',
    detail: 'Referência central do trajeto; confira as travessias no local.',
    marker: '2',
    x: 1115,
    y: 432,
  },
  {
    id: 'destino',
    label: 'Destino',
    detail: 'Área destacada em vermelho ao norte do mapa.',
    marker: 'F',
    x: 1195,
    y: 76,
  },
]

export function NeighborhoodMap({
  results,
  selectedId,
  onSelect,
  className,
}: {
  results: SpaceAvailability[]
  selectedId?: string | null
  onSelect: (spaceId: string) => void
  className?: string
}) {
  const [activeStopId, setActiveStopId] = useState(ROUTE_STOPS[0].id)
  const activeStop = ROUTE_STOPS.find((stop) => stop.id === activeStopId) ?? ROUTE_STOPS[0]

  return (
    <div className={cn('flex flex-col gap-3', className)}>
      <div className="relative overflow-hidden rounded-xl border border-border bg-muted">
        <div className="relative w-full" style={{ aspectRatio: `${MAP_W} / ${MAP_H}` }}>
          <img
            src="/rota-comunitaria-leste.jpeg"
            alt="Mapa do Setor Leste Universitário. Uma rota tracejada amarela conecta a área oeste à área norte, passando pela Avenida Universitária e pela Praça Universitária. As áreas em vermelho e magenta são os pontos destacados no mapa."
            className="absolute inset-0 size-full object-contain"
          />

          {ROUTE_STOPS.map((stop, index) => {
            const selected = activeStopId === stop.id
            return (
              <button
                key={stop.id}
                type="button"
                onClick={() => setActiveStopId(stop.id)}
                aria-pressed={selected}
                aria-label={`Parada ${index + 1}: ${stop.label}. ${stop.detail}`}
                className="group absolute -translate-x-1/2 -translate-y-1/2 rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink"
                style={{
                  left: `${(stop.x / MAP_W) * 100}%`,
                  top: `${(stop.y / MAP_H) * 100}%`,
                }}
              >
                <span
                  className={cn(
                    'flex size-8 items-center justify-center rounded-full border-2 border-white bg-ink text-xs font-bold text-white shadow-md transition-transform group-hover:scale-110',
                    selected && 'ring-4 ring-sky',
                  )}
                >
                  {stop.marker === 'I' || stop.marker === 'F' ? (
                    <Flag className="size-4" aria-hidden="true" />
                  ) : (
                    stop.marker
                  )}
                </span>
              </button>
            )
          })}
        </div>
      </div>

      <div className="grid gap-2 rounded-lg border border-border bg-card p-3">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-ink-soft">
          <span className="inline-flex items-center gap-2">
            <span className="w-8 border-t-4 border-dashed border-yellow-400" aria-hidden="true" />
            Percurso sugerido
          </span>
          <span className="inline-flex items-center gap-2">
            <span className="size-3 rounded-sm bg-red-600" aria-hidden="true" />
            Origem e destino
          </span>
          <span className="inline-flex items-center gap-2">
            <span className="size-3 rounded-sm bg-fuchsia-600" aria-hidden="true" />
            Áreas destacadas
          </span>
        </div>
        <p aria-live="polite" className="text-sm font-semibold text-ink">
          Parada {ROUTE_STOPS.findIndex((stop) => stop.id === activeStopId) + 1}:{' '}
          {activeStop.label}
          <span className="ml-1 font-normal text-ink-soft">{activeStop.detail}</span>
        </p>
        <p className="text-xs text-ink-muted">
          Mapa-base fornecido pela equipe. O trajeto é uma proposta visual, não uma garantia de
          segurança: valide em campo iluminação, calçadas, travessias e condições nos horários de uso.
        </p>
      </div>

      <div>
        <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-ink-muted">
          Espaços encontrados no entorno
        </p>
        <ul className="grid gap-1.5">
          {results.map((result, index) => (
            <li key={`texto-${result.space.id}`} className="min-w-0">
              <button
                type="button"
                onClick={() => onSelect(result.space.id)}
                aria-pressed={result.space.id === selectedId}
                className={cn(
                  'flex w-full min-w-0 items-center gap-2 rounded-lg border px-2.5 py-2 text-left text-xs transition-colors',
                  result.space.id === selectedId
                    ? 'border-sky bg-secondary text-ink'
                    : 'border-border bg-card text-ink-soft hover:bg-muted',
                )}
              >
                <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-sky-link text-[10px] font-bold text-white">
                  {index + 1}
                </span>
                <MapPin className="h-3.5 w-3.5 shrink-0 text-ink-muted" aria-hidden="true" />
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-semibold text-ink">{result.space.name}</span>
                  <span className="block truncate text-ink-muted">
                    {SPACE_TYPE_LABELS[result.space.type]} · {result.space.institution}
                  </span>
                </span>
                <span className="ml-auto shrink-0 text-ink-muted">
                  {result.space.walkMinutes} min a pé
                </span>
              </button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}
