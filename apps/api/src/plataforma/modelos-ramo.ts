/**
 * Modelos por ramo (cadastro guiado da empresa nova): listas do atendimento, respostas rápidas do chat, o primeiro
 * formulário de captura e uma automação de boas-vindas (desligada) prontos para cada segmento. Textos genéricos, com
 * [colchetes] no que a empresa precisa preencher; nada de preço, prazo ou condição inventados.
 *
 * Regras puras (testadas em test/modelos-ramo.spec.ts): aplicar duas vezes não duplica e nada do que a empresa já tem
 * (mesmo nome, inclusive desativado) é alterado. Só entra o que o plano libera.
 */
import { cleanSteps, cleanTrigger, type Step, type Trigger } from '../automacoes/fluxo'
import { cleanFields, type FormField } from '../captura/regras'

export const RAMO_KEY = 'ramo_empresa'

export const RAMOS = [
  { key: 'oficina', label: 'Oficina mecânica', hint: 'Serviços em veículos: revisão, manutenção e agendamento.' },
  { key: 'autopecas', label: 'Autopeças', hint: 'Venda de peças: aplicação por veículo, orçamento e entrega.' },
  { key: 'varejo', label: 'Varejo / loja', hint: 'Loja física ou virtual que vende ao consumidor final.' },
  { key: 'servicos', label: 'Serviços', hint: 'Prestação de serviços: proposta, visita e pós-atendimento.' },
  { key: 'distribuidor', label: 'Distribuidor / atacado', hint: 'Venda para revendas e empresas: cadastro, catálogo e pedido.' },
  { key: 'outro', label: 'Outro', hint: 'Modelos básicos que servem para qualquer empresa.' },
] as const

export type RamoKey = (typeof RAMOS)[number]['key']
export const RAMO_KEYS = RAMOS.map((r) => r.key) as readonly string[]
export const isRamo = (v: unknown): v is RamoKey => typeof v === 'string' && RAMO_KEYS.includes(v)
export const ramoLabel = (v: string | null | undefined) => RAMOS.find((r) => r.key === v)?.label ?? null

export interface RamoForm {
  name: string
  fields: FormField[]
  submitLabel: string
  successMessage: string
  originName: string
  tags: string[]
}

export interface RamoModel {
  customerTypes: string[]
  lostReasons: string[]
  quickReplies: { title: string; text: string }[]
  form: RamoForm
  /** Mensagens da automação de boas-vindas para quem envia o formulário ({nome} = primeiro nome do lead). */
  welcome: string
  followUp: string
}

const f = (key: string, label: string, required = false): FormField => ({ key, label, required })

const SAUDACAO = { title: 'Saudação', text: 'Olá! Aqui é [seu nome], da [nome da empresa]. Como posso ajudar?' }
const HORARIO = { title: 'Horário de atendimento', text: 'Nosso horário de atendimento é de [dias da semana], das [hora de abertura] às [hora de fechamento]. Fora desse horário, deixe sua mensagem que respondemos assim que voltarmos.' }
const AGRADECIMENTO = { title: 'Agradecimento', text: 'Obrigado pelo contato! Qualquer dúvida, é só chamar por aqui.' }

