import type { Block } from './email'

/**
 * Modelos prontos de e-mail marketing (aprovados em 23/12/2026), só com os blocos do editor e nas cores da marca: a
 * pessoa escolhe o modelo ao criar a campanha (o tom de destaque vira a cor da marca da empresa) e depois troca os textos entre colchetes, as imagens e os produtos.
 * O logo e o rodapé (empresa, redes e descadastro) entram sozinhos, como em toda campanha. Preço, prazo e condição
 * ficam em branco para o Comercial preencher.
 */

/** Tom de destaque dos modelos e o texto sobre ele; ao escolher, viram a cor da marca e o contraste dela. */
export const ACCENT = '#EBA736'
export const ON_ACCENT = '#1E1E1E'
const Y = ACCENT
const DK = '#363434'
const BK = ON_ACCENT

export interface EmailTemplate {
  id: string
  name: string
  purpose: string
  subject: string
  preheader: string
  /** Desenho resumido para a miniatura da galeria (de cima para baixo). */
  sketch: ('banner' | 'faixa' | 'titulo' | 'texto' | 'cards' | 'produtos' | 'botao' | 'whats' | 'imagem' | 'video' | 'carrinho')[]
  blocks: (phone: string) => Block[]
  /** Modelo de um ramo (Primeiros passos › Escolher o ramo): aparece primeiro para as empresas desse ramo. */
  ramos?: string[]
}

const titulo = (html: string, extra: Partial<Extract<Block, { type: 'titulo' }>> = {}): Block => ({ type: 'titulo', html, align: 'left', color: DK, ...extra })
const texto = (html: string, extra: Partial<Extract<Block, { type: 'texto' }>> = {}): Block => ({ type: 'texto', html, align: 'left', ...extra })
const faixa = (html: string, bg = Y, color = BK, size = 22): Block => ({ type: 'titulo', html, align: 'center', bg, color, size })
const imagem = (alt: string): Block => ({ type: 'imagem', url: '', alt, width: 100 })
const banner = (alt: string): Block => ({ type: 'imagem', url: '', alt, width: 100, edge: true })
const botao = (text: string, full = false): Block => ({ type: 'botao', text, url: 'https://', align: 'center', color: Y, textColor: BK, size: 'G', radius: 8, ...(full ? { full: true } : {}) })
const whats = (phone: string, text = 'Falar no WhatsApp'): Block => ({ type: 'whatsapp', text, phone, message: 'Olá! Vim pelo e-mail e quero saber mais.', align: 'center', size: 'M', radius: 8 })
const produtos = (): Block => ({ type: 'produtos', columns: 3, items: [] })
const cards = (items: [string, string][]): Block => ({ type: 'linha', valign: 'top', cols: items.map(([t, d]) => [texto(`<strong>${t}</strong>`, { size: 16, color: DK }), texto(d, { size: 14 })]) })
const divisor: Block = { type: 'divisor' }
const espaco = (height = 16): Block => ({ type: 'espaco', height })

