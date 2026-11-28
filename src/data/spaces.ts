import type {
  AccessResource,
  AgendaSlot,
  Space,
  SpaceType,
  SlotKind,
} from '../lib/types'

/** Rótulo singular do tipo, usado em textos corridos e detalhes. */
export const SPACE_TYPE_LABELS: Record<SpaceType, string> = {
  quadra: 'Quadra esportiva',
  'sala-aula': 'Sala de aula',
  auditorio: 'Auditório',
  patio: 'Pátio',
  atelie: 'Ateliê',
  estudio: 'Estúdio',
  salao: 'Salão de eventos',
}

/** Rótulo curto da categoria, usado na faixa de navegação da vitrine. */
export const SPACE_CATEGORY_LABELS: Record<SpaceType, string> = {
  quadra: 'Quadras',
  'sala-aula': 'Salas de aula',
  auditorio: 'Auditórios',
  patio: 'Pátios',
  atelie: 'Ateliês',
  estudio: 'Estúdios',
  salao: 'Salões',
}

/** Ordem das categorias na faixa horizontal, igual à do catálogo. */
export const SPACE_TYPE_ORDER: SpaceType[] = [
  'quadra',
  'sala-aula',
  'auditorio',
  'patio',
  'atelie',
  'estudio',
  'salao',
]

export const SPACE_TYPE_OPTIONS: { value: SpaceType; label: string }[] = SPACE_TYPE_ORDER.map(
  (value) => ({ value, label: SPACE_TYPE_LABELS[value] }),
)

export const ACCESS_RESOURCE_LABELS: Record<AccessResource, string> = {
  rampa: 'Rampa de acesso',
  'banheiro-adaptado': 'Banheiro acessível',
  'acesso-cadeira-rodas': 'Percursos para cadeira de rodas',
  'vaga-pcd': 'Vaga PCD próxima',
  'sinalizacao-tatil': 'Sinalização tátil',
  elevador: 'Elevador',
}

export const ACCESS_RESOURCE_OPTIONS: { value: AccessResource; label: string }[] = (
  Object.keys(ACCESS_RESOURCE_LABELS) as AccessResource[]
).map((value) => ({ value, label: ACCESS_RESOURCE_LABELS[value] }))

export const MODALITY_LABELS = {
  gratuito: 'Cessão gratuita',
  pago: 'Locação por hora',
} as const

let seq = 0
function slot(
  weekday: number,
  start: string,
  end: string,
  kind: SlotKind,
  label?: string,
): AgendaSlot {
  seq += 1
  return { id: `slot-${seq}`, weekday, start, end, kind, label }
}

/** Dias úteis com uso institucional escolar. */
function schoolWeek(label: string): AgendaSlot[] {
  const out: AgendaSlot[] = []
  for (const weekday of [1, 2, 3, 4, 5]) {
    out.push(slot(weekday, '07:30', '11:30', 'institucional', label))
    out.push(slot(weekday, '13:30', '17:00', 'institucional', label))
  }
  return out
}