export const RAMO_MODELS: Record<RamoKey, RamoModel> = {
  oficina: {
    customerTypes: ['Particular', 'Frota / empresa', 'Motorista de aplicativo', 'Seguradora'],
    lostReasons: ['Valor acima do esperado', 'Prazo do serviço', 'Fez em outra oficina', 'Desistiu do serviço', 'Sem retorno do cliente'],
    quickReplies: [
      SAUDACAO,
      { title: 'Dados do veículo', text: 'Para agilizar, me informe o modelo, o ano e a placa do veículo, e conte o que está acontecendo (barulho, luz no painel, revisão...).' },
      { title: 'Orçamento do serviço', text: 'Segue o orçamento: [serviços e peças]. Valor: [valor]. Prazo para ficar pronto: [prazo]. Posso agendar?' },
      { title: 'Agendamento confirmado', text: 'Seu horário ficou para [data] às [hora], em [endereço da oficina]. Se precisar remarcar, é só avisar por aqui.' },
      { title: 'Veículo pronto', text: 'Seu veículo está pronto! Pode retirar em [endereço da oficina], das [horário]. Qualquer dúvida sobre o serviço, estamos à disposição.' },
      HORARIO,
    ],
    form: {
      name: 'Agendar serviço',
      fields: [f('name', 'Nome', true), f('phone', 'WhatsApp', true), f('email', 'E-mail'), f('message', 'Veículo (modelo e ano) e o serviço que precisa', true), f('city', 'Cidade')],
      submitLabel: 'Quero agendar',
      successMessage: 'Recebemos seu pedido. Vamos chamar no WhatsApp para confirmar o melhor horário.',
      originName: 'Site - Agendamento',
      tags: ['agendamento'],
    },
    welcome: 'Olá, {nome}! Recebemos seu pedido de agendamento na [nome da empresa]. Já vamos confirmar o melhor horário para o seu veículo.',
    followUp: '{nome}, ainda quer agendar o serviço? É só responder aqui que encontramos um horário para você.',
  },
  autopecas: {
    customerTypes: ['Consumidor final', 'Oficina / mecânico', 'Revenda', 'Frota / empresa'],
    lostReasons: ['Preço', 'Sem a peça em estoque', 'Prazo de entrega', 'Peça não serve no veículo', 'Comprou em outro lugar', 'Sem retorno do cliente'],
    quickReplies: [
      SAUDACAO,
      { title: 'Dados para a peça', text: 'Para encontrar a peça certa, me envie o modelo, o ano e o motor do veículo. Se tiver, mande também o código da peça ou uma foto dela.' },
      { title: 'Confirmar aplicação', text: 'Antes de fechar, confirmo a aplicação: [peça] para [veículo, ano e motor]. Confere com o seu?' },
      { title: 'Orçamento da peça', text: '[Peça] da marca [marca]. Valor: [valor]. Disponibilidade: [em estoque / prazo]. Quer que eu separe?' },
      { title: 'Entrega e retirada', text: 'Você pode retirar em [endereço da loja] ou receber por [forma de entrega]. O frete é calculado com o seu CEP.' },
      HORARIO,
    ],
    form: {
      name: 'Pedir orçamento de peça',
      fields: [f('name', 'Nome', true), f('phone', 'WhatsApp', true), f('email', 'E-mail'), f('customerType', 'Você é'), f('message', 'Peça, veículo (modelo, ano e motor) e o código, se tiver', true), f('city', 'Cidade')],
      submitLabel: 'Pedir orçamento',
      successMessage: 'Recebemos seu pedido. Vamos conferir a aplicação e chamar no WhatsApp com o orçamento.',
      originName: 'Site - Orçamento',
      tags: ['orcamento'],
    },
    welcome: 'Olá, {nome}! Recebemos seu pedido de orçamento na [nome da empresa]. Estamos conferindo a peça para o seu veículo e já retornamos.',
    followUp: '{nome}, ainda precisa da peça? Se puder, mande uma foto ou o código dela que agilizamos o orçamento.',
  },
  varejo: {
    customerTypes: ['Consumidor final', 'Cliente recorrente', 'Empresa'],
    lostReasons: ['Preço', 'Sem o produto ou tamanho', 'Prazo de entrega', 'Valor do frete', 'Comprou em outro lugar', 'Sem retorno do cliente'],
    quickReplies: [
      SAUDACAO,
      { title: 'Produto disponível', text: 'Temos sim! [Produto] por [valor]. Quer que eu separe para você?' },
      { title: 'Formas de pagamento', text: 'Aceitamos [formas de pagamento]. [Condições de parcelamento, se houver].' },
      { title: 'Entrega e retirada', text: 'Você pode retirar na loja em [endereço] ou receber em casa por [forma de entrega]. Me passa o seu CEP que eu calculo o frete.' },
      { title: 'Troca e devolução', text: 'Nossa política de troca: [prazo e condições]. Guarde a nota fiscal e a embalagem do produto.' },
      HORARIO,
    ],
    form: {
      name: 'Fale com a loja',
      fields: [f('name', 'Nome', true), f('phone', 'WhatsApp', true), f('email', 'E-mail'), f('message', 'O que você procura?')],
      submitLabel: 'Enviar',
      successMessage: 'Recebemos sua mensagem. Vamos chamar no WhatsApp em breve.',
      originName: 'Site - Contato',
      tags: ['contato-site'],
    },
    welcome: 'Olá, {nome}! Obrigado pelo contato com a [nome da empresa]. Em que podemos ajudar?',
    followUp: '{nome}, conseguiu encontrar o que procurava? Se quiser, me conta aqui que eu ajudo.',
  },
  servicos: {
    customerTypes: ['Pessoa física', 'Empresa', 'Contrato recorrente'],
    lostReasons: ['Preço', 'Prazo', 'Escolheu outro fornecedor', 'Fora da área de atendimento', 'Projeto adiado', 'Sem retorno do cliente'],
    quickReplies: [
      SAUDACAO,
      { title: 'Entender a necessidade', text: 'Para preparar a proposta, me conte: o que você precisa, para quando e em qual cidade.' },
      { title: 'Proposta enviada', text: 'Enviei a proposta para [e-mail]. Ela inclui [escopo do serviço]. Fico à disposição para ajustar o que for preciso.' },
      { title: 'Agendar visita ou reunião', text: 'Podemos fazer uma [visita / reunião online] em [data] às [hora]? Assim entendo melhor e passo a proposta certa.' },
      { title: 'Avaliação do atendimento', text: 'O serviço foi concluído. Pode nos dizer, de 0 a 10, o quanto recomendaria a [nome da empresa]? Sua opinião ajuda muito.' },
      HORARIO,
    ],
    form: {
      name: 'Solicitar orçamento',
      fields: [f('name', 'Nome', true), f('phone', 'WhatsApp', true), f('email', 'E-mail'), f('company', 'Empresa'), f('message', 'Conte o que você precisa', true), f('city', 'Cidade')],
      submitLabel: 'Solicitar orçamento',
      successMessage: 'Recebemos sua solicitação. Vamos entrar em contato para entender melhor e enviar a proposta.',
      originName: 'Site - Orçamento',
      tags: ['orcamento'],
    },
    welcome: 'Olá, {nome}! Recebemos sua solicitação na [nome da empresa]. Vamos entender o que você precisa e já retornamos com a proposta.',
    followUp: '{nome}, ainda tem interesse no orçamento? Responda aqui com o melhor horário que falamos com você.',
  },
  distribuidor: {
    customerTypes: ['Revenda / lojista', 'Indústria', 'Representante', 'Consumidor final'],
    lostReasons: ['Preço', 'Sem estoque', 'Prazo de entrega', 'Pedido mínimo', 'Condição de pagamento', 'Comprou de outro fornecedor', 'Sem retorno do cliente'],
    quickReplies: [
      SAUDACAO,
      { title: 'Cadastro de revenda', text: 'Para fazer o seu cadastro, me envie o CNPJ, a razão social, a cidade e o e-mail para os pedidos.' },
      { title: 'Catálogo', text: 'Segue o nosso catálogo: [link do catálogo]. Os preços seguem a tabela [da sua região / do seu cadastro].' },
      { title: 'Pedido mínimo', text: 'Nosso pedido mínimo é de [valor ou quantidade]. O prazo de entrega para a sua região é de [prazo].' },
      { title: 'Situação do pedido', text: 'Seu pedido [número] está [situação]. Previsão de entrega: [data].' },
      HORARIO,
    ],
    form: {
      name: 'Quero ser revendedor',
      fields: [f('name', 'Nome', true), f('company', 'Empresa', true), f('phone', 'WhatsApp', true), f('email', 'E-mail'), f('city', 'Cidade'), f('state', 'Estado'), f('message', 'Produtos de interesse')],
      submitLabel: 'Quero revender',
      successMessage: 'Recebemos seus dados. Nossa equipe comercial vai chamar no WhatsApp para fazer o seu cadastro.',
      originName: 'Site - Revenda',
      tags: ['revenda'],
    },
    welcome: 'Olá, {nome}! Recebemos seu interesse em revender os produtos da [nome da empresa]. Já vamos chamar para fazer o seu cadastro.',
    followUp: '{nome}, ainda tem interesse em revender? Me envie o CNPJ da empresa que adiantamos o cadastro.',
  },
  outro: {
    customerTypes: ['Pessoa física', 'Empresa'],
    lostReasons: ['Preço', 'Prazo', 'Escolheu outro fornecedor', 'Desistiu', 'Sem retorno do cliente'],
    quickReplies: [
      SAUDACAO,
      { title: 'Pedir mais detalhes', text: 'Para ajudar melhor, me conte um pouco mais sobre o que você precisa.' },
      { title: 'Orçamento enviado', text: 'Segue o orçamento: [descrição]. Valor: [valor]. Prazo: [prazo]. Qualquer dúvida, estou à disposição.' },
      HORARIO,
      AGRADECIMENTO,
    ],
    form: {
      name: 'Fale conosco',
      fields: [f('name', 'Nome', true), f('phone', 'WhatsApp', true), f('email', 'E-mail'), f('message', 'Mensagem')],
      submitLabel: 'Enviar',
      successMessage: 'Recebemos seus dados. Em breve entraremos em contato.',
      originName: 'Site - Contato',
      tags: ['contato-site'],
    },
    welcome: 'Olá, {nome}! Recebemos seu contato na [nome da empresa]. Em que podemos ajudar?',
    followUp: '{nome}, ainda podemos ajudar? É só responder por aqui.',
  },
}

