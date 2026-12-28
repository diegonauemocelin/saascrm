import { describe, expect, it } from 'vitest'
import { cleanSteps, cleanTrigger } from '../src/automacoes/fluxo'
import { cleanFields } from '../src/captura/regras'
import { isRamo, onboardingSteps, planCount, RAMO_KEYS, RAMO_MODELS, type RamoExisting, ramoPlan, welcomeFlow, welcomeName } from '../src/plataforma/modelos-ramo'
import { allowedModules, needsTrialSubscription, SYSTEM_KEYS } from '../src/plataforma/sistemas'

const ALL = allowedModules({ isPlatform: false, systems: SYSTEM_KEYS })
const EMPTY: RamoExisting = { customerTypes: [], lostReasons: [], quickReplies: [], forms: [], automations: [] }

describe('modelos por ramo', () => {
  it('todo ramo tem formulário válido, automação válida e textos sem preço inventado', () => {
    for (const key of RAMO_KEYS) {
      expect(isRamo(key)).toBe(true)
      const m = RAMO_MODELS[key as keyof typeof RAMO_MODELS]
      expect('fields' in cleanFields(m.form.fields, [])).toBe(true)
      const flow = welcomeFlow(m)
      expect('trigger' in cleanTrigger(flow.trigger)).toBe(true)
      expect('steps' in cleanSteps(flow.steps)).toBe(true)
      const texts = [...m.quickReplies.map((q) => q.text), m.welcome, m.followUp, m.form.successMessage].join(' ')
      // Valor em reais nunca vem pronto: fica entre colchetes para a empresa preencher.
      expect(texts).not.toMatch(/R\$\s*\d/)
      expect(m.quickReplies.length).toBeGreaterThan(0)
    }
    expect(isRamo('padaria')).toBe(false)
  })

  it('cria tudo na empresa nova com o plano completo', () => {
    const p = ramoPlan('oficina', ALL, EMPTY)
    expect(p.customerTypes).toEqual(RAMO_MODELS.oficina.customerTypes)
    expect(p.form?.name).toBe('Agendar serviço')
    expect(p.automation?.name).toBe(welcomeName('Agendar serviço'))
    expect(p.skipped).toEqual([])
    expect(planCount(p)).toBeGreaterThan(5)
  })

  it('aplicar de novo não duplica nem mexe no que já existe (nome igual, sem diferenciar maiúsculas)', () => {
    const m = RAMO_MODELS.autopecas
    const existing: RamoExisting = {
      customerTypes: m.customerTypes.map((n) => n.toUpperCase()),
      lostReasons: m.lostReasons,
      quickReplies: m.quickReplies.map((q) => q.title),
      forms: [m.form.name],
      automations: [welcomeName(m.form.name)],
    }
    const p = ramoPlan('autopecas', ALL, existing)
    expect(planCount(p)).toBe(0)
    // Só uma parte já existe: entra o resto.
    const partial = ramoPlan('autopecas', ALL, { ...EMPTY, lostReasons: ['Preço'], quickReplies: ['saudação'] })
    expect(partial.lostReasons).not.toContain('Preço')
    expect(partial.quickReplies.map((q) => q.title)).not.toContain('Saudação')
    expect(partial.form).not.toBeNull()
  })

  it('só cria o que o plano libera', () => {
    const basico = allowedModules({ isPlatform: false, systems: [] })
    const p = ramoPlan('varejo', basico, EMPTY)
    expect(p.customerTypes.length).toBeGreaterThan(0)
    expect(p.quickReplies).toEqual([])
    expect(p.form).toBeNull()
    expect(p.automation).toBeNull()
    expect(p.skipped.length).toBe(3)
    // Captura sem automações: formulário sim, automação não.
    const captura = allowedModules({ isPlatform: false, systems: ['captura', 'whatsapp'] })
    const q = ramoPlan('servicos', captura, EMPTY)
    expect(q.form).not.toBeNull()
    expect(q.automation).toBeNull()
  })
})

describe('cadastro guiado', () => {
  const base = { ramo: null, logo: false, users: 1, whatsappConnected: 0, whatsappNumbers: 0, contacts: 0, forms: 0, trackingEnabled: false, trackingVisits: 0 }

  it('passos de módulos fora do plano não aparecem', () => {
    const basico = allowedModules({ isPlatform: false, systems: [] })
    const keys = onboardingSteps(base, basico).map((s) => s.key)
    expect(keys).not.toContain('whatsapp')
    expect(keys).not.toContain('formulario')
    expect(keys).toContain('ramo')
    expect(onboardingSteps(base, ALL).map((s) => s.key)).toEqual(['ramo', 'marca', 'usuarios', 'whatsapp', 'contatos', 'formulario', 'rastreamento'])
  })

  it('todos os passos somam uns 10 minutos', () => {
    const total = onboardingSteps(base, ALL).reduce((n, s) => n + s.minutes, 0)
    expect(total).toBeLessThanOrEqual(10)
  })

  it('rastreamento ligado sem visita pede o código no site', () => {
    const st = onboardingSteps({ ...base, trackingEnabled: true }).find((s) => s.key === 'rastreamento')!
    expect(st.done).toBe(true)
    expect(st.text).toContain('Cole o código')
  })
})

describe('assinatura do teste grátis', () => {
  const t = { status: 'TESTE', isPlatform: false, isDemo: false, asaasSubscriptionId: null, document: '11222333000181', selfSignup: true, trialEndsAt: new Date(Date.now() + 86_400_000) }
  it('tenta de novo só para o cadastro público em teste sem assinatura', () => {
    expect(needsTrialSubscription(t)).toBe(true)
    // Teste vencido (abandonado) ou sem data de fim: nunca cria assinatura nem cobrança.
    expect(needsTrialSubscription({ ...t, trialEndsAt: new Date(Date.now() - 1000) })).toBe(false)
    expect(needsTrialSubscription({ ...t, trialEndsAt: null })).toBe(false)
    expect(needsTrialSubscription({ ...t, selfSignup: false })).toBe(false)
    expect(needsTrialSubscription({ ...t, asaasSubscriptionId: 'sub_1' })).toBe(false)
    expect(needsTrialSubscription({ ...t, status: 'ATIVA' })).toBe(false)
    expect(needsTrialSubscription({ ...t, isDemo: true })).toBe(false)
    expect(needsTrialSubscription({ ...t, document: '123' })).toBe(false)
  })
})
