import { BadRequestException, Injectable, Logger, type OnApplicationBootstrap, type OnModuleDestroy, NotFoundException, ServiceUnavailableException, UnauthorizedException } from '@nestjs/common'
import { timingSafeEqual } from 'node:crypto'
import { AuditService } from '../audit/audit.service'
import { passwordProblems } from '../auth/password'
import type { RequestCtx } from '../common/decorators'
import type { AuthUser } from '../common/types'
import { env } from '../config/env'
import { TenantService } from '../prisma/prisma.module'
import { PrismaService } from '../prisma/prisma.service'
import { MailService } from '../settings/mail.service'
import { SettingsService } from '../settings/settings.service'
import { AsaasClient, type AsaasPayment, brDate, isPaid, paidUntilAfter, paymentStatus } from './asaas'
import { PlataformaService } from './plataforma.service'
import { avulsoTotal, chosenSystems, cleanSlug, isComplete, needsTrialSubscription, STATUS_LABEL, SYSTEMS, type TenantStatus, validDocument } from './sistemas'

export interface SignupInput {
  company: string
  slug: string
  /** Kit ou completo (um plano) ou, sem plano, os sistemas avulsos escolhidos. */
  planId?: string | null
  systems?: string[]
  document: string
  adminName: string
  email: string
  phone?: string
  password: string
}

/**
 * Cobrança das mensalidades pelo Asaas: cadastro pelo próprio cliente, assinatura mensal (Pix, boleto ou cartão), avisos
 * de pagamento (webhook) que liberam o acesso, e a tela da assinatura para a empresa.
 */
@Injectable()
export class CobrancaService implements OnApplicationBootstrap, OnModuleDestroy {
  private readonly logger = new Logger(CobrancaService.name)
  private timer: NodeJS.Timeout | null = null
  private firstRun: NodeJS.Timeout | null = null
  private retrying = false

  constructor(
    private readonly prisma: PrismaService,
    private readonly tenants: TenantService,
    private readonly audit: AuditService,
    private readonly plataforma: PlataformaService,
    private readonly mail: MailService,
    private readonly settings: SettingsService,
  ) {}

  onApplicationBootstrap() {
    this.timer = setInterval(() => void this.retryTrialSubscriptions(), 3_600_000)
    this.timer.unref()
    this.firstRun = setTimeout(() => void this.retryTrialSubscriptions(), 120_000)
    this.firstRun.unref()
  }

  onModuleDestroy() {
    if (this.timer) clearInterval(this.timer)
    if (this.firstRun) clearTimeout(this.firstRun)
  }

  /**
   * Venda sem atendimento: quem se cadastrou sozinho em teste grátis precisa da assinatura no Asaas para a cobrança sair
   * sozinha no fim do teste. Se o Asaas falhou no cadastro, tenta de novo a cada hora, só para empresas do cadastro
   * público (as criadas pela plataforma seguem com a cobrança combinada por ela), com mensalidade acima de zero e com o
   * teste ainda correndo: teste já vencido e abandonado nunca ganha assinatura nem cobrança.
   */
  async retryTrialSubscriptions() {
    if (!this.client() || this.retrying) return
    this.retrying = true
    try {
      const signups = await this.prisma.auditLog.findMany({
        where: { action: 'plataforma.cadastro', entity: 'tenant', entityId: { not: null } },
        select: { entityId: true },
        distinct: ['entityId'],
      })
      const ids = signups.map((a) => a.entityId).filter((id): id is string => !!id)
      if (!ids.length) return
      const rows = await this.prisma.tenant.findMany({
        where: { id: { in: ids }, status: 'TESTE', isPlatform: false, isDemo: false, asaasSubscriptionId: null, document: { not: null }, trialEndsAt: { gt: new Date() } },
        select: { id: true, name: true, status: true, isPlatform: true, isDemo: true, asaasSubscriptionId: true, document: true, trialEndsAt: true, extraSystems: true, plan: { select: { name: true, priceCents: true } } },
        orderBy: { createdAt: 'desc' },
        take: 50,
      })
      for (const t of rows) {
        if (!needsTrialSubscription({ ...t, selfSignup: true })) continue
        try {
          if ((await this.monthly(t)).cents <= 0) continue
          await this.ensureSubscription(t.id)
          this.logger.log(`Assinatura no Asaas criada para ${t.name} (teste grátis do cadastro).`)
        } catch (err) {
          this.logger.warn(`Assinatura de ${t.name} ainda não criada no Asaas: ${(err as Error).message}`)
        }
      }
    } catch (err) {
      this.logger.warn(`Revisão das assinaturas em teste: ${(err as Error).message}`)
    } finally {
      this.retrying = false
    }
  }