/** Nome da automação de boas-vindas do formulário do ramo. */
export const welcomeName = (form: string) => `Boas-vindas: ${form}`

/** Gatilho e passos da automação de boas-vindas (WhatsApp na hora e lembrete em 1 dia se não responder). */
export function welcomeFlow(m: RamoModel): { trigger: Trigger; steps: Step[] } {
  const trigger = cleanTrigger({ type: 'formulario', text: m.form.name })
  const steps = cleanSteps([
    { id: 'tag', type: 'adicionar_tag', tags: m.form.tags },
    { id: 'boas-vindas', type: 'enviar_whatsapp', numberId: null, text: m.welcome, openRecord: true },
    { id: 'espera', type: 'esperar', amount: 1, unit: 'dias' },
    { id: 'respondeu', type: 'condicao', match: 'todas', rules: [{ type: 'respondeu_whatsapp', scope: 'ultimo' }], yes: [], no: [{ id: 'lembrete', type: 'enviar_whatsapp', numberId: null, text: m.followUp, openRecord: false }] },
  ])
  if ('error' in trigger) throw new Error(trigger.error)
  if ('error' in steps) throw new Error(steps.error)
  return { trigger: trigger.trigger, steps: steps.steps }
}

/** O que a empresa já tem (nomes em minúsculas), para não duplicar nem mexer no que ela personalizou. */
export interface RamoExisting {
  customerTypes: string[]
  lostReasons: string[]
  quickReplies: string[]
  forms: string[]
  automations: string[]
}

