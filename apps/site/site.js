// Site de apresentação: menu (também no celular), abas, galeria e mapa de integrações; planos (sem preço), contato e links vindos do painel da plataforma.
document.documentElement.classList.add('js')
{
  const calma = matchMedia('(prefers-reduced-motion: reduce)').matches
  const ico = (id, cls = 'i') => `<svg class="${cls}" aria-hidden="true"><use href="#i-${id}"/></svg>`

  // Faixa "Integrado a": logotipo (cinza, cor ao passar o mouse) e o nome legível ao lado. [nome, arquivo, largura, altura]
  const INTEG = [['Mercado Livre', 'mercadolivre.png', 128, 89], ['Shopee', 'shopee.svg', 24, 24], ['Amazon', 'amazon.svg', 24, 24], ['TikTok Shop', 'tiktok.svg', 24, 24], ['Shopify', 'shopify.png', 420, 120], ['Magazord', 'magazord.png', 115, 128], ['Meta', 'meta.svg', 24, 24], ['Google Ads', 'googleads.svg', 24, 24], ['WhatsApp', 'whatsapp.svg', 24, 24], ['SEFAZ', 'sefaz.png', 126, 128], ['SSW Sistemas', 'ssw.png', 300, 300], ['Azul Cargo Express', 'azulcargo.png', 428, 118], ['Correios', 'correios.png', 128, 88], ['Jadlog', 'jadlog.png', 110, 128], ['Braspress', 'braspress.png', 128, 128], ['Rodonaves', 'rodonaves.png', 589, 120], ['DHL', 'dhl.png', 544, 120], ['Melhor Envio', 'melhorenvio.png', 128, 128], ['Google Analytics', 'googleanalytics.svg', 24, 24], ['Instagram', 'instagram.svg', 24, 24], ['Facebook', 'facebook.svg', 24, 24], ['YouTube', 'youtube.svg', 24, 24], ['Google Merchant', 'googlemerchant.png', 100, 102], ['Search Console', 'googlesearchconsole.svg', 24, 24], ['Power BI'], ['Gemini', 'googlegemini.svg', 24, 24], ['Tray', 'tray.png', 268, 120], ['Nuvemshop', 'nuvemshop.png', 477, 120], ['Loja Integrada', 'lojaintegrada.svg', 1200, 180], ['Tecinco · Tcar (autopeças)', 'tecinco.png', 128, 126], ['Trier Sistemas · farmácias', 'trier-sistemas.png', 400, 119], ['Bling', 'bling.png', 247, 120], ['Tiny', 'tiny.png', 192, 120], ['Omie', 'omie.png', 393, 120], ['Linx · farmácias e moda', 'linx.png', 203, 120], ['CIGAM', 'cigam.png', 303, 120], ['Claude', 'claude.svg', 24, 24]]
  const lg = (copia) => INTEG.map(([n, f, w, h]) => `<span class="lg"${copia ? ' aria-hidden="true"' : ''}>${f ? `<img src="/img/logos/${f}" alt="" width="${w}" height="${h}" decoding="async">` : ''}${n}</span>`).join('')
  document.getElementById('trilho').innerHTML = lg(false) + lg(true)

  // Abas acessíveis: setas esquerda/direita mudam de aba.
  const setas = (lista, ativa) => lista.addEventListener('keydown', (e) => {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return
    const bs = [...lista.querySelectorAll('[role=tab]')], i = bs.indexOf(document.activeElement)
    if (i < 0) return
    const j = (i + (e.key === 'ArrowRight' ? 1 : bs.length - 1)) % bs.length
    ativa(j); bs[j].focus()
  })

  // Frentes (Vendas, Logística, Marketing).
  const FRENTES = [
    { id: 'vendas', nome: 'Conecta Vendas', ic: 'chat', img: 'img/sys-chat.jpg', sis: [['MultiChat', 'chat', 'Toda a equipe num só WhatsApp, com fila, etiquetas, resumo da conversa por IA, envio programado para grupos e app no celular.'], ['MultiVendas', 'users', 'Do primeiro contato ao pós-venda: pré e pós-vendas, perdas do mês, recompra pelo histórico da loja, garantia e qualidade do atendimento.'], ['MultiLeads', 'user-plus', 'Cada visita vira um contato: formulários, pop-ups (inclusive internacional, em espanhol ou inglês) e botões no seu site.']] },
    { id: 'logistica', nome: 'Conecta Logística', ic: 'truck', img: 'img/sys-fretes-conferencia.jpg', sis: [['MultiFrete', 'truck', 'Cote, despache e confira cada CT-e: tabelas, coletas, rastreamento e faturas.'], ['MultiMarket', 'store', 'Mercado Livre, Shopee, Amazon e TikTok Shop num painel: anúncios, preços, perguntas e pós-venda automático no Mercado Livre.'], ['MultiCompras', 'cart', 'Fornecedores, tabelas de preço, cotação pelo WhatsApp e aviso de ruptura com a quantidade sugerida.'], ['MultiERP', 'database', 'Estoque, preço e produtos do seu ERP sem redigitar.']] },
    { id: 'marketing', nome: 'Conecta Marketing', ic: 'megaphone', img: 'img/sys-marketplaces.jpg', sis: [['MultiCampanhas', 'mail', 'E-mail com 10 modelos prontos, landing pages modernas, automações e Web Push que trabalham sozinhos.'], ['MultiSocial', 'image', 'Posts no Instagram e no Facebook com IA, aprovação, agenda e envio também nos grupos do WhatsApp.'], ['MultiLoja', 'store', 'Loja virtual ligada ao CRM: catálogo, carrinhos abandonados, SEO e fidelidade.'], ['MultiRadar', 'radar', 'Mídia, vendas e mercado lidos pela IA, com o funil de cada canal do investimento à recompra.']] },
  ]
  const abas = document.getElementById('abas'), lista = document.getElementById('lista'), tela = document.getElementById('tela')
  abas.innerHTML = FRENTES.map((f, i) => `<button type="button" class="aba" role="tab" id="aba-${f.id}" aria-controls="lista" aria-selected="${i === 0}" tabindex="${i === 0 ? 0 : -1}">${ico(f.ic, 'i i-sm')}${f.nome}</button>`).join('')
  const mostra = (i) => {
    const f = FRENTES[i]
    abas.querySelectorAll('.aba').forEach((b, j) => { b.setAttribute('aria-selected', String(i === j)); b.tabIndex = i === j ? 0 : -1 })
    lista.setAttribute('aria-labelledby', 'aba-' + f.id)
    lista.innerHTML = f.sis.map(([n, ic, d]) => `<div class="sis"><span class="ic">${ico(ic)}</span><div><b>${n}</b><p>${d}</p></div></div>`).join('')
    tela.src = f.img
    tela.alt = `Tela do ${f.sis[0][0]}`
  }
  abas.querySelectorAll('.aba').forEach((b, i) => b.addEventListener('click', () => mostra(i)))
  setas(abas, mostra)
  mostra(0)

  // Assuntos (Marketplaces, Recompra, Gestão) em abas; os endereços #marketplaces, #recompra e #gestao abrem a aba certa.
  const pAbas = document.getElementById('p-abas'), pBts = [...pAbas.querySelectorAll('[role=tab]')]
  const pMostra = (i) => pBts.forEach((b, j) => {
    b.setAttribute('aria-selected', String(i === j)); b.tabIndex = i === j ? 0 : -1
    document.getElementById(b.getAttribute('aria-controls')).hidden = i !== j
  })
  pBts.forEach((b, i) => b.addEventListener('click', () => pMostra(i)))
  setas(pAbas, pMostra)
  pMostra(0)
  const PAINEIS = ['marketplaces', 'recompra', 'gestao']
  const abreDestino = (hash, a) => {
    const id = (hash || '').slice(1), k = PAINEIS.indexOf(id)
    if (k >= 0) { pMostra(k); document.getElementById('mais-vendas').scrollIntoView({ behavior: calma ? 'auto' : 'smooth' }); return true }
    if (a && a.dataset.frente) mostra(Number(a.dataset.frente))
    return false
  }
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href^="#"]')
    if (!a) return
    fechaMenu()
    if (abreDestino(a.getAttribute('href'), a)) { e.preventDefault(); history.replaceState(null, '', a.getAttribute('href')) }
  })
  if (PAINEIS.includes(location.hash.slice(1))) addEventListener('load', () => abreDestino(location.hash))

  // Novidades: as primeiras aparecem; o botão mostra todas.
  const novos = document.getElementById('novos'), btNovos = document.getElementById('bt-novos')
  btNovos.addEventListener('click', () => {
    const todas = novos.classList.toggle('todas')
    btNovos.setAttribute('aria-expanded', String(todas))
    btNovos.firstChild.textContent = todas ? 'Mostrar menos ' : 'Ver todas as 13 novidades '
  })

  // Passos do frete acendem em sequência.
  const passos = [...document.querySelectorAll('.passo')]
  let k = 0
  const acende = () => { passos.forEach((p, j) => p.classList.toggle('on', j === k)); k = (k + 1) % passos.length }
  acende()
  if (!calma) setInterval(acende, 2200)

  // Galeria do MultiFrete.
  const GAL = [['Conferência', 'sys-fretes-conferencia.jpg', 'Conferência de frete: cobrado na nota, no CT-e e esperado pela tabela, com a diferença de cada pedido.'], ['CT-e', 'sys-fretes-ctes.jpg', 'CT-es importados da SEFAZ e conciliados: cobrado, esperado e divergência.'], ['Alertas', 'sys-fretes-alertas.jpg', 'Alertas para o gestor: CT-e com divergência, entrega atrasada e pedido sem cotação.'], ['Diagnóstico', 'sys-fretes-diagnostico.jpg', 'Diagnóstico das tabelas: quanto cada transportadora cobra acima e o ajuste sugerido.'], ['Cotações', 'sys-fretes-cotacoes.jpg', 'Histórico de cotações com a tabela usada em cada uma.'], ['Painel', 'sys-fretes-painel.jpg', 'Painel de fretes: gasto, custo por kg, economia e dinheiro em jogo.']]
  const gA = document.getElementById('g-abas'), gI = document.getElementById('g-img'), gL = document.getElementById('g-leg')
  gA.innerHTML = GAL.map(([n], i) => `<button type="button" class="aba" role="tab" aria-selected="${i === 0}" tabindex="${i === 0 ? 0 : -1}">${n}</button>`).join('')
  let gi = 0, gT
  const gMostra = (i) => { gi = i; const [, f, l] = GAL[i]; gA.querySelectorAll('.aba').forEach((b, j) => { b.setAttribute('aria-selected', String(i === j)); b.tabIndex = i === j ? 0 : -1 }); gI.src = '/img/' + f; gI.alt = l; gL.textContent = l }
  gA.querySelectorAll('.aba').forEach((b, i) => b.addEventListener('click', () => { clearInterval(gT); gMostra(i) }))
  setas(gA, (i) => { clearInterval(gT); gMostra(i) })
  gMostra(0)
  if (!calma) gT = setInterval(() => gMostra((gi + 1) % GAL.length), 5000)

  // A conta do lucro aparece ao rolar até ela.
  const conta = document.getElementById('conta')
  if ('IntersectionObserver' in window) new IntersectionObserver((es, o) => { if (es.some((e) => e.isIntersecting)) { conta.classList.add('vis'); o.disconnect() } }, { threshold: .3 }).observe(conta)
  else conta.classList.add('vis')

  // Linhas animadas ligando cada integração ao logo da SG.
  const hub = document.getElementById('hub'), fios = document.getElementById('fios'), NS = 'http://www.w3.org/2000/svg'
  const liga = () => {
    fios.innerHTML = ''
    if (getComputedStyle(fios).display === 'none') return
    const H = hub.getBoundingClientRect(), N = hub.querySelector('.nucleo').getBoundingClientRect()
    const cx = N.left + N.width / 2 - H.left, cy = N.top + N.height / 2 - H.top, r = N.width / 2
    hub.querySelectorAll('.ls span').forEach((t, i) => {
      const R = t.getBoundingClientRect(), esq = !!t.closest('.esq')
      const x = (esq ? R.right : R.left) - H.left, y = R.top + R.height / 2 - H.top
      const ang = Math.atan2(y - cy, x - cx), ex = cx + Math.cos(ang) * (r + 6), ey = cy + Math.sin(ang) * (r + 6)
      const mx = (x + ex) / 2
      const d = `M${x},${y} C${mx},${y} ${mx},${ey} ${ex},${ey}`
      const g = document.createElementNS(NS, 'g'); g.setAttribute('class', esq ? 'esq' : 'dir')
      const pa = document.createElementNS(NS, 'path'); pa.setAttribute('d', d); g.appendChild(pa)
      if (!calma) {
        const c = document.createElementNS(NS, 'circle'); c.setAttribute('r', '3.2'); if (i % 3 === 1) c.setAttribute('class', 'b')
        const m = document.createElementNS(NS, 'animateMotion'); m.setAttribute('dur', (2.2 + (i % 5) * .35) + 's'); m.setAttribute('begin', (-(i * .37) % 3) + 's'); m.setAttribute('repeatCount', 'indefinite'); m.setAttribute('path', d)
        if (!esq) { m.setAttribute('keyPoints', '1;0'); m.setAttribute('keyTimes', '0;1'); m.setAttribute('calcMode', 'linear') }
        c.appendChild(m); g.appendChild(c)
      }
      fios.appendChild(g)
    })
  }
  addEventListener('resize', liga); addEventListener('load', liga); liga()

  // Menu de soluções (computador).
  const bt = document.getElementById('bt-sol'), mega = document.getElementById('mega')
  const fechaMega = () => { mega.hidden = true; bt.setAttribute('aria-expanded', 'false') }
  bt.addEventListener('click', (e) => { e.stopPropagation(); mega.hidden = !mega.hidden; bt.setAttribute('aria-expanded', String(!mega.hidden)) })
  document.addEventListener('click', (e) => { if (!mega.contains(e.target) || e.target.closest('a')) fechaMega() })

  // Menu no celular (abaixo de 1020 px).
  const btMenu = document.getElementById('bt-menu'), menuCel = document.getElementById('menu-cel'), topoEl = document.querySelector('.topo')
  function fechaMenu() {
    if (menuCel.hidden) return
    menuCel.hidden = true; topoEl.classList.remove('menu-aberto'); btMenu.setAttribute('aria-expanded', 'false'); btMenu.setAttribute('aria-label', 'Abrir o menu'); document.body.style.overflow = ''
  }
  btMenu.addEventListener('click', (e) => {
    e.stopPropagation()
    if (!menuCel.hidden) { fechaMenu(); return }
    menuCel.hidden = false; topoEl.classList.add('menu-aberto'); btMenu.setAttribute('aria-expanded', 'true'); btMenu.setAttribute('aria-label', 'Fechar o menu'); document.body.style.overflow = 'hidden'
    const primeiro = menuCel.querySelector('a'); if (primeiro) primeiro.focus({ preventScroll: true })
  })
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return
    if (!menuCel.hidden) { fechaMenu(); btMenu.focus() }
    if (!mega.hidden) { fechaMega(); bt.focus() }
  })
  matchMedia('(min-width: 1021px)').addEventListener('change', (m) => { if (m.matches) fechaMenu() })

  // Demonstração: abre o WhatsApp comercial (ou o e-mail) com os dados prontos.
  document.getElementById('form').addEventListener('submit', (e) => {
    e.preventDefault()
    const v = (id) => document.getElementById(id).value.trim()
    const nome = v('d-nome'), whats = v('d-whats'), fim = document.getElementById('feito')
    fim.hidden = false
    if (!nome || !whats) { fim.textContent = 'Preencha o nome e o WhatsApp para agendar.'; return }
    const interesses = [...document.querySelectorAll('#form .chips input:checked')].map((c) => c.parentElement.textContent.trim())
    const dia = v('d-dia') ? new Date(v('d-dia') + 'T12:00:00').toLocaleDateString('pt-BR') : 'a combinar'
    const msg = ['Olá! Quero agendar uma demonstração da SG Multiconecta.', 'Nome: ' + nome, 'Empresa: ' + (v('d-empresa') || '-'), 'WhatsApp: ' + whats, 'E-mail: ' + (v('d-email') || '-'), 'Segmento: ' + v('d-seg'), 'Interesse: ' + (interesses.join(', ') || '-'), 'Melhor dia: ' + dia + ' (' + v('d-per') + ')'].join(String.fromCharCode(10))
    const destino = window.SG_DEMO ? window.SG_DEMO(msg) : null
    if (destino) { window.open(destino, '_blank', 'noopener'); fim.textContent = 'Obrigado, ' + nome.split(' ')[0] + '! Abrimos a conversa com a nossa equipe para confirmar o horário.' }
    else fim.textContent = 'Não foi possível abrir o contato agora. Tente de novo em instantes.'
  })
}