export const SPACES: Space[] = [
  {
    id: 'quadra-do-ipe',
    rank: 1,
    name: 'Quadra do Ipê',
    institution: 'Escola Estadual Ipê Amarelo',
    institutionKind: 'publico',
    type: 'quadra',
    description:
      'A entrada lateral dá acesso direto à quadra coberta. Há bancos junto à arquibancada e bebedouro ao lado do vestiário.',
    capacity: 40,
    areaM2: 420,
    modality: 'gratuito',
    address: 'Rua 261, Setor Leste Universitário — a 4 minutos da Praça Universitária',
    neighborhood: 'Leste Universitário',
    city: 'Goiânia',
    walkMinutes: 4,
    photos: [
      'photorealistic wide photo of a covered outdoor school sports court in Brazil, blue painted floor, volleyball net, futsal goal, chain-link fence and simple concrete bleachers, warm afternoon daylight, empty, no people',
      'photorealistic photo of a Brazilian public school sports court seen from the side entrance gate, painted court lines, green metal roof overhead, plants along the wall, daylight, empty, no people',
      'photorealistic close view of a volleyball net and futsal goal on a blue Brazilian school court, water fountain and changing room door in the background, bright tropical light, empty, no people',
    ],
    allowedActivities: [
      'Vôlei',
      'Basquete',
      'Futsal recreativo',
      'Aulas de educação física',
      'Encontros de bairro',
    ],
    equipment: [
      'Traves de futsal',
      'Rede de vôlei',
      'Cesta de basquete',
      'Cobertura metálica',
      'Nivelamento e iluminação natural',
    ],
    access: [
      'Entrada pelo portão lateral, na Rua 261',
      'Portão do pátio aberto pela equipe da escola',
      'Recepção e fechamento feitos por um funcionário escalado',
    ],
    resources: ['rampa', 'banheiro-adaptado', 'vaga-pcd'],
    restrictions: [
      'Uso da quadra apenas; prédio e salas permanecem fechados',
      'Sem som amplificado após as 11h',
      'Grupo deve deixar o local limpo ao final',
    ],
    map: { x: 392, y: 118 },
    agenda: {
      1: schoolWeek('Aulas de educação física'),
      2: schoolWeek('Aulas de educação física'),
      3: [
        ...schoolWeek('Aulas de educação física'),
        slot(3, '18:00', '21:00', 'comunidade', 'Projeto de vôlei noturno'),
      ],
      4: schoolWeek('Aulas de educação física'),
      5: schoolWeek('Aulas de educação física'),
      6: [slot(6, '08:00', '12:00', 'comunidade', 'Aberta à comunidade')],
    },
    activationPlan: {
      intro:
        'Piloto de ativação do pátio entre o portão lateral e a quadra. Hoje o pátio é só passagem; a proposta é prepará-lo para receber participantes e acompanhantes nos sábados.',
      hypothesis:
        'Hipótese a verificar em campo: se houver um ponto de espera sombreado e uma entrada identificável, o pátio passa a acolher acompanhantes em vez de servir apenas de passagem.',
      items: [
        {
          id: 'entrada',
          label: 'Caminho de entrada independente',
          problem:
            'Sem uma entrada identificável, visitantes entram pela portaria principal e atravessam a rotina da escola.',
        },
        {
          id: 'area-restrita',
          label: 'Área escolar de acesso restrito',
          problem:
            'Delimitar o que é da escola evita que visitantes circulem por dentro do prédio.',
        },
        {
          id: 'bancos',
          label: 'Bancos móveis à sombra (espera)',
          problem: 'Acompanhantes ficam de pé no sol enquanto esperam o treino terminar.',
        },
        {
          id: 'jardineiras',
          label: 'Jardineiras',
          problem:
            'Sem vegetação e mobiliário, o pátio continua sendo só passagem e ninguém permanece.',
        },
        {
          id: 'placa',
          label: 'Placa removível',
          problem:
            'Sem sinalização, o espaço aberto à comunidade se confunde com a área exclusiva da escola.',
        },
        {
          id: 'circulacao',
          label: 'Percurso de circulação',
          problem:
            'Manter o corredor livre garante que o fluxo de entrada e saída não seja obstruído pelo mobiliário.',
        },
      ],
      saturday: [
        {
          time: '8h',
          task: 'Abertura do portão lateral e conferência da quadra',
          responsible: 'Escola Estadual Ipê Amarelo (funcionário escalado)',
        },
        {
          time: '8h30',
          task: 'Recepção do grupo e orientação sobre a área restrita',
          responsible: 'Organizador responsável pelo pedido',
        },
        {
          time: '9h–11h',
          task: 'Realização da atividade (vôlei de bairro)',
          responsible: 'Organizador, com apoio dos acompanhantes',
        },
        {
          time: '11h–12h',
          task: 'Limpeza do local e devolução do mobiliário móvel',
          responsible: 'Organizador entrega o local limpo',
        },
        {
          time: '12h',
          task: 'Fechamento e conferência final',
          responsible: 'Escola Estadual Ipê Amarelo',
        },
        {
          time: 'Ao longo do sábado',
          task: 'Cuidado das jardineiras e do ponto de espera',
          responsible: 'Associação de Moradores do Setor Leste (parceira possível)',
        },
      ],
    },
  },
  {
    id: 'auditorio-das-mangueiras',
    rank: 2,
    name: 'Auditório das Mangueiras',
    institution: 'Faculdade Leste de Goiânia',
    institutionKind: 'privado',
    type: 'auditorio',
    description:
      'Auditório pequeno com palco, projetor e som. A entrada é pela recepção do bloco e a equipe técnica acompanha todo o uso.',
    capacity: 110,
    areaM2: 180,
    modality: 'pago',
    pricePerHour: 90,
    address: 'Avenida Universitária, Setor Leste Universitário — a 7 minutos da Praça Universitária',
    neighborhood: 'Leste Universitário',
    city: 'Goiânia',
    walkMinutes: 7,
    photos: [
      'photorealistic photo of a small modern lecture auditorium in Brazil, rows of navy blue seats, wooden stage with lectern, ceiling projector screen, warm lighting, empty, no people',
      'photorealistic photo of a Brazilian college auditorium stage with microphone, projector and curtain, viewed from the middle seats, bright, empty, no people',
      'photorealistic wide photo of a Brazilian university auditorium with air conditioning vents, aisle lighting and acoustic panels, empty, no people',
    ],
    allowedActivities: ['Palestras', 'Seminários', 'Apresentações culturais', 'Assembleias'],
    equipment: [
      'Sistema de som',
      'Projetor e tela',
      'Microfones sem fio',
      'Palco com tablado',
      'Ar-condicionado',
      'Wi-Fi para palestrantes',
    ],
    access: [
      'Entrada principal com recepção',
      'Acesso por elevador até o auditório',
      'Apoio técnico incluso no período',
    ],
    resources: ['elevador', 'rampa', 'banheiro-adaptado', 'acesso-cadeira-rodas', 'sinalizacao-tatil'],
    restrictions: [
      'Apoio técnico obrigatório durante o uso',
      'Não é permitido servir comida no auditório',
      'Reserva mínima de 2 horas',
    ],
    map: { x: 500, y: 258 },
    agenda: {
      1: [slot(1, '18:00', '22:00', 'comunidade', 'Locação por hora')],
      2: [slot(2, '18:00', '22:00', 'comunidade', 'Locação por hora')],
      3: [slot(3, '18:00', '22:00', 'comunidade', 'Locação por hora')],
      4: [slot(4, '18:00', '22:00', 'comunidade', 'Locação por hora')],
      5: [slot(5, '18:00', '22:00', 'comunidade', 'Locação por hora')],
      6: [
        slot(6, '08:00', '12:00', 'comunidade', 'Locação por hora'),
        slot(6, '12:00', '13:00', 'manutencao', 'Manutenção do ar-condicionado'),
        slot(6, '13:00', '18:00', 'comunidade', 'Locação por hora'),
      ],
    },
  },
  {
    id: 'atelie-vila-nova',
    rank: 3,
    name: 'Ateliê de Oficinas Vila Nova',
    institution: 'Associação Cultural Vila Nova',
    institutionKind: 'privado',
    type: 'atelie',
    description:
      'Sala-oficina com bancadas, pia e ferramentas manuais. Serve para aulas práticas de artesanato e formações curtas, com entrada pela rua.',
    capacity: 20,
    areaM2: 65,
    modality: 'pago',
    pricePerHour: 45,
    address: 'Rua 261, Setor Leste Universitário — a 9 minutos da Praça Universitária',
    neighborhood: 'Leste Universitário',
    city: 'Goiânia',
    walkMinutes: 9,
    photos: [
      'photorealistic photo of a Brazilian craft workshop room with long wooden workbenches, stools, tools hanging on the wall and a sink, warm daylight from side windows, empty, no people',
      'photorealistic photo of an artisan atelier with clay pots and hand tools on a work table, painted brick wall, potted plants, natural light, empty, no people',
      'photorealistic wide photo of a small training workshop room in Brazil with whiteboard, benches and storage shelves, bright, empty, no people',
    ],
    allowedActivities: [
      'Oficinas de artesanato',
      'Cursos de marcenaria leve',
      'Formação de professores',
      'Aulas práticas',
    ],
    equipment: ['Bancadas de trabalho', 'Pia e ponto de água', 'Ferramentas manuais', 'Expositores'],
    access: ['Entrada pela rua, sem escadas', 'Banheiro no corredor ao lado'],
    resources: ['acesso-cadeira-rodas', 'banheiro-adaptado'],
    restrictions: ['Sem uso de solda', 'Responsável técnico presente'],
    map: { x: 118, y: 298 },
    agenda: {
      3: [slot(3, '14:00', '18:00', 'comunidade', 'Locação por hora')],
      5: [slot(5, '14:00', '18:00', 'comunidade', 'Locação por hora')],
      6: [slot(6, '09:00', '17:00', 'comunidade', 'Locação por hora')],
    },
  },
  {
    id: 'patio-das-figueiras',
    rank: 4,
    name: 'Pátio das Figueiras',
    institution: 'Colégio Estadual Praça Universitária',
    institutionKind: 'publico',
    type: 'patio',
    description:
      'Pátio arborizado com mesas de concreto e sombra de figueiras. Bom para feiras, encontros e atividades ao ar livre, com banheiros abertos.',
    capacity: 60,
    areaM2: 300,
    modality: 'gratuito',
    address: 'Rua 5, Setor Leste Universitário — a 3 minutos da Praça Universitária',
    neighborhood: 'Leste Universitário',
    city: 'Goiânia',
    walkMinutes: 3,
    photos: [
      'photorealistic photo of a leafy school courtyard in Brazil with large fig trees, concrete benches in the shade, tiled floor and white walls, morning light, empty, no people',
      'photorealistic photo of a shaded Brazilian school patio with picnic tables, potted plants and a covered walkway, dappled sunlight, empty, no people',
      'photorealistic wide photo of a green Brazilian schoolyard with trees, benches and a small community kiosk, clear sky, empty, no people',
    ],
    allowedActivities: [
      'Feiras comunitárias',
      'Oficinas ao ar livre',
      'Encontros de bairro',
      'Apresentações',
    ],
    equipment: ['Mesas e bancos', 'Sombra natural', 'Pontos de água', 'Banheiros abertos'],
    access: ['Entrada pelo portão social', 'Piso nivelado em todo o pátio'],
    resources: ['rampa', 'banheiro-adaptado', 'vaga-pcd'],
    restrictions: ['Sem frituras', 'Som até as 20h'],
    map: { x: 198, y: 108 },
    agenda: {
      1: schoolWeek('Aulas e intervalo'),
      2: schoolWeek('Aulas e intervalo'),
      3: schoolWeek('Aulas e intervalo'),
      4: schoolWeek('Aulas e intervalo'),
      5: schoolWeek('Aulas e intervalo'),
      6: [slot(6, '08:00', '13:00', 'comunidade', 'Aberto à comunidade')],
      0: [slot(0, '08:00', '12:00', 'comunidade', 'Aberto à comunidade')],
    },
  },
  {
    id: 'sala-12-bloco-b',
    rank: 5,
    name: 'Sala 12 — Bloco B',
    institution: 'Escola Estadual Ipê Amarelo',
    institutionKind: 'publico',
    type: 'sala-aula',
    description:
      'Sala de aula com carteiras móveis, quadro branco e projetor. A escola cede a sala em dois fins de tarde por semana para aulas e reuniões.',
    capacity: 30,
    areaM2: 48,
    modality: 'gratuito',
    address: 'Bloco B, Rua 261, Setor Leste Universitário — a 4 minutos da Praça Universitária',
    neighborhood: 'Leste Universitário',
    city: 'Goiânia',
    walkMinutes: 4,
    photos: [
      'photorealistic photo of a Brazilian public school classroom with movable desks, whiteboard and ceiling fans, natural light through big windows, empty, no people',
      'photorealistic photo of a tidy Brazilian classroom with projector on the ceiling, green chalkboard and student chairs, daylight, empty, no people',
      'photorealistic wide photo of a school classroom set up for a community meeting with chairs in a circle, bright walls, empty, no people',
    ],
    allowedActivities: [
      'Aulas de reforço',
      'Cursos livres',
      'Reuniões de associação',
      'Rodas de conversa',
    ],
    equipment: ['Projetor', 'Quadro branco', '30 carteiras móveis', 'Ventiladores de teto'],
    access: ['Entrada pela recepção do Bloco B', 'Acesso por rampa até o piso da sala'],
    resources: ['rampa', 'banheiro-adaptado', 'acesso-cadeira-rodas'],
    restrictions: ['Sem uso de cozinha', 'Máximo de 30 pessoas sentadas'],
    map: { x: 352, y: 168 },
    agenda: {
      2: [slot(2, '19:00', '22:00', 'comunidade', 'Cessão noturna à comunidade')],
      4: [slot(4, '19:00', '22:00', 'comunidade', 'Cessão noturna à comunidade')],
      6: [slot(6, '09:00', '12:00', 'comunidade', 'Cessão de sábado')],
    },
  },
  {
    id: 'estudio-som-do-leste',
    rank: 6,
    name: 'Estúdio Som do Leste',
    institution: 'Coletivo Som do Leste',
    institutionKind: 'privado',
    type: 'estudio',
    description:
      'Estúdio tratado acusticamente com mesa de som, ilha de edição e isolamento. Entrada independente pela rua, sem passar pela sede do coletivo.',
    capacity: 15,
    areaM2: 40,
    modality: 'pago',
    pricePerHour: 70,
    address: 'Rua 261, Setor Leste Universitário — a 10 minutos da Praça Universitária',
    neighborhood: 'Leste Universitário',
    city: 'Goiânia',
    walkMinutes: 10,
    photos: [
      'photorealistic photo of a small music recording studio in Brazil with acoustic foam panels, mixing console and studio monitors, warm dim lighting, empty, no people',
      'photorealistic photo of a podcast recording room with microphones on boom arms, headphones and a glass window into the control room, empty, no people',
      'photorealistic wide photo of a Brazilian rehearsal studio with acoustic treatment, an electric piano and a drum kit, ambient light, empty, no people',
    ],
    allowedActivities: [
      'Gravação de áudio',
      'Ensaios musicais',
      'Podcast e entrevistas',
      'Aulas de música',
    ],
    equipment: [
      'Mesa de som',
      'Microfones e fones',
      'Ilha de edição',
      'Tratamento acústico',
      'Wi-Fi',
    ],
    access: ['Entrada independente pela rua', 'Técnico responsável no primeiro uso'],
    resources: ['banheiro-adaptado'],
    restrictions: ['Som em volume controlado', 'Sem uso de instrumentos de sopro'],
    map: { x: 96, y: 196 },
    agenda: {
      2: [slot(2, '18:00', '22:00', 'comunidade', 'Locação por hora')],
      4: [slot(4, '18:00', '22:00', 'comunidade', 'Locação por hora')],
      6: [slot(6, '09:00', '13:00', 'comunidade', 'Locação por hora')],
    },
  },
  {
    id: 'salao-recanto-leste',
    rank: 7,
    name: 'Salão de Festas Recanto Leste',
    institution: 'Recanto Leste Eventos',
    institutionKind: 'privado',
    type: 'salao',
    description:
      'Salão com cozinha de apoio, mesas, cadeiras e som ambiente. Serve para aniversários, formaturas pequenas e confraternizações de bairro.',
    capacity: 80,
    areaM2: 220,
    modality: 'pago',
    pricePerHour: 150,
    address: 'Avenida Anhanguera, Setor Leste Universitário — a 12 minutos da Praça Universitária',
    neighborhood: 'Leste Universitário',
    city: 'Goiânia',
    walkMinutes: 12,
    photos: [
      'photorealistic photo of a Brazilian party hall with round tables, white chairs and a small stage with lighting, polished tiled floor, warm lights on, empty, no people',
      'photorealistic photo of a community events saloon in Brazil with a support kitchen counter and long tables decorated simply, bright ceiling lights, empty, no people',
      'photorealistic wide photo of a Brazilian rental hall with sound system speakers, ceiling fans and large windows at night, empty, no people',
    ],
    allowedActivities: ['Aniversários', 'Confraternizações', 'Formaturas pequenas', 'Ensaios'],
    equipment: [
      'Mesas e cadeiras',
      'Cozinha de apoio',
      'Som ambiente',
      'Ar-condicionado',
      'Banheiros',
    ],
    access: ['Entrada pela Avenida Anhanguera', 'Estacionamento na frente'],
    resources: ['rampa', 'banheiro-adaptado', 'vaga-pcd'],
    restrictions: ['Sem fogos', 'Limpeza da cozinha por conta do locatário'],
    map: { x: 432, y: 348 },
    agenda: {
      5: [slot(5, '18:00', '23:00', 'comunidade', 'Locação por hora')],
      6: [slot(6, '09:00', '23:00', 'comunidade', 'Locação por hora')],
      0: [slot(0, '10:00', '20:00', 'comunidade', 'Locação por hora')],
    },
  },
  {
    id: 'quadra-coberta-central',
    rank: 8,
    name: 'Quadra Coberta do Colégio Central',
    institution: 'Colégio Estadual Central',
    institutionKind: 'publico',
    type: 'quadra',
    description:
      'Quadra coberta com piso emborrachado, traves oficiais e arquibancada. A escola abre o espaço nos fins de semana para projetos esportivos.',
    capacity: 50,
    areaM2: 500,
    modality: 'pago',
    pricePerHour: 60,
    address: 'Rua 5, Setor Leste Universitário — a 6 minutos da Praça Universitária',
    neighborhood: 'Leste Universitário',
    city: 'Goiânia',
    walkMinutes: 6,
    photos: [
      'photorealistic photo of an indoor covered sports gymnasium in a Brazilian school, rubber floor, futsal goals, roof trusses, bright daylight from high windows, empty, no people',
      'photorealistic photo of a Brazilian school gym with basketball hoops and bleachers along one side, painted walls, empty, no people',
      'photorealistic wide photo of a covered court with badminton and volleyball lines in a Brazilian school, roof structure visible, natural light, empty, no people',
    ],
    allowedActivities: [
      'Futsal',
      'Basquete',
      'Vôlei',
      'Projetos esportivos',
      'Treinos de manhã',
    ],
    equipment: ['Piso emborrachado', 'Traves oficiais', 'Cestas de basquete', 'Arquibancada'],
    access: ['Entrada pelo portão de serviços', 'Bebedouro ao lado da quadra'],
    resources: ['rampa', 'banheiro-adaptado', 'vaga-pcd'],
    restrictions: ['Necessário usar calçado adequado', 'Sem uso de material pirotécnico'],
    map: { x: 268, y: 300 },
    agenda: {
      1: schoolWeek('Aulas de educação física'),
      2: schoolWeek('Aulas de educação física'),
      3: schoolWeek('Aulas de educação física'),
      4: schoolWeek('Aulas de educação física'),
      5: schoolWeek('Aulas de educação física'),
      6: [slot(6, '08:00', '13:00', 'comunidade', 'Locação por hora')],
      0: [slot(0, '08:00', '12:00', 'comunidade', 'Locação por hora')],
    },
  },
  {
    id: 'sala-de-leitura-ipe',
    rank: 9,
    name: 'Sala de Leitura do Ipê',
    institution: 'Escola Estadual Ipê Amarelo',
    institutionKind: 'publico',
    type: 'sala-aula',
    description:
      'Sala de leitura com estantes, tapete e mesas baixas. Serve para clubes de leitura, contação de histórias e reforço escolar aos sábados.',
    capacity: 25,
    areaM2: 55,
    modality: 'gratuito',
    address: 'Bloco A, Rua 261, Setor Leste Universitário — a 4 minutos da Praça Universitária',
    neighborhood: 'Leste Universitário',
    city: 'Goiânia',
    walkMinutes: 4,
    photos: [
      'photorealistic photo of a cozy school reading room in Brazil with bookshelves, low tables and a colorful rug, soft daylight, empty, no people',
      'photorealistic photo of a small children library room with picture books on shelves and bean bags, painted walls, bright, empty, no people',
      'photorealistic wide photo of a Brazilian school study room with long tables and chairs by big windows, empty, no people',
    ],
    allowedActivities: [
      'Clube de leitura',
      'Contação de histórias',
      'Reforço escolar',
      'Grupos de estudo',
    ],
    equipment: ['Estantes de livros', 'Mesas e cadeiras', 'Tapete de leitura', 'Ventiladores'],
    access: ['Entrada pelo Bloco A', 'Piso único, sem escadas'],
    resources: ['rampa', 'banheiro-adaptado', 'acesso-cadeira-rodas'],
    restrictions: ['Ambiente silencioso', 'Devolver o acervo à estante'],
    map: { x: 300, y: 150 },
    agenda: {
      3: [slot(3, '14:00', '17:00', 'comunidade', 'Clube de leitura')],
      6: [slot(6, '08:00', '12:00', 'comunidade', 'Cessão de sábado')],
    },
  },
]

