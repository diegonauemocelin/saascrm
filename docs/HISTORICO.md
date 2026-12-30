# Histórico do projeto SG Multiconecta CRM (SaaS)

Registro para quem continuar o projeto (pessoa ou outro Claude): de onde veio, o que foi decidido, como está no ar e
o que falta. O histórico de código está nos commits da `main`; aqui ficam as decisões e o contexto.

## Origem

- O sistema começou como o **CRM da Usaparts** (importadora de peças para máquinas pesadas), repositório
  `diegonauemocelin/crm`, que continua existindo, recebendo atualizações e instalado na VPS da Usaparts.
- Em 25/10/2026 o Diego pediu um **SaaS com a marca SG Multiconecta**, vendido a outras empresas, em que a empresa
  dona controla tudo, o cliente acessa por um domínio da plataforma ou da própria empresa, **instalado em outra VPS**
  e sem nada da Usaparts. O CRM da Usaparts segue normalmente, separado.
- Este repositório (`diegonauemocelin/saascrm`) começou com a cópia do CRM na versão 0.97.0 (commit `6445c3c`, com as
  migrations unificadas em `20261025000000_base`). **Novidades feitas depois no CRM da Usaparts não entram aqui
  sozinhas**: se o Diego quiser alguma, é preciso trazer à mão (comparando com o repositório `crm`).

## Decisões do Diego

| Assunto | Decisão |
|---|---|
| Cobrança | Asaas, valor fixo por plano, mensal (Pix, boleto ou cartão na fatura) |
| Cadastro | A empresa se cadastra sozinha; com teste grátis (3 ou 7 dias, definido no plano) usa na hora; sem teste, libera ao confirmar o pagamento; não pagou, bloqueia (5 dias de tolerância) |
| Planos | Cada módulo do CRM é um "sistema"; o plano libera sistemas, usuários e números de WhatsApp; dá para liberar sistemas extras por empresa |
| Integração e-commerce e ERP | Ficam no menu como **sob consulta** (cadeado + página de pedido de contato) |
| Domínio | Plataforma em `crm.sgmulticonecta.com.br` (painel e cadastro no próprio domínio); empresas em `<empresa>.crm.sgmulticonecta.com.br`; domínio próprio da empresa por CNAME |
| Site | `sgmulticonecta.com.br` com apresentação, telas do sistema, integrações, agendamento de demonstração (pelo WhatsApp) e **planos sob consulta** (site novo em 09/12/2026) |
| Marca | Manual da Marca SG Multiconecta v1.0 (13/11/2026, versão 1.0.110): símbolo de 3 figuras a 120°, Plus Jakarta Sans, Violeta `#5B3FD6`, Azul `#1B9FE8`, Âmbar `#FFC220`, Tinta `#0F1222`, Lilás `#9485FF`, Névoa `#F4F3FB`, assinatura "CRM e atendimento em um só sistema". Pacote em `docs/marca` (ver docs/SITE.md) |
| Ramo | Tudo genérico: nada do ramo de peças de máquinas da Usaparts (decisão de 25/10/2026) |
| Preço dos planos | Sob consulta no site e no cadastro (Plataforma → Venda, "Mostrar os preços" desligado); o valor fica no painel e na fatura do Asaas |
| Formas de contratar | Monte o seu (sistemas avulsos, mensalidade = soma), Kits e Completo (planos; o completo tem todos os sistemas); teste grátis de 3 dias nos três; marketplaces é um sistema só |
| Implantação e consultoria | Implantação e acompanhamento grátis em todos; consultoria em Marketing, CRM, Marketplaces e E-commerce à parte, negociada com o cliente (sem pacote) |
| E-mail do sistema (SMTP) | Gmail `sgmulticonecta@gmail.com` com senha de app; os registros MX `.` e SPF `-all` do domínio ficam |
| Contato comercial | WhatsApp (49) 99993-1041 e `sgmulticonecta@gmail.com` (Plataforma → Site) |
| Atualizações do CRM da Usaparts | **Toda** versão nova do CRM da Usaparts (novidades, correções, tudo) também entra aqui, adaptada ao SaaS (empresa pelo endereço, plano, textos genéricos). Decisão de 26/10/2026; até a 0.99.0 já foi trazida (1.0.8 a 1.0.10) |
| Contador "aguardando retorno" no chat | Vale a regra do CRM 0.91.0: para quando o atendente responde (decisão de 25/10/2026) |

## Cronologia (25/10/2026)

1. **Fase 1** (`4088f1d`): empresas por endereço, planos com sistemas, assinatura, painel da plataforma, limites de
   usuários e de WhatsApp.
2. **Fase 2** (`ae8c471`): cadastro pelo cliente, cobrança no Asaas (cliente, assinatura, webhook com token), tela
   Assinatura, sistemas sob consulta.
3. **Fase 3** (`0bac0cd`): instalação em VPS dedicada (Caddy com certificado sob demanda), retirada da marca e dos
   scripts da Usaparts, versão 1.0.0.
4. Domínio passou a ser `crm.sgmulticonecta.com.br` (`9485b2d`).
5. A VPS escolhida já tinha **outro sistema** com o Nginx do servidor nas portas 80/443 (não pode ser mexido): o
   instalador passou a detectar isso e usar um arquivo próprio no Nginx + certbot (`704fb9f`, `2184028`).
6. **1.0.1** (`a7781bc`): o seed da primeira instalação falhava (faltava `perfis-padrao.ts` na imagem da API).
7. **1.0.2** (`df816b1`, `cef3fa3`): tela de entrada da plataforma (já sou cliente → endereço da empresa; não lembro
   o endereço → link por e-mail; criar conta → cadastro com plano; acesso da administração) e a marca SG Multiconecta.
8. **1.0.3** (`2a322c6`): site de apresentação, aba Site no painel (contato comercial), exemplos dos campos sem
   referências a peças de máquinas. Depois: correções de segurança das dependências (`b401df3`) e CI com o domínio
   de teste da plataforma (`7a293cf`). Site no ar em sgmulticonecta.com.br (DNS `@` e `www`, `SITE_DOMAIN`).
9. **1.0.4**: o Diego pediu "no SG Multiconecta deixa tudo genérico": saiu o ramo de peças para máquinas pesadas
   (rótulos, listas padrão, modelos de landing page, assistente do Mercado Livre, prompts de IA, chatbot, trilha).
   Nomes internos (enums, colunas, chaves) não mudaram. Planos sob consulta também na página de cadastro.
10. **1.0.5 a 1.0.7**: site com marketplaces/Ads/"em breve"; venda por sistema avulso, kits ou completo (sob
   consulta, teste de 3 dias, implantação e acompanhamento grátis, consultoria à parte); empresas de demonstração.
11. **1.0.8**: mapa de vendas no Dashboard executivo (`/marketing/mapa`, `src/marketing/mapa.ts`, desenho
   `@svg-maps/brazil` CC BY 4.0) e Vendas em tempo real (`/vendas-ao-vivo`, `/marketing/ao-vivo`,
   `src/marketing/ao-vivo.ts`). O Diego pediu os dois também no CRM da Usaparts.
12. **1.0.9** (26/10/2026, vindo do CRM da Usaparts 0.98.1 e 0.98.2): WhatsApp com Desconectar/Novo QR Code que trocam a
   instância na Evolution (a sessão antiga não religa o número; instâncias órfãs apagadas pela conferência), envio que
   espera a reconexão em vez de reiniciar, histórico (messages.set) recuperado ao conectar por QR Code, até 10 arquivos
   por envio no chat, menu de robô com um botão só clicável, e a Action "Criar tag da versão".
13. **1.0.10** (26/10/2026, vindo do CRM da Usaparts 0.99.0): app no celular (PWA em `/app`, `apps/web/src/pages/app`)
   com o chat no layout do WhatsApp, painéis pela permissão e conta; notificações Web Push (`apps/api/src/app-movel`,
   chaves VAPID por empresa na configuração `web_push`); manifesto e ícone pela empresa do endereço; horário de acesso
   por perfil (`roles.loginHours`, Administrador sem limite); Configurações › Marca › Ícone do app no celular.
14. **1.0.11 a 1.0.16**: as versões 0.99.1 a 0.101.0 do CRM da Usaparts (app no celular, chat, Assistente ML e Instagram); veja o `releases.json`.
15. **1.0.17** (27/10/2026, vindo do CRM da Usaparts 0.101.1): o backup guarda no máximo 7 cópias (`BACKUP_KEEP`), além
   do limite de dias; na Usaparts os backups das atualizações chegaram a 44 GB e travaram o deploy.
16. **1.0.18** (27/10/2026, vindo do CRM da Usaparts 0.102.0): código e vendedor do cliente no chat e na base de leads
   (`leads.customerCode`, `clientSellerId`, `walletOnly`: cliente da carteira não abre pré-venda), mensagem depois do
   repasse (`apps/api/src/whatsapp/repasse.service.ts`), motivo de perda sem pós-venda, prazos no horário comercial com
   almoço, filtros novos na base de leads e resumo do vendedor semanal, quinzenal ou mensal.
17. **1.0.19** (28/10/2026, vindo do CRM da Usaparts 0.103.0): número de perguntas do Mercado Livre pendentes ao lado de
   "Perguntas pendentes" no menu (`/assistente/perguntas/pendentes/contagem`).
18. **1.0.20** (28/10/2026, vindo do CRM da Usaparts 0.103.1): resposta ao Mercado Livre só fica "enviada" quando a
   pergunta aparece respondida lá (consulta depois do envio); pergunta fechada no CRM e aberta no ML volta para as pendentes.
19. **1.0.21** (28/10/2026, vindo do CRM da Usaparts 0.104.0): pergunta respondida fora do CRM (integração de e-commerce ou
   direto no ML) marcada "Fora do CRM" com o texto (`assist_questions.externalAnswer`) e sempre aprendida na base, já ativa.
20. **1.0.22** (28/10/2026, vindo do CRM da Usaparts 0.104.1): venda adicional do Assistente ML reconhece modelo curto logo
   depois da marca (ex.: JCB 3C).
21. **1.0.23** (28/10/2026, vindo do CRM da Usaparts 1.0.0): pós-venda não abre mais sozinho (envio em massa pela
   lista de Pré-Vendas), fechar pré e pós-venda em massa (finaliza o chat; `service_records.closedAt`), mapa do Brasil
   no "Por estado", situação do cliente no resumo do dia do vendedor, enviar o contato do cliente ao vendedor e, em
   Instagram/Postagens: análise dos posts contra o normal do perfil, prévia do feed e conferência da legenda, roteiro
   de Reels com nota do gancho e plano da semana. Textos da IA de Postagens genéricos (sem o ramo da Usaparts).
22. **1.0.24** (28/10/2026, vindo do CRM da Usaparts 1.0.1): comparativo do mês no Dashboard executivo (mês anterior x
   atual, acumulado por dia, projeção pelo ritmo, por canal ou total; `/marketing/comparativo`), áudio do chat em 1x,
   1,5x e 2x e marcar conversa como não lida.
23. **1.0.25** (28/10/2026, vindo do CRM da Usaparts 1.0.2): mensagem do repasse ao vendedor sai na hora (padrão 0 min;
   a migração zera o tempo de quem já tinha configurado) e pergunta nova "O vendedor já entrou em contato?" 30 min depois
   do repasse (`contactCheck` nas configurações de atendimento, campos `contactCheckAt/Status`), desligada por padrão.
24. **1.0.26** (29/10/2026, vindo do CRM da Usaparts 1.0.3): chamar o cliente de novo depois que a pré-venda fecha
   (`reactivation` nas configurações de atendimento, `ReativacaoService`): até 3 mensagens sem venda e 3 de recompra, por
   um número fixo, contadas de `resultAt`; para quando o cliente responde ou abre pré-venda nova. Textos padrão genéricos.
25. **1.0.37** (04/11/2026, vindo do CRM da Usaparts 2.0.x): módulo de **fretes** (`apps/api/src/fretes`, models
   `Freight*`, migrações `20261104150000/150100/150200`), liberado pelo sistema `fretes` do plano (`sistemas.ts`):
   cotação, tabelas versionadas com importação da planilha da transportadora, taxas TDA/TDE/TDC/TVD por destinatário,
   pedidos e expedição, CT-e, conciliação, faturas, relatórios, alertas e painel, por filial (`units.cnpj/zip/address`,
   `users.extraUnitIds`). Ficou de fora o que era só da Usaparts: o botão que cadastrava as lojas dela e o ICMS padrão
   tirado de um CT-e dela (a empresa cadastra as UFs ou o CRM aprende pelos CT-es). Perfis prontos de fretes pelo botão
   em Fretes › Filiais (só o Administrador).
