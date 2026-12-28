import { BadRequestException, ForbiddenException, Injectable } from '@nestjs/common'
import type { Prisma } from '../generated/prisma/client'
import { AuditService } from '../audit/audit.service'
import type { RequestCtx } from '../common/decorators'
import type { AuthUser } from '../common/types'
import { TenantService } from '../prisma/prisma.module'
import { PrismaService } from '../prisma/prisma.service'
import { DEFAULT_TRACKING } from '../rastreamento/rastreamento.service'
import { SettingsService } from '../settings/settings.service'
import { isRamo, onboardingSteps, planCount, RAMO_KEY, ramoLabel, ramoPlan, RAMOS } from './modelos-ramo'
import { ONBOARDING_KEY } from './painel'
import { allowedModules } from './sistemas'

interface RamoSaved {
  ramo?: string | null
  appliedAt?: string
}

/**
 * Cadastro guiado da empresa nova (cartão na tela inicial do administrador): ramo, marca, equipe, WhatsApp, contatos,
 * primeiro formulário e rastreamento do site. Cada passo é conferido pelos dados da empresa; o cartão some quando tudo
 * está feito ou quando o administrador dispensa. A empresa dona da plataforma não vê.
 */
@Injectable()
export class PrimeirosPassosService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly settings: SettingsService,
    private readonly tenants: TenantService,
    private readonly audit: AuditService,
  ) {}

  private async allowed(tenantId: string) {
    return allowedModules(await this.tenants.info(tenantId))
  }

  async view(user: AuthUser) {
    const T = user.tenantId
    const info = await this.tenants.info(T)
    // Só quem administra a empresa monta o básico (perfil de sistema).
    if (!user.role.isSystem || info.isPlatform) return { show: false, steps: [], done: 0, total: 0, minutesLeft: 0, ramo: null, ramos: RAMOS }
    const saved = await this.settings.get<{ dismissed?: boolean }>(T, ONBOARDING_KEY, {})
    const [ramo, branding, tracking, whatsappConnected, whatsappNumbers, users, agenda, leads, forms, trackingVisits] = await Promise.all([
      this.settings.get<RamoSaved>(T, RAMO_KEY, {}),
      this.settings.branding(T),
      this.settings.get(T, 'tracking', DEFAULT_TRACKING),
      this.prisma.whatsappNumber.count({ where: { tenantId: T, deletedAt: null, status: 'CONECTADO' } }),
      this.prisma.whatsappNumber.count({ where: { tenantId: T, deletedAt: null } }),
      this.prisma.user.count({ where: { tenantId: T, deletedAt: null, active: true } }),
      this.prisma.whatsappContact.count({ where: { tenantId: T } }),
      this.prisma.lead.count({ where: { tenantId: T, deletedAt: null } }),
      this.prisma.captureForm.count({ where: { tenantId: T } }),
      this.prisma.siteVisitor.count({ where: { tenantId: T }, take: 1 }),
    ])
    const steps = onboardingSteps(
      { ramo: isRamo(ramo.ramo) ? ramo.ramo : null, logo: !!branding.logoFileId, users, whatsappConnected, whatsappNumbers, contacts: agenda + leads, forms, trackingEnabled: !!tracking.enabled, trackingVisits },
      allowedModules(info),
    )
    const done = steps.filter((s) => s.done).length
    return {
      show: !saved.dismissed && done < steps.length,
      steps,
      done,
      total: steps.length,
      minutesLeft: steps.filter((s) => !s.done).reduce((n, s) => n + s.minutes, 0),
      ramo: isRamo(ramo.ramo) ? ramo.ramo : null,
      ramos: RAMOS,
    }
  }

  async dismiss(user: AuthUser) {
    if (!user.role.isSystem) return { ok: false }
    await this.settings.set(user.tenantId, ONBOARDING_KEY, { dismissed: true })
    return { ok: true }
  }

  /** Ramo escolhido (qualquer usuário: a galeria de modelos de e-mail mostra primeiro os do ramo). */
  async ramo(user: AuthUser) {
    const r = await this.settings.get<RamoSaved>(user.tenantId, RAMO_KEY, {})
    return { ramo: isRamo(r.ramo) ? r.ramo : null }
  }

  /** O que aplicar o ramo vai criar (sem gravar nada), para mostrar antes de confirmar. */
  async preview(user: AuthUser, ramo: string) {
    if (!user.role.isSystem) throw new ForbiddenException('Só o administrador da empresa escolhe o ramo.')
    if (!isRamo(ramo)) throw new BadRequestException('Ramo inválido.')
    const plan = ramoPlan(ramo, await this.allowed(user.tenantId), await this.existing(user.tenantId))
    return { ramo, label: ramoLabel(ramo), count: planCount(plan), plan: { customerTypes: plan.customerTypes, lostReasons: plan.lostReasons, quickReplies: plan.quickReplies.map((q) => q.title), form: plan.form?.name ?? null, automation: plan.automation?.name ?? null }, skipped: plan.skipped }
  }

  private async existing(T: string, db: Pick<Prisma.TransactionClient, 'lookupItem' | 'whatsappQuickReply' | 'captureForm' | 'automation'> = this.prisma) {
    const [lookups, replies, forms, automations] = await Promise.all([
      db.lookupItem.findMany({ where: { tenantId: T, type: { in: ['TIPO_CLIENTE', 'MOTIVO_PERDA'] } }, select: { type: true, name: true } }),
      db.whatsappQuickReply.findMany({ where: { tenantId: T, userId: null }, select: { title: true } }),
      db.captureForm.findMany({ where: { tenantId: T }, select: { name: true } }),
      db.automation.findMany({ where: { tenantId: T }, select: { name: true } }),
    ])
    return {
      customerTypes: lookups.filter((l) => l.type === 'TIPO_CLIENTE').map((l) => l.name),
      lostReasons: lookups.filter((l) => l.type === 'MOTIVO_PERDA').map((l) => l.name),
      quickReplies: replies.map((r) => r.title),
      forms: forms.map((f) => f.name),
      automations: automations.map((a) => a.name),
    }
  }

  /**
   * Aplica os modelos do ramo: cria só o que falta (pelo nome) e só nos módulos do plano. Aplicar de novo não duplica e
   * não muda nada do que a empresa já editou ou desativou. A automação entra desligada.
   */
  async applyRamo(user: AuthUser, ramo: string, ctx: RequestCtx) {
    if (!user.role.isSystem) throw new ForbiddenException('Só o administrador da empresa escolhe o ramo.')
    if (!isRamo(ramo)) throw new BadRequestException('Ramo inválido.')
    const T = user.tenantId
    const info = await this.tenants.info(T)
    if (info.isPlatform) throw new BadRequestException('A empresa dona da plataforma não usa os modelos por ramo.')
    // Conferir o que já existe e criar o que falta na mesma transação, com trava por empresa: clique duplo ou nova
    // tentativa espera a primeira terminar e então não acha nada faltando (não duplica formulário, automação nem respostas).
    const plan = await this.prisma.$transaction(async (tx) => {
      await tx.$executeRaw`SELECT pg_advisory_xact_lock(hashtext(${`ramo:${T}`}))`
      const plan = ramoPlan(ramo, allowedModules(info), await this.existing(T, tx))
      const lookups = [...plan.customerTypes.map((name) => ({ tenantId: T, type: 'TIPO_CLIENTE' as const, name })), ...plan.lostReasons.map((name) => ({ tenantId: T, type: 'MOTIVO_PERDA' as const, name }))]
      if (lookups.length) await tx.lookupItem.createMany({ data: lookups, skipDuplicates: true })
      if (plan.quickReplies.length) await tx.whatsappQuickReply.createMany({ data: plan.quickReplies.map((q) => ({ tenantId: T, userId: null, title: q.title, text: q.text })) })
      if (plan.form) {
        const f = plan.form
        await tx.captureForm.create({ data: { tenantId: T, name: f.name, fields: f.fields as unknown as Prisma.InputJsonValue, submitLabel: f.submitLabel, successMessage: f.successMessage, originName: f.originName, tags: f.tags } })
      }
      if (plan.automation) {
        const a = plan.automation
        await tx.automation.create({ data: { tenantId: T, name: a.name, description: a.description, active: false, trigger: a.trigger as unknown as Prisma.InputJsonValue, steps: a.steps as unknown as Prisma.InputJsonValue, exitOnReply: true, createdById: user.id } })
      }
      return plan
    })
    await this.settings.set(T, RAMO_KEY, { ramo, appliedAt: new Date().toISOString() } satisfies RamoSaved)
    const count = planCount(plan)
    await this.audit.byUser(user, ctx, 'primeiros_passos.ramo', 'settings', RAMO_KEY, {
      ramo,
      tiposDeCliente: plan.customerTypes.length,
      motivosDePerda: plan.lostReasons.length,
      respostasRapidas: plan.quickReplies.length,
      formulario: plan.form?.name ?? null,
      automacao: plan.automation?.name ?? null,
    })
    return {
      ok: true,
      ramo,
      count,
      skipped: plan.skipped,
      message: count
        ? `Ramo ${ramoLabel(ramo)} aplicado: ${count} item(ns) criado(s). Troque os textos entre [colchetes] pelos da sua empresa.`
        : `Ramo ${ramoLabel(ramo)} escolhido. Os modelos dele já estavam na empresa (nada foi duplicado).`,
    }
  }
}