export const EMAIL_TEMPLATES: EmailTemplate[] = [
  {
    id: 'destaque',
    name: 'Destaque de produto',
    purpose: 'Lançamento ou produto em evidência',
    subject: '{primeiro_nome}, chegou: [nome do produto]',
    preheader: 'Importação direta, pronta para envio. Veja as aplicações.',
    sketch: ['banner', 'titulo', 'texto', 'cards', 'botao', 'whats'],
    blocks: (phone) => [
      banner('Imagem principal do produto'),
      titulo('[Nome do produto]', { size: 26 }),
      texto('Texto curto sobre o produto: para que serve, diferenciais e por que vale a troca agora. Até 3 linhas.'),
      cards([
        ['⚙️ Para quem é', '[Para quem ou para que serve o produto]'],
        ['🏷️ Código original', '[OEM / referência]. Confira antes de comprar.'],
      ]),
      botao('Ver na loja'),
      whats(phone, 'Tirar dúvida no WhatsApp'),
    ],
  },
  {
    id: 'marca',
    name: 'Vitrine por marca',
    purpose: 'Produtos de uma marca',
    subject: '[Marca]: os mais procurados',
    preheader: 'Material rodante, filtros, hidráulico e mais para [marca].',
    sketch: ['faixa', 'texto', 'produtos', 'produtos', 'botao'],
    blocks: () => [
      faixa('PEÇAS PARA [MARCA]', BK, '#FFFFFF', 24),
      texto('Importação direta · amplo estoque', { align: 'center', bg: BK, color: '#D9D9D9', size: 14 }),
      texto('{primeiro_nome}, separamos os produtos de [marca] mais procurados pelos nossos clientes. Escolha abaixo ou fale com a gente.'),
      produtos(),
      produtos(),
      botao('Ver todos de [marca]'),
    ],
  },
  {
    id: 'linha',
    name: 'Vitrine por linha',
    purpose: 'Uma linha de produto (material rodante, filtros, FPS…)',
    subject: 'Material rodante completo para sua escavadeira',
    preheader: 'Correntes, roletes, rodas-guia e sapatas com suporte técnico.',
    sketch: ['banner', 'titulo', 'texto', 'cards', 'produtos', 'botao'],
    blocks: () => [
      banner('Banner da linha (ex.: material rodante)'),
      titulo('Linha [material rodante]', { align: 'center', size: 24 }),
      texto('Tudo o que você precisa nessa linha, com atendimento para ajudar a escolher.', { align: 'center' }),
      cards([
        ['Correntes', 'Elos e conjuntos completos.'],
        ['Roletes', 'Inferiores e superiores.'],
        ['Rodas-guia', 'Dianteiras e tensores.'],
      ]),
      divisor,
      produtos(),
      botao('Ver a linha completa'),
    ],
  },
  {
    id: 'oferta',
    name: 'Oferta / campanha',
    purpose: 'Ação comercial aprovada pelo Comercial',
    subject: '[Condição aprovada] em [linha/marca] até [data]',
    preheader: 'Condição especial por tempo limitado. Confira as regras.',
    sketch: ['faixa', 'imagem', 'titulo', 'texto', 'botao', 'texto', 'whats'],
    blocks: (phone) => [
      faixa('[CHAMADA DA OFERTA]', Y, BK, 26),
      texto('[Condição aprovada pelo Comercial]', { align: 'center', bg: Y, color: BK, size: 15 }),
      imagem('Imagem da campanha'),
      titulo('{primeiro_nome}, [título da oferta]', { align: 'center', size: 22 }),
      texto('Explique a condição em 2 linhas. [preencher: condição, produtos e regras (Comercial)]', { align: 'center' }),
      botao('Aproveitar agora', true),
      texto('Válido até <strong>[data]</strong> ou enquanto durar o estoque. Condições sujeitas a confirmação no fechamento.', { align: 'center', size: 12, color: '#777777' }),
      whats(phone),
    ],
  },
  {
    id: 'newsletter',
    name: 'Newsletter mensal',
    purpose: 'Relacionamento e novidades do mês',
    subject: '[Empresa] em [mês]: novidades, dicas e lançamentos',
    preheader: 'O que aconteceu por aqui este mês.',
    sketch: ['titulo', 'imagem', 'texto', 'imagem', 'texto', 'video'],
    blocks: () => [
      titulo('Novidades de [mês]', { align: 'center', size: 26 }),
      texto('Um resumo do mês para você.', { align: 'center' }),
      ...[1, 2, 3].flatMap((i): Block[] => [imagem(`Imagem da notícia ${i}`), titulo(`[Título da notícia ${i}]`, { size: 18 }), texto('Resumo em 2 linhas. <a href="https://">Ler mais</a>'), divisor]),
      { type: 'video', url: '', label: '▶️ Assistir ao vídeo' },
    ],
  },
  {
    id: 'dica',
    name: 'Dica técnica',
    purpose: 'Conteúdo técnico que gera confiança',
    subject: 'Quando trocar o [filtro hidráulico]? 4 sinais',
    preheader: 'Uma dica rápida do nosso suporte técnico.',
    sketch: ['faixa', 'titulo', 'texto', 'imagem', 'cards', 'produtos', 'whats'],
    blocks: (phone) => [
      faixa('DICA TÉCNICA USAPARTS', DK, '#FFFFFF', 18),
      titulo('Quando trocar o [filtro hidráulico]?', { size: 24 }),
      texto('<ul><li>Sinal 1: explicação curta</li><li>Sinal 2: explicação curta</li><li>Sinal 3: explicação curta</li></ul>'),
      imagem('Imagem ou esquema técnico'),
      cards([
        ['❗ Sinais de desgaste', '[O que observar]'],
        ['✅ O que fazer', '[Ação recomendada e quando procurar a gente]'],
      ]),
      titulo('Produtos relacionados', { size: 18 }),
      produtos(),
      whats(phone, 'Falar com o técnico'),
    ],
  },
  {
    id: 'reativacao',
    name: 'Reativação de cliente',
    purpose: 'Quem não compra há alguns meses',
    subject: '{primeiro_nome}, sentimos sua falta',
    preheader: 'Continuamos com estoque e suporte para a sua frota.',
    sketch: ['titulo', 'texto', 'cards', 'texto', 'whats'],
    blocks: (phone) => [
      titulo('{primeiro_nome}, sentimos sua falta', { align: 'center', size: 26 }),
      texto('Faz tempo que não conversamos. Continuamos aqui para ajudar você.', { align: 'center' }),
      cards([
        ['📦 Variedade', '[Os produtos ou serviços que a empresa oferece]'],
        ['🚚 Entrega', '[Como e para onde a empresa entrega]'],
        ['💬 Atendimento', 'Ajuda para escolher a melhor opção.'],
      ]),
      texto('Seu vendedor: <strong>[nome do vendedor]</strong>', { align: 'center' }),
      whats(phone, 'Falar com meu vendedor'),
    ],
  },
  {
    id: 'posvenda',
    name: 'Pós-venda',
    purpose: 'Depois da compra',
    subject: 'Obrigado pela compra, {primeiro_nome}',
    preheader: 'Estamos à disposição para o que precisar.',
    sketch: ['faixa', 'texto', 'cards', 'titulo', 'produtos', 'whats'],
    blocks: (phone) => [
      faixa('OBRIGADO PELA COMPRA!', Y, BK, 22),
      texto('{primeiro_nome}, obrigado pela compra. Qualquer dúvida sobre o produto, o uso ou a garantia, fale com a gente.'),
      cards([
        ['💬 Precisa de ajuda?', 'Nosso suporte técnico responde pelo WhatsApp.'],
        ['⭐ Complete o seu pedido', '[Produtos que combinam com a compra]'],
      ]),
      titulo('Produtos que combinam com a sua compra', { size: 18 }),
      produtos(),
      whats(phone, 'Falar com o suporte'),
    ],
  },
  {
    id: 'aviso',
    name: 'Aviso operacional',
    purpose: 'Horários, feriados, mudanças',
    subject: 'Horário de atendimento de fim de ano',
    preheader: 'Confira os dias de atendimento nas lojas.',
    sketch: ['faixa', 'titulo', 'imagem', 'texto', 'cards', 'whats'],
    blocks: (phone) => [
      faixa('AVISO IMPORTANTE', BK, Y, 22),
      titulo('[Título do aviso]', { align: 'center', size: 22 }),
      imagem('Arte do aviso (ex.: calendário de fim de ano)'),
      texto('Texto do aviso em poucas linhas.', { align: 'center' }),
      cards([
        ['📍 [Cidade/UF]', '[Loja] · [horário]'],
        ['📍 [Cidade/UF]', '[Loja] · [horário]'],
      ]),
      whats(phone),
    ],
  },
  {
    id: 'carrinho',
    name: 'Carrinho abandonado',
    purpose: 'Automação: lembra quem deixou produtos no carrinho',
    subject: '{primeiro_nome}, seus produtos ainda estão no carrinho',
    preheader: 'Finalize quando quiser. Tem dúvida? Fale com a gente.',
    sketch: ['titulo', 'texto', 'carrinho', 'botao', 'texto', 'whats'],
    blocks: (phone) => [
      titulo('Seus produtos ainda estão no carrinho', { align: 'center', size: 24 }),
      texto('{primeiro_nome}, guardamos os itens para você.', { align: 'center' }),
      { type: 'carrinho', columns: 2, buttonText: 'Finalizar minha compra', buttonColor: Y },
      espaco(8),
      texto('Cupom: <strong>[código criado na Magazord]</strong>', { align: 'center', size: 14 }),
      whats(phone, 'Tirar dúvida no WhatsApp'),
    ],
  },
]

