import { useEffect, useRef, useState, type SyntheticEvent } from 'react'
import {
  Dumbbell,
  Hammer,
  Music4,
  PartyPopper,
  Presentation,
  School,
  Trees,
  type LucideIcon,
} from 'lucide-react'
import type { SpaceType } from '@/lib/types'
import { photoUrl, type PhotoSize } from '@/lib/media'
import { cn } from '@/lib/utils'

const TYPE_META: Record<SpaceType, { Icon: LucideIcon; from: string; to: string }> = {
  quadra: { Icon: Dumbbell, from: '#DEDEFB', to: '#C7D9F5' },
  'sala-aula': { Icon: School, from: '#DCE9FB', to: '#DEDEFB' },
  auditorio: { Icon: Presentation, from: '#D7E4FA', to: '#CFE3F8' },
  patio: { Icon: Trees, from: '#DDEEDC', to: '#D6EEE9' },
  atelie: { Icon: Hammer, from: '#F3E7D8', to: '#EFE2F6' },
  estudio: { Icon: Music4, from: '#E4E0F6', to: '#D9E3F5' },
  salao: { Icon: PartyPopper, from: '#F6DEDE', to: '#EFE0F3' },
}

const MAX_PHOTO_RETRIES = 3

/** Ilustração procedural do ambiente, usada enquanto a foto carrega ou como reserva. */
export function Scene({ type, className }: { type: SpaceType; className?: string }) {
  const meta = TYPE_META[type]
  const Icon = meta.Icon
  return (
    <div
      className={cn('relative size-full overflow-hidden', className)}
      style={{ background: `linear-gradient(155deg, ${meta.from}, ${meta.to})` }}
      aria-hidden="true"
    >
      <svg viewBox="0 0 320 180" className="absolute inset-0 size-full" preserveAspectRatio="xMidYMid slice">
        <circle cx="268" cy="34" r="26" fill="#ffffff" opacity="0.55" />
        <path d="M0 138 H320 V180 H0 Z" fill="#ffffff" opacity="0.5" />
        <path d="M0 138 L60 108 L120 138 L190 104 L260 138 L320 112 V180 H0 Z" fill="#FFFFFF" opacity="0.35" />
        <path d="M0 138 H320" stroke="#7D81AA" strokeWidth="1" opacity="0.5" />
      </svg>
      <div className="absolute inset-0 flex items-center justify-center">
        <span className="flex size-16 items-center justify-center rounded-2xl bg-white/70 shadow-sm">
          <Icon className="size-8 text-ink" strokeWidth={1.8} />
        </span>
      </div>
    </div>
  )
}

/**
 * Fotografia do anúncio carregada a partir do prompt do ambiente.
 * Mostra a ilustração procedural até a imagem chegar e a mantém como reserva em caso de falha.
 */
export function SpacePhoto({
  prompt,
  type,
  alt,
  className,
  size = 'square_hd',
  priority = false,
}: {
  prompt: string
  type: SpaceType
  alt: string
  className?: string
  size?: PhotoSize
  priority?: boolean
}) {
  const [attempt, setAttempt] = useState(0)
  const [loaded, setLoaded] = useState(false)
  const [failed, setFailed] = useState(false)
  const retryTimer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const src = `${photoUrl(prompt, size)}${attempt ? `&refresh=${attempt}` : ''}`

  useEffect(
    () => () => {
      if (retryTimer.current) clearTimeout(retryTimer.current)
    },
    [],
  )

  const retryPhoto = () => {
    if (attempt >= MAX_PHOTO_RETRIES) {
      setFailed(true)
      return
    }

    retryTimer.current = setTimeout(
      () => {
        setLoaded(false)
        setAttempt((current) => current + 1)
        retryTimer.current = null
      },
      1200 * 2 ** attempt,
    )
  }

  const handlePhotoLoad = (event: SyntheticEvent<HTMLImageElement>) => {
    const image = event.currentTarget
    const isGenerationPreview = image.naturalWidth >= 1600 && image.naturalHeight >= 1600

    if (isGenerationPreview) {
      retryPhoto()
      return
    }

    setLoaded(true)
  }

  return (
    <div className={cn('relative size-full overflow-hidden bg-lilac', className)}>
      <div
        className={cn(
          'absolute inset-0 transition-opacity duration-500',
          loaded ? 'opacity-0' : 'opacity-100',
        )}
      >
        <Scene type={type} />
      </div>
      {!failed && (
        <img
          key={attempt}
          src={src}
          alt={alt}
          loading={priority ? 'eager' : 'lazy'}
          decoding="async"
          className={cn(
            'absolute inset-0 size-full object-cover transition-opacity duration-500',
            loaded ? 'opacity-100' : 'opacity-0',
          )}
          onLoad={handlePhotoLoad}
          onError={retryPhoto}
        />
      )}
    </div>
  )
}

export function SpaceTypeIcon({ type, className }: { type: SpaceType; className?: string }) {
  const Icon = TYPE_META[type].Icon
  return <Icon className={cn('size-4', className)} aria-hidden="true" />
}