export function getSpace(spaces: Space[], id: string | undefined): Space | undefined {
  return spaces.find((s) => s.id === id)
}

/** Marco do mapa esquemático (ilustrativo). */
export interface MapLandmark {
  id: string
  label: string
  x: number
  y: number
  kind: 'praca' | 'referencia'
}

export const MAP_LANDMARKS: MapLandmark[] = [
  { id: 'praca', label: 'Praça Universitária', x: 300, y: 210, kind: 'praca' },
  { id: 'campus', label: 'Campus universitário', x: 90, y: 60, kind: 'referencia' },
  { id: 'terminal', label: 'Terminal universitário', x: 540, y: 60, kind: 'referencia' },
]

export const MAP_STREETS: { id: string; label: string; d: string; labelX: number; labelY: number }[] = [
  { id: 'av-universitaria', label: 'Avenida Universitária', d: 'M20 92 H580', labelX: 60, labelY: 84 },
  { id: 'av-anhanguera', label: 'Avenida Anhanguera', d: 'M20 330 H580', labelX: 60, labelY: 322 },
  { id: 'rua-261', label: 'Rua 261', d: 'M120 20 V400', labelX: 128, labelY: 40 },
  { id: 'rua-5', label: 'Rua 5', d: 'M470 20 V400', labelX: 478, labelY: 40 },
]

export const MAP_BLOCKS: { x: number; y: number; w: number; h: number }[] = [
  { x: 150, y: 110, w: 90, h: 60 },
  { x: 150, y: 240, w: 90, h: 60 },
  { x: 350, y: 240, w: 90, h: 60 },
  { x: 340, y: 110, w: 90, h: 60 },
]
