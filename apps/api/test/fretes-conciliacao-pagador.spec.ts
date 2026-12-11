import { describe, expect, it } from 'vitest'
import { payerRoute } from '../src/fretes/conciliacao'

const units = [
  { id: 'norte', cnpj: '11222333000181', city: 'Cidade Norte', state: 'SC', zip: '89000100' },
  { id: 'sul', cnpj: '11222333000262', city: 'Porto Sul', state: 'SC', zip: '88000200' },
]
const base = { senderDoc: '11222333000262', cityIni: 'PORTO SUL', ufIni: 'SC', cityFim: 'CIDADE NORTE', ufFim: 'SC' }

describe('payerRoute (recebido a pagar)', () => {
  it('filial de destino paga: tabela dela, rota até a cidade de origem', () => {
    const r = payerRoute({ ...base, cityIni: 'Porto Sul', tomadorDoc: '11222333000181' }, units)
    expect(r).toMatchObject({ payer: { id: 'norte' }, destZip: '88000200', destCity: 'Porto Sul', destUf: 'SC' })
    expect(payerRoute({ ...base, tomadorDoc: '11222333000181' }, units)?.payer.id).toBe('norte')
  })
  it('quem envia paga (CIF) ou o tomador não é filial: regra normal', () => {
    expect(payerRoute({ ...base, tomadorDoc: '11222333000262' }, units)).toBeNull()
    expect(payerRoute({ ...base, tomadorDoc: '99999999000199' }, units)).toBeNull()
  })
  it('sem CEP da filial de origem: regra normal', () => {
    expect(payerRoute({ ...base, cityIni: 'Porto Sul', tomadorDoc: '11222333000181' }, [units[0]!, { ...units[1]!, zip: null }])).toBeNull()
  })
})