  private client() {
    if (!env.asaasApiKey) return null
    return new AsaasClient(env.asaasApiKey, env.asaasSandbox, fetch, env.asaasUrl)
  }

  // ---------- Cadastro ----------

  /**
   * "Esqueci o endereço da minha empresa": manda para o e-mail os links de login das empresas em que ele é usuário
   * ativo. A resposta é sempre a mesma (não revela se o e-mail tem cadastro).
   */
  async remindCompanies(rawEmail: string) {
    const message = 'Se este e-mail tiver cadastro, enviamos para ele o endereço de acesso da sua empresa. Confira também a caixa de spam.'
    const email = rawEmail.trim().toLowerCase()
    const platformId = (await this.prisma.tenant.findFirst({ where: { isPlatform: true }, select: { id: true } }))?.id
    if (!platformId || !/^\S+@\S+\.\S+$/.test(email)) return { ok: true, message }
    const users = await this.prisma.user.findMany({
      where: { email: { equals: email, mode: 'insensitive' }, active: true, tenant: { isPlatform: false, status: { not: 'CANCELADA' } } },
      select: { name: true, tenantId: true, tenant: { select: { name: true } } },
      take: 20,
    })
    if (!users.length) return { ok: true, message }
    const links = await Promise.all(users.map(async (u) => ({ name: u.tenant.name, url: `${await this.tenants.url(u.tenantId)}/login` })))
    const branding = await this.settings.branding(platformId)
    const title = `Endereço de acesso - ${branding.appName}`
    const body = links.length === 1 ? `O endereço de acesso da ${links[0]!.name} é ${links[0]!.url}` : `Você tem acesso a estas empresas: ${links.map((l) => `${l.name}: ${l.url}`).join(' · ')}`
    try {
      await this.mail.send(platformId, {
        to: email,
        subject: title,
        text: `Olá, ${users[0]!.name}.\n\n${links.map((l) => `${l.name}: ${l.url}`).join('\n')}\n\nGuarde este endereço nos favoritos.`,
        html: this.mail.simpleTemplate(branding, {
          title,
          greeting: `Olá, ${users[0]!.name}.`,
          body,
          buttonLabel: links.length === 1 ? 'Entrar' : undefined,
          buttonUrl: links.length === 1 ? links[0]!.url : undefined,
          footnote: 'Guarde este endereço nos favoritos. Se não foi você que pediu, ignore este e-mail.',
        }),
      })
    } catch (err) {
      this.logger.error(`Falha ao enviar o endereço de acesso: ${(err as Error).message}`)
    }
    return { ok: true, message }
  }

  /** Planos que aparecem na página de cadastro. */
  /**
   * O que o cadastro e o site oferecem: os kits (planos públicos; o que tem todos os sistemas é o "completo") e, quando
   * ligada, a venda de sistemas avulsos. Os valores só vão juntos quando a plataforma decidiu mostrar os preços; senão,
   * sob consulta.
   */
  async publicOffer() {
    const sale = await this.plataforma.sale()
    const rows = await this.prisma.plan.findMany({ where: { active: true, public: true }, orderBy: [{ sortOrder: 'asc' }, { priceCents: 'asc' }] })
    const price = (cents: number) => (sale.showPrices ? { priceCents: cents } : {})
    return {
      showPrices: sale.showPrices,
      /** Todos os sistemas (os sob consulta ficam de fora): o site mostra o que cada plano inclui e o que não. */
      allSystems: SYSTEMS.filter((s) => !('onRequest' in s && s.onRequest)).map((s) => s.label),
      plans: rows.map((p) => ({
        id: p.id,
        name: p.name,
        description: p.description,
        maxUsers: p.maxUsers,
        maxWhatsapp: p.maxWhatsapp,
        trialDays: p.trialDays,
        complete: isComplete(p.systems),
        systems: SYSTEMS.filter((s) => p.systems.includes(s.key)).map((s) => s.label),
        ...price(p.priceCents),
      })),
      avulso: sale.avulso && sale.sellable.length
        ? {
            maxUsers: sale.maxUsers,
            maxWhatsapp: sale.maxWhatsapp,
            trialDays: sale.trialDays,
            systems: SYSTEMS.filter((s) => sale.sellable.includes(s.key)).map((s) => ({ key: s.key, label: s.label, ...price(sale.prices[s.key] ?? 0) })),
          }
        : null,
    }
  }

