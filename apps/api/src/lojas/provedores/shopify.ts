/**
 * Shopify, Admin GraphQL API 2026-10. Só leitura (queries). Documentação conferida em 15/12/2026: shopify.dev
 * (authorization-code-grant, offline-access-tokens, queries customers, orders, abandonedCheckouts, products, shop).
 *
 * - OAuth "authorization code" com o aplicativo da SG: https://{loja}.myshopify.com/admin/oauth/authorize?client_id=
 *   &scope=&redirect_uri=&state= → volta com code, hmac, shop, state e timestamp. O hmac (HMAC-SHA256 em hexadecimal
 *   da consulta sem hmac/signature, em ordem alfabética, com o client secret) é conferido antes de trocar o código.
 * - Troca: POST https://{loja}/admin/oauth/access_token (JSON) com expiring=1 → access_token (1 h), refresh_token
 *   (90 dias). Apps criados a partir de 01/12/2026 precisam de tokens que expiram; o CRM renova antes de vencer
 *   (grant_type=refresh_token, form) e guarda o par novo.
 * - GraphQL: POST https://{loja}/admin/api/2026-10/graphql.json com X-Shopify-Access-Token; paginação por cursor
 *   (pageInfo.endCursor). Custo por consulta até 1.000 pontos: páginas de 50 e itens de pedido até 20.
 * - Escopos: read_customers, read_orders (pedidos dos últimos 60 dias e checkouts abandonados), read_products.
 *   E-mail, telefone, nome e endereço são dados protegidos: o app da SG precisa ter o acesso aprovado na Shopify.
 */
import { createHmac, timingSafeEqual } from 'node:crypto'
import { ext, email, https, money, num, parseDate, str, type LojaCart, type LojaOrder, type LojaProduct, type OrderGroup } from '../lojas'
import type { CartItem, CustomerData, OrderLine } from '../../integracoes/magazord'
import type { LojaAdapter, LojaCtx, Page } from './tipos'
import { arr, httpError, obj, parseJson } from './comum'

const KEY = 'shopify' as const
const API_VERSION = '2026-10'
const SCOPES = 'read_customers,read_orders,read_products'
const PER_PAGE = 50

// ---------- Regras puras ----------