export interface RamoPlan {
  customerTypes: string[]
  lostReasons: string[]
  quickReplies: { title: string; text: string }[]
  form: RamoForm | null
  automation: { name: string; description: string; trigger: Trigger; steps: Step[] } | null
  /** O que ficou de fora porque o plano não tem o módulo. */
  skipped: string[]
}

const norm = (s: string) => s.trim().toLocaleLowerCase('pt-BR')

/**
 * O que criar ao aplicar o ramo: só os itens que ainda não existem (pelo nome) e só dos módulos que o plano libera.
 * Listas do atendimento são da base (cadastros); respostas rápidas pedem o WhatsApp; o formulário, a captura; a
 * automação, as automações, a captura e o WhatsApp (ela começa desligada, para a empresa revisar os textos).
 */
export function ramoPlan(ramo: RamoKey, allowed: Set<string>, existing: RamoExisting): RamoPlan {
  const m = RAMO_MODELS[ramo]
  const has = (list: string[]) => {
    const set = new Set(list.map(norm))
    return (name: string) => set.has(norm(name))
  }
  const hasType = has(existing.customerTypes)
  const hasLoss = has(existing.lostReasons)
  const hasReply = has(existing.quickReplies)
  const hasForm = has(existing.forms)
  const hasAuto = has(existing.automations)
  const skipped: string[] = []
  const lists = allowed.has('cadastros')
  if (!lists) skipped.push('listas do atendimento')
  const chat = allowed.has('whatsapp') || allowed.has('chat')
  if (!chat) skipped.push('respostas rápidas (o plano não tem o WhatsApp)')
  const captura = allowed.has('captura')
  if (!captura) skipped.push('formulário de captura (o plano não tem a captura de leads)')
  const autos = allowed.has('automacoes') && captura && chat
  if (!autos) skipped.push('automação de boas-vindas (precisa de automações, captura e WhatsApp no plano)')
  const fields = cleanFields(m.form.fields, [])
  if ('error' in fields) throw new Error(fields.error)
  const autoName = welcomeName(m.form.name)
  return {
    customerTypes: lists ? m.customerTypes.filter((n) => !hasType(n)) : [],
    lostReasons: lists ? m.lostReasons.filter((n) => !hasLoss(n)) : [],
    quickReplies: chat ? m.quickReplies.filter((q) => !hasReply(q.title)) : [],
    form: captura && !hasForm(m.form.name) ? { ...m.form, fields: fields.fields } : null,
    automation: autos && !hasAuto(autoName)
      ? { name: autoName, description: `Modelo do ramo: WhatsApp de boas-vindas para quem envia o formulário "${m.form.name}" e lembrete no dia seguinte se não responder. Revise os textos entre colchetes antes de ligar.`, ...welcomeFlow(m) }
      : null,
    skipped,
  }
}