  /** Mensalidade da empresa: o valor do plano (kit ou completo) ou a soma dos sistemas avulsos. */
  private async monthly(t: { name: string; plan: { name: string; priceCents: number } | null; extraSystems: string[] }) {
    if (t.plan) return { cents: t.plan.priceCents, description: `Plano ${t.plan.name} — ${t.name}`, label: t.plan.name }
    const sale = await this.plataforma.sale()
    const labels = SYSTEMS.filter((s) => t.extraSystems.includes(s.key)).map((s) => s.label.replace(/ \(.*\)$/, ''))
    return { cents: avulsoTotal(t.extraSystems, sale), description: `Sistemas: ${labels.join(', ')} — ${t.name}`.slice(0, 500), label: 'Sistemas avulsos' }
  }

  async slugAvailable(input: string) {
    const slug = cleanSlug(input)
    if (!slug) return { slug: null, available: false, url: null }
    const used = await this.prisma.tenant.findUnique({ where: { slug }, select: { id: true } })
    return { slug, available: !used, url: env.platformDomain ? `https://${slug}.${env.platformDomain}` : null }
  }

  /**
   * Cadastro pelo próprio cliente: cria a empresa (em teste, quando o plano tem teste; senão aguardando o pagamento),
   * o administrador com a senha escolhida e a assinatura no Asaas. Sem teste, o acesso só libera com o pagamento.
   */
  async signup(d: SignupInput, ctx: RequestCtx) {
    const plan = d.planId ? await this.prisma.plan.findFirst({ where: { id: d.planId, active: true, public: true } }) : null
    const sale = await this.plataforma.sale()
    const systems = plan ? [] : chosenSystems(d.systems, sale)
    if (d.planId && !plan) throw new BadRequestException('Plano não encontrado. Escolha outro.')
    if (!plan && (!sale.avulso || !systems.length)) throw new BadRequestException('Escolha um kit, o completo ou pelo menos um sistema.')
    const trialDays = plan ? plan.trialDays : sale.trialDays
    const cents = plan ? plan.priceCents : avulsoTotal(systems, sale)
    if (!validDocument(d.document)) throw new BadRequestException('CPF ou CNPJ inválido.')
    const problem = passwordProblems(d.password, d.email)
    if (problem) throw new BadRequestException(problem)
    if (cents > 0 && !this.client()) throw new ServiceUnavailableException('O cadastro está temporariamente indisponível (cobrança não configurada). Fale com a SG Multiconecta.')
    const r = await this.plataforma.createCompany(
      null,
      { name: d.company, slug: d.slug, planId: plan?.id ?? null, ...(plan ? {} : { extraSystems: systems, extraUsers: sale.maxUsers, extraWhatsapp: sale.maxWhatsapp }), start: trialDays ? 'TESTE' : 'AGUARDANDO_PAGAMENTO', trialDays: trialDays || undefined, adminName: d.adminName, adminEmail: d.email, document: d.document, contactName: d.adminName, contactEmail: d.email, contactPhone: d.phone ?? null, password: d.password },
      ctx,
    )
    let payUrl: string | null = null
    let billingError: string | null = null
    try {
      payUrl = (await this.ensureSubscription(r.id)).payUrl
    } catch (err) {
      billingError = (err as Error).message
      this.logger.warn(`Cadastro de ${d.company}: assinatura no Asaas não criada: ${billingError}`)
    }
    return {
      url: r.url,
      trialDays,
      payUrl,
      message: trialDays
        ? `Pronto! Seu teste grátis de ${trialDays} dias começou. Entre em ${r.url} com o seu e-mail e a senha que você criou.${cents > 0 && !billingError ? ' A primeira mensalidade vence no fim do teste; o link de pagamento fica em Assinatura, dentro do sistema.' : ''}`
        : billingError
          ? `Empresa cadastrada. A cobrança da primeira mensalidade não foi gerada agora (${billingError}); a SG Multiconecta vai entrar em contato.`
          : 'Empresa cadastrada. Pague a primeira mensalidade para liberar o acesso: assim que o pagamento for confirmado, você já pode entrar.',
    }
  }

  // ---------- Assinatura no Asaas ----------

