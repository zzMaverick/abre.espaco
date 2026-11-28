import { Ban, CheckCircle2, Clock, Flag, Hourglass, Wrench } from 'lucide-react'
import type { Segment, SegmentKind } from '@/lib/availability'
import { fmtTime, fmtRange, toTime } from '@/lib/time'
import { cn } from '@/lib/utils'

const KIND_META: Record<
  SegmentKind,
  { label: string; bar: string; text: string; Icon: typeof Clock }
> = {
  livre: {
    label: 'Livre',
    bar: 'bg-lilac',
    text: 'text-ink',
    Icon: Clock,
  },
  pendente: {
    label: 'Aguardando decisão',
    bar: 'bg-amber-300',
    text: 'text-amber-950',
    Icon: Hourglass,
  },
  aprovado: {
    label: 'Reservado',
    bar: 'bg-sky',
    text: 'text-white',
    Icon: CheckCircle2,
  },
  realizado: {
    label: 'Realizado',
    bar: 'bg-emerald-400',
    text: 'text-emerald-950',
    Icon: Flag,
  },
  institucional: {
    label: 'Uso institucional',
    bar: 'bg-ink-muted',
    text: 'text-white',
    Icon: Ban,
  },
  manutencao: {
    label: 'Manutenção',
    bar: 'bg-slate-500',
    text: 'text-white',
    Icon: Wrench,
  },
}

export function SegmentLegend() {
  const kinds: SegmentKind[] = [
    'livre',
    'pendente',
    'aprovado',
    'realizado',
    'institucional',
    'manutencao',
  ]
  return (
    <ul className="flex flex-wrap gap-x-4 gap-y-2 text-xs text-ink-soft">
      {kinds.map((kind) => {
        const meta = KIND_META[kind]
        return (
          <li key={kind} className="flex items-center gap-1.5">
            <span className={cn('inline-block size-3 rounded-sm border border-black/10', meta.bar)} aria-hidden="true" />
            {meta.label}
          </li>
        )
      })}
    </ul>
  )
}

export function DayTimeline({
  segments,
  className,
  showList = true,
}: {
  segments: Segment[]
  className?: string
  showList?: boolean
}) {
  if (segments.length === 0) {
    return (
      <p className={cn('rounded-lg border border-dashed border-border p-4 text-sm text-ink-soft', className)}>
        Este ambiente não tem horários abertos à comunidade neste dia.
      </p>
    )
  }

  const start = segments[0].start
  const end = segments[segments.length - 1].end
  const total = Math.max(1, end - start)

  return (
    <div className={cn('space-y-3', className)}>
      <div
        className="flex h-9 w-full overflow-hidden rounded-lg border border-border"
        role="img"
        aria-label={`Linha do tempo de ${fmtTime(toTime(start))} a ${fmtTime(toTime(end))}: ${segments
          .map((s) => `${fmtRange(toTime(s.start), toTime(s.end))} ${KIND_META[s.kind].label}`)
          .join('; ')}`}
      >
        {segments.map((seg) => {
          const meta = KIND_META[seg.kind]
          const width = ((seg.end - seg.start) / total) * 100
          return (
            <div
              key={`${seg.start}-${seg.end}-${seg.kind}-${seg.label}`}
              className={cn(
                'flex items-center justify-center overflow-hidden border-r border-white/40 px-1 text-[11px] font-semibold',
                meta.bar,
                meta.text,
              )}
              style={{ width: `${width}%` }}
              title={`${fmtRange(toTime(seg.start), toTime(seg.end))} · ${meta.label}: ${seg.label}`}
            >
              {width > 12 ? fmtTime(toTime(seg.start)) : ''}
            </div>
          )
        })}
      </div>

      {showList ? (
        <ul className="space-y-1.5">
          {segments.map((seg) => {
            const meta = KIND_META[seg.kind]
            const Icon = meta.Icon
            return (
              <li
                key={`list-${seg.start}-${seg.end}-${seg.kind}-${seg.label}`}
                className="flex items-start gap-2 text-sm"
              >
                <Icon className="mt-0.5 size-4 shrink-0 text-ink-soft" aria-hidden="true" />
                <span className="text-ink">
                  <span className="font-semibold">{fmtRange(toTime(seg.start), toTime(seg.end))}</span>
                  {' · '}
                  <span className="font-semibold">{meta.label}</span>
                  {seg.label && seg.kind !== 'livre' ? ` — ${seg.label}` : ''}
                </span>
              </li>
            )
          })}
        </ul>
      ) : null}
    </div>
  )
}