/** Quantos itens o plano cria (para a mensagem de retorno). */
export function planCount(p: RamoPlan) {
  return p.customerTypes.length + p.lostReasons.length + p.quickReplies.length + (p.form ? 1 : 0) + (p.automation ? 1 : 0)
}

// ---------- Cadastro guiado (primeiros passos) ----------

export interface OnboardingState {
  ramo: string | null
  logo: boolean
  users: number
  whatsappConnected: number
  whatsappNumbers: number
  contacts: number
  forms: number
  trackingEnabled: boolean
  trackingVisits: number
}

export interface OnboardingStep {
  key: string
  title: string
  text: string
  done: boolean
  to: string
  module: string
  /** Passo que abre uma escolha no próprio cartão (o ramo), em vez de ir para outra tela. */
  action?: 'ramo'
  /** Leva uns minutos (para a estimativa "em 10 minutos"). */
  minutes: number
}

/**
 * Passos do cadastro guiado, na ordem, e se cada um já foi feito (conferido pelos dados da empresa). Passos de módulos
 * que o plano não tem não aparecem.
 */
export function onboardingSteps(s: OnboardingState, allowed?: Set<string>): OnboardingStep[] {
  const steps: OnboardingStep[] = [
    {
      key: 'ramo',
      title: 'Escolher o ramo da empresa',
      text: s.ramo ? `Ramo: ${ramoLabel(s.ramo) ?? s.ramo}. Formulário, respostas rápidas e listas prontos para ajustar.` : 'Traz formulário, respostas rápidas, listas e modelos de e-mail prontos para o seu segmento.',
      done: !!s.ramo,
      to: '',
      module: 'configuracoes',
      action: 'ramo',
      minutes: 1,
    },
    {
      key: 'marca',
      title: 'Colocar a marca',
      text: 'Envie o logo e escolha as cores: entram no sistema, nos e-mails e nos formulários.',
      done: s.logo,
      to: '/configuracoes?secao=empresa',
      module: 'configuracoes',
      minutes: 1,
    },
    {
      key: 'usuarios',
      title: 'Convidar a equipe',
      text: 'Convide os atendentes e vendedores e defina o perfil de cada um.',
      done: s.users > 1,
      to: '/configuracoes?secao=usuarios',
      module: 'usuarios',
      minutes: 2,
    },
    {
      key: 'whatsapp',
      title: 'Conectar o WhatsApp',
      text: s.whatsappNumbers && !s.whatsappConnected ? 'O número está cadastrado, falta ler o QR Code no celular.' : 'Cadastre o número de atendimento e leia o QR Code no celular.',
      done: s.whatsappConnected > 0,
      to: '/configuracoes?secao=whatsapp-numeros',
      module: 'whatsapp',
      minutes: 2,
    },
    {
      key: 'contatos',
      title: 'Importar os contatos',
      text: 'Traga uma planilha (CSV ou Google Planilhas) de clientes e leads, ou a agenda do WhatsApp.',
      done: s.contacts > 0,
      to: '/leads/importar',
      module: 'leads',
      minutes: 2,
    },
    {
      key: 'formulario',
      title: 'Criar o primeiro formulário',
      text: s.forms ? 'Formulário criado. Revise os textos e copie o código para o site.' : 'Comece pelo modelo do seu ramo e coloque no site para receber os contatos.',
      done: s.forms > 0,
      to: '/captura',
      module: 'captura',
      minutes: 1,
    },
    {
      key: 'rastreamento',
      title: 'Ligar o rastreamento do site',
      text: s.trackingEnabled && !s.trackingVisits ? 'Ligado. Cole o código no site para as visitas e os formulários aparecerem.' : 'Mostra as visitas do site na ficha do lead e faz os formulários e pop-ups aparecerem.',
      done: s.trackingEnabled,
      to: '/configuracoes?secao=rastreamento',
      module: 'configuracoes',
      minutes: 1,
    },
  ]
  return allowed ? steps.filter((st) => allowed.has(st.module)) : steps
}
