# Site de apresentação (sgmulticonecta.com.br)

Página estática em `apps/site` (HTML, CSS e JS sem build), entregue pelo container `web` quando o endereço é
`sgmulticonecta.com.br` (o `www` redireciona). Está em `apps/web/nginx.conf`, no primeiro bloco `server`.

| O quê | Onde |
|---|---|
| Texto, seções e perguntas frequentes | `apps/site/index.html` |
| Visual | `apps/site/site.css` (manual da marca: Violeta `#5B3FD6`, Azul `#1B9FE8`, Âmbar `#FFC220`, Tinta `#0F1222`, Lilás `#9485FF`, Névoa `#F4F3FB`; fonte Plus Jakarta Sans; botões em cápsula) |
| Abas, galeria do MultiFrete, mapa de integrações, demonstração (WhatsApp), planos e contato | `apps/site/site.js` |
| Telas do sistema | `apps/site/img/sys-*.jpg` (1440×900, empresas de exemplo) |
| Logos das integrações | `apps/site/img/logos` |
| Logo e ícone | `apps/site/img` (cópia de `apps/web/public/marca`) |

## Dados que vêm do sistema

`GET /api/public/site` devolve:
- o contato comercial, editado em **Plataforma → Site** (WhatsApp, e-mail e Instagram);
- os planos públicos e ativos **sem o preço** ("sob consulta"), com o botão "Consultar valores" abrindo o WhatsApp
  com a mensagem pronta;
- os endereços de login e cadastro da plataforma.

## Pôr no ar

1. No DNS (Cloudflare), registros **A** `@` e `www` → IP da VPS, somente DNS (nuvem cinza).
2. No `/opt/saascrm/.env`: `SITE_DOMAIN=sgmulticonecta.com.br`.
3. `sudo bash deploy/deploy.sh`. Em até 5 minutos o `deploy/certificados.sh` emite os certificados dos dois
   endereços (`sudo bash deploy/certificados.sh --status` mostra).

## Refazer as telas do sistema

As telas (`img/sys-*.jpg`) são das empresas fictícias de exemplo, no layout atual do sistema.

1. Banco de desenvolvimento com a plataforma configurada (`PLATFORM_DOMAIN=saas.test`) e um plano "Profissional".
2. `cd apps/api && npx tsx scripts/demo-segmentos.ts` (empresas de exemplo; senha `Demo-Segmentos-2026!`).
3. API e Vite rodando (`__VITE_ADDITIONAL_SERVER_ALLOWED_HOSTS=.saas.test npx vite`) e o navegador resolvendo
   `*.saas.test` para 127.0.0.1 (`--host-resolver-rules=MAP *.saas.test 127.0.0.1`).
4. Entrar com cada empresa, fechar "Novidades do sistema" e tirar a tela em 1440×900; salvar em JPG (qualidade ~78).

## Prévia do link (WhatsApp e redes)

O `index.html` do site e o do sistema (`apps/web/index.html`) têm título, descrição e `og:image`
(`img/compartilhar.jpg`, 1200×630). O WhatsApp guarda a prévia de cada link por um tempo: depois de mudar, teste com
`?v=2` no fim do endereço e espere a prévia aparecer antes de enviar.

## Marca

Segue o **Manual da Marca SG Multiconecta v1.0** (novembro de 2026): símbolo com três figuras iguais (haste + ponto)
giradas a 120°, nome em Plus Jakarta Sans, assinatura "CRM e atendimento em um só sistema".

- Pacote completo em `docs/marca/`: logotipo horizontal, vertical e reduzido, símbolo, ícone do app e avatar, nas
  versões cores (fundo claro), negativo (fundo escuro, violeta vira Lilás), preto e branco (sobre Violeta), em SVG
  (texto em curvas) e PNG (`docs/marca/png`).
- Gerador: `python3 scripts/marca/gerar_marca.py docs/marca` (precisa de `pip install uharfbuzz fonttools numpy
  scikit-image`). A geometria do símbolo e as medidas do nome foram tiradas do manual e conferidas por sobreposição
  com as páginas dele. Não redesenhe nem redigite o logotipo: gere pelo script ou use os arquivos do pacote.
- Onde está aplicada: site (`apps/site/img/sg-logo-negativo.svg` no topo escuro e no rodapé, `sg-logo-reduzida.svg` de reserva,
  `sg-simbolo.svg` no centro das integrações, `favicon.svg/png`, `apple-touch-icon.png`), login da plataforma
  (`apps/web/public/marca/sg-logo*.svg`), favicon e ícones do app (`apps/web/public/favicon.svg`, `app-icon.png`,
  `app-icon-maskable.png`, `app-badge.png`) e a marca padrão da plataforma (`apps/api/src/plataforma/perfis-padrao.ts`).
