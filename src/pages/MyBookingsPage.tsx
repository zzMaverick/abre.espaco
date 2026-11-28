import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Ban,
  CalendarCheck2,
  CalendarX2,
  Clock3,
  Compass,
  MapPin,
  Users,
} from 'lucide-react'
import type { Booking, BookingStatus } from '@/lib/types'
import { brl, fmtLongDate, fmtRange, formatHours, toMinutes } from '@/lib/time'
import { useApp } from '@/store/store'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { StatusBadge } from '@/components/StatusBadge'
import { cn } from '@/lib/utils'

const STATUS_FILTERS: { value: BookingStatus | 'todas'; label: string }[] = [
  { value: 'todas', label: 'Todas' },
  { value: 'pendente', label: 'Pendentes' },
  { value: 'aprovado', label: 'Aprovadas' },
  { value: 'realizado', label: 'Realizadas' },
  { value: 'recusado', label: 'Recusadas' },
  { value: 'cancelado', label: 'Canceladas' },
]

function hoursBetween(start: string, end: string): number {
  return (toMinutes(end) - toMinutes(start)) / 60
}

function isCancelable(status: BookingStatus): boolean {
  return status === 'pendente' || status === 'aprovado'
}

export function MyBookingsPage() {
  const { bookings, cancelBooking, notify } = useApp()
  const [statusFilter, setStatusFilter] = useState<BookingStatus | 'todas'>('todas')

  const ordered = useMemo(
    () =>
      [...bookings].sort((a, b) => {
        if (a.date !== b.date) return a.date < b.date ? 1 : -1
        return toMinutes(b.start) - toMinutes(a.start)
      }),
    [bookings],
  )

  const filtered =
    statusFilter === 'todas' ? ordered : ordered.filter((b) => b.status === statusFilter)

  const counts = useMemo(() => {
    const base: Record<string, number> = { todas: bookings.length }
    for (const b of bookings) base[b.status] = (base[b.status] ?? 0) + 1
    return base
  }, [bookings])

  const handleCancel = (booking: Booking) => {
    const result = cancelBooking(booking.id)
    notify(result.message, result.tone)
  }

  return (
    <div className="grid gap-6">
      <section className="rounded-xl border border-border bg-card p-5">
        <Badge variant="lilac" className="mb-2">
          Minhas reservas
        </Badge>
        <h1 className="text-2xl font-bold text-ink sm:text-3xl">Acompanhe seus pedidos</h1>
        <p className="mt-2 max-w-3xl text-sm text-ink-soft">
          Cada pedido fica <strong className="font-semibold text-ink">pendente</strong> até a
          instituição responder. Aqui você acompanha se ele foi aprovado, recusado, cancelado ou já
          realizado. Ao cancelar, o horário volta a ficar livre para outras pessoas.
        </p>
      </section>

      <div
        role="group"
        aria-label="Filtrar reservas por situação"
        className="flex flex-wrap items-center gap-2"
      >
        {STATUS_FILTERS.map((option) => (
          <Button
            key={option.value}
            type="button"
            size="sm"
            variant={statusFilter === option.value ? 'default' : 'outline'}
            aria-pressed={statusFilter === option.value}
            onClick={() => setStatusFilter(option.value)}
          >
            {option.label}
            <span className="ml-1 rounded-full bg-black/10 px-1.5 text-xs">
              {counts[option.value] ?? 0}
            </span>
          </Button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center gap-3 py-12 text-center">
            <CalendarX2 className="h-8 w-8 text-ink-muted" aria-hidden="true" />
            <p className="text-lg font-bold text-ink">Nenhuma reserva nesta situação</p>
            <p className="max-w-md text-sm text-ink-soft">
              Explore os espaços do Setor Leste e solicite um horário para o seu grupo.
            </p>
            <Button asChild variant="outline">
              <Link to="/">
                <Compass className="h-4 w-4" aria-hidden="true" />
                Explorar espaços
              </Link>
            </Button>
          </CardContent>
        </Card>
      ) : (
        <ul className="grid gap-3">
          {filtered.map((booking) => {
            const hours = hoursBetween(booking.start, booking.end)
            return (
              <li key={booking.id}>
                <Card
                  className={cn(
                    'overflow-hidden',
                    booking.status === 'cancelado' && 'opacity-75',
                  )}
                >
                  <CardHeader className="pb-3">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="min-w-0">
                        <CardTitle className="text-base">{booking.spaceName}</CardTitle>
                        <p className="mt-0.5 text-sm text-ink-soft">{booking.institution}</p>
                      </div>
                      <StatusBadge status={booking.status} />
                    </div>
                  </CardHeader>
                  <CardContent className="grid gap-4">
                    <dl className="grid gap-2 text-sm sm:grid-cols-2">
                      <div className="flex items-start gap-2">
                        <CalendarCheck2
                          className="mt-0.5 h-4 w-4 shrink-0 text-ink-muted"
                          aria-hidden="true"
                        />
                        <div>
                          <dt className="sr-only">Data</dt>
                          <dd className="font-semibold text-ink">{fmtLongDate(booking.date)}</dd>
                        </div>
                      </div>
                      <div className="flex items-start gap-2">
                        <Clock3
                          className="mt-0.5 h-4 w-4 shrink-0 text-ink-muted"
                          aria-hidden="true"
                        />
                        <div>
                          <dt className="sr-only">Horário</dt>
                          <dd className="text-ink">
                            {fmtRange(booking.start, booking.end)} · {formatHours(hours)}
                          </dd>
                        </div>
                      </div>
                      <div className="flex items-start gap-2">
                        <Users
                          className="mt-0.5 h-4 w-4 shrink-0 text-ink-muted"
                          aria-hidden="true"
                        />
                        <div>
                          <dt className="sr-only">Participantes</dt>
                          <dd className="text-ink">{booking.people} participantes</dd>
                        </div>
                      </div>
                      <div className="flex items-start gap-2">
                        <MapPin
                          className="mt-0.5 h-4 w-4 shrink-0 text-ink-muted"
                          aria-hidden="true"
                        />
                        <div>
                          <dt className="sr-only">Atividade</dt>
                          <dd className="text-ink">{booking.activity}</dd>
                        </div>
                      </div>
                    </dl>

                    <div className="flex flex-wrap items-center gap-2 border-t border-border pt-3">
                      <Badge variant={booking.kind === 'gratuito' ? 'success' : 'outline'}>
                        {booking.kind === 'gratuito'
                          ? 'Gratuito'
                          : `R$ ${booking.pricePerHour}/h · ${brl(booking.total ?? 0)} pelo período`}
                      </Badge>
                      <span className="text-xs text-ink-muted">Solicitado por {booking.requester}</span>
                      <div className="ml-auto flex flex-wrap items-center gap-2">
                        <Button asChild size="sm" variant="outline">
                          <Link to={`/espaco/${booking.spaceId}`}>Ver espaço</Link>
                        </Button>
                        {isCancelable(booking.status) && (
                          <Button
                            type="button"
                            size="sm"
                            variant="ghost"
                            onClick={() => handleCancel(booking)}
                          >
                            <Ban className="h-4 w-4" aria-hidden="true" />
                            Cancelar reserva
                          </Button>
                        )}
                      </div>
                    </div>

                    {booking.note && (
                      <p className="rounded-lg border border-border bg-muted px-3 py-2 text-xs text-ink-soft">
                        {booking.note}
                      </p>
                    )}
                  </CardContent>
                </Card>
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}
