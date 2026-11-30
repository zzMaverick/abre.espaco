import type { SpaceType } from './types'

/**
 * Endpoint de geração de imagem usado pelo protótipo.
 * Cada fotografia do anúncio é montada a partir de um prompt em inglês.
 */
const IMAGE_ENDPOINT = 'https://coresg-normal.trae.ai/api/ide/v1/text_to_image'

export type PhotoSize =
  | 'square_hd'
  | 'square'
  | 'portrait_4_3'
  | 'portrait_16_9'
  | 'landscape_4_3'
  | 'landscape_16_9'

/** URL da fotografia a partir do prompt em inglês. */
export function photoUrl(prompt: string, size: PhotoSize = 'square_hd'): string {
  return `${IMAGE_ENDPOINT}?prompt=${encodeURIComponent(prompt)}&image_size=${size}`
}

/** Assunto visual, em inglês, para o tipo de ambiente. */
const TYPE_PHOTO_SUBJECT: Record<SpaceType, string> = {
  quadra:
    'a covered outdoor school sports court in Brazil with a painted floor, volleyball net, futsal goals and simple concrete bleachers',
  'sala-aula':
    'a tidy Brazilian public school classroom with movable desks, a whiteboard and large windows',
  auditorio:
    'a small modern lecture auditorium in Brazil with rows of navy seats, a wooden stage and a ceiling projector',
  patio:
    'a leafy Brazilian school courtyard with large fig trees, concrete benches in the shade and a tiled floor',
  atelie:
    'a Brazilian craft workshop room with long wooden workbenches, tools hanging on the wall and a sink',
  estudio:
    'a small acoustically treated music studio in Brazil with a mixing console, microphones and foam panels',
  salao:
    'a Brazilian party hall with round tables, white chairs and a small lit stage with a polished tiled floor',
}

/**
 * Três prompts de fotografia, coerentes com o ambiente anunciado.
 * Usados quando o anúncio é criado dentro do protótipo.
 */
export function photoPromptsFor(type: SpaceType): string[] {
  const subject = TYPE_PHOTO_SUBJECT[type]
  return [
    `photorealistic wide photo of ${subject}, natural daylight, clean and organised, empty, no people`,
    `photorealistic photo of ${subject} seen from the entrance, warm afternoon light, empty, no people`,
    `photorealistic detail photo of ${subject} focused on furniture and equipment, bright tropical light, empty, no people`,
  ]
}