;(function () {
  var ano = document.getElementById('ano')
  if (ano) ano.textContent = String(new Date().getFullYear())
  function el(tag, cls, text) {
    var n = document.createElement(tag)
    if (cls) n.className = cls
    if (text) n.textContent = text
    return n
  }
  function link(cls, href, text) {
    var a = el('a', cls, text)
    a.href = href
    if (/^https?:/.test(href) && href.indexOf(location.host) < 0) {
      a.target = '_blank'
      a.rel = 'noopener'
    }
    return a
  }
  function ico(id, cls) {
    return '<svg class="' + (cls || 'i i-sm') + '" aria-hidden="true"><use href="#i-' + id + '"/></svg>'
  }
  function whats(numero, texto) {
    var n = numero.replace(/\D/g, '')
    if (n.length <= 11) n = '55' + n
    return 'https://wa.me/' + n + '?text=' + encodeURIComponent(texto)
  }

  fetch('/api/public/site', { headers: { Accept: 'application/json' } })
    .then(function (r) {
      return r.ok ? r.json() : null
    })
    .then(function (d) {
      if (!d) return
      if (d.signupUrl) document.querySelectorAll('[data-link=signup]').forEach(function (a) { a.href = d.signupUrl })
      if (d.loginUrl) {
        document.querySelectorAll('[data-link=login]').forEach(function (a) { a.href = d.loginUrl })
        // A política de privacidade fica no mesmo endereço do login (página pública do sistema).
        var priv = d.loginUrl.replace(/\/login\/?$/, '/privacidade')
        if (priv !== d.loginUrl) document.querySelectorAll('[data-link=privacidade]').forEach(function (a) { a.href = priv })
      }
      var c = d.contact || {}
      var consultar = function (plano) {
        var msg = plano ? 'Olá! Quero saber os valores de ' + plano + ' da SG Multiconecta.' : 'Olá! Quero saber mais sobre a SG Multiconecta.'
        if (c.whatsapp) return whats(c.whatsapp, msg)
        if (c.email) return 'mailto:' + c.email + '?subject=' + encodeURIComponent('Planos SG Multiconecta') + '&body=' + encodeURIComponent(msg)
        return '#contato'
      }
      window.SG_DEMO = function (msg) { return c.whatsapp ? whats(c.whatsapp, msg) : c.email ? 'mailto:' + c.email + '?subject=' + encodeURIComponent('Demonstração SG Multiconecta') + '&body=' + encodeURIComponent(msg) : null }

      var acoes = document.getElementById('contato-acoes')
      if (c.whatsapp) acoes.appendChild(link('btn btn-sec', consultar(''), 'Falar no WhatsApp'))
      var rod = document.getElementById('rodape-contato')
      // Ícone antes de cada contato (WhatsApp, e-mail, Instagram), para saber o que cada link abre.
      var ICONES = {
        whatsapp: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z"/></svg>',
        email: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/></svg>',
        instagram: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="2" width="20" height="20" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="0.6" fill="currentColor"/></svg>',
      }
      var contato = function (tipo, href, texto, titulo) {
        var a = link('rodape-contato rodape-' + tipo, href, texto)
        a.insertAdjacentHTML('afterbegin', ICONES[tipo])
        a.title = titulo
        return a
      }
      if (c.whatsapp) rod.appendChild(contato('whatsapp', consultar(''), 'WhatsApp', 'Conversar no WhatsApp'))
      if (c.email) rod.appendChild(contato('email', 'mailto:' + c.email, c.email, 'Enviar e-mail'))
      if (c.instagram) rod.appendChild(contato('instagram', 'https://www.instagram.com/' + encodeURIComponent(c.instagram) + '/', '@' + c.instagram, 'Abrir o Instagram'))

      // Planos: cartões curtos e, abaixo, a tabela que compara os sistemas de cada um.
      var brl = function (c) { return (c / 100).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' }) + '/mês' }
      var preco = function (c) { return d.showPrices && typeof c === 'number' ? brl(c) : 'Sob consulta' }
      var limites = function (u, w) { return u + ' usuário(s) · ' + w + ' número(s) de WhatsApp' }
      var box = document.getElementById('planos-lista')
      var cards = []
      if (d.avulso) {
        var precos = {}
        d.avulso.systems.forEach(function (s) { if (d.showPrices && typeof s.priceCents === 'number') precos[s.label] = brl(s.priceCents) })
        cards.push({ name: 'Monte o seu', price: 'Escolha os sistemas', desc: 'Cada sistema tem um valor mensal: contrate só o que a sua empresa precisa.', limits: limites(d.avulso.maxUsers, d.avulso.maxWhatsapp), systems: d.avulso.systems.map(function (s) { return s.label }), avulso: true, precos: precos, resumo: 'Escolha entre ' + d.avulso.systems.length + ' sistemas', trial: d.avulso.trialDays, consult: 'os sistemas avulsos', signup: d.signupUrl })
      }
      ;(d.plans || []).forEach(function (p) {
        var n = (p.systems || []).length
        cards.push({ name: p.name, price: preco(p.priceCents), desc: p.description, limits: limites(p.maxUsers, p.maxWhatsapp), systems: p.systems || [], resumo: n + (n === 1 ? ' sistema incluído' : ' sistemas incluídos'), trial: p.trialDays, consult: 'o plano ' + p.name, signup: d.signupUrl ? d.signupUrl + '?plano=' + encodeURIComponent(p.id) : null, destaque: p.complete })
      })
      if (!cards.length) return
      box.textContent = ''
      cards.forEach(function (c) {
        var card = el('article', 'plano' + (c.destaque ? ' plano-destaque' : ''))
        if (c.destaque) card.appendChild(el('span', 'plano-selo', 'Mais completo'))
        card.appendChild(el('h3', '', c.name))
        card.appendChild(el('p', 'plano-preco', c.price))
        if (c.desc) card.appendChild(el('p', 'plano-desc', c.desc))
        var ul = el('ul', 'plano-meta')
        ;[['users', c.limits], ['check', c.resumo]].concat(c.trial ? [['flag', c.trial + ' dias de teste grátis']] : []).forEach(function (it) {
          var li = el('li', '', it[1])
          li.insertAdjacentHTML('afterbegin', ico(it[0]))
          ul.appendChild(li)
        })
        card.appendChild(ul)
        var bt = el('div', 'plano-botoes')
        if (!d.showPrices) bt.appendChild(link('btn btn-pri', consultar(c.consult), 'Consultar valores'))
        if (c.signup) bt.appendChild(link(d.showPrices ? 'btn btn-pri' : 'btn btn-sec', c.signup, c.trial ? 'Testar ' + c.trial + ' dias grátis' : 'Contratar'))
        card.appendChild(bt)
        box.appendChild(card)
      })

      // Tabela de comparação: uma linha por sistema, uma coluna por plano.
      var todos = (d.allSystems || []).slice()
      cards.forEach(function (c) { c.systems.forEach(function (s) { if (todos.indexOf(s) < 0) todos.push(s) }) })
      if (!todos.length) return
      var tab = document.getElementById('cmp-tab')
      tab.textContent = ''
      var thead = el('thead'), hr = el('tr')
      var th0 = el('th', '', 'Sistema'); th0.scope = 'col'; hr.appendChild(th0)
      cards.forEach(function (c) { var th = el('th', '', c.name); th.scope = 'col'; hr.appendChild(th) })
      thead.appendChild(hr); tab.appendChild(thead)
      var tbody = el('tbody')
      var linha = function (rotulo, detalhe, celula) {
        var tr = el('tr'), th = el('th'); th.scope = 'row'
        th.appendChild(el('b', '', rotulo)); if (detalhe) th.appendChild(el('small', '', detalhe))
        tr.appendChild(th)
        cards.forEach(function (c) { var td = el('td'); celula(c, td); tr.appendChild(td) })
        tbody.appendChild(tr)
      }
      linha('Usuários e WhatsApp', '', function (c, td) { td.textContent = c.limits })
      todos.forEach(function (s) {
        var i = s.indexOf(' · ')
        linha(i > 0 ? s.slice(0, i) : s, i > 0 ? s.slice(i + 3) : '', function (c, td) {
          if (c.systems.indexOf(s) < 0) { td.innerHTML = '<span class="nao" aria-hidden="true">—</span><span class="sr">Não incluído</span>'; return }
          if (c.avulso) { td.appendChild(el('span', 'esc', c.precos[s] || 'À escolha')); return }
          td.innerHTML = ico('check', 'i sim') + '<span class="sr">Incluído</span>'
        })
      })
      linha('Teste grátis', '', function (c, td) { td.textContent = c.trial ? c.trial + ' dias' : '—' })
      tab.appendChild(tbody)
      document.getElementById('cmp').hidden = false
    })
    .catch(function () {})
})()
