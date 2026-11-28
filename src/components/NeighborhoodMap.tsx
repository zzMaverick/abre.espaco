import { MapPin } from 'lucide-react'
import type { SpaceAvailability } from '@/lib/availability'
import { MAP_BLOCKS, MAP_LANDMARKS, MAP_STREETS, SPACE_TYPE_LABELS } from '@/data/spaces'
import { cn } from '@/lib/utils'

const VIEW_W = 600
const VIEW_H = 420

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
  return (
    <div className={cn('flex flex-col gap-3', className)}>
      <div className="relative overflow-hidden rounded-xl border border-border bg-[#F0F0F6]">
        <div className="relative w-full" style={{ aspectRatio: `${VIEW_W} / ${VIEW_H}` }}>
          <svg
            viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
            className="absolute inset-0 h-full w-full"
            role="presentation"
            aria-hidden="true"
          >
            <rect width={VIEW_W} height={VIEW_H} fill="#F0F0F6" />

            {MAP_BLOCKS.map((block, index) => (
              <rect
                key={`bloco-${index}`}
                x={block.x}
                y={block.y}
                width={block.w}
                height={block.h}
                rx="6"
                fill="#E6E7F1"
                stroke="#DEDEFB"
                strokeWidth="2"
              />
            ))}

            {MAP_STREETS.map((street) => (
              <path
                key={street.id}
                d={street.d}
                stroke="#FFFFFF"
                strokeWidth="16"
                strokeLinecap="round"
                fill="none"
              />
            ))}

            {MAP_STREETS.map((street) => (
              <text
                key={`rua-${street.id}`}
                x={street.labelX}
                y={street.labelY}
                fontSize="11"
                fill="#7D81AA"
                style={{ letterSpacing: '0.06em', textTransform: 'uppercase' }}
              >
                {street.label}
              </text>
            ))}

            {MAP_LANDMARKS.map((landmark) => (
              <g key={landmark.id}>
                <circle
                  cx={landmark.x}
                  cy={landmark.y}
                  r={landmark.kind === 'praca' ? 58 : 30}
                  fill={landmark.kind === 'praca' ? '#DEDEFB' : '#E6E7F1'}
                  stroke="#7D81AA"
                  strokeWidth="2"
                  strokeDasharray={landmark.kind === 'praca' ? undefined : '6 5'}
                />
                {landmark.kind === 'praca' && (
                  <circle cx={landmark.x} cy={landmark.y} r="22" fill="#BFD8C6" opacity="0.7" />
                )}
                <text
                  x={landmark.x}
                  y={landmark.y + (landmark.kind === 'praca' ? 4 : 4)}
                  textAnchor="middle"
                  fontSize="12"
                  fontWeight="700"
                  fill="#18246E"
                >
                  {landmark.label.split(' ')[0]}
                </text>
                <text
                  x={landmark.x}
                  y={landmark.y + 18}
                  textAnchor="middle"
                  fontSize="10"
                  fill="#184A6E"
                >
                  {landmark.label.split(' ').slice(1).join(' ')}
                </text>
              </g>
            ))}
          </svg>

          {results.map((result, index) => {
            const selected = result.space.id === selectedId
            const available = result.free
            return (
              <button
                key={result.space.id}
                type="button"
                onClick={() => onSelect(result.space.id)}
                aria-pressed={selected}
                aria-label={`Marcador ${index + 1}: ${result.space.name}, ${
                  available ? 'livre no período buscado' : 'sem horário livre no período buscado'
                }`}
                className="group absolute -translate-x-1/2 -translate-y-1/2 rounded-full focus-visible:outline-none"
                style={{
                  left: `${(result.space.map.x / VIEW_W) * 100}%`,
                  top: `${(result.space.map.y / VIEW_H) * 100}%`,
                }}
              >
                <span
                  className={cn(
                    'flex h-7 w-7 items-center justify-center rounded-full border-2 border-white text-xs font-bold shadow-sm transition-colors',
                    selected
                      ? 'bg-sky text-white ring-2 ring-sky-link'
                      : available
                        ? 'bg-sky-link text-white group-hover:bg-sky'
                        : 'bg-ink-muted text-white',
                  )}
                >
                  {index + 1}
                </span>
                <span
                  className={cn(
                    'pointer-events-none absolute left-1/2 top-full mt-1 hidden w-max max-w-[10rem] -translate-x-1/2 rounded-md border border-border bg-card px-1.5 py-0.5 text-[10px] font-semibold leading-tight text-ink shadow-sm group-hover:block group-focus-visible:block',
                    selected && 'block',
                  )}
                >
                  {result.space.name}
                </span>
              </button>
            )
          })}
        </div>
      </div>

      <p className="text-xs text-ink-muted">
        Mapa esquemático ilustrativo do entorno da Praça Universitária, sem escala e sem precisão
        geográfica. Os marcadores numerados correspondem aos resultados da busca.
      </p>

      <div>
        <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-ink-muted">
          Alternativa textual do mapa
        </p>
        <ul className="grid gap-1.5">
          {results.map((result, index) => (
            <li key={`texto-${result.space.id}`}>
              <button
                type="button"
                onClick={() => onSelect(result.space.id)}
                aria-pressed={result.space.id === selectedId}
                className={cn(
                  'flex w-full items-center gap-2 rounded-lg border px-2.5 py-2 text-left text-xs transition-colors',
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