26. **1.0.42** (04/11/2026, vindo do CRM da Usaparts 2.0.13): captura de **CT-e na SEFAZ** (Distribuição DF-e,
   `fretes/sefaz.ts`, `sefaz.service.ts`, models `FreightSefazConfig`/`FreightSefazRun`, migração `20261105100000`):
   certificado A1 da matriz (unidade principal da empresa) e senha criptografados, consulta por último NSU com o CNPJ
   dela (vale para as filiais), busca automática a cada 4/8/12/24 h ou "Buscar agora", CT-es dos últimos 1 a 7 dias,
   pausa de 1 hora depois de 137/656. Por empresa (tenantId), sem rota pública. Não testado contra a SEFAZ real.
27. **1.0.87** (11/11/2026, vindo do CRM da Usaparts 3.0.2): Marketplaces › **Preços e promoções** e
   **Planejamento** do Mercado Livre (`marketplaces/precos`, `marketplaces/planejamento`, migrações
   `20261111100000`/`20261111140000`), módulos `marketplace_precos` e `marketplace_planejamento` no sistema
   `marketplaces` (`sistemas.ts`). Tudo por tenantId; a leitura de pedidos (a cada 6 h) e os envios agendados de preço
   só rodam para a empresa com o módulo no plano e o acesso liberado (`moduleActive`). Imposto aprendido das NF-e do
   Mercado Envios importadas em Fretes; IA pela chave Gemini da própria empresa.

28. **Branch `trier-ml`** (11/11/2026, sem versão ainda): integração com a **Trier** (ERP de farmácias, SGF) e
   **Publicar do ERP** no Mercado Livre (`apps/api/src/trier`, `apps/api/src/marketplaces/publicar`, migração
   `20261111150000_trier_ml`, tabelas `trier_products` e `ml_publications`), módulos `erp_trier` (sistema `erp`) e
   `marketplace_publicar` (sistema `marketplaces`). O CRM chama o servidor da farmácia (token criptografado, proteção
   SSRF); IP privado só pelo "Acesso pela VPN" liberado pela plataforma (IP:porta exatos, `docs/TRIER-VPN.md`).
   Decisão do Diego: a farmácia só anuncia higiene, perfumaria e correlatos; medicamento é sempre bloqueado e só
   aparece para publicar o que a empresa marcar (departamento/grupo/categoria da Trier). Falta homologar com um token
   real da Trier e uma conta do Mercado Livre.

29. **1.0.131** (15/11/2026, só no SaaS): integrações com os ERPs **Bling** (API v3, OAuth), **Tiny** (API v3, OAuth),
   **Omie**, **CIGAM** (Integrador, no servidor do cliente) e **Linx** (farmácias e indústria de moda: tela pronta, a
   leitura depende da documentação que a Linx entrega ao cliente). No padrão da Trier: só leitura, cópia completa a
   cada N horas, produtos em `erp_products` (`apps/api/src/erps`, adaptadores em `erps/provedores`), tela única
   `/erp/:erp`. Decisão do Diego: **cada integração com ERP é liberada pela plataforma para a empresa que usa aquele
   ERP** (Plataforma › Empresas › "Integrações com ERP liberadas", campo `tenants.erpIntegrations`, inclusive Tcar e
   Trier); as não liberadas não aparecem para a empresa (nem como sob consulta). Quem já tinha o sistema `erp` ficou
   com Tcar e Trier liberadas (migração `20261115120000_integracoes_erps`). Site: faixa "ERPs integrados". Falta
   homologar Bling, Tiny, Omie e CIGAM com contas reais.

30. **1.0.135** (16/11/2026, só no SaaS): integrações com loja virtual **Tray**, **Nuvemshop** e **Loja Integrada**
   (`apps/api/src/lojas`, adaptadores em `lojas/provedores`, tela `/loja/:loja`), no padrão da Magazord: clientes →
   leads (origem Ecommerce), pedidos pagos → venda no lead, carrinhos → Carrinhos abandonados (link de recuperação só na
   Nuvemshop), produtos → Catálogo. Ids externos com prefixo da plataforma (`tray:123`). Liberadas por empresa pela
   plataforma (`tenants.ecomIntegrations`, migração `20261116010000_integracoes_lojas`); liberar uma loja libera também
   Catálogo e Carrinhos. Tray e Nuvemshop usam o **aplicativo da SG** (chaves guardadas na empresa da plataforma,
   quadro "Aplicativo da SG" na tela da loja); retorno do OAuth no painel da plataforma, empresa pelo "state"
   criptografado. Falta: cadastrar o app da SG na Nuvemshop (portal de parceiros) e pedir à Tray (Parcerias); Loja
   Integrada pode exigir o IP da VPS liberado. Jet descartada; Olist e Linx Commerce ficam para depois.
31. **1.0.137** (16/11/2026, da v3.0.42 da Usaparts): **Busca de leads** (`apps/api/src/prospeccao`, tela
   Atendimento Comercial › Busca de leads, permissão `prospeccao` no sistema Atendimento). A IA (Claude com pesquisa na
   web, ou Gemini no plano gratuito, escolhido na Configuração da tela) procura empresas por cidade/CEP, raio, segmento e
   palavras; o CRM completa com OpenStreetMap, cadastro público do CNPJ (sem sócios) e confere e-mail (MX) e WhatsApp.
   Tira quem já é lead ou está em "não contatar". Chaves: Claude da Análise das perdas (IA), Gemini do Assistente ML/e-mail.
