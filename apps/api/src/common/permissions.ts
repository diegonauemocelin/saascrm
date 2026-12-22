/** Módulos do sistema que podem ser liberados por perfil de acesso. Novos módulos entram aqui. */
export const MODULES = [
  { key: 'dashboard', label: 'Início', group: 'Geral', help: 'Ver: tela inicial com os números do dia.' },
  { key: 'leads', label: 'Base de leads', group: 'CRM', help: 'Ver: lista e ficha do lead. Criar/Editar: cadastrar e alterar. Excluir: apagar e anonimizar (LGPD). Exportar: baixar a base.' },
  { key: 'carrinhos', label: 'Carrinhos e checkout (loja virtual)', group: 'E-commerce', help: 'Ver: carrinhos abandonados. Editar: marcar o contato feito. Exportar: baixar a lista.' },
  { key: 'pre_vendas', label: 'Pré-Vendas', group: 'Atendimento', help: 'Ver: atendimentos e dashboard. Criar/Editar: registrar e atualizar. Excluir: apagar e limpar a base. Exportar: baixar a planilha.' },
  { key: 'pos_vendas', label: 'Pós-Vendas', group: 'Atendimento', help: 'Ver: acompanhamentos e dashboard. Criar/Editar: registrar e atualizar. Excluir: apagar. Exportar: baixar a planilha.' },
  { key: 'garantia', label: 'Garantia e devoluções', group: 'Atendimento', help: 'Ver: chamados de garantia e devolução, histórico e relatório de defeitos. Criar: abrir chamado (a partir da conversa do cliente). Editar: mudar a etapa, avisar o cliente, notas e frete de volta. Excluir: apagar chamado aberto por engano. Exportar: baixar a lista.' },
  { key: 'prospeccao', label: 'Busca de leads (prospecção)', group: 'Atendimento', help: 'Ver: buscas feitas e as empresas encontradas. Criar: fazer buscas novas (com Claude, gastam crédito da Anthropic). Editar: transformar em lead, descartar, marcar "não contatar" e conferir o WhatsApp.' },
  { key: 'consulta_produtos', label: 'Consulta de produtos (Tcar)', group: 'Atendimento', help: 'Ver: buscar produtos da Tcar por SKU, referência, código de integração, código de fábrica, título e “utilizado em”, com estoque e preço (o custo não aparece).' },
  { key: 'erp_trier', label: 'Integração Trier (ERP de farmácias)', group: 'Atendimento', help: 'Ver: produtos copiados da Trier (estoque, preço, laboratório, categoria), a situação da sincronização e o último erro. Editar: endereço do servidor da Trier, token, filtros, testar a conexão e copiar agora.' },
  { key: 'erp_bling', label: 'Integração Bling (ERP)', group: 'Atendimento', help: 'Ver: produtos copiados do Bling (preço, estoque, custo) e a situação da cópia. Editar: credenciais, testar a conexão e copiar agora.' },
  { key: 'erp_tiny', label: 'Integração Tiny ERP (Olist Tiny) (ERP)', group: 'Atendimento', help: 'Ver: produtos copiados do Tiny ERP (preço, estoque, custo) e a situação da cópia. Editar: credenciais, testar a conexão e copiar agora.' },
  { key: 'erp_omie', label: 'Integração Omie (ERP)', group: 'Atendimento', help: 'Ver: produtos copiados do Omie (preço, estoque, custo) e a situação da cópia. Editar: credenciais, testar a conexão e copiar agora.' },
  { key: 'erp_linx_farma', label: 'Integração Linx (farmácias) (ERP)', group: 'Atendimento', help: 'Ver: produtos copiados do Linx (preço, estoque, custo) e a situação da cópia. Editar: credenciais, testar a conexão e copiar agora.' },
  { key: 'erp_linx_moda', label: 'Integração Linx (indústria de confecção e moda) (ERP)', group: 'Atendimento', help: 'Ver: produtos copiados do Linx (preço, estoque, custo) e a situação da cópia. Editar: credenciais, testar a conexão e copiar agora.' },
  { key: 'erp_cigam', label: 'Integração CIGAM (ERP)', group: 'Atendimento', help: 'Ver: produtos copiados do CIGAM (preço, estoque, custo) e a situação da cópia. Editar: credenciais, testar a conexão e copiar agora.' },
  { key: 'loja_tray', label: 'Integração Tray (loja virtual)', group: 'E-commerce', help: 'Ver: situação da integração com a Tray (clientes, pedidos, carrinhos e produtos importados). Editar: conectar a loja, escolher o que importar e sincronizar agora.' },
  { key: 'loja_nuvemshop', label: 'Integração Nuvemshop (loja virtual)', group: 'E-commerce', help: 'Ver: situação da integração com a Nuvemshop (clientes, pedidos, carrinhos e produtos importados). Editar: conectar a loja, escolher o que importar e sincronizar agora.' },
  { key: 'loja_shopify', label: 'Integração Shopify (loja virtual)', group: 'E-commerce', help: 'Ver: situação da integração com o Shopify (clientes, pedidos, checkouts abandonados e produtos importados). Editar: conectar a loja, escolher o que importar e sincronizar agora.' },
  { key: 'loja_loja_integrada', label: 'Integração Loja Integrada (loja virtual)', group: 'E-commerce', help: 'Ver: situação da integração com a Loja Integrada (clientes, pedidos, carrinhos e produtos importados). Editar: conectar a loja, escolher o que importar e sincronizar agora.' },
  { key: 'cadastros', label: 'Cadastros de atendimento (vendedores e listas)', group: 'Atendimento', help: 'Vendedores, unidades, origens, marcas, tipos de produto e motivos de perda.' },
  { key: 'chat', label: 'Chat WhatsApp', group: 'Atendimento', help: 'Ver: conversas (próprios = só os números ligados ao usuário ou ao vendedor dele, mais as conversas passadas para ele; unidade = números da unidade). Criar: responder e iniciar conversa. Editar: transferir, arquivar, marcar o tipo de contato e corrigir ou apagar mensagens enviadas por outras pessoas (as próprias, quem tem Criar já pode).' },
  { key: 'monitoramento', label: 'Monitorar conversas do WhatsApp', group: 'Atendimento', help: 'Ver: ler as conversas de todos os números e vendedores, só leitura e sem marcar como lidas (o vendedor continua vendo as mensagens novas). Cada conversa aberta fica registrada na auditoria. Criar: escrever nota interna na conversa (liberação de desconto, orientação), que só aparece no CRM: o cliente nunca recebe.' },
  { key: 'whatsapp', label: 'Números de WhatsApp', group: 'Atendimento', help: 'Ver: números, regras e contatos da empresa. Criar: cadastrar número. Editar: conectar (QR Code), desconectar, regras, contatos da empresa e respostas rápidas. Excluir: remover o número.' },
  { key: 'captura', label: 'Formulários, LPs e pop-ups', group: 'Marketing', help: 'Formulários, pop-ups, botões de WhatsApp e o editor visual.' },
  { key: 'postagens', label: 'Postagens (Instagram e Facebook)', group: 'Marketing', help: 'Ver: calendário e biblioteca. Criar: montar postagens, mídias e textos com IA, e mandar para aprovação. Editar: aprovar, devolver, publicar e cancelar. Excluir: apagar postagens e mídias.' },
  { key: 'email_marketing', label: 'Email marketing', group: 'Marketing', help: 'Segmentos e campanhas. Criar/Editar inclui enviar.' },
  { key: 'web_push', label: 'Web Push (notificações da loja virtual)', group: 'Marketing', help: 'Ver: inscritos, web pushes enviados, rascunhos e agendados. Criar: montar e duplicar web pushes. Editar: enviar, agendar, cancelar o agendamento e gerenciar a coleta de inscritos na loja. Excluir: apagar rascunhos.' },
  { key: 'app_loja', label: 'App da loja (números e notificações)', group: 'Marketing', help: 'Ver: números do app (Google Analytics) e notificações enviadas, rascunhos e agendadas. Criar: montar e duplicar notificações. Editar: enviar, agendar, cancelar o agendamento, configurar o Firebase e testar a conexão. Excluir: apagar rascunhos.' },
  { key: 'brindes', label: 'Controle de brindes', group: 'Marketing', help: 'Ver: brindes, saldo do mês por vendedor e retiradas. Criar: cadastrar brinde e registrar retirada. Editar: estoque, valor e cotas mensais. Excluir: brinde sem retiradas e desfazer retirada. Escopo: próprios = só o vendedor ligado ao usuário.' },
  { key: 'fidelidade', label: 'Fidelidade (pontos, prêmios e avaliações)', group: 'Marketing', help: 'Ver: painel, clientes com saldo e nível, resgates, prêmios e avaliações. Criar: cadastrar prêmio e resgatar para o cliente. Editar: regras e mensagens, ajuste manual de pontos (com motivo), marcar código como usado, cancelar resgate, tratar detrator e enviar o link ao cliente. Excluir: prêmio nunca resgatado. Exportar: baixar a lista de clientes.' },
  { key: 'automacoes', label: 'Automações', group: 'Marketing', help: 'Fluxos automáticos. Editar inclui ligar e desligar.' },
  { key: 'reativacao', label: 'Reativação de clientes', group: 'Marketing', help: 'Ver: painel e listas de clientes sem comprar. Criar: importar a planilha, enviar mensagens pelo WhatsApp do vendedor e colocar a lista num fluxo. Editar: pausar, retomar e cancelar envios, telefone do cliente e nome da lista. Excluir: apagar a lista.' },
  { key: 'catalogo', label: 'Catálogo de produtos', group: 'E-commerce', help: 'Produtos da loja virtual e seus números.' },
  { key: 'concorrentes_ecommerce', label: 'Concorrentes do e-commerce (preços)', group: 'E-commerce', help: 'Ver: sites concorrentes e o preço dos produtos deles comparado com os da loja. Editar: incluir site, colar links, acompanhar e ligar produto. Excluir: tirar o site da lista.' },
  { key: 'seo_ecommerce', label: 'SEO do e-commerce', group: 'E-commerce', help: 'Ver: produtos da loja virtual com a nota de SEO. Criar: gerar sugestões com IA e editar textos. Editar: enviar as alterações para a loja (Magazord) e desfazer.' },
  { key: 'relatorios', label: 'Dashboards e relatórios', group: 'Análise', help: 'Ver: dashboards e relatórios. Criar/Editar/Excluir: relatórios salvos. Exportar: baixar.' },
  { key: 'google_ads', label: 'Painel do Google Ads', group: 'Análise', help: 'Ver: investimento, leads, vendas e custo por campanha e palavra-chave. Editar: saldo, recargas e aviso de saldo.' },
  { key: 'mi_executivo', label: 'Visão geral, dashboard executivo, funil e análise de campanhas', group: 'Marketing Inteligente', help: 'Ver: indicadores consolidados de marketing e vendas, funil, atribuição e comparação de campanhas. Exportar: baixar as tabelas.' },
  { key: 'mi_midia', label: 'Mídia paga (Google, Meta e TikTok Ads)', group: 'Marketing Inteligente', help: 'Ver: investimento e resultado das campanhas pagas, cruzados com os leads e as vendas do CRM.' },
  { key: 'mi_social', label: 'Redes sociais orgânicas', group: 'Marketing Inteligente', help: 'Ver: resultados do Instagram, Facebook e TikTok orgânicos, quando conectados.' },
  { key: 'mi_seo', label: 'SEO e tráfego do site', group: 'Marketing Inteligente', help: 'Ver: tráfego do site, Search Console e loja virtual.' },
  { key: 'mi_comercial', label: 'CRM, leads de marketing e e-mail', group: 'Marketing Inteligente', help: 'Ver: leads de marketing, atendimento, vendedores, regiões e resultados do e-mail marketing.' },
  { key: 'mi_ia', label: 'Recomendações', group: 'Marketing Inteligente', help: 'Ver: diagnósticos com os números que os sustentam. Nada é alterado nas plataformas.' },
  { key: 'mi_orcamento', label: 'Planejamento e orçamento', group: 'Marketing Inteligente', help: 'Ver: orçamento, metas e projeções. Editar: cadastrar orçamento e metas.' },
  { key: 'mi_mercado', label: 'Análise de mercado', group: 'Marketing Inteligente', help: 'Ver: análises de mercado geradas (produtos em alta, concorrentes, canais, pontos a melhorar, de atenção e oportunidades, com as fontes). Criar: gerar uma análise nova com a IA e a pesquisa na web. Editar: empresa, segmento, região, concorrentes conhecidos e foco.' },
  { key: 'mi_relatorios', label: 'Relatórios automatizados', group: 'Marketing Inteligente', help: 'Ver: relatórios e envios. Criar/Editar/Excluir: agendar relatórios por e-mail (destinatários, horário e conteúdo).' },
  { key: 'mi_config', label: 'Integrações e configurações do Marketing Inteligente', group: 'Marketing Inteligente', help: 'Ver: saúde das integrações. Editar: regras (lead qualificado, margem, atribuição) e contas de Meta, TikTok e Search Console.' },
  { key: 'marketplaces', label: 'Marketplaces (Mercado Livre Ads; depois Shopee)', group: 'Marketplaces', help: 'Ver: painéis de publicidade e vendas dos marketplaces (investimento, receita atribuída, ROAS, ACOS, campanhas e anúncios). Editar: conectar e desconectar o Mercado Livre, escolher o anunciante, sincronizar e responder as perguntas de frete (e ligar a resposta automática). Exportar: baixar as tabelas.' },
  { key: 'assist_atendimento', label: 'Assistente do Mercado Livre: perguntas e respostas', group: 'Marketplaces', help: 'Ver: painel do assistente, perguntas, fila de pendentes e respostas enviadas. Criar: responder e aprovar sugestões (a resposta vai para o cliente no Mercado Livre). Editar: encaminhar, mudar a situação, reanalisar, descartar sugestão, marcar para revisão e observações. Exportar: baixar as listas.' },
  { key: 'assist_conhecimento', label: 'Assistente do Mercado Livre: base de conhecimento', group: 'Marketplaces', help: 'Ver: base de conhecimento e versões. Criar: cadastrar e importar planilha Excel. Editar: alterar, aprovar, ativar e inativar (o que está ativo a IA usa nas respostas). Excluir: tirar da base (o histórico fica).' },
  { key: 'assist_aplicacoes', label: 'Assistente do Mercado Livre: produtos e compatibilidade', group: 'Marketplaces', help: 'Ver: compatibilidade dos produtos (produto × modelo), ficha do produto e anúncios da loja. Criar: cadastrar compatibilidade. Editar: alterar e validar a compatibilidade (só a confirmada a IA afirma ao cliente).' },
  { key: 'assist_config', label: 'Assistente do Mercado Livre: configurações e integração', group: 'Marketplaces', help: 'Ver: configurações da IA e situação da integração. Editar: motor de respostas (Sem IA, Gemini ou Claude) e chaves, resposta automática, frete pela Magazord, loja oficial, sincronizações e assumir o atendimento das perguntas pelo CRM.' },
  { key: 'seo_marketplace', label: 'SEO Marketplace (anúncios do Mercado Livre)', group: 'Marketplaces', help: 'Ver: anúncios do Mercado Livre com a nota de SEO. Criar: gerar sugestões com IA e editar a descrição e o título. Editar: enviar as alterações para o Mercado Livre e desfazer (preço e estoque nunca mudam).' },
  { key: 'marketplace_precos', label: 'Preços e promoções (Mercado Livre)', group: 'Marketplaces', help: 'Ver: anúncios com custo, tarifa, frete, imposto, margem, preço sugerido, dicas, prévia das alterações, cupons e histórico. Editar: custos (à mão, em massa e por planilha), configurações da margem e enviar ao Mercado Livre preço, desconto individual e cupons (com revisão antes), agendar, cancelar e desfazer.' },
  { key: 'marketplace_publicar', label: 'Publicar do ERP no Mercado Livre', group: 'Marketplaces', help: 'Ver: produtos do ERP que podem ser anunciados, publicações e a situação de cada uma. Editar: montar o anúncio (catálogo pelo EAN ou categoria e atributos), enviar fotos, publicar no Mercado Livre e as regras de preço e estoque seguindo o ERP. Medicamentos nunca são publicados.' },
  { key: 'marketplace_planejamento', label: 'Planejamento (Mercado Livre)', group: 'Marketplaces', help: 'Ver: curva ABC e saúde do catálogo, auditoria da conta e análises SWOT, metas e tarefas com o real × meta, sugestão de envio ao Full, sazonalidade, histórico de preço dos concorrentes e DRE (com exportação). Editar: metas, tarefas, parâmetros do Full, ler pedidos e qualidade no Mercado Livre e gerar a análise SWOT com a IA gratuita. Nada é alterado no Mercado Livre.' },
  { key: 'mkt_shopee', label: 'Shopee: anúncios e preços', group: 'Marketplaces', help: 'Ver: anúncios da Shopee com preço, estoque, margem e preço sugerido. Editar: conectar a loja, tarifas e alterar preços na Shopee.' },
  { key: 'mkt_amazon', label: 'Amazon: anúncios e preços', group: 'Marketplaces', help: 'Ver: anúncios da Amazon com preço, estoque, margem e preço sugerido. Editar: conectar a conta, tarifas e alterar preços na Amazon.' },
  { key: 'mkt_tiktok', label: 'TikTok Shop: anúncios e preços', group: 'Marketplaces', help: 'Ver: produtos da TikTok Shop com preço, estoque, margem e preço sugerido. Editar: conectar a loja, tarifas e alterar preços na TikTok Shop.' },
  { key: 'fretes_painel', label: 'Painel de fretes', group: 'Fretes', help: 'Ver: indicadores de cotações, tabelas e transportadoras. Escopo: só das filiais da pessoa ou de todas (visão global).' },
  { key: 'fretes_coletas', label: 'Agendamento de coletas', group: 'Fretes', help: 'Ver: painel de coletas (TV) e as coletas agendadas. Criar: agendar coleta (manhã ou tarde). Editar: marcar coletando, coletada ou cancelar. Escopo: filiais da pessoa ou todas.' },
  { key: 'fretes_cotacao', label: 'Cotações de frete', group: 'Fretes', help: 'Ver: histórico de cotações. Criar: calcular e salvar cotações. Editar: escolher a transportadora e cancelar. Exportar: baixar a lista. Escopo: filiais da pessoa ou todas.' },
  { key: 'fretes_pedidos', label: 'Pedidos e expedição', group: 'Fretes', help: 'Ver: pedidos expedidos e a situação de cada um. Criar: cadastrar pedido (à mão, por planilha ou a partir da cotação). Editar: mudar a situação, datas de coleta e entrega e cancelar. Exportar: baixar a lista.' },
  { key: 'fretes_cte', label: 'CT-e e conciliação', group: 'Fretes', help: 'Ver: CT-es recebidos e a conciliação com a cotação. Criar: importar XMLs de CT-e. Editar: aprovar, contestar e registrar o resultado da contestação. Exportar: baixar a lista e os XMLs.' },
  { key: 'fretes_financeiro', label: 'Faturas e pagamentos de frete', group: 'Fretes', help: 'Ver: faturas das transportadoras e valores a pagar. Criar: lançar fatura com os CT-es. Editar: aprovar, registrar pagamento e cancelar. Exportar: baixar as listas.' },
  { key: 'fretes_tabelas', label: 'Tabelas de frete', group: 'Fretes', help: 'Ver: tabelas, regras, versões e importações. Criar: nova tabela e importar planilha. Editar: alterar, componentes e fórmulas, publicar versão e liberar tabela vencida numa cotação (com justificativa). Excluir: descartar rascunho. Exportar: baixar as regras.' },
  { key: 'fretes_transportadoras', label: 'Transportadoras', group: 'Fretes', help: 'Ver: cadastro e tabelas vinculadas. Criar/Editar: cadastrar, alterar, ativar e inativar. Exportar: baixar a lista.' },
  { key: 'fretes_filiais', label: 'Filiais (dados de expedição)', group: 'Fretes', help: 'Ver: filiais com CNPJ e CEP de expedição. Editar: dados fiscais e endereço de origem das filiais.' },
  { key: 'compras', label: 'Compras (fornecedores e cotações)', group: 'Compras', help: 'Ver: buscar peças nas tabelas dos fornecedores (com a foto e se já está na Magazord), fornecedores, peças e cotações enviadas. Criar: cadastrar fornecedor, importar tabela e enviar cotação pelo WhatsApp Web. Editar: alterar o fornecedor. Excluir: apagar o fornecedor e as peças dele.' },
  { key: 'kits', label: 'Kits e Combos', group: 'Kits e Combos', help: 'Ver: kits sugeridos (comprados juntos e por máquina), compre junto e o painel do cadastro nas lojas. Criar: montar kit e rodar a análise das vendas. Editar: aprovar, descartar, alterar kits, desconto progressivo e a configuração do cadastro na Magazord e na Shopify. Excluir: apagar kit não cadastrado. Exportar: baixar as listas para anúncios.' },
  { key: 'usuarios', label: 'Usuários', group: 'Administração', help: 'Cadastrar, bloquear e desconectar usuários e aparelhos.' },
  { key: 'perfis', label: 'Perfis de acesso', group: 'Administração', help: 'Criar e alterar os perfis e estas permissões.' },
  { key: 'configuracoes', label: 'Configurações', group: 'Administração', help: 'Marca, e-mail, rastreamento, loja, Meta, GA4 e Google Ads (chaves e conversões).' },
  { key: 'sugestoes', label: 'Sugestões de melhoria (analisar)', group: 'Administração', help: 'Todos enviam e acompanham as próprias sugestões. Ver: ler as sugestões de todos. Editar: mudar a situação e responder (quem enviou é avisado).' },
  { key: 'bi', label: 'Power BI (chaves de acesso aos dados)', group: 'Administração', help: 'Ver: chaves, endereço da API de BI e o contrato de dados. Criar: gerar chave (dá leitura de todas as tabelas de BI da empresa, sem dados pessoais de clientes). Excluir: revogar chave.' },
  { key: 'auditoria', label: 'Auditoria', group: 'Administração', help: 'Ver o registro de quem fez o quê.' },
  { key: 'plataforma', label: 'Plataforma: empresas, planos e cobranças', group: 'Plataforma', help: 'Só na empresa dona da plataforma. Ver: empresas, planos e cobranças. Criar/Editar: cadastrar empresas e planos, mudar plano, suspender e reativar.' },
] as const

