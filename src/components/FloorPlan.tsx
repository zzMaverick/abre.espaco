import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'

export type PlanMode = 'hoje' | 'ativacao'

const PALETTE = {
  street: '#EDEDF4',
  block: '#E6E7F1',
  court: '#DEDEFB',
  patio: '#F4F4F9',
  line: '#465193',
  soft: '#7D81AA',
  accent: '#4EA0FE',
  strong: '#1569D9',
  green: '#BFD8C6',
}

export function PatioPlan({
  mode,
  selectedId,
  onSelect,
  className,
}: {
  mode: PlanMode
  selectedId?: string
  onSelect: (id: string) => void
  className?: string
}) {
  const withActivation = mode === 'ativacao'
  const sel = (id: string) => selectedId === id

  const interactive = (
    id: string,
    label: string,
    children: ReactNode,
    options: { exists?: boolean } = {},
  ) => {
    const exists = options.exists ?? withActivation
    return (
      <g
        role="button"
        tabIndex={0}
        aria-label={`${label}${exists ? '' : ' (ainda não existe)'}`}
        onClick={() => onSelect(id)}
        onKeyDown={(event) => {
          if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault()
            onSelect(id)
          }
        }}
        className="cursor-pointer"
        opacity={exists ? 1 : 0.3}
      >
        {children}
        {sel(id) && exists && (
          <rect
            x="2"
            y="2"
            width="116"
            height="68"
            fill="none"
            stroke={PALETTE.strong}
            strokeWidth="0.9"
            strokeDasharray="2 2"
            rx="2"
            className="pointer-events-none"
          />
        )}
      </g>
    )
  }

  return (
    <svg
      viewBox="0 0 120 72"
      className={cn('h-auto w-full', className)}
      role="img"
      aria-label={
        withActivation
          ? 'Estudo conceitual do pátio com a ativação proposta'
          : 'Estudo conceitual do pátio como está hoje'
      }
    >
      <defs>
        <pattern
          id="hatch-restrito"
          width="3"
          height="3"
          patternTransform="rotate(45)"
          patternUnits="userSpaceOnUse"
        >
          <line x1="0" y1="0" x2="0" y2="3" stroke={PALETTE.soft} strokeWidth="0.7" />
        </pattern>
        <marker id="seta" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto">
          <path d="M0,0 L6,3 L0,6 Z" fill={PALETTE.strong} />
        </marker>
      </defs>

      <rect x="0" y="0" width="120" height="72" fill="#FFFFFF" />
      <rect x="8" y="34" width="52" height="26" rx="1.5" fill={PALETTE.patio} stroke={PALETTE.soft} strokeWidth="0.5" strokeDasharray="2 1.5" />

      <rect x="0" y="0" width="120" height="6" fill={PALETTE.street} />
      <text x="60" y="4.2" textAnchor="middle" fontSize="2.7" fill={PALETTE.soft}>
        RUA · calçada, ponto de ônibus e portão lateral
      </text>

      {interactive(
        'bloco',
        'Bloco escolar',
        <>
          <rect x="8" y="10" width="52" height="22" rx="1.5" fill={PALETTE.block} stroke={PALETTE.soft} strokeWidth="0.5" />
          <text x="34" y="20" textAnchor="middle" fontSize="3" fill="#18246E" fontWeight="700">
            BLOCO ESCOLAR
          </text>
          <text x="34" y="24.5" textAnchor="middle" fontSize="2.4" fill={PALETTE.soft}>
            salas de aula · fechado no sábado
          </text>
        </>,
        { exists: true },
      )}

      {interactive('area-restrita', 'Área escolar de acesso restrito', (
        <>
          <rect x="8" y="10" width="52" height="22" rx="1.5" fill="url(#hatch-restrito)" opacity="0.6" />
          <rect
            x="8"
            y="10"
            width="52"
            height="22"
            rx="1.5"
            fill="none"
            stroke={PALETTE.strong}
            strokeWidth="0.8"
            strokeDasharray="2.5 1.5"
          />
          <rect x="28" y="27.6" width="36" height="4.2" rx="1" fill="#FFFFFF" opacity="0.95" />
          <text x="46" y="30.7" textAnchor="middle" fontSize="2.3" fill={PALETTE.strong} fontWeight="700">
            ACESSO RESTRITO À COMUNIDADE
          </text>
        </>
      ))}

      {interactive('circulacao', 'Percurso de circulação livre', (
        <>
          <rect x="9" y="45" width="59" height="9" rx="1" fill={PALETTE.accent} opacity="0.16" />
          <text x="38" y="41.6" textAnchor="middle" fontSize="2.3" fill={PALETTE.strong}>
            percurso de circulação livre (sem obstrução)
          </text>
        </>
      ))}

      {interactive('path-entrada', 'Caminho de entrada sinalizado', (
        <>
          <path
            d="M15 49.5 H66"
            stroke={PALETTE.strong}
            strokeWidth="2.2"
            strokeDasharray="5 3"
            markerEnd="url(#seta)"
            fill="none"
          />
          <text x="40" y="54" textAnchor="middle" fontSize="2.4" fill={PALETTE.strong} fontWeight="700">
            caminho de entrada
          </text>
        </>
      ))}

      {interactive('bancos', 'Bancos móveis à sombra', (
        <>
          <rect x="12" y="36.4" width="44" height="3.2" rx="0.8" fill={PALETTE.court} />
          <text x="34" y="38.9" textAnchor="middle" fontSize="2.1" fill={PALETTE.soft}>
            sombra (toldo móvel)
          </text>
          {[16, 29, 42].map((x) => (
            <rect
              key={x}
              x={x}
              y="42"
              width="10"
              height="3.4"
              rx="1"
              fill="#C8CDE9"
              stroke={PALETTE.line}
              strokeWidth="0.5"
            />
          ))}
        </>
      ))}

      {interactive('jardineiras', 'Jardineiras', (
        <>
          {[14, 26, 38, 50].map((x) => (
            <rect
              key={x}
              x={x}
              y="56.6"
              width="9"
              height="3.4"
              rx="1"
              fill={PALETTE.green}
              stroke="#6E8B78"
              strokeWidth="0.4"
            />
          ))}
        </>
      ))}

      {interactive('placa', 'Placa removível', (
        <>
          <line x1="12" y1="36.6" x2="12" y2="42.6" stroke={PALETTE.soft} strokeWidth="0.7" />
          <rect x="9" y="33.4" width="6.4" height="3.2" rx="0.6" fill={PALETTE.strong} />
          <text x="12.2" y="35.7" textAnchor="middle" fontSize="1.8" fill="#FFFFFF" fontWeight="700">
            ABERTO
          </text>
        </>
      ))}

      <text x="34" y="64.6" textAnchor="middle" fontSize="2.4" fill={PALETTE.soft}>
        PÁTIO (piloto)
      </text>

      {interactive(
        'portao',
        'Portão lateral',
        <>
          <rect x="3.6" y="44" width="5" height="11" rx="1" fill={PALETTE.line} />
          <text x="6.1" y="59.6" textAnchor="middle" fontSize="2.2" fill={PALETTE.line} fontWeight="700">
            portão
          </text>
          <text x="6.1" y="62.2" textAnchor="middle" fontSize="2.2" fill={PALETTE.line} fontWeight="700">
            lateral
          </text>
        </>,
        { exists: true },
      )}

      {interactive(
        'quadra',
        'Quadra coberta',
        <>
          <rect x="68" y="12" width="46" height="48" rx="2" fill={PALETTE.court} stroke={PALETTE.line} strokeWidth="0.8" />
          <line x1="91" y1="12" x2="91" y2="60" stroke={PALETTE.line} strokeWidth="0.6" />
          <circle cx="91" cy="36" r="5" fill="none" stroke={PALETTE.line} strokeWidth="0.6" />
          <text x="91" y="35" textAnchor="middle" fontSize="3.2" fill="#18246E" fontWeight="700">
            QUADRA
          </text>
          <text x="91" y="39.4" textAnchor="middle" fontSize="2.3" fill={PALETTE.soft}>
            atividade do sábado
          </text>
        </>,
        { exists: true },
      )}

      <text x="60" y="70.6" textAnchor="middle" fontSize="2.2" fill={PALETTE.soft}>
        {withActivation
          ? 'Estudo conceitual — proposta a verificar com a escola'
          : 'Estudo conceitual — situação atual do pátio'}
      </text>
    </svg>
  )
}
