# Alug.AI

Protótipo funcional em português do Brasil para o **Desafio 02 do Ideathon TerritórIA** (Setor Leste Universitário, Goiânia).

Escolas, universidades, associações e espaços privados abrem um ambiente por algumas horas — para esporte, oficinas, aulas, encontros e pequenos eventos. O organizador responde rápido a quatro perguntas: **o espaço comporta meu grupo? está livre pelo tempo que preciso? quanto custa? como consigo autorização?**

> Instituições, espaços, endereços e valores são demonstrativos. O mapa foi fornecido pela equipe; o percurso é uma proposta visual e precisa ser validado em campo antes de ser divulgado como seguro.

## Como rodar localmente

Requisitos: **Node.js 18+** e npm.

```bash
npm install      # instala as dependências
npm run dev      # sobe o servidor de desenvolvimento em http://localhost:5173
```

Outros comandos:

```bash
npm run build    # verifica os tipos e gera a versão de produção em dist/
npm run preview  # serve a versão de produção localmente
npm run lint     # apenas a checagem de tipos (tsc --noEmit)
```

A demonstração funciona **sem login, sem chave de API e sem serviço externo**. Agenda, solicitações e confirmações ficam salvas no `localStorage` do navegador (chave `abre-espaco:v1`).

## Tecnologias

React 18 · TypeScript · Vite · Tailwind CSS · shadcn/ui (Radix UI) · lucide-react · Recharts (SVG) · React Router · date-fns · mapa-base com paradas interativas e plantas em SVG.

## Telas

- **Explorar espaços** (`/`) — busca por data, hora, duração e número de pessoas; filtros por tipo de ambiente, gratuidade e recursos de acessibilidade. Alternância **Lista / Mapa** com o mapa-base enviado pela equipe, rota tracejada e paradas interativas. O percurso é ilustrativo e ainda requer verificação em campo.
- **Detalhe e reserva** (`/espaco/:id`) — imagens ilustrativas do tipo de ambiente, capacidade, atividades, equipamentos, acesso e agenda (uso institucional, horas abertas à comunidade, pedidos pendentes e reservas confirmadas). O organizador escolhe o intervalo, a atividade e os participantes, revisa as condições e clica em **Solicitar horário**. Aba **Plano de ativação** na quadra.
- **Minhas reservas** (`/reservas`) — acompanha o pedido como pendente, aprovado, recusado, cancelado ou realizado, com ação de cancelar (que libera o horário).
- **Painel do gestor** (`/gestor`) — agenda da semana, pedidos que exigem decisão (com validação de capacidade e disponibilidade), registro de realização, cadastro de ambiente, abertura de faixas de horário, bloqueio de períodos e registro de manutenção.

Há um **seletor discreto de perfil** (Organizador / Gestor) no cabeçalho.

## Roteiro "Abra o Sábado" (para a banca, ~90 s)

Abra o botão **Roteiro de demonstração** no cabeçalho. Os passos aparecem no diálogo:

1. **Carga de demonstração** — restaura o cenário inicial (com confirmação) e informa qual sábado foi usado. A quadra da escola abre **das 8h às 12h** — 4 horas ofertadas à comunidade.
2. **Solicitar** — no perfil Organizador, uma moradora procura uma quadra para **18 pessoas, das 9h às 11h**, para um **vôlei de bairro**.
3. **Aprovar** — no perfil Gestor, a escola aprova. A agenda passa a mostrar **8h–9h livre**, **9h–11h reservado** e **11h–12h livre**. O painel mostra **4h ofertadas, 2h reservadas, 2h disponíveis e 0h de uso realizado**.
4. **Avançar para depois do evento** — o gestor registra que a atividade aconteceu. O painel passa a mostrar **2h de uso realizado** e **50% de aproveitamento** das horas ofertadas naquele sábado.

Os indicadores são calculados a partir da mesma agenda que alimenta as reservas. Ao alterar a **duração do evento** (botões 1h/2h/3h no roteiro), os números e os gráficos acompanham a mudança; o período e o denominador aparecem junto ao percentual.

## Cenários de verificação

- **Pedido maior que a capacidade** — na página do espaço, aumente os participantes acima da capacidade. O botão de solicitar fica bloqueado e o motivo é explicado, com atalho **Voltar à busca mantendo os filtros**.
- **Duas solicitações sobrepostas** — peça um intervalo já ocupado. O sistema recusa e oferece o **próximo intervalo compatível**.
- **Cancelamento** — cancele em "Minhas reservas" ou no painel do gestor; o horário volta a ficar livre.
- **Persistência** — recarregue a página: agenda, solicitações e confirmações continuam salvas no `localStorage`.
- **Acessibilidade** — navegação por teclado, foco visível e alternativas textuais para o mapa e para as plantas.

## Ativação do espaço físico

Na página da quadra, a aba **Plano de ativação** usa como piloto o pátio entre o portão lateral e a quadra. O diagnóstico é apresentado como **hipótese a verificar em campo**. As plantas "Hoje" e "Com a ativação" mantêm portão, quadra e bloco escolar na mesma posição, destacando o caminho de entrada, a área escolar de acesso restrito, bancos móveis à sombra, jardineiras e uma placa removível — ao tocar em cada elemento, aparece em uma frase o problema que ele resolve. O percurso de circulação é mantido desobstruído e a planta é identificada como **estudo conceitual**.
