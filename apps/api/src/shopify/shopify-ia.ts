// Cadastro caprichado para o Shopify com o Gemini: reorganiza título, descrição, linha, código de referência, modelos
// compatíveis, SEO e tags a partir do que está na Magazord. A IA só organiza e traduz o que veio do cadastro: nunca
// inventa aplicação, medida ou código (informação errada vira devolução). Funções puras, testadas em
// test/shopify-ia.spec.ts.

import { createHash } from 'node:crypto'

export type Language = 'pt' | 'es' | 'en'

/**
 * Linha (o "Tipo" no Shopify): a IA escolhe a partir das categorias do produto na loja de origem e já escreve no idioma
 * da loja; aqui só limpa o texto.
 */
export function lineIn(line: string | null, _lang: Language): string | null {
  const v = (line ?? '').replace(/\s+/g, ' ').trim().slice(0, 80)
  return v || null
}

export interface SourceProduct {
  code: string
  name: string
  brand: string | null
  categories: string[]
  attributes: { name: string; value: string }[]
  description: string | null
}

export interface AiProduct {
  title: string
  descriptionHtml: string
  line: string
  oem: string | null
  models: string[]
  seoTitle: string
  seoDescription: string
  tags: string[]
}

const LANG: Record<Language, string> = { pt: 'português do Brasil', es: 'espanhol (América Latina)', en: 'inglês' }

/** Texto puro da descrição da Magazord (sem HTML), para o prompt. */
export function plainText(html: string | null | undefined, max = 4000) {
  return (html ?? '')
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<\/(p|div|li|h\d)>/gi, '\n')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/[ \t]+/g, ' ')
    .replace(/\n\s*\n+/g, '\n')
    .trim()
    .slice(0, max)
}

export function aiPrompt(p: SourceProduct, lang: Language) {
  return `Você é especialista em cadastro de produtos no Shopify. Organize o cadastro abaixo, de uma loja virtual, para a loja no Shopify, escrito em ${LANG[lang]}. O segmento do produto é o das categorias dele.

REGRAS (obrigatórias):
- Use SOMENTE as informações do cadastro abaixo. Não invente aplicação, compatibilidade, medida, material, código ou garantia. Se algo não estiver no cadastro, deixe de fora.
- Não fale de preço, prazo, estoque ou frete.
- Título: o que é o produto + marca + modelo ou variação (se houver) + código de referência (se houver). Sem CAIXA ALTA e sem erros de digitação. Até 120 caracteres.
- Descrição em HTML simples (<p>, <ul>, <li>, <strong>): um parágrafo curto do que é o produto e seções de aplicação/compatibilidade, código de referência e especificações (atributos do cadastro), só as que tiverem dado.
- "line": a linha do produto, curta (1 a 3 palavras), tirada das categorias do cadastro e escrita em ${LANG[lang]}.
- "oem": código original ou de referência que aparece no cadastro, ou null.
- "models": modelos compatíveis citados no cadastro, sem inventar.
- "seoTitle" até 70 caracteres; "seoDescription" até 160 caracteres.
- "tags": até 8 palavras-chave úteis para busca (marca, linha, modelos, código), sem repetir.

CADASTRO:
Código (SKU): ${p.code}
Nome: ${p.name}
Marca: ${p.brand ?? '-'}
Categorias na loja de origem: ${p.categories.join(' > ') || '-'}
Atributos: ${p.attributes.map((a) => `${a.name}: ${a.value}`).join('; ') || '-'}
Descrição atual:
${plainText(p.description) || '-'}

Responda SOMENTE com um JSON: {"title","descriptionHtml","line","oem","models":[],"seoTitle","seoDescription","tags":[]}`
}

const str = (v: unknown, max: number) => (typeof v === 'string' ? v.replace(/\s+/g, ' ').trim().slice(0, max) : '')

/** Lê a resposta da IA; o que vier fora do formato é descartado (fica o cadastro da Magazord). */
export function parseAi(text: string): AiProduct | null {
  const json = /```(?:json)?\s*([\s\S]*?)```/.exec(text)?.[1] ?? text.slice(text.indexOf('{'), text.lastIndexOf('}') + 1)
  let d: Record<string, unknown>
  try {
    d = JSON.parse(json) as Record<string, unknown>
  } catch {
    return null
  }
  const title = str(d.title, 255)
  if (!title) return null
  const line = str(d.line, 80)
  const list = (v: unknown, n: number, max: number) => [...new Set((Array.isArray(v) ? v : []).map((x) => str(x, max)).filter(Boolean))].slice(0, n)
  return {
    title,
    descriptionHtml: typeof d.descriptionHtml === 'string' ? d.descriptionHtml.trim().slice(0, 20_000) : '',
    line,
    oem: str(d.oem, 60) || null,
    models: list(d.models, 20, 40),
    seoTitle: str(d.seoTitle, 70),
    seoDescription: str(d.seoDescription, 160),
    tags: list(d.tags, 8, 40),
  }
}

/**
 * A IA não pode trazer código nem modelo que não esteja no cadastro: OEM e modelos que não aparecem no texto de origem
 * são descartados.
 */
export function keepOnlyKnown(ai: AiProduct, p: SourceProduct): AiProduct {
  const source = `${p.code} ${p.name} ${p.categories.join(' ')} ${p.attributes.map((a) => `${a.name} ${a.value}`).join(' ')} ${plainText(p.description, 20_000)}`.toLowerCase().replace(/[\s\-./]/g, '')
  const known = (v: string) => source.includes(v.toLowerCase().replace(/[\s\-./]/g, ''))
  return { ...ai, oem: ai.oem && known(ai.oem) ? ai.oem : null, models: ai.models.filter(known) }
}

/** Resumo do cadastro de origem + idioma: muda → a IA refaz. */
export function sourceHash(p: SourceProduct, lang: Language) {
  return createHash('sha256').update(JSON.stringify([p, lang])).digest('hex').slice(0, 32)
}
