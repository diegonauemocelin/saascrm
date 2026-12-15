import { createHmac } from 'node:crypto'
import { describe, expect, it } from 'vitest'
import { cartFromShopify, cleanShop, customerFromShopify, gidNum, orderFromShopify, productsFromShopify, shopifyStatus, sinceQuery, tokenValues, validHmac } from '../src/lojas/provedores/shopify'

describe('Shopify (loja virtual)', () => {
  it('endereço da loja e id global', () => {
    expect(cleanShop('https://Minha-Loja.myshopify.com/admin')).toBe('minha-loja.myshopify.com')
    expect(cleanShop('minhaloja')).toBe('minhaloja.myshopify.com')
    expect(cleanShop('minhaloja.com.br')).toBeNull()
    expect(cleanShop('evil.com/x.myshopify.com')).toBeNull()
    expect(gidNum('gid://shopify/Customer/123')).toBe('123')
    expect(sinceQuery('updated_at', new Date('2026-12-01T10:00:00.000Z'))).toBe("updated_at:>'2026-12-01T10:00:00Z'")
  })

  it('confere o hmac da autorização', () => {
    const params = { code: 'abc', shop: 'loja.myshopify.com', state: 'xyz', timestamp: '1700000000', host: 'aG9zdA' }
    const msg = Object.keys(params).sort().map((k) => `${k}=${params[k as keyof typeof params]}`).join('&')
    const hmac = createHmac('sha256', 'segredo').update(msg).digest('hex')
    expect(validHmac({ ...params, hmac }, 'segredo')).toBe(true)
    expect(validHmac({ ...params, hmac }, 'outro')).toBe(false)
    expect(validHmac({ ...params, code: 'mudou', hmac }, 'segredo')).toBe(false)
    expect(validHmac(params, 'segredo')).toBe(false)
  })

  it('token que expira: guarda o vencimento', () => {
    expect(tokenValues({ access_token: 'a', refresh_token: 'r', expires_in: 3600 }, 1000)).toEqual({ accessToken: 'a', refreshToken: 'r', expiresAt: String(1000 + 3_600_000) })
    expect(tokenValues({ access_token: 'a' }).expiresAt).toBe('')
  })

  it('cliente, pedido, checkout e produto', () => {
    const c = customerFromShopify({ id: 'gid://shopify/Customer/7', displayName: 'Ana Souza', createdAt: '2026-11-01T12:00:00Z', defaultEmailAddress: { emailAddress: 'ANA@X.COM' }, defaultPhoneNumber: { phoneNumber: '+5549999990000' }, defaultAddress: { city: 'Chapecó', provinceCode: 'SC' } })!
    expect(c).toMatchObject({ externalId: 'shopify:7', name: 'Ana Souza', email: 'ana@x.com', phone: '+5549999990000', city: 'Chapecó', state: 'SC' })
    expect(shopifyStatus('PAID', null).group).toBe('pago')
    expect(shopifyStatus('PAID', '2026-12-01T00:00:00Z').group).toBe('cancelado')
    expect(shopifyStatus('PENDING', null).group).toBe('pendente')
    expect(shopifyStatus('REFUNDED', null).group).toBe('cancelado')
    const o = orderFromShopify({ id: 'gid://shopify/Order/9', name: '#1001', processedAt: '2026-12-10T15:00:00Z', displayFinancialStatus: 'PAID', paymentGatewayNames: ['shopify_payments'], sourceName: 'web', customer: { id: 'gid://shopify/Customer/7', displayName: 'Ana' }, email: 'ana@x.com', totalPriceSet: { shopMoney: { amount: '150.50' } }, lineItems: { nodes: [{ sku: 'F1', name: 'Filtro', quantity: 2, vendor: 'Marca', originalUnitPriceSet: { shopMoney: { amount: '75.25' } } }] } })!
    expect(o).toMatchObject({ externalId: 'shopify:9', code: '#1001', customerId: 'shopify:7', total: 150.5, statusGroup: 'pago', payment: 'shopify_payments', channel: 'web' })
    expect(o.items).toEqual([{ sku: 'F1', name: 'Filtro', brand: 'Marca', quantity: 2, total: 150.5 }])
    expect(o.customer?.email).toBe('ana@x.com')
    const k = cartFromShopify({ id: 'gid://shopify/AbandonedCheckout/5', createdAt: '2026-12-10T10:00:00Z', abandonedCheckoutUrl: 'https://loja.myshopify.com/123/checkouts/abc/recover', customer: null, shippingAddress: { phone: '+5549988887777', city: 'Maravilha', provinceCode: 'SC' }, totalPriceSet: { shopMoney: { amount: '99.9' } }, lineItems: { nodes: [{ title: 'Camiseta', variantTitle: 'M', quantity: 1, sku: 'C-M', image: { url: 'https://cdn/x.jpg' } }] } })!
    expect(k).toMatchObject({ externalId: 'shopify:5', customerId: null, value: 99.9, abandoned: true, checkoutUrl: 'https://loja.myshopify.com/123/checkouts/abc/recover' })
    expect(k.customer).toMatchObject({ externalId: 'shopify:checkout:5', phone: '+5549988887777' })
    expect(k.items).toEqual([{ code: 'C-M', name: 'Camiseta - M', qty: 1, image: 'https://cdn/x.jpg', url: null }])
    const p = productsFromShopify({ id: 'gid://shopify/Product/1', title: 'Camiseta', status: 'ACTIVE', vendor: 'Marca', onlineStoreUrl: 'https://loja.com/products/camiseta', featuredMedia: { preview: { image: { url: 'https://cdn/c.jpg' } } }, variants: { nodes: [{ id: 'gid://shopify/ProductVariant/11', sku: 'C-P', title: 'P', price: '50.00', compareAtPrice: '70.00', inventoryQuantity: 3 }, { id: 'gid://shopify/ProductVariant/12', sku: null, title: 'M', price: '50.00', compareAtPrice: null, inventoryQuantity: null }] } })
    expect(p).toHaveLength(2)
    expect(p[0]).toMatchObject({ externalId: 'shopify:11', code: 'C-P', name: 'Camiseta - P', price: 50, priceFrom: 70, stock: 3, image: 'https://cdn/c.jpg', active: true })
    expect(p[1]).toMatchObject({ code: '12', stock: null, priceFrom: null })
  })
})