  /**
   * Garante a assinatura mensal no Asaas (cria o cliente e a assinatura quando faltam). O primeiro vencimento é o fim do
   * teste, ou hoje (sem teste). Devolve o link da fatura em aberto.
   */
  async ensureSubscription(tenantId: string): Promise<{ payUrl: string | null }> {
    const asaas = this.client()
    if (!asaas) throw new BadRequestException('Cobrança não configurada: informe ASAAS_API_KEY no servidor.')
    const t = await this.prisma.tenant.findUniqueOrThrow({ where: { id: tenantId }, include: { plan: true } })
    if (t.isPlatform) throw new BadRequestException('A empresa dona da plataforma não paga mensalidade.')
    if (t.isDemo) throw new BadRequestException('Empresa de demonstração não tem cobrança.')
    const m = await this.monthly(t)
    if (m.cents <= 0) throw new BadRequestException('A empresa precisa de um plano ou de sistemas com valor para gerar a cobrança.')
    if (!t.document || !validDocument(t.document)) throw new BadRequestException('Informe o CPF ou CNPJ da empresa (obrigatório para cobrar no Asaas).')
    let customer = t.asaasCustomerId
    if (!customer) {
      customer = (await asaas.createCustomer({ name: t.name, cpfCnpj: t.document, email: t.contactEmail ?? '', mobilePhone: t.contactPhone, externalReference: t.id })).id
      await this.prisma.tenant.update({ where: { id: t.id }, data: { asaasCustomerId: customer } })
    }
    if (!t.asaasSubscriptionId) {
      const first = t.status === 'TESTE' && t.trialEndsAt && t.trialEndsAt.getTime() > Date.now() ? brDate(t.trialEndsAt) : brDate(Date.now())
      const sub = await asaas.createSubscription({ customer, value: m.cents / 100, nextDueDate: first, description: m.description, externalReference: t.id })
      await this.prisma.tenant.update({ where: { id: t.id }, data: { asaasSubscriptionId: sub.id } })
      await this.audit.log({ tenantId: t.id, action: 'plataforma.assinatura_criada', entity: 'tenant', entityId: t.id, data: { plano: m.label, valor: m.cents / 100, primeiroVencimento: first } })
      t.asaasSubscriptionId = sub.id
    }
    await this.syncPayments(t.id)
    return { payUrl: await this.openInvoice(t.id) }
  }

  /** Copia as cobranças da assinatura (para a tela e para o histórico). */
  async syncPayments(tenantId: string) {
    const asaas = this.client()
    const t = await this.prisma.tenant.findUnique({ where: { id: tenantId }, select: { asaasSubscriptionId: true } })
    if (!asaas || !t?.asaasSubscriptionId) return
    for (const p of await asaas.subscriptionPayments(t.asaasSubscriptionId)) await this.savePayment(tenantId, p)
  }

  private async savePayment(tenantId: string, p: AsaasPayment) {
    const paid = p.clientPaymentDate ?? p.paymentDate ?? p.confirmedDate ?? null
    const data = { valueCents: Math.round(p.value * 100), status: paymentStatus(p.status), billingType: p.billingType ?? null, dueDate: new Date(`${p.dueDate}T12:00:00-03:00`), paidAt: paid ? new Date(`${paid.slice(0, 10)}T12:00:00-03:00`) : null, invoiceUrl: p.invoiceUrl ?? null }
    await this.prisma.tenantPayment.upsert({ where: { asaasPaymentId: p.id }, create: { tenantId, asaasPaymentId: p.id, ...data }, update: data })
  }

  /** Fatura mais antiga em aberto (vencida ou a vencer), para o botão "Pagar". */
  private async openInvoice(tenantId: string) {
    const p = await this.prisma.tenantPayment.findFirst({ where: { tenantId, status: { in: ['PENDENTE', 'VENCIDA'] }, invoiceUrl: { not: null } }, orderBy: { dueDate: 'asc' } })
    return p?.invoiceUrl ?? null
  }

  /** Troca de plano ou de sistemas avulsos: o valor da assinatura acompanha (inclusive as cobranças ainda não pagas). */
  async planChanged(tenantId: string) {
    const asaas = this.client()
    const t = await this.prisma.tenant.findUnique({ where: { id: tenantId }, include: { plan: true } })
    if (!asaas || !t?.asaasSubscriptionId) return
    const m = await this.monthly(t)
    if (m.cents <= 0) return
    await asaas.updateSubscription(t.asaasSubscriptionId, { value: m.cents / 100, description: m.description })
  }

  /** Cancelada na plataforma: a assinatura no Asaas para de cobrar. */
  async canceled(tenantId: string) {
    const asaas = this.client()
    const t = await this.prisma.tenant.findUnique({ where: { id: tenantId }, select: { asaasSubscriptionId: true } })
    if (!asaas || !t?.asaasSubscriptionId) return
    await asaas.cancelSubscription(t.asaasSubscriptionId)
    await this.prisma.tenant.update({ where: { id: tenantId }, data: { asaasSubscriptionId: null } })
  }

