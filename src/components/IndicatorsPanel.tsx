import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import type { Space } from '@/lib/types'
import { dayIndicators } from '@/lib/availability'
import { fmtLongDate, formatHours } from '@/lib/time'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { useApp } from '@/store/store'
import { cn } from '@/lib/utils'

const SERIES = [
  { key: 'offered', name: 'Horas ofertadas', short: 'Ofertadas', color: '#DEDEFB' },
  { key: 'reserved', name: 'Horas reservadas', short: 'Reservadas', color: '#465193' },
  { key: 'available', name: 'Horas disponíveis', short: 'Disponíveis', color: '#4EA0FE' },
  { key: 'done', name: 'Uso realizado', short: 'Realizado', color: '#1569D9' },
] as const

export function IndicatorsPanel({
  space,
  date,
  className,
}: {
  space: Space
  date: string
  className?: string
}) {
  const { bookings } = useApp()
  const indicators = dayIndicators(space, bookings, date)
  const percent = Math.round(indicators.utilization * 100)

  const chartData = SERIES.map((serie) => ({
    name: serie.short,
    horas: indicators[serie.key],
    color: serie.color,
  }))

  const pieData = [
    { name: 'Uso realizado', value: indicators.done },
    { name: 'Horas ainda não realizadas', value: Math.max(0, indicators.offered - indicators.done) },
  ]

  return (
    <Card className={cn(className)}>
      <CardHeader className="pb-2">
        <CardTitle>Indicadores do sábado</CardTitle>
        <p className="text-sm text-ink-soft">
          {fmtLongDate(date)} · denominador: {formatHours(indicators.offered)} ofertadas à
          comunidade
        </p>
      </CardHeader>
      <CardContent className="grid gap-5">
        <dl className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          {SERIES.map((serie) => (
            <div key={serie.key} className="rounded-lg border border-border bg-muted p-3">
              <dt className="text-xs font-semibold uppercase tracking-wide text-ink-muted">
                {serie.name}
              </dt>
              <dd className="mt-1 text-2xl font-bold text-ink">
                {formatHours(indicators[serie.key])}
              </dd>
            </div>
          ))}
        </dl>

        <div className="grid gap-5 lg:grid-cols-[1.4fr_1fr]">
          <figure>
            <figcaption className="mb-2 text-sm font-semibold text-ink">
              Horas do sábado por situação (horas)
            </figcaption>
            <div className="h-56 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} margin={{ top: 8, right: 8, bottom: 4, left: -12 }}>
                  <CartesianGrid vertical={false} stroke="#E6E7F1" />
                  <XAxis
                    dataKey="name"
                    tickLine={false}
                    axisLine={{ stroke: '#7D81AA' }}
                    tick={{ fill: '#184A6E', fontSize: 11 }}
                    interval={0}
                  />
                  <YAxis
                    tickLine={false}
                    axisLine={{ stroke: '#7D81AA' }}
                    tick={{ fill: '#184A6E', fontSize: 11 }}
                    allowDecimals={false}
                    label={{
                      value: 'Horas (h)',
                      angle: -90,
                      position: 'insideLeft',
                      fill: '#7D81AA',
                      fontSize: 11,
                      offset: 18,
                    }}
                  />
                  <Tooltip
                    formatter={(value) => [`${value} h`, 'Horas']}
                    contentStyle={{
                      borderRadius: 12,
                      border: '1px solid #E6E7F1',
                      background: '#FFFFFF',
                      color: '#18246E',
                      fontSize: 12,
                    }}
                  />
                  <Bar dataKey="horas" radius={[6, 6, 0, 0]} maxBarSize={64}>
                    {chartData.map((entry) => (
                      <Cell key={entry.name} fill={entry.color} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
            <p className="mt-2 text-xs text-ink-muted">
              Fonte: agenda da quadra e solicitações registradas nesta demonstração. Denominador:{' '}
              {formatHours(indicators.offered)} ofertadas em {date}.
            </p>
          </figure>

          <figure className="flex flex-col">
            <figcaption className="mb-2 text-sm font-semibold text-ink">
              Aproveitamento das horas ofertadas
            </figcaption>
            <div className="relative mx-auto h-44 w-full max-w-[240px]">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={pieData}
                    dataKey="value"
                    nameKey="name"
                    innerRadius={52}
                    outerRadius={72}
                    startAngle={90}
                    endAngle={-270}
                    stroke="none"
                  >
                    <Cell fill="#1569D9" />
                    <Cell fill="#DEDEFB" />
                  </Pie>
                  <Tooltip
                    formatter={(value) => [`${value} h`, 'Horas']}
                    contentStyle={{
                      borderRadius: 12,
                      border: '1px solid #E6E7F1',
                      background: '#FFFFFF',
                      color: '#18246E',
                      fontSize: 12,
                    }}
                  />
                  <Legend
                    verticalAlign="bottom"
                    height={36}
                    formatter={(value) => (
                      <span style={{ color: '#184A6E', fontSize: 12 }}>{value}</span>
                    )}
                  />
                </PieChart>
              </ResponsiveContainer>
              <div className="pointer-events-none absolute inset-x-0 top-[38%] -translate-y-1/2 text-center">
                <p className="text-3xl font-bold text-ink">{percent}%</p>
                <p className="text-xs text-ink-soft">aproveitado</p>
              </div>
            </div>
            <p className="mt-2 text-center text-sm font-semibold text-ink">
              {percent}% · {formatHours(indicators.done)} de {formatHours(indicators.offered)}{' '}
              ofertadas
            </p>
            <p className="text-center text-xs text-ink-muted">
              {fmtLongDate(date)} ·{' '}
              {indicators.pending > 0
                ? `${formatHours(indicators.pending)} em análise`
                : 'nenhuma solicitação pendente'}
            </p>
          </figure>
        </div>
      </CardContent>
    </Card>
  )
}