/** "Loja.myshopify.com", "https://loja.myshopify.com/admin", "loja" → "loja.myshopify.com"; outro endereço → null. */
export function cleanShop(input: unknown): string | null {
  const v = String(input ?? '')
    .trim()
    .toLowerCase()
    .replace(/^https?:\/\//, '')
    .split(/[/?#]/)[0]!
  if (!v) return null
  const full = v.includes('.') ? v : `${v}.myshopify.com`
  return /^[a-z0-9][a-z0-9-]*\.myshopify\.com$/.test(full) && full.length <= 100 ? full : null
}

/** Confere o hmac da volta da autorização (hexadecimal, consulta em ordem alfabética sem hmac e signature). */
export function validHmac(params: Record<string, string>, secret: string): boolean {
  const given = (params.hmac ?? '').toLowerCase()
  if (!/^[0-9a-f]{64}$/.test(given) || !secret) return false
  const message = Object.keys(params)
    .filter((k) => k !== 'hmac' && k !== 'signature')
    .sort()
    .map((k) => `${k}=${params[k]}`)
    .join('&')
  const local = createHmac('sha256', secret).update(message).digest('hex')
  return timingSafeEqual(Buffer.from(local), Buffer.from(given))
}

/** Número do id global ("gid://shopify/Customer/123" → "123"). */
export const gidNum = (v: unknown) => {
  const m = /\/(\d+)$/.exec(String(v ?? ''))
  return m ? m[1]! : null
}

const amount = (bag: unknown) => money(obj(obj(bag).shopMoney).amount)

export function customerFromShopify(c: Record<string, unknown>): CustomerData | null {
  const id = gidNum(c?.id)
  if (!id) return null
  const addr = obj(c.defaultAddress)
  const name = str(c.displayName, 160) ?? (str([c.firstName, c.lastName].filter(Boolean).join(' '), 160) || null)
  return {
    externalId: ext(KEY, id),
    name,
    email: email(obj(c.defaultEmailAddress).emailAddress),
    phone: str(obj(c.defaultPhoneNumber).phoneNumber, 40) ?? str(addr.phone, 40),
    company: str(addr.company, 120),
    city: str(addr.city, 80),
    state: str(addr.provinceCode, 80) ?? str(addr.province, 80),
    registeredAt: parseDate(c.createdAt),
  }
}

const FIN_LABEL: Record<string, string> = {
  PAID: 'Pago',
  PENDING: 'Aguardando pagamento',
  AUTHORIZED: 'Pagamento autorizado',
  PARTIALLY_PAID: 'Parcialmente pago',
  PARTIALLY_REFUNDED: 'Parcialmente reembolsado',
  REFUNDED: 'Reembolsado',
  VOIDED: 'Pagamento anulado',
  EXPIRED: 'Pagamento expirado',
}

/** Situação pelo displayFinancialStatus (8 valores da documentação) e cancelledAt. */
export function shopifyStatus(financial: unknown, cancelledAt: unknown): { name: string; group: OrderGroup } {
  if (cancelledAt) return { name: 'Cancelado', group: 'cancelado' }
  const f = String(financial ?? '').toUpperCase()
  const name = FIN_LABEL[f] ?? 'Sem situação'
  if (f === 'PAID' || f === 'PARTIALLY_REFUNDED') return { name, group: 'pago' }
  if (f === 'PENDING' || f === 'AUTHORIZED' || f === 'PARTIALLY_PAID') return { name, group: 'pendente' }
  if (f === 'REFUNDED' || f === 'VOIDED' || f === 'EXPIRED') return { name, group: 'cancelado' }
  return { name, group: 'outro' }
}

export function orderLinesFromShopify(lines: unknown): OrderLine[] {
  const out: OrderLine[] = []
  for (const raw of arr(obj(lines).nodes)) {
    const i = obj(raw)
    const quantity = Math.round(num(i.quantity) ?? 0)
    if (quantity <= 0) continue
    const unit = amount(i.originalUnitPriceSet) ?? 0
    out.push({ sku: str(i.sku, 60), name: str(i.name, 200) ?? 'Produto sem nome', brand: str(i.vendor, 80), quantity, total: Math.round(unit * quantity * 100) / 100 })
  }
  return out
}

export function orderFromShopify(o: Record<string, unknown>): LojaOrder | null {
  const id = gidNum(o?.id)
  if (!id) return null
  const c = obj(o.customer)
  const cid = gidNum(c.id)
  const bill = obj(o.billingAddress)
  const ship = obj(o.shippingAddress)
  const customer = cid
    ? {
        externalId: ext(KEY, cid),
        name: str(c.displayName, 160),
        email: email(obj(c.defaultEmailAddress).emailAddress) ?? email(o.email),
        phone: str(obj(c.defaultPhoneNumber).phoneNumber, 40) ?? str(o.phone, 40) ?? str(bill.phone, 40) ?? str(ship.phone, 40),
        company: null,
        city: str(ship.city, 80) ?? str(bill.city, 80),
        state: str(ship.provinceCode, 80) ?? str(bill.provinceCode, 80),
        registeredAt: null,
      }
    : null
  const st = shopifyStatus(o.displayFinancialStatus, o.cancelledAt)
  const gateways = arr(o.paymentGatewayNames).map((g) => str(g, 40)).filter(Boolean)
  return {
    externalId: ext(KEY, id),
    code: str(o.name, 60) ?? id,
    customerId: cid ? ext(KEY, cid) : null,
    customer,
    orderedAt: parseDate(o.processedAt) ?? parseDate(o.createdAt) ?? new Date(),
    total: amount(o.totalPriceSet) ?? 0,
    statusName: st.name,
    statusGroup: st.group,
    payment: gateways.length ? gateways.join(', ').slice(0, 80) : null,
    channel: str(o.sourceName, 40),
    items: o.lineItems ? orderLinesFromShopify(o.lineItems) : null,
  }
}

export function cartItemsFromShopify(lines: unknown): CartItem[] {
  return arr(obj(lines).nodes)
    .slice(0, 50)
    .map((raw) => {
      const i = obj(raw)
      const code = (str(i.sku, 60) ?? gidNum(obj(i.variant).id) ?? '').slice(0, 60)
      const title = [str(i.title, 120), str(i.variantTitle, 60)].filter((x) => x && x !== 'Default Title').join(' - ')
      return { code, name: title || code || 'Produto', qty: Math.max(1, Math.round(num(i.quantity) ?? 1)), image: https(obj(i.image).url), url: null }
    })
}

/** Checkout abandonado: o contato vem do cliente ligado (o objeto não tem e-mail próprio) ou do telefone dos endereços. */
export function cartFromShopify(k: Record<string, unknown>): LojaCart | null {
  const id = gidNum(k?.id)
  if (!id) return null
  const c = obj(k.customer)
  const cid = gidNum(c.id)
  const bill = obj(k.billingAddress)
  const ship = obj(k.shippingAddress)
  const mail = email(obj(c.defaultEmailAddress).emailAddress)
  const phone = str(obj(c.defaultPhoneNumber).phoneNumber, 40) ?? str(ship.phone, 40) ?? str(bill.phone, 40)
  const customer: CustomerData | null =
    mail || phone
      ? {
          externalId: cid ? ext(KEY, cid) : ext(KEY, `checkout:${id}`),
          name: str(c.displayName, 160),
          email: mail,
          phone,
          company: null,
          city: str(ship.city, 80) ?? str(bill.city, 80),
          state: str(ship.provinceCode, 80) ?? str(bill.provinceCode, 80),
          registeredAt: null,
        }
      : null
  return {
    externalId: ext(KEY, id),
    customerId: cid ? ext(KEY, cid) : null,
    customer,
    items: cartItemsFromShopify(k.lineItems),
    value: amount(k.totalPriceSet),
    startedAt: parseDate(k.createdAt),
    lastActivityAt: parseDate(k.updatedAt) ?? parseDate(k.createdAt),
    checkoutUrl: https(k.abandonedCheckoutUrl),
    abandoned: !k.completedAt,
    orderCode: null,
  }
}

const previewUrl = (media: unknown) => https(obj(obj(obj(media).preview).image).url)

/** Produto: um registro por variante (preço, estoque e SKU ficam na variante). */
export function productsFromShopify(p: Record<string, unknown>): LojaProduct[] {
  const base = str(p?.title, 200)
  if (!gidNum(p?.id) || !base) return []
  const active = String(p.status ?? '').toUpperCase() === 'ACTIVE'
  const image = previewUrl(p.featuredMedia)
  const variants = arr(obj(p.variants).nodes).map(obj)
  return variants
    .map((v): LojaProduct | null => {
      const vid = gidNum(v.id)
      if (!vid) return null
      const vt = str(v.title, 100)
      const name = vt && vt !== 'Default Title' && variants.length > 1 ? `${base} - ${vt}` : base
      const price = money(v.price)
      const from = money(v.compareAtPrice)
      const stock = num(v.inventoryQuantity)
      return {
        externalId: ext(KEY, vid),
        code: (str(v.sku, 60) ?? vid).slice(0, 60),
        name: name.slice(0, 200),
        brand: str(p.vendor, 80),
        price,
        priceFrom: from !== null && price !== null && from > price ? from : null,
        stock: stock === null ? null : Math.trunc(stock),
        image: previewUrl(arr(obj(v.media).nodes)[0]) ?? image,
        url: https(p.onlineStoreUrl),
        active,
      }
    })
    .filter((x): x is LojaProduct => !!x)
}

// ---------- Consultas ----------

const CUSTOMER_FIELDS = 'id displayName firstName lastName createdAt updatedAt defaultEmailAddress { emailAddress } defaultPhoneNumber { phoneNumber } defaultAddress { city province provinceCode company phone }'

export const Q_CUSTOMERS = `query ($first: Int!, $after: String, $q: String) {
  customers(first: $first, after: $after, query: $q, sortKey: UPDATED_AT) {
    pageInfo { hasNextPage endCursor }
    nodes { ${CUSTOMER_FIELDS} }
  }
}`

export const Q_ORDERS = `query ($first: Int!, $after: String, $q: String) {
  orders(first: $first, after: $after, query: $q) {
    pageInfo { hasNextPage endCursor }
    nodes {
      id name createdAt processedAt cancelledAt email phone sourceName paymentGatewayNames displayFinancialStatus
      customer { id displayName defaultEmailAddress { emailAddress } defaultPhoneNumber { phoneNumber } }
      totalPriceSet { shopMoney { amount } }
      billingAddress { city provinceCode phone }
      shippingAddress { city provinceCode phone }
      lineItems(first: 20) { nodes { sku name quantity vendor originalUnitPriceSet { shopMoney { amount } } } }
    }
  }
}`

export const Q_CHECKOUTS = `query ($first: Int!, $after: String, $q: String) {
  abandonedCheckouts(first: $first, after: $after, query: $q, sortKey: CREATED_AT, reverse: true) {
    pageInfo { hasNextPage endCursor }
    nodes {
      id createdAt updatedAt completedAt abandonedCheckoutUrl
      customer { id displayName defaultEmailAddress { emailAddress } defaultPhoneNumber { phoneNumber } }
      billingAddress { city provinceCode phone }
      shippingAddress { city provinceCode phone }
      totalPriceSet { shopMoney { amount } }
      lineItems(first: 20) { nodes { title variantTitle quantity sku variant { id } image { url } } }
    }
  }
}`

export const Q_PRODUCTS = `query ($first: Int!, $after: String) {
  products(first: $first, after: $after) {
    pageInfo { hasNextPage endCursor }
    nodes {
      id title status vendor onlineStoreUrl
      featuredMedia { preview { image { url } } }
      variants(first: 20) { nodes { id sku title price compareAtPrice inventoryQuantity media(first: 1) { nodes { preview { image { url } } } } } }
    }
  }
}`

/** Filtro de data da busca do Shopify. */
export const sinceQuery = (field: string, since: Date) => `${field}:>'${since.toISOString().slice(0, 19)}Z'`

// ---------- Chamadas ----------

function shopOf(ctx: LojaCtx) {
  const shop = cleanShop(ctx.values.shop)
  if (!shop) throw new Error('Shopify: informe o endereço da loja (sualoja.myshopify.com) e salve.')
  return shop
}

/** Token de acesso; renova quando falta menos de 5 minutos para vencer (o par novo é guardado). */
async function token(ctx: LojaCtx): Promise<string> {
  const shop = shopOf(ctx)
  const access = (ctx.values.accessToken ?? '').trim()
  if (!access) throw new Error('Shopify: loja não conectada. Clique em Conectar.')
  const expiresAt = Number(ctx.values.expiresAt ?? '0')
  if (!expiresAt || expiresAt - Date.now() > 5 * 60_000) return access
  const refresh = (ctx.values.refreshToken ?? '').trim()
  const clientId = (ctx.app.clientId ?? '').trim()
  const clientSecret = (ctx.app.clientSecret ?? '').trim()
  if (!refresh || !clientId || !clientSecret) throw new Error('Shopify: o acesso venceu. Clique em Conectar de novo.')
  const r = await ctx.request(`https://${shop}/admin/oauth/access_token`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded', Accept: 'application/json' },
    body: new URLSearchParams({ client_id: clientId, client_secret: clientSecret, grant_type: 'refresh_token', refresh_token: refresh }).toString(),
  })
  const j = obj(parseJson(r.body))
  const next = str(j.access_token, 400)
  if (r.status !== 200 || !next) {
    if (r.status === 401 || r.status === 400) {
      await ctx.save({ accessToken: '', refreshToken: '', expiresAt: '' })
      throw new Error('Shopify: o acesso foi revogado ou venceu. Clique em Conectar de novo.')
    }
    throw httpError('Shopify', r)
  }
  await ctx.save(tokenValues(j))
  return next
}

/** Valores a guardar da resposta de token (access, refresh e quando vence). */
export function tokenValues(j: Record<string, unknown>, now = Date.now()): Record<string, string> {
  const expiresIn = num(j.expires_in)
  return {
    accessToken: str(j.access_token, 400) ?? '',
    refreshToken: str(j.refresh_token, 400) ?? '',
    expiresAt: expiresIn && expiresIn > 0 ? String(now + expiresIn * 1000) : '',
  }
}

async function gql(ctx: LojaCtx, query: string, variables: Record<string, unknown>): Promise<Record<string, unknown>> {
  const shop = shopOf(ctx)
  for (let attempt = 0; ; attempt++) {
    const r = await ctx.request(`https://${shop}/admin/api/${API_VERSION}/graphql.json`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json', 'X-Shopify-Access-Token': await token(ctx) },
      body: JSON.stringify({ query, variables }),
    })
    const j = obj(parseJson(r.body))
    const errors = arr(j.errors).map(obj)
    const throttled = r.status === 429 || errors.some((e) => obj(e.extensions).code === 'THROTTLED')
    if (throttled && attempt < 4) {
      await ctx.sleep(2_000 * (attempt + 1))
      continue
    }
    if (r.status !== 200) throw httpError('Shopify', r)
    if (errors.length) {
      const msg = errors.map((e) => str(e.message, 200)).filter(Boolean).join('; ')
      if (/access denied|protected customer data|not approved/i.test(msg)) throw new Error(`Shopify: o aplicativo não tem acesso a estes dados (${msg.slice(0, 200)}). Confira os escopos e o acesso a dados de clientes no app.`)
      throw new Error(`Shopify: ${msg.slice(0, 300)}`)
    }
    // Perto do limite de pontos: espera o balde encher.
    const t = obj(obj(obj(j.extensions).cost).throttleStatus)
    const left = num(t.currentlyAvailable)
    if (left !== null && left < 300) await ctx.sleep(Math.ceil((300 - left) / Math.max(1, num(t.restoreRate) ?? 50)) * 1000)
    return obj(j.data)
  }
}

/** Cursores das páginas (o serviço pede página 1, 2, 3...; o Shopify pagina por cursor). */
const cursors = new Map<string, string>()

async function page(ctx: LojaCtx, kind: string, query: string, root: string, q: string | null, n: number): Promise<{ rows: Record<string, unknown>[]; more: boolean }> {
  const key = `${shopOf(ctx)}|${kind}|${q ?? ''}`
  const after = n <= 1 ? null : (cursors.get(`${key}|${n}`) ?? null)
  if (n > 1 && !after) return { rows: [], more: false }
  const data = await gql(ctx, query, { first: PER_PAGE, after, ...(q !== null ? { q } : {}) })
  const conn = obj(data[root])
  const info = obj(conn.pageInfo)
  const more = info.hasNextPage === true && typeof info.endCursor === 'string'
  if (more) cursors.set(`${key}|${n + 1}`, info.endCursor as string)
  if (cursors.size > 2000) cursors.clear()
  return { rows: arr(conn.nodes).map(obj), more }
}

export const shopify: LojaAdapter = {
  def: {
    key: KEY,
    name: 'Shopify',
    oauth: true,
    fields: [{ key: 'shop', label: 'Endereço da loja no Shopify', placeholder: 'sualoja.myshopify.com', help: 'O endereço .myshopify.com da loja (aparece em Configurações › Domínios no Shopify).' }],
    appFields: [
      { key: 'clientId', label: 'Client ID', help: 'Do aplicativo da SG no painel de parceiros do Shopify (Dev Dashboard).' },
      { key: 'clientSecret', label: 'Client secret', secret: true },
    ],
    supports: { customers: true, orders: true, carts: true, cartLink: true, products: true },
    howTo:
      'Informe o endereço .myshopify.com da loja, salve e clique em Conectar: você vai para o Shopify, entra com o usuário da loja e autoriza o aplicativo da SG Multiconecta. ' +
      'Depois disso o CRM passa a ler clientes, pedidos (o Shopify libera os últimos 60 dias), checkouts abandonados (com o link para o cliente voltar à compra) e produtos. ' +
      'O CRM só lê dados: nada é alterado na sua loja.',
  },

  authorizeUrl(ctx, redirectUri, state) {
    const shop = shopOf(ctx)
    const clientId = (ctx.app.clientId ?? '').trim()
    if (!clientId) throw new Error('Shopify: o aplicativo da SG não está configurado.')
    const q = new URLSearchParams({ client_id: clientId, scope: SCOPES, redirect_uri: redirectUri, state })
    return `https://${shop}/admin/oauth/authorize?${q}`
  },

  async exchange(ctx, params) {
    const code = (params.code ?? '').trim()
    if (!code) throw new Error('Shopify: a autorização voltou sem o código.')
    const clientId = (ctx.app.clientId ?? '').trim()
    const clientSecret = (ctx.app.clientSecret ?? '').trim()
    if (!clientId || !clientSecret) throw new Error('Shopify: as chaves do aplicativo da SG não estão configuradas.')
    if (!validHmac(params, clientSecret)) throw new Error('Shopify: a resposta da autorização não confere (assinatura inválida). Clique em Conectar de novo.')
    const shop = cleanShop(params.shop)
    if (!shop || shop !== shopOf(ctx)) throw new Error('Shopify: a loja autorizada é diferente da salva na tela.')
    const r = await ctx.request(`https://${shop}/admin/oauth/access_token`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ client_id: clientId, client_secret: clientSecret, code, expiring: '1' }),
    })
    const j = obj(parseJson(r.body))
    if (r.status !== 200 || !str(j.access_token)) throw httpError('Shopify', r)
    const granted = String(j.scope ?? '')
    const missing = SCOPES.split(',').filter((s) => !granted.split(',').some((g) => g.trim() === s || g.trim() === s.replace('read_', 'write_')))
    await ctx.save(tokenValues(j))
    if (missing.length) throw new Error(`Shopify: a loja não liberou ${missing.join(', ')}. Conecte de novo e aceite todos os acessos.`)
  },

  async test(ctx) {
    const d = await gql(ctx, '{ shop { name myshopifyDomain currencyCode } }', {})
    const s = obj(d.shop)
    return `Conectado à loja ${str(s.name) ?? str(s.myshopifyDomain) ?? ''} (Shopify, moeda ${str(s.currencyCode) ?? '-'}).`.replace('loja  (', 'loja (')
  },

  async customers(ctx, since, n): Promise<Page<CustomerData>> {
    const { rows, more } = await page(ctx, 'customers', Q_CUSTOMERS, 'customers', since ? sinceQuery('updated_at', since) : null, n)
    return { items: rows.map(customerFromShopify).filter((c): c is CustomerData => !!c), more }
  },

  /** Sem `since`: o que o Shopify libera (últimos 60 dias com read_orders). */
  async orders(ctx, since, n): Promise<Page<LojaOrder>> {
    const { rows, more } = await page(ctx, 'orders', Q_ORDERS, 'orders', since ? sinceQuery('updated_at', since) : null, n)
    return { items: rows.map(orderFromShopify).filter((o): o is LojaOrder => !!o), more }
  },

  async carts(ctx, since, n): Promise<Page<LojaCart>> {
    const { rows, more } = await page(ctx, 'carts', Q_CHECKOUTS, 'abandonedCheckouts', since ? sinceQuery('updated_at', since) : null, n)
    return { items: rows.map(cartFromShopify).filter((c): c is LojaCart => !!c), more }
  },

  async products(ctx, n): Promise<Page<LojaProduct>> {
    const { rows, more } = await page(ctx, 'products', Q_PRODUCTS, 'products', null, n)
    return { items: rows.flatMap(productsFromShopify), more }
  },
}
