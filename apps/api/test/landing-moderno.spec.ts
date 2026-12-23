import { describe, expect, it } from 'vitest'
import { cleanBlocks, cleanTheme } from '../src/landing/blocos'
import { TEMPLATES } from '../src/landing/modelos'
import { renderLanding } from '../src/landing/render'

describe('Landing: estilo moderno e modelo aprovado', () => {
  const t = TEMPLATES.find((x) => x.key === 'moderno')!
  // Unidade com coordenadas (no modelo ficam em branco para a empresa preencher).
  const raw = JSON.parse(JSON.stringify(t.blocks)) as Record<string, unknown>[]
  const lojas = raw.find((b) => b.type === 'lojas') as { items: Record<string, string>[] }
  lojas.items[0] = { kind: 'Matriz', name: 'Cidade/SC', address: 'Rua A, 1', lat: '-26.7752695', lng: '-53.2031727' }
  ;(raw[0] as Record<string, string>).image = 'https://exemplo.com.br/maquina.webp'
  const c = cleanBlocks(raw) as { blocks: never }
  const html = renderLanding({
    page: { id: '00000000-0000-0000-0000-000000000000', name: 'Teste', slug: 'teste', theme: cleanTheme(t.theme), blocks: c.blocks, seo: { title: 't', description: '', image: '', noindex: true } },
    variant: 'A',
    brand: { name: 'Empresa', logoUrl: null, companyInfo: '', privacyUrl: null },
    forms: {},
    whatsapps: {},
    tracking: { ga4: null, pixel: null, ads: null, crmScript: null, cookieText: '' },
    url: 'https://lp.exemplo.com.br/teste',
  })

  it('modelo com os blocos novos válidos e o tema moderno', () => {
    expect('blocks' in c).toBe(true)
    expect(cleanTheme(t.theme).style).toBe('moderno')
    expect(cleanTheme({}).style).toBe('padrao')
  })

  it('topo em caixa com destaque, linhas com fotos, cartaz e lojas com mapa e como chegar', () => {
    expect(html).toContain('class="hbox"')
    expect(html).toContain('<span class="hl">destaque</span>')
    expect(html).toContain('class="bx foto x1"')
    expect(html).toContain('class="cartaz"')
    expect(html).toContain('https://maps.google.com/maps?q=-26.7752695,-53.2031727&amp;z=16&amp;t=k&amp;output=embed')
    expect(html).toContain('destination=-26.7752695,-53.2031727')
    expect(html).toContain('Pedir orçamento')
    // Sem coordenadas (a preencher): aparece na lista, sem pino.
    expect(html).toMatch(/data-name="\[Cidade\/UF\]"/)
    expect(html).not.toContain('<script>')
  })
})