/**
 * Modelos por ramo (oficina, autopeças, varejo, serviços, distribuidor): mesmos blocos e cores dos modelos gerais, com
 * os textos do segmento. Preço, prazo e condição ficam entre colchetes para a empresa preencher.
 */
export const RAMO_EMAIL_TEMPLATES: EmailTemplate[] = [
  {
    id: 'ramo-oficina-revisao',
    name: 'Lembrete de revisão',
    purpose: 'Oficina: chamar o cliente para a revisão do veículo',
    subject: '{primeiro_nome}, está na hora da revisão do seu veículo',
    preheader: 'Agende pelo WhatsApp e evite surpresas na estrada.',
    sketch: ['faixa', 'titulo', 'texto', 'cards', 'whats'],
    ramos: ['oficina'],
    blocks: (phone) => [
      faixa('REVISÃO EM DIA', Y, BK, 22),
      titulo('{primeiro_nome}, que tal agendar a revisão?', { size: 24 }),
      texto('A revisão periódica evita gastos maiores e deixa o veículo seguro. Confira o que verificamos:'),
      cards([
        ['🛢️ Óleo e filtros', '[Itens da troca]'],
        ['🛞 Freios e suspensão', '[Itens verificados]'],
        ['🔋 Parte elétrica', '[Itens verificados]'],
      ]),
      texto('Valores e horários: <strong>[condições da oficina]</strong>', { align: 'center' }),
      whats(phone, 'Agendar pelo WhatsApp'),
    ],
  },
  {
    id: 'ramo-oficina-viagem',
    name: 'Checklist de viagem',
    purpose: 'Oficina: antes de feriados e férias',
    subject: 'Vai viajar, {primeiro_nome}? Faça o checklist antes',
    preheader: 'Pneus, freios, luzes e fluidos conferidos.',
    sketch: ['banner', 'titulo', 'texto', 'cards', 'botao', 'whats'],
    ramos: ['oficina'],
    blocks: (phone) => [
      banner('Foto de um veículo na estrada'),
      titulo('Checklist de viagem', { size: 24 }),
      texto('Antes de pegar a estrada, confira os itens de segurança com a nossa equipe.'),
      cards([
        ['✅ Pneus e estepe', 'Calibragem e desgaste.'],
        ['✅ Freios e luzes', 'Pastilhas, fluido e lâmpadas.'],
        ['✅ Fluidos', 'Óleo, arrefecimento e limpador.'],
      ]),
      botao('Ver horários'),
      whats(phone, 'Agendar o checklist'),
    ],
  },
  {
    id: 'ramo-autopecas-destaque',
    name: 'Peça em destaque',
    purpose: 'Autopeças: peça ou linha em evidência',
    subject: '{primeiro_nome}, [nome da peça] para o seu veículo',
    preheader: 'Confira a aplicação e peça o orçamento pelo WhatsApp.',
    sketch: ['banner', 'titulo', 'texto', 'cards', 'produtos', 'whats'],
    ramos: ['autopecas'],
    blocks: (phone) => [
      banner('Foto da peça'),
      titulo('[Nome da peça]', { size: 26 }),
      texto('Para que serve, quando trocar e por que escolher esta marca. Até 3 linhas.'),
      cards([
        ['🚗 Aplicação', '[Veículos, anos e motores]'],
        ['🏷️ Código', '[Código de referência]. Confira antes de comprar.'],
      ]),
      produtos(),
      whats(phone, 'Confirmar a aplicação no WhatsApp'),
    ],
  },
  {
    id: 'ramo-autopecas-troca',
    name: 'Lembrete de troca',
    purpose: 'Autopeças: óleo, filtros e itens de desgaste',
    subject: '{primeiro_nome}, lembrete de troca de [item]',
    preheader: 'Manutenção em dia evita gastos maiores.',
    sketch: ['titulo', 'texto', 'cards', 'botao', 'whats'],
    ramos: ['autopecas'],
    blocks: (phone) => [
      titulo('Hora de trocar [item]?', { align: 'center', size: 24 }),
      texto('Pela data da sua última compra, a troca pode estar próxima. Confira a recomendação do fabricante do seu veículo.', { align: 'center' }),
      cards([
        ['🛢️ [Item 1]', '[Quando trocar]'],
        ['🧰 [Item 2]', '[Quando trocar]'],
      ]),
      botao('Ver na loja'),
      whats(phone, 'Pedir orçamento'),
    ],
  },
  {
    id: 'ramo-varejo-novidades',
    name: 'Novidades da loja',
    purpose: 'Varejo: produtos novos ou coleção',
    subject: 'Chegou novidade, {primeiro_nome}',
    preheader: 'Veja o que acabou de chegar na loja.',
    sketch: ['banner', 'titulo', 'texto', 'produtos', 'botao', 'whats'],
    ramos: ['varejo'],
    blocks: (phone) => [
      banner('Foto dos produtos novos'),
      titulo('Novidades na [nome da loja]', { align: 'center', size: 26 }),
      texto('Texto curto sobre a coleção ou os produtos que chegaram.', { align: 'center' }),
      produtos(),
      botao('Ver todas as novidades', true),
      whats(phone),
    ],
  },
  {
    id: 'ramo-varejo-aniversario',
    name: 'Aniversário do cliente',
    purpose: 'Varejo: mensagem no mês do aniversário',
    subject: 'Feliz aniversário, {primeiro_nome}!',
    preheader: 'Preparamos uma surpresa para você.',
    sketch: ['faixa', 'titulo', 'texto', 'botao', 'whats'],
    ramos: ['varejo'],
    blocks: (phone) => [
      faixa('FELIZ ANIVERSÁRIO!', Y, BK, 24),
      titulo('{primeiro_nome}, este mês é seu', { align: 'center', size: 24 }),
      texto('[Presente ou condição especial de aniversário, se a loja oferecer]. Válido até [data].', { align: 'center' }),
      botao('Aproveitar'),
      whats(phone),
    ],
  },
  {
    id: 'ramo-servicos-proposta',
    name: 'Retorno da proposta',
    purpose: 'Serviços: lembrar quem recebeu a proposta',
    subject: '{primeiro_nome}, ficou alguma dúvida na proposta?',
    preheader: 'Podemos ajustar o que for preciso.',
    sketch: ['titulo', 'texto', 'cards', 'whats'],
    ramos: ['servicos'],
    blocks: (phone) => [
      titulo('Ficou alguma dúvida?', { size: 24 }),
      texto('{primeiro_nome}, enviamos a proposta de [serviço] em [data]. Se quiser ajustar o escopo ou o prazo, é só responder.'),
      cards([
        ['📋 Escopo', '[Resumo do que está incluído]'],
        ['📅 Próximo passo', '[Visita, reunião ou início do serviço]'],
      ]),
      whats(phone, 'Conversar no WhatsApp'),
    ],
  },
  {
    id: 'ramo-servicos-satisfacao',
    name: 'Pesquisa de satisfação',
    purpose: 'Serviços: depois do atendimento concluído',
    subject: 'Como foi o nosso atendimento, {primeiro_nome}?',
    preheader: 'Sua opinião leva menos de 1 minuto.',
    sketch: ['titulo', 'texto', 'botao', 'whats'],
    ramos: ['servicos', 'oficina'],
    blocks: (phone) => [
      titulo('Como foi o nosso atendimento?', { align: 'center', size: 24 }),
      texto('{primeiro_nome}, obrigado pela confiança. Conte para a gente como foi: sua opinião ajuda a melhorar.', { align: 'center' }),
      botao('Responder a pesquisa'),
      whats(phone, 'Falar com a gente'),
    ],
  },
  {
    id: 'ramo-distribuidor-lancamentos',
    name: 'Lançamentos para revendas',
    purpose: 'Distribuidor: novidades do catálogo',
    subject: 'Lançamentos do mês para a sua loja',
    preheader: 'Veja as novidades do catálogo e faça o pedido.',
    sketch: ['banner', 'titulo', 'texto', 'produtos', 'cards', 'whats'],
    ramos: ['distribuidor'],
    blocks: (phone) => [
      banner('Arte dos lançamentos'),
      titulo('Lançamentos do mês', { size: 26 }),
      texto('{primeiro_nome}, confira os produtos novos do catálogo para a [nome da loja do cliente].'),
      produtos(),
      cards([
        ['📦 Pedido mínimo', '[Valor ou quantidade]'],
        ['🚚 Entrega', '[Prazo por região]'],
      ]),
      whats(phone, 'Falar com o representante'),
    ],
  },
  {
    id: 'ramo-distribuidor-reposicao',
    name: 'Reposição de estoque',
    purpose: 'Distribuidor: lembrar a revenda de repor',
    subject: '{primeiro_nome}, hora de repor o estoque?',
    preheader: 'Os itens que a sua loja mais compra.',
    sketch: ['titulo', 'texto', 'produtos', 'botao', 'whats'],
    ramos: ['distribuidor'],
    blocks: (phone) => [
      titulo('Hora de repor o estoque?', { size: 24 }),
      texto('Separamos os itens que a sua loja mais compra. Faça o pedido com antecedência para não ficar sem.'),
      produtos(),
      botao('Fazer o pedido'),
      whats(phone, 'Pedir pelo WhatsApp'),
    ],
  },
]

/** Modelos da galeria: os do ramo da empresa primeiro (sem ramo escolhido, todos os do segmento vão ao fim). */
export function templatesFor(ramo: string | null): EmailTemplate[] {
  const own = ramo ? RAMO_EMAIL_TEMPLATES.filter((t) => t.ramos?.includes(ramo)) : []
  return ramo ? [...own, ...EMAIL_TEMPLATES] : [...EMAIL_TEMPLATES, ...RAMO_EMAIL_TEMPLATES]
}
