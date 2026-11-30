import { Link } from 'react-router-dom'
import { Clock3, Heart } from 'lucide-react'
import type { SpaceAvailability } from '@/lib/availability'
import { SPACE_CATEGORY_LABELS } from '@/data/spaces'
import { useApp } from '@/store/store'
import { fmtTime, toTime, weekdayOf } from '@/lib/time'
import { WEEKDAY_TITLE } from '@/lib/time'
import { SpacePhoto } from '@/components/SpaceIllustration'
import { cn } from '@/lib/utils'

/**
 * Card da vitrine: fotografia quase quadrada com a categoria sobreposta e o
 * botão de favorito, seguida de poucas linhas de texto (nome, bairro, preço e
 * próxima disponibilidade).
 */
export function SpaceCard({
  result,
  index = 0,
  queryString = '',
}: {
  result: SpaceAvailability
  index?: number
  queryString?: string
}) {
  const { favorites, toggleFavorite } = useApp()
  const { space } = result
  const isFavorite = favorites.includes(space.id)

  const priceLabel =
    space.modality === 'gratuito' ? 'Uso gratuito' : `R$ ${space.pricePerHour ?? 0} / hora`

  const open = result.openWindow
  const availability = open
    ? `${WEEKDAY_TITLE[weekdayOf(open.date)]}, das ${fmtTime(toTime(open.start))} às ${fmtTime(
        toTime(open.end),
      )}`
    : 'Sem horário livre nos próximos 21 dias'

  const href = `/espaco/${space.id}${queryString ? `?${queryString}` : ''}`

  return (
    <article className="group relative flex flex-col">
      <Link to={href} className="block rounded-2xl focus-visible:outline-none">
        <div className="relative aspect-square overflow-hidden rounded-2xl bg-muted ring-1 ring-black/5">
          <SpacePhoto
            prompt={space.photos[0]}
            type={space.type}
            alt={`Imagem ilustrativa do ambiente ${space.name} — ${space.institution}`}
            priority={index < 4}
            className="transition-transform duration-500 group-hover:scale-[1.03]"
          />
          <span className="absolute left-3 top-3 rounded-full bg-card/95 px-2.5 py-1 text-xs font-semibold text-ink shadow-sm backdrop-blur">
            {SPACE_CATEGORY_LABELS[space.type]}
          </span>
          <span
            aria-hidden="true"
            className="absolute bottom-3 left-3 rounded-full bg-card/90 px-2 py-1 text-[10px] font-semibold text-ink shadow-sm backdrop-blur"
          >
            Imagem ilustrativa
          </span>
          {!result.fits && (
            <span className="absolute bottom-3 left-3 rounded-full bg-ink/85 px-2.5 py-1 text-xs font-semibold text-white shadow-sm">
              Acima da capacidade
            </span>
          )}
        </div>
      </Link>

      <button
        type="button"
        onClick={() => toggleFavorite(space.id)}
        aria-pressed={isFavorite}
        aria-label={isFavorite ? `Remover ${space.name} dos favoritos` : `Salvar ${space.name} nos favoritos`}
        className="absolute right-3 top-3 flex size-9 items-center justify-center rounded-full border border-black/5 bg-card/95 text-ink shadow-sm backdrop-blur transition-colors hover:bg-card focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        <Heart
          className={cn('size-4', isFavorite ? 'fill-rose-500 text-rose-500' : 'text-ink')}
          aria-hidden="true"
        />
      </button>

      <Link to={href} className="mt-3 block focus-visible:outline-none">
        <h3 className="truncate text-[15px] font-bold leading-snug text-ink">{space.name}</h3>
        <p className="mt-0.5 truncate text-sm text-ink-soft">
          {space.neighborhood}, {space.city}
        </p>
        <p className="mt-1 text-sm font-semibold text-ink">{priceLabel}</p>
        <p className="mt-0.5 flex items-center gap-1.5 truncate text-sm text-ink-soft">
          <Clock3 className="size-3.5 shrink-0 text-ink-muted" aria-hidden="true" />
          {availability}
        </p>
      </Link>
    </article>
  )
}