export type ModuleKey = (typeof MODULES)[number]['key']
export const MODULE_KEYS = MODULES.map((m) => m.key) as readonly ModuleKey[]

export const ACTIONS = ['view', 'create', 'edit', 'delete', 'export'] as const
export type Action = (typeof ACTIONS)[number]

/** OWN: só os próprios registros; UNIT: só os da unidade do usuário; ALL: todos. */
export type Scope = 'OWN' | 'UNIT' | 'ALL'

export type PermissionSet = Record<string, { view: boolean; create: boolean; edit: boolean; delete: boolean; export: boolean; scope: Scope }>

export function emptyPermission() {
  return { view: false, create: false, edit: false, delete: false, export: false, scope: 'ALL' as const }
}

export function fullPermissions(): PermissionSet {
  return Object.fromEntries(
    MODULE_KEYS.map((k) => [k, { view: true, create: true, edit: true, delete: true, export: true, scope: 'ALL' as const }]),
  )
}

export function can(perms: PermissionSet, isSystemRole: boolean, module: string, action: Action): boolean {
  // Administrador: tudo nos módulos que a empresa tem (o guarda entrega as permissões já filtradas pelo plano; lista
  // vazia = sem plano aplicado, acesso total).
  if (isSystemRole) return Object.keys(perms).length === 0 || !!perms[module]
  return perms[module]?.[action] === true
}
