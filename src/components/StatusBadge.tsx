import { Ban, CheckCircle2, Clock, Flag, Hourglass, Wrench, XCircle } from 'lucide-react'
import type { BookingStatus } from '@/lib/types'
import { cn } from '@/lib/utils'

const STATUS_META: Record<
  BookingStatus,
  { label: string; className: string; Icon: typeof Clock }
> = {
  pendente: {
    label: 'Pendente de aprovação',
    className: 'border-amber-300 bg-amber-100 text-amber-900',
    Icon: Hourglass,
  },
  aprovado: {
    label: 'Aprovado',
    className: 'border-sky-300 bg-sky-100 text-sky-900',
    Icon: CheckCircle2,
  },
  recusado: {
    label: 'Recusado',
    className: 'border-rose-300 bg-rose-100 text-rose-900',
    Icon: XCircle,
  },
  cancelado: {
    label: 'Cancelado',
    className: 'border-ink-muted/40 bg-muted text-ink-soft',
    Icon: Ban,
  },
  realizado: {
    label: 'Realizado',
    className: 'border-emerald-300 bg-emerald-100 text-emerald-900',
    Icon: Flag,
  },
}

export function StatusBadge({ status, className }: { status: BookingStatus; className?: string }) {
  const meta = STATUS_META[status]
  const Icon = meta.Icon
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold',
        meta.className,
        className,
      )}
    >
      <Icon className="size-3.5" aria-hidden="true" />
      {meta.label}
    </span>
  )
}

export function MaintenanceBadge({ label = 'Manutenção', className }: { label?: string; className?: string }) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full border border-slate-300 bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-800',
        className,
      )}
    >
      <Wrench className="size-3.5" aria-hidden="true" />
      {label}
    </span>
  )
}