  // ---------- Avisos do Asaas (webhook) ----------

  /**
   * Evento de cobrança do Asaas. O token configurado no Asaas vem no cabeçalho asaas-access-token. Pagamento confirmado
   * libera o acesso na hora (ativa, com o "pago até" no próximo vencimento).
   */
  async webhook(token: string | undefined, body: unknown) {
    const expected = env.asaasWebhookToken
    if (!expected || !token || token.length !== expected.length || !timingSafeEqual(Buffer.from(token), Buffer.from(expected))) throw new UnauthorizedException()
    const event = String((body as { event?: unknown })?.event ?? '')
    const p = (body as { payment?: AsaasPayment })?.payment
    if (!event.startsWith('PAYMENT_') || !p?.id) return { ok: true }
    const t = await this.prisma.tenant.findFirst({
      where: { OR: [...(p.subscription ? [{ asaasSubscriptionId: p.subscription }] : []), { asaasCustomerId: p.customer }, ...(p.externalReference ? [{ id: /^[0-9a-f-]{36}$/.test(p.externalReference) ? p.externalReference : '00000000-0000-0000-0000-000000000000' }] : [])] },
    })
    if (!t) {
      this.logger.warn(`Asaas: cobrança ${p.id} sem empresa conhecida (${event}).`)
      return { ok: true }
    }
    await this.savePayment(t.id, p)
    if (isPaid(p.status) && !t.isPlatform && t.status !== 'CANCELADA') {
      const paidUntil = paidUntilAfter(p.dueDate, t.paidUntil)
      await this.prisma.tenant.update({ where: { id: t.id }, data: { status: 'ATIVA', paidUntil, suspendedAt: null, trialEndsAt: null } })
      this.tenants.forget(t.id)
      await this.audit.log({ tenantId: t.id, action: 'plataforma.pagamento_confirmado', entity: 'tenant', entityId: t.id, data: { cobranca: p.id, valor: p.value, vencimento: p.dueDate, pagoAte: paidUntil.toISOString(), antes: t.status } })
    } else if (event === 'PAYMENT_OVERDUE') {
      await this.audit.log({ tenantId: t.id, action: 'plataforma.pagamento_vencido', entity: 'tenant', entityId: t.id, data: { cobranca: p.id, valor: p.value, vencimento: p.dueDate } })
    }
    return { ok: true }
  }

  // ---------- Tela da assinatura (empresa cliente) ----------

  async billing(user: AuthUser) {
    const t = await this.prisma.tenant.findUniqueOrThrow({ where: { id: user.tenantId }, include: { plan: true } })
    if (t.asaasSubscriptionId) await this.syncPayments(t.id).catch(() => undefined)
    const m = await this.monthly(t)
    const payments = await this.prisma.tenantPayment.findMany({ where: { tenantId: t.id }, orderBy: { dueDate: 'desc' }, take: 24, select: { id: true, valueCents: true, status: true, billingType: true, dueDate: true, paidAt: true, invoiceUrl: true } })
    return {
      company: t.name,
      status: t.status,
      statusLabel: STATUS_LABEL[t.status as TenantStatus] ?? t.status,
      plan: t.plan || t.extraSystems.length
        ? {
            name: m.label,
            priceCents: m.cents,
            maxUsers: (t.plan?.maxUsers ?? 0) + t.extraUsers,
            maxWhatsapp: (t.plan?.maxWhatsapp ?? 0) + t.extraWhatsapp,
            systems: SYSTEMS.filter((s) => (t.plan?.systems ?? []).includes(s.key) || t.extraSystems.includes(s.key)).map((s) => s.label),
          }
        : null,
      trialEndsAt: t.trialEndsAt,
      paidUntil: t.paidUntil,
      payUrl: await this.openInvoice(t.id),
      hasSubscription: !!t.asaasSubscriptionId,
      payments,
    }
  }

  /** Empresa sem assinatura no Asaas (ex.: cadastrada pela plataforma) gera a cobrança pela tela de bloqueio. */
  async payNow(user: AuthUser, ctx: RequestCtx) {
    const r = await this.ensureSubscription(user.tenantId)
    await this.audit.byUser(user, ctx, 'plataforma.cobranca_gerada', 'tenant', user.tenantId)
    if (!r.payUrl) throw new NotFoundException('Nenhuma fatura em aberto agora.')
    return r
  }
}