32. **1.0.138** (16/11/2026, da v3.0.43 da Usaparts): busca de leads chama no WhatsApp e envia em fila
   (`prospeccao/envio.service.ts`: intervalo aleatório 2–10 min, limite por dia, horário comercial, SAIR vira "não
   contatar"; tabelas `prospect_campaigns`/`prospect_sends`); respostas rápidas com até 3 arquivos (`files` JSON);
   marca "Encaminhada" no encaminhar; notificações do celular voltam (consulta inválida em `push.service.ts`).
33. **1.0.139** (16/11/2026, da v3.0.44 da Usaparts): aviso "Novidades do sistema" uma vez por usuário depois de cada
   versão (`users.seenVersion`, `GET /system/novidades`, `POST /system/novidades/visto`, `layout/whats-new.tsx`).
34. **1.0.140** (17/11/2026, da v3.0.45 da Usaparts): Shopee, Amazon e TikTok Shop prontos para conectar
   (`marketplaces/canais`, adaptadores pela API oficial; tabelas `channel_listings`/`channel_price_changes`; módulos
   `mkt_shopee`/`mkt_amazon`/`mkt_tiktok` no sistema Marketplaces; retorno da autorização no endereço da empresa).
   Menu com submenus (`NavItem.section`). Cada empresa cria o próprio aplicativo de desenvolvedor em cada plataforma.
35. **1.0.141** (17/11/2026, da v3.0.46 da Usaparts): busca de leads com mensagem única por empresa (Gemini gratuito,
   `POST /prospeccao/buscas/:id/mensagens-unicas`, texto guardado em `prospect_sends.text`); site com Shopee, Amazon e
   TikTok Shop (logos Simple Icons, como Meta e TikTok) e Busca de leads nos recursos.
36. **1.0.142** (17/11/2026, da v3.0.47 da Usaparts): eventos CONTACTS_UPSERT/UPDATE da Evolution dão nome às
   conversas sem nome e ficam na tabela `whatsapp_wa_contacts` (no CRM, não na Evolution: decisão de LGPD), que a
   importação "Contatos do WhatsApp" da Agenda também lê.
37. **1.0.143** (17/11/2026, da v3.0.48 da Usaparts): Face ID/digital (passkey, tabela `passkeys`) com rpID e origem
   pelo endereço acessado (`relyingParty` + `requireFromHost`; a chave só abre a empresa dela e só vale no endereço em
   que foi criada); resposta sugerida e transcrição automática de áudios com o Gemini da empresa; Monitoramento
   (`/administracao/monitoramento`, só `role.isSystem`): servidor, banco, backup e gráficos só na empresa da plataforma
   (`isPlatform`), as demais veem números de WhatsApp e atividades; compose monta os backups só leitura na API
   (`BACKUP_DIR_API`); filtro de promoção em Preços; concorrentes pelas referências do ERP e vínculo manual.
38. **1.0.144** (17/11/2026, da v3.0.50 da Usaparts): a verificação do `crm-push-sw.js` (Web Push) se identifica como
   navegador; firewalls de loja (Magazord) recusavam com 403 só a conferência.
39. **1.0.145** (17/11/2026, das v3.0.51 a 3.0.53 da Usaparts): app de Chat do computador (`/chat-app`, manifesto
   `/api/app/manifest-chat.webmanifest` pela empresa do endereço, PWA própria `id: /chat-app`); filial pelo DDD
   (`whatsapp_filiais_ddd`, sem regras iniciais no SaaS); Web Push aceita FCM `jmtNN.google.com` e refaz a inscrição
   cancelada por outro sistema (ex.: Webpushr); filtro de número do chat ao sair do Monitoramento.
40. **1.0.146** (17/11/2026, da v3.0.54 da Usaparts): app instalado aberto no computador (`isDesktopApp`) vai para
   `/chat-app`; `?completo=1` abre o CRM inteiro (só pula os redirecionamentos; assinatura bloqueada continua valendo).
41. **1.0.147** (17/11/2026, da v3.0.55 da Usaparts): pesquisa do app de Chat traz contatos (`/chat/contatos-para-compartilhar`)
   e conversa nova pega o nome da agenda (`whatsappContact` do número ou geral).
42. **1.0.148** (17/11/2026, só do SaaS): Plataforma › Painel (`GET /plataforma/painel`, `plataforma/painel.ts`: recebido por
   mês pelos `tenant_payments` RECEBIDA/CONFIRMADA, novas e canceladas por mês, atrasadas pelas VENCIDA; empresas demo e
   a dona ficam fora) e primeiros passos (`/primeiros-passos`, só `role.isSystem` de empresa cliente; dispensar fica na
   configuração `primeiros_passos`).
43. **1.0.149** (18/11/2026, da v3.0.56 da Usaparts): no app instalado no computador, `/chat?conversa=` vira `/chat-app?conversa=`;
   `associatedChildMessage` (álbum), `groupMentionedMessage`, `botInvokeMessage` e `lottieStickerMessage` são embalagens;
   `ptvMessage` é vídeo; vídeo com Baixar vídeo.
44. **1.0.150** (18/11/2026, da v3.0.57 da Usaparts): regras do destino na cotação em três buscas (CEP, UF, cidade) em vez
   de um OR que lia `freight_rules` inteira; índices `(versionId, cityKey)` e `(cityKey, uf)`; etapas da cotação com tempo
   no log e limite (`step`).
45. **1.0.151** (18/11/2026, da v3.0.58 da Usaparts): campanhas de frete `PERCENT_NF_ACIMA` (`tableAbove`: até o valor vale a
   tabela) e `REPASSE` (% da nota sem limite pela tabela, desconto zero); cotação mostra a diferença paga pela empresa.
46. **1.0.152** (18/11/2026, da v3.0.59 da Usaparts): validação de e-mail dos leads (`email/validar.ts`, `EmailValidationService`,
   campos `emailCheckedFor`/`emailInvalidAt`/`emailInvalidReason`; inválido fora do e-mail marketing); CT-e filtro `tipo`
   VENDA/COMPRA por `companyRoles` (migração preenche os antigos); NF-e guarda o vendedor (`seller`, do infCpl) e a
   conciliação mostra vendedor e frete da nota.
47. **1.0.153** (18/11/2026, da v3.0.60 da Usaparts): importação de NF-e aceita até 10.000 XMLs e 300 MB por vez
   (`NFE_IMPORT_LIMITS` em `fretes/nfe.ts`).
48. **1.0.154** (19/11/2026, da v3.0.61 da Usaparts): WhatsApp parava de receber (Evolution 2.3.7 / Baileys rc.9 não
   confirmava os avisos de Status; evolution-api#2778): `deploy/evolution/baileys-status.cjs` corrige o Baileys ao subir
   o contêiner (entrypoint no `docker-compose.yml`); `whatsapp.sh status` mostra se está aplicada. Vendedor da NF-e em
   Pedidos e expedição.
49. **1.0.155** (19/11/2026, da v3.0.62 da Usaparts): tela Conferência de frete (`fretes/conferencia.ts`, rotas
   `GET/PATCH fretes/conferencia`, migração `20261119120000_conferencia_frete` com `auditStatus`/`auditCause`/`auditNote`
   em `freight_shipments`); Pedidos com filtro de vendedor, `NOTA_MENOR_ESPERADO` e valor da tabela (`tableExpected`).
50. **1.0.156** (19/11/2026, da v3.0.63 da Usaparts): poupança de frete dos vendedores (`fretes/poupanca.ts`, tabela
   `freight_wallet_moves`, campanhas em `fretes_poupanca_campanhas`); painel gerencial (`fretes/gerencial.ts`, `GET
   fretes/gerencial`); resumo semanal de fretes por e-mail (`resumo-semanal.service.ts`); cotação com produto pelo SKU
   (`produto-sku.ts`) e caixas (`caixas.ts`); Conferência com filtro CIF/FOB; chat "Conversas da equipe".
51. **1.0.157** (20/11/2026, da v3.0.64 da Usaparts): poupança de frete = nota − (cotação + acréscimo), sem o CT-e
   (`walletEntry`); Mapa de vendas usa o DDD do telefone sem estado no cadastro (`MapRow.phoneUf`, `byPhone`).
52. **1.0.158** (20/11/2026, da v3.0.65 da Usaparts): Prisma 7.10.1 e override `effect` ^3.22.5 (alerta alto do
   `npm audit` no @prisma/config). node-forge 1.4.2 (moderado) segue: a 1.4.3 quebrou o `npm ci`.
53. **1.0.159** (20/11/2026): redes sociais pelo app da PLATAFORMA (modelo mLabs): as empresas só fazem o login.
   Apps cadastrados uma vez no painel (Postagens › Contas): Instagram (`postagens_ig_app`), Facebook (`postagens_fb_app`),
   Google/YouTube (`postagens_yt_app`) e TikTok (`postagens_tt_app`). Retorno único no painel (`/instagram/retorno`,
   `/facebook/retorno`, `/youtube/retorno`, `/tiktok/retorno`), que manda a pessoa ao endereço da empresa pelo state
   `<tenantId>.<código>` (rotas públicas `GET /api/public/postagens/<rede>/destino`). Código: `postagens/facebook-login.ts`,
   `youtube.ts`, `tiktok.ts`. Aparelho confiável no app instalado (da v3.0.66 da Usaparts, tabela `trusted_devices`).
   **Pendente (fora do código):** verificação da empresa e análise das permissões na Meta; verificação do app no Google
   (escopo youtube.upload); auditoria do app no TikTok (sem ela, os vídeos saem só como privados).
54. **1.0.160** (23/11/2026, da v3.0.67 da Usaparts): agendamento de coletas (`freight_pickup_schedules`, carrier
   `pickupBySchedule`, módulo `fretes_coletas` no sistema Fretes, perfil "Expedição (coletas)"), painel da TV com avisos
   falados; mensagem de ausência por número (`away.numberIds`); vídeo recebido como documento toca no chat; app do
   celular com grupos em Tudo (`juntos`).
55. **1.0.161** (23/11/2026, da v3.0.68 da Usaparts): Jadlog com `Authorization: Bearer <token>` (`jadlogAuth`);
   Pedidos mostram a última NF-e e a última importação de XML (`lastNfe`, `lastImport`).
56. **1.0.162** (23/11/2026, da v3.0.69 da Usaparts): cotação online de transportadoras do sistema SSW (`sswQuoteEnvelope`
   e `parseSswQuote` em `fretes/integracoes.ts`, SOAP sswCotacao.cotar; nome e domínio configuráveis, padrão genérico);
   resultado da cotação em cartões (troca para tabela, lembrada no navegador) e formulário em 3 passos; aviso de SEFAZ
   fora/instável/atrasada (`sefazHealth`, `GET fretes/sefaz/situacao`, alerta em fretes); campanha de frete
   ACRESCIMO (reajuste: tabela + %, promoção ganha); poupança com % por vendedor (`sellerPcts`, `pctFor`).
57. **1.0.163** (23/11/2026, da v3.0.70 da Usaparts): rastreamento pela chave da NF-e no SSW (`fretes/rastreio.ts`,
   `RastreioService`: na tela do pedido e a cada 30 min nos pedidos em aberto; marca entregue; colunas `trackingAt`,
   `trackingLast`, `trackingCarrier`); Análise de mercado fora dos marketplaces (`src/mercado`, tabela
   `market_analyses`, módulo `mi_mercado` no sistema Marketing Inteligente; IA Gemini ou Claude com pesquisa na web,
   só totais do CRM; também no menu de Fretes).
58. **1.0.164** (24/11/2026, da v3.0.71 da Usaparts): transportadora nova cadastrada sozinha pelo CT-e
   (`autoCarrierFromCte`, `CteService.autoCarrier`/`backfillCarriers`, colunas `quote`, `pickup`, `autoCreated`; entra
   com cotação, coleta e conciliação desligadas); histórico do WhatsApp liga o @lid à conversa do telefone pelas
   mensagens já gravadas (`lidOwners`, `resolveHistoryLids`) e botão "Juntar com a conversa certa"
   (`conversas/:id/juntar`).
59. **1.0.165** (24/11/2026, da v3.0.72 da Usaparts): cotação com frete + reajuste (`mode` na campanha) + % do vendedor
   (`ChargeHint`), poupança com base frete + reajuste (`surchargeBase`) e só com cotação/tabela (sem CT-e de base);
   lote em tabelas (`tabelas/situacao`, `tabelas/excluir`), transportadoras (`transportadoras/situacao`) e cotações
   (`cotacoes/cancelar`); campanhas em resumo com `MultiSelect`; CPF/CNPJ define PF/PJ; Web Push com envio de teste
   (`webpush/teste`, `pushError`, `pushBrowser`) e motivo das falhas no envio.
60. **1.0.166** (24/11/2026, da v3.0.73 da Usaparts): descadastro (`setEmailConsent` false) chama `leaveAllSends`:
   fluxos ATIVO viram SAIU e destinatários PENDENTE saem da fila; `enroll` ignora quem tem `emailOptOutAt`;
   `advance` tira do fluxo quem já tinha descadastrado; relatório mostra "Fora do envio".
61. **1.0.167** (24/11/2026, da v3.0.74 da Usaparts + trabalho só do SaaS): Web Push "Limpar inscritos que não
   funcionam" (`webpush/limpar-inscritos`, `cleanSubscribers`, pula Safari com `isApplePush`); nomes Multi dos 11
   sistemas em 3 pilares (`plataforma/sistemas.ts`, `web/src/lib/sistemas.ts`); padrão Por sistema + telas novas
   (`DEFAULT_BRANDING`, migração `20261125010000_padrao_por_sistema` muda só quem estava em MODERN/ATUAL); empresas de
   demonstração Prime Construtora (`scripts/demo-construcao.ts`, slug `prime`, tudo menos fretes) e Pulso Sports
   (`scripts/demo-fretes.ts`, slug `pulso`, só fretes), criadas por `deploy/demo.sh`; relógio da demo
   (`demo-relogio.ts`/`DemoRelogioService`: move as datas das empresas `isDemo` pelos dias passados, de hora em hora;
   não move `users.passwordChangedAt`/`lockedUntil`; tabelas com índice único em data andam em duas etapas); site com
   a frase nova, pilares, tour em vídeo (`apps/site/video/tour-*.mp4`) e Open Graph (`img/compartilhar.jpg`).
62. **1.0.168** (25/11/2026, da v3.0.75 da Usaparts): Preços e promoções com filtro pelos avisos (`alerta` na lista,
   `TIP_FILTERS`/`matchTip` em `precos/margem.ts`) e ordens `lucro`, `lucro_desc`, `lucro_falta`, `preco_asc`;
   Monitoramento distingue pasta de backups sem permissão (`denied`) e o `deploy.sh` deixa a pasta em 755 (o
   `instalar.sh` já cria assim).
63. **1.0.169** (25/11/2026, da v3.0.76 da Usaparts): `deploy/backup/backup.sh` guarda só as `BACKUP_KEEP_UPLOADS`
   (padrão 3, mínimo 2) cópias mais recentes de `crm-uploads-*` (na Usaparts, 30 cópias de 9 GB encheram o disco).
64. **1.0.170** (25/11/2026, da v3.0.77 da Usaparts): app de coletas (`/app/coletas`, `components/fretes/coletas-hoje.tsx`;
   `POST fretes/coletas/chegou` marca coleta de horário fixo como `period FIXA` + `slot`; `arrivedAt`, `collectedAt`,
   `volumes`, `invoices`; `pickupCountsRequired` na transportadora; `ColetasAvisoService` manda push 15 min antes do corte e
   da coleta); CT-e com `senderName` (preenchido dos XMLs antigos no boot), filtros `uf`/busca por documento, contadores pelos
   filtros, lista em cartões e DACTE (`/fretes/ctes/:id/dacte`, `lib/code128.ts`); cotação com `mapLimit` (6 tabelas) e 20 s
   por tabela (`fretes/limite.ts`); tipo de mercadoria em lote (`tabelas/mercadoria`); caixas sem peso máximo; Rodonaves
   (`rodonavesHint`, `rodonavesQuoteObject`); importação sugere Região e Cidade juntas; custo de publicidade do ML Ads por
   anúncio (`marketplace_ad_items`, `syncItemAds`, `adCostOf`, `adCostPass`/`adCostDays`); Web Push com `swConfirmed`.
65. **1.0.171** (25/11/2026, da v3.0.78 da Usaparts): Diagnóstico das tabelas de frete (`/fretes/diagnostico`,
   `GET fretes/ctes/diagnostico?dias=`, função pura `fretes/diagnostico.ts`): agrupa por transportadora os padrões dos CT-es
   conciliados (ICMS por dentro/a mais, alíquota, taxa com outro nome ou fora da tabela, componente acima/abaixo, peso,
   destinos sem regra, tabela vencida) e separa "Ajustar no CRM" de "Pedir à transportadora".
66. **1.0.172** (26/11/2026, da v3.0.79 da Usaparts): telas do menu por perfil (`roles.hiddenScreens`, migração
   `20261126120000_perfil_telas`; `screensOfModule`/`screenHidden` em `lib/navigation.tsx`, `ScreenGuard` nos layouts,
   `visibleNavigation(..., hidden)`; `/me` devolve `hiddenScreens`); busca de CT-e pelo número da NF (nNF dentro de
   `nfeKeys`, SQL em `cte.service.ts`); chat aceita XML (`envio.ts`, servido como download); links em nova janela com
   `?completo=1` (DACTE) para não cair no app de Chat.
67. **1.0.173** (26/11/2026, da v3.0.80 da Usaparts): versão de tabela que corrige a anterior vale na conciliação
   desde uma data (`freight_table_versions.ctesFrom`, migração `20261126150000_versao_ctes_desde`, `POST
   tabelas/:id/versoes/:vid/ctes-desde`, escolha em `fretes/versoes.ts` `pickVersionsAt`); cotação busca a faixa de CEP com
   `SET LOCAL enable_seqscan = off` (o Postgres lia `freight_rules` inteira); log "Cotação lenta" acima de 3 s.
68. **1.0.174** (27/11/2026, da v3.0.81 da Usaparts): a transação com `SET LOCAL enable_seqscan` por tabela esgotava o
   pool do banco (erro 500 em nova versão e na conciliação em lote). Troca por `rulesByCep` em `cotacao.service.ts`: faixa
   que começa mais perto do CEP (índice, sem transação) e, só se não cobrir, a busca completa.
69. **1.0.175** (27/11/2026, da v3.0.82 da Usaparts): `cteName` com vários nomes separados por `;` (até 200
   caracteres, `conciliacao.ts`); `isIcmsName` reconhece "IMP REPASSADO", "ICMS…", "IMPOSTOS", "TRIBUTOS" como o ICMS
   (também no Diagnóstico); `parseBaseList` aceita a coluna PRAÇA (vira "UF - PRAÇA") e prazo em texto.
70. **1.0.176** (27/11/2026, da v3.0.82/v3.0.83 da Usaparts): análise inteligente do CT-e com o Gemini gratuito
   (`POST fretes/ctes/:id/analise-ia`, `cte.service.ts` `aiAnalyze`; pedido e leitura em `fretes/cte-ia.ts`, extras do XML
   em `cteXmlExtras`; resultado em `freight_ctes.aiAnalysis`/`aiAnalysisAt`, migração `20261127150000_cte_analise_ia`;
   painel `CteAiPanel` em `pages/fretes/ctes.tsx`).
71. **1.0.177** (27/11/2026, da v3.0.84 da Usaparts): CT-e de transportadora com integração online ligada e sem tabela
   (ou pedido cotado pela API) fica CONCILIADO e aprovado (`onlineIntegrationFor` em `integracoes.ts`, `recSource` API);
   filtro `frete=CIF|FOB` pelo papel TOMADOR; `ordem=divergencia` (maior diferença primeiro, clique no card Diferença);
   Diagnóstico com transportadoras recolhidas.
72. **1.0.178** (27/11/2026, da v3.0.85 da Usaparts): leitura do print do orçamento (`POST fretes/cotacao/pecas-ia`,
   `pecas-ia.ts`: itens + cabeçalho; `geminiGrounded` aceita imagens) que preenche a cotação; texto para transportadora
   (`lib/fretes-texto.ts` `carrierQuoteText`, `CarrierTextPanel`); caixa cadastrada pelo número/nome na linha do volume.
73. **1.0.179** (27/11/2026, da v3.0.86 da Usaparts): resumo do vendedor com 2º envio (`DIGEST_SLOTS` em
   `relatorio-semanal.service.ts`, chaves `seller_weekly_2`/`seller_weekly_2_log`, `?envio=2`; começa mensal com menos
   informações) e dia do envio escolhido (`sendDay`: dia da semana no semanal, 1 a 28 no mensal; `reportCycle(..., sendDay)`).
74. **1.0.180** (30/11/2026, da v3.0.87 da Usaparts): Gemini com os modelos liberados para a chave
   (`mercado/gemini-modelos.ts`: lista do Google com cache de 1 h, apelidos `-latest`; o `gemini-2.5-flash` foi
   aposentado para chaves novas) e erro por modelo; leitura do orçamento em 3 passos (`PARTS_READ_PROMPT` sem pesquisa →
   `store_products` pelo SKU normalizado (`skuKey`) → `partsSearchPrompt` só do que faltar; `mergePartSources`).
75. **1.0.181** (30/11/2026, das v3.0.88 e v3.0.89 da Usaparts): leitura do print em segundo plano
   (`POST fretes/cotacao/pecas-ia` devolve `{id}`, `GET fretes/cotacao/pecas-ia/:id` dá o andamento; jobs em memória,
   15 min) para o proxy não cortar (504 aparecia como "sistema reiniciando"); medidas fora da Magazord pelo próprio
   Gemini, sem `google_search` (`geminiGrounded(..., { search, timeoutMs, maxTries, deadline })`); texto para
   transportadora acompanha os volumes da tela (`CarrierTextPanel` só fixa o texto quando editado).
76. **1.0.182** (30/11/2026, da v3.0.90 da Usaparts): leitura do print com Claude (`claudeVision` em `mercado/ia.ts`,
   `claude-opus-5-5`, esforço baixo, fallback do servidor; chave `assist_secret_claude`) ou Gemini (campo `ia` no
   formulário, lembrado no navegador); item com `codigo` (coluna Código = SKU) e `referencia` (número antes do nome);
   `catalogFor` acha na Magazord pelo SKU/código (sem zero à esquerda) ou pela referência no nome.
77. **1.0.183** (30/11/2026, da v3.0.91 da Usaparts): `QuotedItems` no cartão da cotação (cliente, documento do ERP,
   volumes com `label` = produto ou caixa, itens do `erpData`); `VolumeDto.label` (até 120, só exibição); Gemini tenta até
   6 modelos na leitura do print e, com todos sem cota, mostra aviso curto.
78. **1.0.184** (30/11/2026, da v3.0.92 da Usaparts): `FreightCarrier.onlyListedCities` (migração
   `20261130150000_transportadora_so_cidades_atendidas`; `PUT fretes/transportadoras/:id/regioes/so-atendidas`): com
   lista de cidades (regiões) importada, destino fora dela sai como SEM_COBERTURA (`CotacaoService.notServed`); leitura
   do orçamento pelo Claude no modelo mais barato (`claude-haiku-5-5`, sem fallback do servidor).
79. **1.0.185** (30/11/2026, da v3.0.93 da Usaparts): `TabelasService.newVersion` com transação de até 240 s (copiar
   ~20 mil regras levou 28 s na VPS da Usaparts e estourava os 5 s padrão) e `FOR UPDATE` na tabela contra dois cliques;
   `parseBaseList` aceita as colunas UNIDADE (base) e "Nº dias" (prazo).
80. **1.0.186** (30/11/2026, da v3.0.94 da Usaparts): cotação de frete de compra ou venda (`FreightQuote.operation`,
   `Role.freightQuoteMode` VENDA/COMPRA/AMBOS; migração `20261130190000_cotacao_compra_venda`): `compute` filtra as tabelas
   por `kind` (COMPRA_VENDA + o tipo da cotação); o perfil fixa o tipo (403 se pedir outro); `/me` devolve `freightQuoteMode`.
81. **1.0.187** (30/11/2026, das v3.0.95 e v3.0.96 da Usaparts): `itemIdOf` (concorrentes) decodifica o link e lê `item_id` do
   `pdp_filters` da página de produto do vendedor (`/up/MLBU...`); sem o anúncio no link, mensagem explicando. E da v3.0.96: anúncios
   dos concorrentes acompanhados (`ml_competitor_items.followed`, migração `20261130210000_concorrente_acompanhar`;
   `GET/POST marketplaces/concorrentes/anuncios`, `PUT .../anuncios/:id/acompanhar`): links colados, relidos todo dia.
82. **1.0.188** (30/11/2026, da v3.0.97 da Usaparts): concorrentes do e-commerce (`src/ecommerce-concorrentes`,
   tabelas `ecom_competitors` e `ecom_competitor_items`, migração `20261130230000_concorrentes_ecommerce`; módulo
   `concorrentes_ecommerce` no sistema `ecommerce` dos planos). Lê só o que o site publica: Store API do WooCommerce ou
   sitemap + preço marcado nas páginas (JSON-LD/microdados), respeitando o robots.txt; Cloudflare = BLOQUEADO, sem
   contornar. Compara com `store_products` pelos códigos (`ownCodes`/`rivalCodes`).
83. **1.0.189** (01/12/2026, da v3.0.98 da Usaparts): reforma tributária (`src/fiscal/reforma.ts`: `REFORMA_INICIO`
   01/01/2027, `ALIQUOTAS_REFERENCIA` por período com a CBS de 2027 pendente de resolução do Senado, leitura de IBSCBS,
   IBSCBSTot, IS e vTotDFe/vNFTot). CT-e ganha `freight_ctes.reform` (migração `20261201120000_cte_reforma_tributaria`);
   motor soma CBS/IBS por fora a partir de 2027 (`reformMode` AUTO/INCLUSO na versão da tabela); conciliação compara a
   CBS/IBS cobrada; margem troca PIS/COFINS por CBS+IBS+IS nas notas de 2027. DACTE com o bloco IBS/CBS/IS. Site: aviso
   e pergunta frequente sobre a reforma. Concorrentes do e-commerce: só com estoque, código de peça forte, Tentar de novo.
   Histórico de cotações: busca por CPF/CNPJ e orçamento. Bibliotecas: react-router 8.5.3, node-forge 1.4.4.
84. **1.0.190** (01/12/2026, da v3.0.99 da Usaparts): CT-e exporta planilha com os filtros da tela
   (`GET /fretes/ctes/exportar`, `src/fretes/cte-planilha.ts`, chave de acesso e situação na SEFAZ; filtros em
   `cteWhere`). Cancelamento de CT-e que chega antes do CT-e fica em `freight_cte_cancels` (migração
   `20261201150000_cte_cancelamento_pendente`) e é aplicado na importação. Concorrentes do e-commerce: `bestOwnMatch`
   (kit com kit, avulso com avulso), `sameKind` (mesmo tipo de produto), Trocar/Desfazer o vínculo manual (SKU ou código).
85. **1.0.191** (01/12/2026, da v3.0.100 da Usaparts): cotação impressa em `/fretes/cotacoes/:id/imprimir`
   (`pages/fretes/cotacao-impressa.tsx`, A4 com logo do branding da empresa e a filial com razão social, CNPJ e
   endereço; `GET /fretes/cotacoes/:id` devolve `unit`); opção "para o cliente". Cartões do CT-e: `sums.over`,
   `sums.under` e `sums.chargedWithRef` (a soma misturada das diferenças escondia o cobrado a mais).
86. **2.0.0** (01/12/2026, da v3.1.0 da Usaparts; numeração 2.0.N pedida pelo Diego): Postagens com plano do mês
   completo (`PLAN_MATERIALS` com CARROSSEL, `script` dos Reels, `slides` do carrossel, `briefingText`, imageIdea
   detalhada; `recentPostsText` manda os últimos posts e os já agendados para a IA não repetir). `social_posts` ganha
   `briefing`, `assigneeId`/`assigneeName`, `history` e `remindedAt` (migração `20261201180000_postagem_briefing`).
   Avisos ao responsável (`src/postagens/avisos.ts`): atribuída, alterada por outra pessoa e lembrete diário do prazo
   do material (2 dias antes), com link pelo endereço da empresa (`tenants.url`). `GET /postagens/responsaveis`.
87. **2.0.1** (01/12/2026, da v3.1.1 da Usaparts): e-mail marketing › Planejar com IA (`src/email/plano-ia.ts` e
   `plano-ia.service.ts`: resultados das campanhas, produtos vistos em `site_pageviews` × `store_products.path`, itens
   de carrinhos abandonados, estoque; só contagens vão para a IA; cria campanhas em rascunho com título, texto, produtos
   e botão). Postagens: `POST /postagens/ia/refazer` (refaz uma sugestão com instrução), `social_posts.preApproved`
   (migração `20261201200000_postagem_texto_aprovado`: texto aprovado no plano ou sem mídia; com a mídia, agenda direto),
   modo ao criar pelo plano (já aprovar, mandar para aprovação, rascunho) e "Aprovar e agendar" num clique.
88. **2.0.2** (02/12/2026, da v3.1.2 da Usaparts): leitura do orçamento pelo print (`src/fretes/pecas-ia.ts`) lê
   `cnpjEmitente` (a tela escolhe a filial com esse CNPJ) e `observacao` (vai para as observações; o nº de pedido nela
   vira a referência). Nova etapa `packingPrompt`/`parsePacking`: sugestão de embalagem com as caixas cadastradas ou
   palete, peso com faixa e peso cubado × real ("Usar a embalagem sugerida"). `BoxSuggestion` roda sozinha após o print.
89. **2.0.3** (02/12/2026, da v3.1.3 da Usaparts): nova versão de tabela copia as regras em segundo plano e em partes
   de 5 mil (`TabelasService.copyRules`, `freight_table_versions.copyFromId`, migração
   `20261202190000_versao_copiando_regras`; retoma no boot; versão bloqueada até terminar, descartar é permitido).
   Chat: `autoMergeByPhoto`/`sweepHidden` juntam a conversa só @lid com a do telefone de mesma foto (única), e
   `GET /chat/conversas/:id/juntar-sugestao`. Fretes: variável `is_redispatch` (cidade na lista "Redespacho:" da
   observação da regra) e aviso quando a tabela não cobra. Horários: `AT TIME ZONE 'UTC' AT TIME ZONE
   'America/Sao_Paulo'` nas consultas por hora/dia e "hoje" do monitoramento em Brasília.
90. **2.0.4** (02/12/2026, da v3.1.4 da Usaparts): CT-e › Baixar XMLs (`GET /fretes/ctes/xmls?parte=N`, 100 por
   página, a tela grava na pasta com `showDirectoryPicker`; sem ele, `GET /fretes/ctes/xmls.zip`, até 3 mil). Bolinhas
   de venda/compra e de quem paga (`companyRoles`). Aviso de CT-e cancelado depois de recebido: `freight_ctes.cancelledAt`,
   `cancelAckAt`, `cancelAckBy` (migração `20261202210000_cte_cancelamento_aviso`), filtro `cancelados=pendentes`,
   alerta `cte_cancelado` e `POST /fretes/ctes/:id/cancelamento-conferido`. Filtros da lista em `cteFiltersOf`.
91. **2.0.5** (03/12/2026, da v3.1.5 da Usaparts): várias transportadoras do SSW (`IntegrationsConfig.sswMore`, até 9
   além da principal; `sswList`; o PUT de integrações recebe `ssw.index` e `ssw.remove`; a cotação consulta todas as
   ligadas e `onlineIntegrationFor` reconhece cada uma pelo nome). Componentes e parâmetros editáveis durante a cópia
   das regras (`editableVersion(..., true)` no `updateVersion`).
92. **2.0.6** (03/12/2026, das v3.1.6 e v3.1.7 da Usaparts, sem os nomes novos dos sistemas da Usaparts): Painel de
   fretes para decisão (`fretes/decisao.ts`, `GET /fretes/painel/decisao`); app de Cotação no computador
   (`/cotacao-app`, manifesto `GET /api/app/manifest-cotacao.webmanifest` pela empresa do endereço) e aba Cotar no app do
   celular; PDFs dos CT-es (`lib/dacte-pdf.ts`, deps `jspdf` e `fflate` no web); frete por canal (`fretes/canais.ts`);
   diagnóstico com correção aplicável; campanha de despacho por terceiro; cidades atendidas em cartões
   (`parseCardsHtml`); avisos do servidor só na plataforma (`monitor_avisos` da empresa dona, `assertPlatform`) e vigia
   da Evolution (`deploy/whatsapp.sh vigia`, cron `/etc/cron.d/saascrm-whatsapp-vigia`, ligado pelo deploy);
   `MailService.sendNotice` (remetente `smtp_avisos` da empresa; sem ele, como `send`, com o da plataforma); página
   `/privacidade` e `POST /api/public/postagens/instagram/{desautorizar,exclusao}` (empresa pelo endereço; no painel da
   plataforma confere com o app da plataforma e procura a conta nas empresas que usam esse app); Google Shopping com nova
   tentativa; junção de conversa "Contato" sem erro de mensagem repetida.
93. **2.0.7** (04/12/2026, da v3.1.8 da Usaparts): frota do cliente (`frota/`, tabelas `customer_machines` e
   `machine_reminders`, rotas `/frota`, envio automático com intervalo aleatório; sem lista fixa de marcas,
   `COMMON_BRANDS` vazio); Garantia e devoluções (`garantia/`, tabelas `warranty_claims` e `warranty_events`, módulo
   `garantia` no sistema `atendimento` e no perfil padrão Pós-Vendas, migração dá o módulo a quem vê Pós-Vendas);
   conferência de frete com `acrescimo` (nota CIF abaixo do CT-e + %; acima vira aviso de poupança do vendedor);
   botão Nova cotação (formulário com `key` da navegação); mapa de vendas com endereço de entrega da Magazord;
   importação de tabela com a cidade própria vencendo a região; manifesto do app escolhido em `theme-init.js`.
94. **2.0.8** (04/12/2026, da v3.1.9 da Usaparts): campanha de frete `ACORDO_CTE` (acordo com a transportadora: CT-e
   = % do valor total da NF ou valor fixo, `agreementBase`, e onde valida, `validateIn`: conciliação e/ou conferência;
   não entra na cotação, `regras-nota.ts`); conciliação do CT-e pelo acordo (`recSource` `REGRA_NF`) e reconciliação
   dos últimos 180 dias ao salvar as campanhas (`CteService.reconcileAgreements`, injetado no `FretesController`);
   conferência com o esperado do acordo (CASE no SQL) e filtro de várias transportadoras (ids por vírgula); importar
   NF-e de uma pasta do computador (`lib/pasta-nfe.ts`, File System Access, só os arquivos novos em lotes .zip).
   Sem migração.
95. **2.0.9** (04/12/2026, da v3.1.10 da Usaparts): automação "Recuperar venda perdida" (`lostSalePreset` em
   `automacoes/fluxo.ts`, `POST automacoes/modelo/venda-perdida`, nasce desligada com o nome da empresa no texto);
   `automations.exitOnReply` (migração `20261204180000_automacao_sai_ao_responder`: sai do fluxo quando o lead manda
   mensagem no WhatsApp, conferido a cada minuto em `exitOnReplies`), condição `respondeu_whatsapp`, variáveis
   {vendedor}/{motivo} e números do WhatsApp no relatório do fluxo; "Simular na Magazord" na cotação
   (`POST fretes/magazord-frete`, permissão `fretes_cotacao` create); importação lê a isenção de cubagem
   (`cubageExemptM3`); diagnóstico `PESO_MENOR` (pesos em `recDetail.weights`) e total das taxas fora da tabela;
   conferência com resumo por vendedor (`sellers` no `freightAudit`).
96. **2.0.10** (06/12/2026, das v3.1.11 e v3.1.12 da Usaparts): cotação de compra com a filial como destino e o CEP
   do fornecedor como origem obrigatória (`prepare` devolve `originUf` pelo CEP do fornecedor, `purchase` e
   `recipientDoc` = CNPJ da filial para TDA/TDE; nas APIs online o fornecedor é o remetente; só CNPJ; `operation`
   no `inputSnapshot` para o "refazer cálculo"); tela esconde o documento do ERP e o repasse ao cliente na compra.
   Importação de NF-e com progresso em memória (`running` no `NfeService`), `GET fretes/nfe/importacoes/:id/situacao`
   (RODANDO / CONCLUIDA / INTERROMPIDA, filtrado pela empresa) e `NfeImportWatcher` nos dois layouts (aviso em qualquer tela).
97. **2.0.11** (07/12/2026, da v3.1.13 da Usaparts): filtro de várias transportadoras (inclusive emitentes de CT-e sem
   cadastro, `cnpj-XXXX`) em todas as telas de fretes e divergências do CT-e em várias; tarifário ME1 do Mercado Livre
   (`fretes/ml-tarifario`; aviso do Mercado Livre em `/api/webhooks/ml-tarifario/:token`, empresa pelo endereço com
   `requireFromHost`; `apiUploadForm` no `MercadoLivreService`, pois o `apiUpload` daqui já existia); atendimento ligado
   à NF-e (`invoiceKey`, itens da nota, produtos comprados); prazo aprendido dos CT-e; tempo de resposta e avisos do
   Assistente ML; Revenda sem frota; recompra pelo número do vendedor; Qualidade do atendimento (regras + Claude Haiku,
   áudios transcritos pelo Gemini; prompt genérico). A observação ao repassar contato ao vendedor é configurável por
   empresa (`chat_observacao_vendedor`, Números de WhatsApp; vazia = nada), em vez do texto fixo da Usaparts.
98. **2.0.12** (07/12/2026, da v3.1.14 da Usaparts): captura de CT-e na SEFAZ também pelos CNPJs das filiais com a
   mesma raiz do certificado A1 (uma linha em `freight_sefaz_configs` por CNPJ, NSU e pausa próprios; certificado,
   ambiente e período vêm da matriz); campo `catchUp` (primeira leitura ou "ler de novo": até 90 dias, sem o corte de
   dias); respiro entre consultas (2 s) e entre CNPJs (15 s), e para a rodada se a SEFAZ responder 656; Buscar agora em
   segundo plano. A migração daqui só cria a coluna: diferente da Usaparts, não zera o NSU da matriz das empresas.
99. **2.0.13** (08/12/2026, da v3.1.16 da Usaparts; a v3.1.15, texto fixo do lembrete ao repassar contato, não veio: aqui
   o texto é configurável por empresa): Diagnóstico das tabelas › "Acréscimo provisório sugerido" (`fretes/acrescimo.ts`,
   `GET/POST /fretes/ctes/diagnostico/acrescimos`): por transportadora, cobrado ÷ tabela nos CT-es e o % sugerido para
   uma campanha ACRESCIMO (também por UF); campanha com `autoAdjust` recalculada todo dia (6h, CT-es de 30 dias, teto
   50%, por empresa) e desligada quando a transportadora cobra perto da tabela.
100. **2.0.14** (08/12/2026, da v3.1.17 da Usaparts): Azul Cargo pela API Integração Fácil (ediapi.onlineapp.com.br/toolkit;
   homologação em hmg.onlineapp.com.br/EDIv2_API_INTEGRACAO_Toolkit): cotação online (um preço e prazo por serviço;
   token de 8 h guardado por empresa e ambiente) e etiqueta de envio (`fretes/azul-etiqueta*.ts`, `POST
   /fretes/azul/preparar|emitir`, `GET /fretes/azul/minutas`): com o XML da NF-e emite a minuta (AWB) com a forma de
   pagamento configurada (PX conta corrente por padrão), guarda em `freight_azul_awbs` (etiquetas, pedido sem o token e
   resposta) e imprime 10 x 15 por volume (Code 128 do AWB, layout a confirmar com a Azul). A emissão em produção só
   depois da validação da Azul (JSON da minuta de teste para api.toolkit@voeazul.com.br). Os CT-es da Azul seguem
   conferidos pela tabela (a Azul não entra na aprovação automática das transportadoras de API). Braspress com login
   da API por filial (`braspress.units`; sem login da filial, o geral). `main.ts`: corpo de até 2 MB em `/api/fretes/azul`.
101. **2.0.15** (08/12/2026, da v3.1.18 da Usaparts): resultado das vendas na Visão geral de Marketplaces
   (`GET /marketplace-planejamento/resultado?periodo=mes|mes_anterior|30d|7d`): vendido, valor limpo e % exata de todos os
   canais (Mercado Livre pelos pedidos dele, com o frete real de cada envio lido de `/shipments/{id}/costs` e guardado em
   `marketplace_shipment_costs`; os outros pela Magazord, com a tarifa do marketplace ou a informada à mão em
   `PlanConfig.manualFees`), produto sem custo fora da conta, contra a meta de margem (`PlanConfig.targetMarginPct`;
   no SaaS começa vazia, cada empresa define). Vigia de preço em Preços e promoções (`marketplace_price_watches`,
   `precos/vigia.ts`): a cada 6 horas confere o lucro no preço do ML, sugere o preço do mínimo (modo `margem_venda`) e
   avisa por push; envio com um clique; só empresas com Preços no plano e acesso liberado; sem meta nem mínimo, fica
   "Falta dado". Carrinho abandonado vira "Campanha enviada" (`contactStatus` CAMPANHA) quando a automação manda o e-mail
   ou o WhatsApp, e Recuperado se o cliente comprar. WhatsApp das automações com intervalo aleatório por número
   (`automacoes.whatsapp_intervalo`, padrão 2 a 10 min). Etiqueta da Azul: volumes só com os campos da API e lojas pela
   cidade e pelo estado quando não há loja perto do CEP.
102. **2.0.16** (09/12/2026): site novo em `apps/site` no modelo pedido pelo Diego (estilo das plataformas de e-commerce,
   dinâmico): telas atuais do sistema (`img/sys-*.jpg`, tiradas das empresas de exemplo com o script de captura), seção
   de lucro real nos marketplaces, diferenciais recentes, mapa de integrações com linhas animadas até o logo da SG
   (todas as integrações do SaaS, com o ramo de Tcar/Tecinco, Trier e Linx), auditoria de frete (cobrado × tabela × nota;
   "+ de R$ 10 mil/mês" foi frase pedida pelo Diego), recompra e automações, planos e contato vindos de
   `/api/public/site`. O formulário "Agendar demonstração" abre o WhatsApp comercial (ou o e-mail) com os dados; não grava
   lead. Os vídeos por segmento saíram do site (pasta `apps/site/video` apagada). `apps/web/index.html` ganhou título,
   descrição e imagem para a prévia do link (WhatsApp guarda a prévia antiga por um tempo; teste com `?v=2` no fim).
103. **2.0.17** (09/12/2026, da v3.1.19 da Usaparts): tabela de frete com `weightPerVolume` (migration
   `20261213120000_peso_por_volume`; `heaviestVolume` em `motor.ts`): o peso final vale por volume. Cotação SSW com
   aviso (OnlineQuote `warning`) usa o valor e mostra o aviso sem HTML. A cotação mostra só as opções que atendem; erro,
   sem cobertura, sem tabela ou vencida vão para o grupo recolhido. Selo "Tabela conferida" por empresa (setting
   `fretes.tabelas_conferidas`, `GET/PUT /fretes/tabelas-conferidas`, `components/fretes/tabela-conferida.tsx`).
104. **2.0.18** (09/12/2026, da v3.1.20 da Usaparts): o selo "Tabela conferida" passa a ser marcado na tabela de frete
   (lista e detalhe de Tabelas de frete, `TableCheckControl`), não mais na cotação. `PUT /fretes/tabelas-conferidas` recebe
   `tableId` e guarda (setting `fretes.tabelas_conferidas`, por empresa) a versão publicada e a vigência do momento; o selo
   some se outra versão for publicada, a vigência mudar ou a tabela vencer. Chaves antigas da cotação online são
   descartadas. Na cotação o selo só aparece e leva à tabela.

105. **2.0.19** (09/12/2026, da v3.1.21 da Usaparts): cotação pelo SSW (`parseSswQuote`): valor com mensagem de erro só
   vira aviso nos avisos conhecidos (`SSW_WARNING`: área de risco, difícil acesso, agendamento, TDA, TRT); mensagem de
   destino não atendido (`SSW_NOT_SERVED`) é erro mesmo com valor. Corrige transportadoras do SSW que devolviam valor para
   destino que não atendem e apareciam como opção desde a 2.0.17.
106. **2.0.20** (09/12/2026, da v3.1.22 da Usaparts): integração da Alfa Transportes (`AlfaConfig` em `integracoes.ts`,
   chave `idr` geral e por filial, criptografada; cotação `POST /cotacao/v1.2/` com `modoJson: 1`, status 14 com valor
   vira aviso de redespacho; rastreamento `POST /rastreamento/v1.3/` pelo número da NF, usado em `rastreio.service.ts`
   quando a transportadora do pedido tem "Alfa" no nome). Filtro de transportadoras com o formato "!,id1,id2" (todas
   menos estas, `expandCarrierFilter`) quando a maioria está marcada (antes, mais de 200 davam erro). Filtro por vendedor
   na lista de CT-e (`vendedores`, separados por |, pelo vendedor das NF-es). Despacho do cadastro da transportadora
   também nas cotações online; `carrierIdByName` escolhe o cadastro de nome igual quando há mais de um.
107. **2.0.21** (09/12/2026, da v3.1.23 da Usaparts): tela Logística e Fretes › Rastreamento (`GET /fretes/rastreamento`,
   `RastreioService.list`, `pages/fretes/rastreamento.tsx`): pedidos com NF, última ocorrência, previsão e entrega, busca
   e filtros. Rastreio pela API da Jadlog (tracking/consultar em prd-traffic.jadlogtech.com.br), Braspress (v3 byNf) e
   Rodonaves (tracking-apigateway, token próprio) com as credenciais da cotação (`IntegracoesService.carrierTracking`).
   Aba Conversa no atendimento (`GET /atendimentos/:id/conversa`, só leitura). Motivo de perda "Lead desqualificado"
   (migração `20261214120000_motivo_lead_desqualificado`) e filtro de motivo com vários ids. Azul: serviços marcados que
   não vêm na consulta geral (ex.: ECOMM_CORP) são pedidos à parte pelo `SiglaServico`; etiqueta com volumes sem peso
   divide o peso total da cotação ou da nota (`fillVolumeWeights`).
108. **2.0.22** (09/12/2026, da v3.1.24 da Usaparts): Poupança de frete em três cores: verde (sobra), amarelo (abaixo
   de cotação + acréscimo) e vermelho (nota abaixo do próprio CT-e). `walletBalances` soma `abaixoCte`/`notasAbaixoCte`
   por vendedor e o total sai em `totals.abaixoCte` (quadro e coluna "Abaixo do CT-e").
109. **2.0.23** (10/12/2026, da v3.1.25 da Usaparts): Reativação de clientes adormecidos (`apps/api/src/reativacao`,
   tabelas `reactivation_*`, permissão `reativacao` no sistema MultiCampanhas): importa a planilha do ERP (.xls em HTML
   com rowspan, .xlsx ou .csv) ligando pelo código do cliente (cria o lead se não existe), envio em fila pelo WhatsApp
   do vendedor de cada cliente com o intervalo das automações (`waFreeAt`/`waUsed`, mesmo `waNext`) e só em horário
   comercial, acompanhamento a cada 10 min (envios dos fluxos, resposta, pré-venda com origem "Reativação de clientes",
   venda) e painel por lista e vendedor. Telefone fixo conta como sem WhatsApp; reimportar não apaga campos que não
   vieram. Automação: passo Enviar WhatsApp com `numberId: "VENDEDOR"` e `imageId` (biblioteca de imagens do e-mail).
110. **2.0.24** (10/12/2026, da v3.1.26 da Usaparts): Reativação: anexo do computador (`POST reativacao/anexo`, kind
   `reativacao-anexo`; foto e vídeo até 16 MB vão como mídia, o resto como documento; `sendAutomatic` com `doc.kind`) e
   número fixo que envia (`reactivation_sends.numberId`, `fileName`; migração `20261216120000_reativacao_anexo_numero`;
   `numbers` no overview); .xls "Página da Web" sem dados dá aviso. Fretes: ICMS a creditar só dos CT-es em que a
   empresa é tomadora e filtro por tomador (CT-e e Painel); selo verde "Cotação online"; etiqueta da Azul retirada
   (modelo `FreightAzulAwb` mantido) e rastreio da Azul pela chave da NF-e (`/api/Rastreio/Consultar`,
   `parseAzulTracking`). Automações: `dedupeName` no {produto} e no máximo 1 WhatsApp automático por cliente a cada
   `porCliente` horas (padrão 24, 0 desliga).
111. **2.0.25** (10/12/2026, da v3.1.27 da Usaparts): Reativação: início programado do envio
   (`reactivation_sends.startAt`, migração `20261217120000_reativacao_agendar`; a fila espera e depois segue o horário
   comercial), botão Baixar lista (`GET reativacao/listas/:id/exportar`, CSV com `membersCsv`, registrado na
   auditoria), lead com as etiquetas "reativação" e o nome da lista e com `clientSellerId` (o `sync` corrige as listas
   já importadas em `fixLeads`), {nome} pula números/documentos no começo, janela de envio com `min-w-0` e aviso acima
   de 16 MB. Leads: "E-mail incorreto"/"Descadastrou" na lista e na ficha, filtro `emailStatus=descadastrado`.
   Automações: `emailOnly` + `exitOnEmailBlocked` (sai dos fluxos só de e-mail quem tem e-mail devolvido, inválido ou
   descadastrado). Campanha: recusa 4xx aparece como temporária.
112. **2.0.26** (11/12/2026, da v3.1.28 da Usaparts): Reativação: a tela dava erro 500 quando um cliente já tinha
   pré-venda (o `enrich` pedia `code` em `serviceRecord`, campo que não existe); agora usa `recordId` (link
   `/pre-vendas?abrir=`, coluna "Pré-venda aberta" no CSV). Intervalo do WhatsApp automático (`waNext`) restaurado da
   última mensagem "Automação"/"Reativação" das últimas 3 horas ao reiniciar (`restoreWaGaps`, chamado no tick das
   automações e antes do envio da reativação).
113. **2.0.27** (11/12/2026, da v3.1.29 da Usaparts): Cotação: `cityInfo` em cada opção (lista de cidades atendidas:
   somente retirada com base/endereço e observação da cidade), aviso amarelo `CityInfoNote` nos cartões e na lista,
   inclusive nas cotações online (transportadora achada pelo nome). Reativação: situação `PERDEU` (pré-venda com
   `saleStatus` NAO), métrica "Perdidas" no painel, listas e por vendedor; "Em atendimento" só as abertas. WhatsApp:
   `evolutionErrorText` (erro legível, "o número ... não tem WhatsApp"); na reativação esse caso vira PULADO.
114. **2.0.28** (11/12/2026, da v3.1.30 da Usaparts): Reativação: `isAutoReply` (resposta automática do WhatsApp
   Business pelo texto típico ou em menos de 8 s) não conta como resposta; conversa arquivada ou marcada "não precisa
   responder" no chat sem resposta da equipe também não. Motivo em `reactivation_members.replyNote` (migração
   `20261218120000_reativacao_motivo_resposta`), mostrado na lista de clientes e na coluna "Observação da resposta" do CSV.
115. **2.0.29** (11/12/2026, da v3.1.31 da Usaparts): Reativação com proteção do número: limites por empresa
   (`reativacao.limites`: padrão 15 por dia por número, 8 a 20 min entre mensagens; botão "Limites de envio"), pausa
   automática após 3 erros seguidos (`reactivation_sends.pauseReason`), anexo só para quem já respondeu, linha "responda
   SAIR" (`optOutLine`) e quem responde SAIR fica com `reactivation_members.optOutAt` (fora dos envios e fluxos).
   Migração `20261219120000_reativacao_protecao`; `waHold` nas automações; lição `reativacao.protecao` na trilha.
116. **2.0.30** (11/12/2026, da v3.1.32 da Usaparts): cotação da Rodonaves pela simulação da API
   (`POST /api/v1/simula-cotacao`, `rodonavesSimBody`): não exige o destinatário cadastrado na base da Rodonaves nem os
   endereços de coleta e entrega (a `gera-cotacao` exigia).
117. **2.0.31** (11/12/2026, da v3.1.33 da Usaparts): os parâmetros da versão da tabela voltam a salvar (`reformMode`
   faltava no `SettingsDto`); CT-e recebido a pagar conferido pela tabela da filial que paga, na rota até a cidade de
   origem (`payerRoute` em `fretes/conciliacao.ts`, usado na conciliação e na análise do CT-e).
118. **2.0.32** (11/12/2026, da v3.1.34 da Usaparts): cotação da Rodonaves lê o preço em `Value` e o prazo em
   `DeliveryTime` da resposta da simulação (`parseRodonaves` em `fretes/integracoes.ts`; a gera-cotacao usava
   `FreightValue`).
119. **2.0.33** (11/12/2026, da v3.1.35 da Usaparts): prazo da tabela de frete para cidade com preço próprio sem prazo
   vem da lista de cidades atendidas (na importação e na cotação, sem reimportar); login da API do SSW sempre em
   minúsculas (em maiúsculas o SSW responde "usuário inválido"), com aviso na tela.
120. **2.0.34** (14/12/2026, da v3.1.36 da Usaparts): chat envia sem travar a tela (fila de envio na ordem, caixa limpa
   na hora e texto/anexos voltam se falhar, em `chat-page.tsx`); envio pelo WhatsApp acima de 5 s vai para o log com
   "com reconexão" quando houve Connection Closed (`onSlow` em `whatsapp/evolution.ts`).
121. **2.0.35** (14/12/2026, da v3.1.37 da Usaparts): integração Magazord → Shopify (`apps/api/src/shopify`, tabela
   `shopify_products`, tela `settings/shopify-tab.tsx`): produtos, fotos, preço pelo câmbio informado, estoque a cada
   15 min, categoria, coleções por marca/linha, cadastro com Gemini no idioma da loja (sem inventar), apagar tudo e
   recadastrar; rotina só para empresa com acesso liberado (`moduleActive`). Linha livre escolhida pela IA a partir das
   categorias (sem a lista de linhas da Usaparts); fornecedor sem marca = nome da empresa. Janela de envio da
   Reativação cabe na tela.
122. **2.0.36** (14/12/2026, da v3.1.38 da Usaparts): câmbio da loja Shopify pode vir da PTAX de venda do Banco Central
   (API Olinda, `ptaxUrl`/`lastPtax` em `shopify.ts`, `refreshRate` antes de cada rodada, cache de 1 h; GET
   `/integracoes/shopify/ptax` para o botão PTAX). No SaaS o padrão é câmbio informado à mão (`rateSource: 'MANUAL'`).
123. **2.0.37** (14/12/2026, da v3.1.39 da Usaparts): na loja Shopify, cada produto entra também na coleção da linha (todas as marcas), além da marca e da linha da marca (`collectionTitles` em `apps/api/src/shopify/shopify.ts`).
124. **2.0.38** (15/12/2026, só no SaaS): integração padrão com o **Shopify** como loja virtual (`apps/api/src/lojas/provedores/shopify.ts`, chave `shopify`, módulo `loja_shopify`), no modelo de Tray/Nuvemshop: OAuth com o app da SG (Client ID e Client secret em Plataforma › loja Shopify), hmac conferido na volta, token que expira (1 h) renovado com o refresh token (90 dias), Admin GraphQL 2026-10 com paginação por cursor; clientes, pedidos (o Shopify libera 60 dias com `read_orders`), checkouts abandonados e produtos. A volta do OAuth das lojas passou a ler a consulta crua (o Shopify assina todos os parâmetros). Falta: criar o app da SG no Dev Dashboard do Shopify (redirect `https://crm.sgmulticonecta.com.br/api/lojas/shopify/oauth/retorno`, escopos read_customers, read_orders, read_products) e pedir o acesso a dados protegidos de clientes. Site com o logo do Shopify.
125. **2.0.39** (15/12/2026, da v3.1.40 da Usaparts): loja no Shopify escolhe a IA do cadastro (`aiProvider`: Gemini ou Claude Haiku `claude-haiku-5-5` via `aiWrite`, chave `SECRET_KEY('claude')`, até 300 por rodada); Gemini com 6 s entre chamadas, parada na cota e `aiDone`/`aiFailed`/aviso com o último erro na tela. O tema Shopify da Usaparts não vem para o SaaS.
126. **2.0.40** (15/12/2026, da v3.1.41 da Usaparts): loja no Shopify publica cada produto na Loja Online e nos catálogos dos mercados (`sitePublications`, coluna `shopify_products.publishedAt`, até 400 por rodada); reforma tributária com a CBS de 2027 em 10,4% (referência 10,5% do Senado, PRS 76/2026, menos 0,1 p.p.) em `fiscal/reforma.ts` e `lib/impostos-ref.ts`; 2028 segue pendente.
127. **2.0.41** (15/12/2026, da v3.1.42 da Usaparts): CT-e da Azul sem tabela/cotação conferido pela recotação na API da Azul (`azulRequote` em `integracoes.service.ts`, `azulExpected`/`isDisplacement`/`isAzulCarrier` em `fretes/integracoes.ts`, bloco no `reconcileOne` de `cte.service.ts`) + campo `displacementFee` (taxa de deslocamento por CT-e) na integração Azul; Shopify `gql` tenta de novo até 3 vezes em falha de rede (espera de 2 min).
128. **2.0.42** (17/12/2026, da v3.1.43 da Usaparts): **Compras** (`apps/api/src/compras/*`, migração `20261222120000_compras`, módulo `compras` no novo sistema `compras` (MultiCompras) de `sistemas.ts`, página `compras-page.tsx`; sem perfil padrão equivalente, então não entrou em `perfis-padrao.ts`); **redespacho pelo centro logístico** (`fretes/redespacho.ts`, `redispatchResults` em `cotacao.service.ts`, flags `redispatch` em transportadora e tabela, migração `20261223120000_redespacho`, `pages/fretes/redespacho.tsx`; tabela de redespacho fica fora da cotação normal e da conciliação; teste em `fretes-redespacho-centro.spec.ts`, o `fretes-redespacho.spec.ts` antigo foi mantido); filtro de filial dos CT-e pela tomadora (`cteUnitFilter`, `scopeWhere` async); **postagens com vídeo até 300 MB** (Stories 100 MB): upload direto no disco (`diskStorage` em `uploadDir/_tmp`), `FilesService.saveTempFile`/`pathOf`, envio em partes (`res.sendFile` com Range), `client_max_body_size 310m` em `deploy/certificados.sh`, prévia fiel (`PostPreviewMedia`); nº da cotação no texto para a transportadora; Alfa sem card de erro em filial sem chave.
129. **2.0.43** (17/12/2026, da v3.1.44 da Usaparts): busca da SEFAZ guarda o que veio e não virou CT-e novo (`FreightSefazRun.details`, migração `20261224120000_sefaz_detalhes`, `docKey` em `fretes/sefaz.ts`, "Ver o que não entrou" em `pages/fretes/filiais.tsx`); os testes de redespacho já estavam separados (`fretes-redespacho.spec.ts` e `fretes-redespacho-centro.spec.ts`).
130. **2.0.44** (17/12/2026, da v3.1.45 da Usaparts): cotação com redespacho à escolha do operador (`redispatchFrom` FILIAL/CENTRO em `fretes/cotacao.service.ts` e no `QuoteDto`; saindo do Centro Logístico só entram as tabelas de redespacho, com origem no CEP dele; escolha "Como vai a carga?" em `pages/fretes/cotacao.tsx`); MultiCompras como sistema próprio na escolha de sistemas e no menu de troca (`lib/sistemas.ts`, `sistemas-menu.tsx`) e a permissão `compras` antes de Administração; Shopify (loja internacional): coleções só no produto novo (`productSetVars` e `collectionIds`), as atualizações não mexem nas coleções ajustadas na loja. O adaptador `lojas/provedores/shopify.ts` não envia coleções.
131. **2.0.45** (17/12/2026, da v3.1.46 da Usaparts): CT-e com o número da NF vinculada na lista (`nfeNumbers`/`nfeValue` em `fretes/cte.service.ts`, `pages/fretes/ctes.tsx`) e colunas VALOR NF(S) e FRETE NA NF no Excel (`cte-planilha.ts`); leitura do orçamento: peso bruto da Tcar pelo código (`erpFor`, origem `TCAR`) e conferência com produtos parecidos da Magazord (`similarParts`, `checkAgainstSimilar`, origem `PARECIDA`: peso da IA fora de metade a dobro da mediana vira o do cadastro) em `fretes/pecas-ia.ts` e `cotacao.service.ts`; tarifário ME1 com faixas de peso menores (`WEIGHT_BANDS` em `fretes/ml-tarifario.ts`).
132. **2.0.46** (17/12/2026, da v3.1.47 da Usaparts): redespacho com vários endereços do Centro Logístico (`hubs` com `tableIds`, `hubId` no 1º trecho, `hubsFor`, cotação "já está no centro" por endereço com `redispatchHubId`, `compute` com `tableIds`, `redispatchView` com as tabelas) em `fretes/redespacho.ts`, `cotacao.service.ts` e `pages/fretes/redespacho.tsx`/`cotacao.tsx`; 1º trecho pela cotação da transportadora até o CEP do centro (`pricing` COTACAO: tabela, API ou SSW, a mais barata dela); Compras: importação até 500 mil linhas e 100 MB e botão "Baixar planilha modelo" (`compras-page.tsx`).
133. **2.0.47** (17/12/2026, da v3.1.48 da Usaparts): NF-e guarda o pedido da loja virtual dos dados adicionais (`ecommerceOrderOf` em `fretes/nfe.ts`, coluna `freight_nfes.ecommerceOrder`, migração `20261225120000_nfe_pedido_ecommerce`); rastreio dos envios do Mercado Livre pela API (`fretes/rastreio-ml.ts`, `fetchMl` em `rastreio.service.ts`: nota → pedido da Magazord → `mlOrderIdOf` (número de 16 dígitos começando com 2000, conferido em `/orders/{id}` ou `/packs/{id}` da conta ligada) → `/shipments/{id}`, `/history` e `/carrier` com `x-format-new`; colunas `ecommerce_orders.marketplaceOrderId`/`marketplaceAt` e `freight_shipments.mlShipmentId`, migração `20261225130000_rastreio_mercado_livre`; `apiGet` com `extraHeaders`; a cópia de pedidos da Magazord relê os do Mercado Livre dos últimos 90 dias).
134. **2.0.48** (18/12/2026, da v3.1.49 da Usaparts): vendedor no rastreamento e nas cotações (`fretes/vendedor.ts` `sellerMatches`; `PedidosService.ownSellers` e `ownQuoteScope`/`quoteSellers` na cotação, alcance OWN; `freight_quotes.sellerId`/`sellerName`, migração `20261226120000_cotacao_vendedor`; filtro compra/venda e perfis que só cotam compra ou venda veem só esse tipo); MultiKits (`apps/api/src/kits/*`, tabela `kits`, migração `20261227120000_kits`; módulo `kits` no sistema MultiLoja (`ecommerce`, sob consulta); sharp + fontes DejaVu no Dockerfile da API para a capa; `MagazordService.apiGet/apiSend/storeIdOf`; `ShopifyService.upsertKit/aiKey`; cadastro na Magazord: `POST /v2/site/produto` tipo 3, derivação, `POST /v2/site/kit/{codigo}/itens`, `POST /v1/preco` com `kitSetup`, capa por `/v2/site/midia/upload`); Tributos na loja (`apps/api/src/loja-tributos/*`, arquivo público `/api/loja/tributos.js` com a empresa pelo endereço via `requireFromHost`, CBS/IBS com base = preço − ICMS informado, data de início e `?tributos=teste`).
135. **2.0.49** (18/12/2026, da v3.1.50 da Usaparts): Etiquetas Correios pelo XML da NF-e (`fretes/etiqueta-correios.ts`: `labelFromNfe`, `labelProblems`, `prePostagemBody`, `reciboOf`/`pdfOf` pelo conteúdo da resposta; `fretes/etiquetas.service.ts` e `etiquetas.controller.ts` em `/fretes/etiquetas`; tabela `correios_labels`, migração `20261228120000_etiquetas_correios`; `IntegracoesService.correiosCall`/`correiosProducts` com o token do cartão de postagem; API Pré-postagem: `POST /prepostagem/v1/prepostagens`, rótulo `LINEAR_100_150` por `/rotulo/assincrono/pdf` + `/rotulo/download/assincrono/{idRecibo}`, cancelamento `DELETE /prepostagens/{id}`; página `pages/fretes/etiquetas.tsx`); rastreio dos Correios no `rastreio.service.ts` (`/srorastro/v1/objetos/{codigo}?resultado=T`, `parseCorreiosTracking`, código de objeto `isCorreiosCode`).
136. **2.0.50** (18/12/2026, da v3.1.51 da Usaparts): intervalo próprio por número nas mensagens automáticas de WhatsApp (`automacoes/intervalo.ts`: `cleanNumberGaps`; `waGap` com `numeros` em segundos, `waGapMs`, `waHold(tenantId, ...)` ignora a espera da reativação para número com regra própria; tela Automações › WhatsApp › "Números com regra própria (segundos)"); sharp 0.35.6 (a 0.34.5 tinha vulnerabilidades altas na libvips e o CI barrava as 2.0.48/2.0.49).
137. **2.0.51** (18/12/2026, da v3.1.52 da Usaparts): tributos no resumo do carrinho (`tributosScript`: `cart()` em `.resumo-compra .valor-total-pagar`, base = valor à vista); Etiquetas Correios com o grupo `<entrega>` da NF-e (`delivery`/`useDelivery`, `labelTarget`; PATCH com `useDelivery`, padrão o local de entrega); rastreio dos Correios sem código procura nas pré-postagens do contrato (GET /prepostagem/v2/prepostagens, `prePostItems`/`prePostCodeFor`, cache de 20 min por empresa) e não cai mais no SSW; busca por código dos Correios (GET /fretes/rastreamento/correios/:codigo); CT-e "Encerrar sem contar nos painéis" (`ignoredAt`/`ignoredBy`, migração `20261229120000_cte_encerrado_sem_contar`, POST /fretes/ctes/:id/voltar-a-contar) e filtro fiscal (`fiscal=AUTORIZADOS|CANCELADOS`).
138. **2.0.52** (18/12/2026, da v3.1.53 da Usaparts): Kits pela análise só dos pedidos pagos da loja (sem as notas), com os SKUs ligados ao catálogo inteiro (`store_products` por código e `externalId`, `canon`), produtos fora do ERP entram, pares 2+ vezes e resumo da análise (`storeProducts`, `tcarProducts`, `pairs`, `suggestions`, `outOfStore`); cadastro do kit na Magazord com o passo `fotos` (capa principal, montada sozinha por `makeCover` se faltar, e as fotos de cada produto reenviadas por `/v2/site/midia/upload`); Shopify também monta a capa se faltar; `fetchImage` com 2 tentativas e o motivo no erro; menu Imprimir da cotação `w-72`.
139. **2.0.53** (21/12/2026, da v3.1.54 da Usaparts): histórico do WhatsApp com "Importar mensagens do aparelho" ligado sem o limite da data de cadastro do número (`historyFloors`), antes número novo importava 0; script de tributos com a faixa "modo teste (só você vê)" e `?tributos=sair`.
140. **2.0.54** (21/12/2026, da v3.1.55 da Usaparts): integração J&T Express (`src/fretes/jt.ts`, assinatura Base64(MD5) do Open Platform Brasil): cotação online (`JT`), etiqueta pela NF-e em Etiquetas (serviço `JT:EZ`, pedido addOrder + PDF printOrder, cancelOrder) e rastreio pela chave da NF-e (logistics/trace command 1); configuração por empresa em Filiais › Cotação online. Conferido no ambiente de testes da J&T.
141. **2.0.55** (21/12/2026, da v3.1.56 da Usaparts): importação do histórico do WhatsApp sem derrubar a API: cada pedaço do messages.set é enxugado ao chegar (`slimHistory`: só conversas do período, sem grupos e sem miniaturas) e o original sai da memória; totais da importação no cartão do número (coluna `historyStats`, migração `20261230120000_whatsapp_historico_totais`) e log do pedaço recusado no webhook (`main.ts`).
142. **2.0.56** (21/12/2026, da v3.1.57 da Usaparts): histórico do aparelho no chat: com "Importar mensagens do aparelho", a conversa importada fica ABERTA (não arquivada) e as não lidas ficam como no celular (`phoneStatus` da mensagem, `phoneUnread`/`readOnPhone`, `mirrorPhoneUnread` por conversa do pedaço); migração `20261230130000_historico_aparelho_no_chat` reabre as conversas que a importação tinha arquivado.
143. **2.0.57** (22/12/2026, da v3.1.58 da Usaparts): Imprimir da cotação de frete volta a funcionar (`apps/web/nginx.conf` libera o quadro só em `/fretes/cotacoes/<id>/imprimir`, com `frame-ancestors 'self'`/`SAMEORIGIN`; o resto segue DENY); cotação com o frete da transportadora e o valor a cobrar lado a lado e ícone do modal (`modal` no resultado, `modalOf`/`MODAL_LABEL`); mysql2 (override) 3.27.0 por segurança; skills de terceiros grátis em `.claude/skills` (ver `ORIGEM.md`).
144. **2.0.58** (22/12/2026, da v3.1.59 da Usaparts): segurança. 2FA sem zerar as tentativas antes do código (`auth.service.ts`); guard só aceita token de acesso com família de sessão e sem `purpose` (`auth.guard.ts`); inscrição do push do app só para os serviços de notificação (`pushEndpointOk` em `push.service.ts`); `/api/files/:id` recusa `etiqueta-correios`, `etiqueta-jt` e `garantia` (só pelos módulos); Evolution com usuário próprio `evolution` no PostgreSQL (`garantir_banco_evolution` em `deploy/lib.sh`, `EVOLUTION_DB_AUTH` no compose, com volta ao usuário do CRM até a troca terminar; `deploy.sh` relê o `lib.sh` antes); HTTPS só TLS 1.2/1.3 nos sites gerados por `deploy/certificados.sh`; nota do `GITHUB_TOKEN` só de leitura no `.env.example`.
145. **2.0.59** (22/12/2026, da v3.1.60 da Usaparts): layout novo. `TableCell` sem `whitespace-nowrap` (número/data com `tabular-nums whitespace-nowrap`); barra de filtros `components/list-filters.tsx` (busca, período, filtros principais, "Mais filtros" em Sheet e etiquetas removíveis) em `records-list.tsx` (rótulo "Tipo de produto" mantido) e `leads-page.tsx`; `PageHeader` com título de 24 px; tokens `--success`/`--warning`/`--brand-soft` e `--input` com contraste 3:1; regra `pointer: coarse` de 44 px e abas/grupos que rolam no celular; chat com segmentado Minhas|Equipe e botão flutuante; escolha do sistema com "Continuar de onde parou"; rodapé do menu com Sugestões/Trilha/Atualizações e Fretes em seções que lembram o estado (`crm-menu-secoes`); Início com pendências e atalhos (mantém `PrimeirosPassos` e a trilha). A retirada dos modelos Moderno/Clássico da v3.1.61 é só da Usaparts e NÃO veio.
146. **2.0.60** (22/12/2026, da v3.1.62 da Usaparts): Marketing › App da loja (`src/app-loja`, módulo `app_loja` no sistema `email_marketing` em `plataforma/sistemas.ts`): números do app pelo GA4 (Android/iOS, eventos `notification_*`) e notificações pelo Firebase Cloud Messaging HTTP v1, só por tópico ou condição (a API não tem "todos os usuários do app"), com `validate_only` no teste; conta de serviço do GA4 ou chave própria (criptografada); tabela `app_push_campaigns` (migração `20261231100000_app_loja`, que copia as permissões do `web_push`); envio interrompido vira erro e nunca é refeito sozinho. A v3.1.61 da Usaparts (só o visual Por sistema) NÃO veio.
147. **2.0.61** (22/12/2026, da v3.1.63 da Usaparts): cotação de frete com operação `TRANSFERENCIA` (entre filiais; todas as tabelas do trecho; liberada para qualquer perfil e visível no histórico de quem só cota venda ou compra); compra e transferência usam só a campanha de acréscimo (reajuste) e mostram frete da tabela × frete com reajuste (`purchaseCost`), com menor preço/ordem pelo valor com reajuste; impressão sem valor ao cliente nesses casos.
148. **2.0.62** (22/12/2026, da v3.1.64 da Usaparts): precificação ML com base `ALVO` (margem sobre o custo descontando tarifa, frete, imposto, taxas, custo fixo e Ads) e `categoryTargets` por categoria da Magazord (`store_products.category`, migração `20261231110000_categoria_produto_loja`, lida no backfill de medidas); público da Meta atualizado pelo CRM (`marketing/publico-meta.ts`, `usersreplace` diário, por empresa, chave `mkt_publico_meta`) — única exceção ao "anúncios só leitura"; Compras reconhece colunas da tabela do fornecedor (código original vira código, mais títulos, detecção pelo conteúdo).
149. **2.0.63** (23/12/2026, da v3.1.65 da Usaparts): landing pages com `theme.style` `moderno` (fundo quente, Space Grotesk, `*palavra*` do título vira destaque) e blocos novos `linhas` (fotos grandes em grade), `lojas` (unidades, mapa de satélite do Google por `iframe` com "Como chegar"; CSP com `maps.google.com`/`www.google.com` em `frame-src`; troca de unidade no `runtime.ts`) e `cartaz`; modelo `moderno` genérico (sem fotos, cores da marca). E-mail: 10 modelos prontos (`lib/email-modelos.ts`, galeria `components/email/modelos.tsx`); aqui o tom de destaque vira a cor da marca da empresa ao escolher (`ACCENT`/`ON_ACCENT`), textos genéricos. Envio para a base inteira (≥50%) só por Administrador (`limite.ts` `wholeBaseBlocked`). Assistente ML: frete só pela cotação do CRM (`CotacaoService.fullResults`, `crmFreightOptions`, `frete_preferidas`) e pós-venda automático (`assistente/posvenda*.ts`, webhook `messages`, `POST /messages/packs/{pack}/sellers/{seller}?tag=post_sale`; o vendedor não inicia conversa; precisa do tópico Messages no app do ML). Correções: rota `GET assistente/painel` no método certo; postagem com erro continua com erro ao salvar sem mudar o conteúdo; `metaMessage` só fala em limite com os códigos da Meta. Postagens repetidas (`POST postagens/:id/repetir`, `repeatDates`). SEO Marketplace "Só ativos". Override `es-toolkit ^1.53.1` (alerta GHSA-mc5p-3gj7-h877).
150. **2.0.64** (23/12/2026, da v3.1.66 da Usaparts): Marketing › Grupos do WhatsApp (`whatsapp/grupos-envio*.ts`, tabelas `whatsapp_broadcasts` e `whatsapp_broadcast_sends`, migração `20261231120000_envio_grupos_whatsapp`): grupos do número pela rota `group/fetchAllGroups` da Evolution (comunidades fora), material enviado por `ChatService.sendToGroup` e registrado na conversa do grupo; a cada minuto abre as rodadas (um envio por grupo com intervalo sorteado, padrão 2–10 min) e manda um por número. Postagens ganham `whatsapp` { numberId, groups } e `whatsappSendId`: quando a postagem sai (PUBLICADO/ERRO), vira um envio; postagem só para o WhatsApp não pede conta nem token da Meta. Módulo novo `whatsapp_grupos`, no sistema MultiChat (`sistemas.ts`).
151. **2.0.65** (23/12/2026, da v3.1.67 da Usaparts): `WaBadge` (selo do WhatsApp) no calendário e no editor das postagens; `missingForApproval` só pede legenda quando há conta de rede social (postagem só para o WhatsApp vai sem legenda).
152. **2.0.66** (28/12/2026, das v3.1.68 e v3.1.69 da Usaparts, mais o cadastro guiado): Primeiros passos em 7 passos e modelos por ramo (`plataforma/primeiros-passos*`, `applyRamo` com trava por empresa); `retryTrialSubscriptions` (só cadastro público, teste em andamento, mensalidade > 0); planejamento do ML Ads com IA (`marketplaces/ads-plano*`); Recompra (loja) (`frota/recompra-loja*`, tabela `repurchase_notices`, linhas vazias por padrão, rotina por empresa com `pos_vendas`); Perdas do mês e Compras › Avisos (`atendimento/perdas*`, `compras/avisos*`); funil de ponta a ponta (`marketing/ponta-a-ponta.ts`); resumo da IA no chat e nota no repasse (sem derrubar a API se falhar); pop-up para outros países (`captura/paises.ts`); painel do gestor no app (`app-movel/gestor*`, aviso só para quem vê a empresa toda e com o módulo no plano); pós-venda ML NF/instalação/garantia (garantia só com o módulo `garantia`); avisos na tela ou no sino (`users.attendancePopups`); edição criptografada do WhatsApp (`whatsapp/edicao-cripto.ts`); `scripts/testes-de-tela.mjs`; site com as novidades.
153. **2.0.67** (28/12/2026): visual novo do site (`apps/site`): paleta com violeta #5B3FD6 como única cor de ação, escala de 7 tamanhos, 3 botões, cartões padrão, ícones SVG inline; faixa de integrações sem `brightness` (todas mantidas, confirmadas pelo Diego); topo de 5 links e menu no celular (`#menu-cel`; o `.topo` perde o `backdrop-filter` com `.menu-aberto`, que prendia o menu fixo); planos em cartões + tabela de comparação de `allSystems`; Marketplaces, Recompra e Gestão em abas (âncoras antigas abrem a aba certa); link para /privacidade; bloco de economia sem base retirado e o balão do hero marcado como Exemplo. Sem CNPJ/razão social no rodapé (faltam os dados).
154. **2.0.68** (29/12/2026, da v3.1.70 da Usaparts): automações da loja (`automacoes/loja.ts`, gatilhos `pedido_entregue` e `sem_compra` com varredura por empresa só com `automacoes` no plano, `Automation.coupon/discount`, validação de contato e e-mails mascarados, Modelos da loja com textos genéricos); situação do pedido na Magazord pelo rastreio (`integracoes/magazord-situacao*`, tabela `magazord_situacao_logs`, só com `fretes_pedidos` no plano); resumo da IA com anexos (imagens/PDF) e áudios transcritos, campo `feito`; node-forge 1.6.0. O cadastro da TodoBrasil é só da Usaparts e não veio.
155. **2.0.69** (30/12/2026, da v3.1.71 da Usaparts): situação no Mercado Livre pelo rastreio nos envios Mercado Envios 1 (`fretes/ml-me1-situacao*`, tabela `ml_me1_situacao_logs`, `MercadoLivreService.apiSendRaw`, cartão em Marketplaces › Conexões; só com `marketplaces` e `fretes_pedidos` no plano, conferido no automático e no teste); Descrição em blocos no SEO do e-commerce (`seo/descricao-blocos*`, tabela `descricao_blocos`, prévia automática de produtos novos só com `seo_ecommerce` no plano). Adaptado: cartões e pergunta genéricos e editáveis por empresa (`seo_descricao_blocos.textos`; padrão Nota fiscal / Envio para todo o Brasil / Atendimento especializado e "Dúvidas antes de comprar?"), rótulo do topo = marca ou nome da empresa (sem "Usaparts"), cartão de Part Number só quando houver; o Subtítulo (tituloComplemento) da Magazord é só lido, para o Part Number, nunca enviado. Magazord: pedidos de marketplace e transportadora "Mercado Livre" fora da situação; nome da transportadora sem valor/data.
156. **2.0.70** (30/12/2026, da v3.1.72 da Usaparts): SEO automático (`seo/seo-automatico*`, tabela `seo_auto_items`, aba Automático no SEO do e-commerce): "Aplicar em todos" com a IA gratuita (Gemini), fila retomável que pausa na cota e volta sozinha, envia só Meta-Description e Descrição resumida (palavras de busca opcional; títulos, URL e descrição nunca; `seoPrompt` com `only`); conferência diária às 4h (São Paulo) reenvia o texto do CRM mudado fora dele (`SeoService.guardSent`/`guardDrop`; padrão ligado). Descrição em blocos: conferência diária às 3h dos GRAVADA → `FORA_DO_PADRAO` com nova prévia (colunas `originalAnterior`/`checkedAt`), `regravarForaDoPadrao` (padrão desligado), "Conferir agora", prévia em pop-up (Dialog), Part Number do Subtítulo só pela linha do número. Adaptado: rotinas e botões só para empresas com `seo_ecommerce` no plano (`TenantService.info` + `moduleActive`) e Magazord ligada; textos sem "Tcar" ("seu ERP ou outro sistema"); mantidos os cartões editáveis por empresa e o Part Number oculto quando vazio.

## Como está no ar

- **VPS**: `srv772376`, IP `91.108.125.234`, código em `/opt/saascrm`. Tem outro sistema rodando (não mexer).
  - `HTTPS_MODO=nginx`: o Nginx do servidor atende 80/443 (IPv4 e IPv6); a plataforma tem só o arquivo
    `/etc/nginx/sites-available/saascrm` (refeito pelo `deploy/certificados.sh`) e o cron
    `/etc/cron.d/saascrm-certificados` (a cada 5 minutos). O certbot já existia no servidor.
  - Porta interna da plataforma: `127.0.0.1:8180`.
- **DNS** (Cloudflare, somente DNS / nuvem cinza): `crm` e `*.crm` → 91.108.125.234 (criados). Para o site faltam
  `@` e `www`.
- **Versão instalada**: 1.0.2 (marca SG Multiconecta e tela de entrada no ar, conferido em 25/10/2026). A 1.0.3 está
  na `main` aguardando a tag.
- **Tags no GitHub**: `v1.0.0`, `v1.0.1` (commit `a7781bc`) e `v1.0.2` (commit `cef3fa3`). Uma `v1.0.1` criada antes,
  por engano, no commit errado, foi apagada e recriada no commit certo.
- **GitHub Container Registry**: pacotes `saascrm-api`, `saascrm-web` e `saascrm-backup` públicos.

## Pendências

1. **Publicar a 1.0.9 e a 1.0.10**: tag pela Action "Criar tag da versão", Action verde, `sudo bash deploy/deploy.sh` na VPS.
2. **Configurar a plataforma**: SMTP com o Gmail (senha de app) em Configurações; planos de verdade; Asaas (sandbox
   para testar, depois `ASAAS_ENV=producao`) com o webhook `https://crm.sgmulticonecta.com.br/api/webhooks/asaas` e o
   token do `.env`; contato em Plataforma → Site (se ainda não gravado).
3. Revisão independente da generalização (workflow de 25/10/2026) ainda em andamento quando a 1.0.4 foi fechada: o
   que ela apontar entra numa 1.0.5.
4. Empresas de demonstração (Rota Autopeças, Vitrine Moda, Smash Padel Wear): na VPS, `sudo bash deploy/demo.sh`
   (a partir da 1.0.7; marcadas com isDemo, fora da receita, da cobrança, das publicações e do WhatsApp).
5. O CRM da Usaparts (outro repositório) usa as mesmas bibliotecas: o CI dele deve acusar os mesmos alertas de
   segurança corrigidos aqui em `b401df3`.

## Credenciais e dados sensíveis

Nenhuma senha, token ou chave está neste repositório. Ficam no `/opt/saascrm/.env` da VPS (gerado pelo instalador).
O `APP_ENCRYPTION_KEY` e a chave privada de backup (`age`) devem estar guardados pelo Diego fora da VPS.
