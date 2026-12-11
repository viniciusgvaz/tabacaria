# Requisitos

Versão 0.4 — 11/12/2026 — proposta de consolidação SAAS-002. DEC-045 a DEC-061 orientam o escopo; detalhes novos requerem revisão. Não representa implementação ou aprovação de PR.

## Requisitos anteriores — rastreabilidade
RF-001 a RF-031 preservados. A fonte histórica v0.3 contém RF-026 completo; confirmar divergências no Git antes de integrar. Nenhuma funcionalidade comercial condicionada está liberada para produção.

| ID | Módulo | Requisito | Decisão | Situação |
|---|---|---|---|---|
| RF-001 | Catálogo | Exibir produtos ativos, categorias, preços, imagens, variações, pesquisa e destaques. | DEC-001, DEC-006, DEC-012 | Preservar com escopo tenant |
| RF-002 | Carrinho | Adicionar, remover e alterar quantidades; calcular subtotal e revalidar disponibilidade. | DEC-001, DEC-004, DEC-005 | Condicionado à elegibilidade e revisão do módulo |
| RF-003 | Identificação | Solicitar nome e modalidade; endereço para entrega; sem conta. | DEC-002 | Condicionado à elegibilidade e revisão do módulo |
| RF-004 | Entrega | Calcular taxa pelo bairro ativo; retirada sem taxa. | DEC-003 | Condicionado à elegibilidade e revisão do módulo |
| RF-005 | Pedidos | Registrar solicitação e protocolo antes do redirecionamento; distinguir pedido registrado de mensagem enviada. | DEC-004, DEC-010 | Condicionado à elegibilidade e revisão do módulo |
| RF-006 | Reserva | Reservar estoque atomicamente por prazo configurável; liberar por expiração ou cancelamento. | DEC-005 | Condicionado à elegibilidade e revisão do módulo |
| RF-007 | Produtos | Gerenciar produtos simples e variantes com preço, SKU e estoque independentes. | DEC-006 | Preservar com escopo tenant |
| RF-008 | Promoções | Aplicar preços promocionais manuais ou por janela de vigência. | DEC-007 | Condicionado à elegibilidade e revisão do módulo |
| RF-009 | Funcionamento | Configurar horários semanais, especiais e pausa; bloquear finalização quando fechado. | DEC-008 | Condicionado à elegibilidade e revisão do módulo |
| RF-010 | Acesso | Autenticar identidade global e autorizar SUPER_ADMIN/OWNER no servidor. | DEC-048, DEC-049, DEC-057 | Substituído no SaaS |
| RF-011 | Acompanhamento | Disponibilizar link seguro sem conta, status e modelos de mensagens manuais. | DEC-010 | Condicionado à elegibilidade e revisão do módulo |
| RF-012 | Dashboard | Exibir pedidos, vendas confirmadas, pendências e alertas de estoque. | DEC-011 | Preservar com escopo tenant |
| RF-013 | Marca | Personalizar identidade básica por tenant em layout padronizado. | DEC-012, DEC-055 | Preservar com escopo tenant |
| RF-014 | Pagamento | Selecionar método habilitado e troco quando aplicável; não processar pagamento. | DEC-013 | Condicionado à elegibilidade e revisão do módulo |
| RF-015 | Operação manual | Registrar entradas, saídas, perdas, ajustes e pedidos presenciais ou WhatsApp direto. | DEC-014 | Condicionado à elegibilidade e revisão do módulo |
| RF-016 | Cancelamento | Registrar motivo e decisão de reposição em pedido confirmado, sem duplicar estorno. | DEC-015 | Condicionado à elegibilidade e revisão do módulo |
| RF-017 | Restrição etária | Bloquear publicação e operação quando inelegíveis; aviso etário não substitui verificação exigida. | DEC-016 | Revisar legalmente antes de habilitar |
| RF-018 | Privacidade | Restringir acesso a dados pessoais, atender solicitações e anonimizar conforme retenção definida. | DEC-017 | Preservar com escopo tenant |
| RF-019 | Temas claro e escuro | Interface com alternância de tema e preferência local. | DEC-018 | Pendente compatibilidade DEC-018/055 |
| RF-020 | Navegação híbrida | Home, catálogo, categorias, detalhe compartilhável, modal/bottom sheet, carrinho lateral desktop e tela cheia mobile, checkout e acompanhamento; navegação inferior mobile. | DEC-019 | Condicionado à elegibilidade e revisão do módulo |
| RF-021 | Pesquisa dinâmica com filtros | Buscar por nome, marca e descrição ignorando acentos e caixa; combinar categoria, faixa de preço, disponibilidade e promoção; ordenar por preço, relevância e novidades; limpar filtros. | DEC-020 | Preservar com escopo tenant |
| RF-022 | Carrinho temporário | Preservar itens e quantidades na sessão; sem persistência permanente ou reserva antes do pedido. | DEC-021 | Condicionado à elegibilidade e revisão do módulo |
| RF-023 | Checkout em página única | Reunir identificação, modalidade, endereço condicional, pagamento, observações e resumo; validar no servidor, registrar e reservar antes do WhatsApp. | DEC-022 | Condicionado à elegibilidade e revisão do módulo |
| RF-024 | Preenchimento por CEP | Consultar CEP e preencher rua, bairro, cidade e estado; número manual; permitir correção e fallback manual; validar região. | DEC-023 | Condicionado à elegibilidade e revisão do módulo |
| RF-025 | Notificações em tempo real | Central interna, contador, alertas visuais e sonoros de novos pedidos, silenciamento, contagem de reserva, aviso de expiração e alertas de estoque. | DEC-024 | Condicionado à elegibilidade e revisão do módulo |
| RF-026 | Kanban e listagem | Alternar visualizações, pesquisar e filtrar por status, período, canal e modalidade, consultar detalhes, destacar expiração e atualizar status. | DEC-025 | Condicionado à elegibilidade e revisão do módulo |
| RF-027 | Mídias otimizadas | Upload de múltiplas imagens e por variação, principal e ordenação, logo/favicon/banners, compressão, WebP, redimensionamento, armazenamento em nuvem e lazy loading. | DEC-026 | Preservar com escopo tenant |
| RF-028 | Categorias e subcategorias | Hierarquia de dois níveis, edição, ordenação, ativação, nome, descrição, imagem e slug. | DEC-027 | Preservar com escopo tenant |
| RF-029 | SEO básico | Título, descrição, favicon, URLs amigáveis e imagem padrão de compartilhamento. | DEC-028 | Preservar com escopo tenant |
| RF-030 | Web responsiva | Acesso por navegador em desktop, tablet e celular; sem instalação, PWA ou aplicativos nativos. | DEC-029 | Preservar com escopo tenant |
| RF-031 | Cadastro manual | Cadastrar e editar individualmente produtos, variantes, imagens, preços, estoque inicial, categorias, SKU, destaque e limite de estoque baixo; sem importação em massa. SKU único por estabelecimento. | DEC-030 | Preservar com escopo tenant |

## Novos requisitos funcionais
| ID | Módulo | Requisito | Decisões |
|---|---|---|---|
| RF-032 | Tenant | Criar estabelecimento independente com identificador interno imutável e slug único. | DEC-046, DEC-047 |
| RF-033 | Tenant | Resolver contexto autorizado no servidor em operações protegidas. | DEC-047, DEC-057 |
| RF-034 | Tenant | Restringir consultas e mutações comerciais ao storeId validado. | DEC-047, DEC-057 |
| RF-035 | Tenant | Isolar arquivos, cache, canais e jobs por tenant. | DEC-047, DEC-057 |
| RF-036 | Tenant | Separar estado operacional, financeiro e publicação. | DEC-056 |
| RF-037 | Identidade | Autenticar identidade global via Supabase e perfil ativo via MySQL. | DEC-048, DEC-057 |
| RF-038 | Identidade | Aplicar somente SUPER_ADMIN e OWNER como papéis administrativos do MVP. | DEC-049 |
| RF-039 | Identidade | Exigir MFA de SUPER_ADMIN no servidor. | DEC-057 |
| RF-040 | Identidade | Selecionar loja automaticamente quando vínculo único e permitir seleção quando múltiplos. | DEC-048 |
| RF-041 | Identidade | Revalidar vínculo ativo a cada operação protegida. | DEC-048, DEC-057 |
| RF-042 | Onboarding | Receber solicitação pública sem conceder conta privilegiada. | DEC-050 |
| RF-043 | Onboarding | Permitir registro manual e análise por SUPER_ADMIN. | DEC-050 |
| RF-044 | Onboarding | Aprovar ou rejeitar solicitação com motivo e auditoria. | DEC-050, DEC-058 |
| RF-045 | Onboarding | Convidar proprietário ou vincular identidade existente de forma verificada. | DEC-048, DEC-050 |
| RF-046 | Onboarding | Permitir configuração inicial separada da publicação. | DEC-050, DEC-055 |
| RF-047 | Assinatura | Manter plano único e preço mensal configurável. | DEC-051 |
| RF-048 | Assinatura | Manter uma assinatura vigente por estabelecimento. | DEC-051 |
| RF-049 | Assinatura | Registrar cobranças por competência e vencimento. | DEC-059 |
| RF-050 | Assinatura | Permitir confirmação manual autorizada de pagamento. | DEC-059 |
| RF-051 | Assinatura | Consultar histórico financeiro próprio sem processamento online. | DEC-051, DEC-059 |
| RF-052 | Assinatura | Detectar vencimentos e inadimplência automaticamente. | DEC-056, DEC-059 |
| RF-053 | Assinatura | Suspender, estender prazo e reativar conforme regras autorizadas. | DEC-056 |
| RF-054 | Assinatura | Registrar correções financeiras auditáveis e preparar integração futura. | DEC-059, DEC-058 |
| RF-055 | Limites | Configurar limites padrão do plano. | DEC-052 |
| RF-056 | Limites | Configurar exceções por estabelecimento. | DEC-052 |
| RF-057 | Limites | Consultar utilização e limite efetivo. | DEC-052 |
| RF-058 | Limites | Validar crescimento de recursos atomicamente no servidor. | DEC-052, DEC-057 |
| RF-059 | Plataforma | Exibir indicadores operacionais agregados. | DEC-053 |
| RF-060 | Plataforma | Exibir indicadores financeiros das assinaturas. | DEC-053 |
| RF-061 | Plataforma | Gerenciar estabelecimentos e seus estados. | DEC-050, DEC-053, DEC-056 |
| RF-062 | Plataforma | Consultar saúde operacional sem expor segredos. | DEC-053, DEC-057 |
| RF-063 | Plataforma | Gerenciar configurações globais e consultar auditoria de plataforma. | DEC-053, DEC-058 |
| RF-064 | OWNER | Exibir indicadores comerciais exclusivamente do tenant autorizado. | DEC-049, DEC-053 |
| RF-065 | OWNER | Gerenciar configuração e recursos internos do próprio estabelecimento. | DEC-049, DEC-055 |
| RF-066 | OWNER | Consultar situação da assinatura e utilização. | DEC-052, DEC-059 |
| RF-067 | OWNER | Consultar auditoria comercial autorizada. | DEC-058 |
| RF-068 | Vitrine | Disponibilizar URL exclusiva por caminho no domínio principal. | DEC-054 |
| RF-069 | Vitrine | Aplicar identidade básica em layout padronizado. | DEC-055 |
| RF-070 | Vitrine | Controlar publicação e despublicação no servidor. | DEC-055, DEC-056 |
| RF-071 | Vitrine | Expor apenas conteúdo público elegível sem exigir conta. | DEC-045, DEC-055, DEC-057 |
| RF-072 | Auditoria | Registrar eventos críticos com escopo, autoria e tenant quando aplicável. | DEC-058 |
| RF-073 | Auditoria | Sanitizar registros e restringir consulta por escopo. | DEC-057, DEC-058 |
| RF-074 | Automação | Executar jobs idempotentes com contexto explícito e reconciliação. | DEC-056, DEC-059 |
| RF-075 | Automação | Entregar notificações internas autorizadas e recuperar estado após reconexão. | DEC-057, DEC-058 |

## Não funcionais
- RNF-001: interface responsiva, navegável por teclado e com contraste adequado.
- RNF-002: HTTPS, autenticação segura, autorização no servidor e limitação de requisições.
- RNF-003: transações atômicas e idempotentes em pedidos e estoque.
- RNF-004: auditoria sem exposição desnecessária de dados pessoais.
- RNF-005: backup e recuperação testados; metas de disponibilidade e desempenho pendentes.
- RNF-006: valores monetários em centavos ou decimal exato; horários com fuso explícito.
- RNF-007: isolamento comprovado em DB, cache, arquivos, canais e jobs.
- RNF-008: negar por padrão; MFA e revogação de vínculo verificados no servidor.
- RNF-009: logs sanitizados, correlação e auditoria atômica nas operações críticas.
- RNF-010: migrations incrementais com ensaio, backup e recuperação.
- RNF-011: contratos versionados, CI e testes de regressão antes de integração.
- RNF-012: acessibilidade, observabilidade e limites técnicos com metas a aprovar.

## Pendências
Preço, quotas, períodos de tolerância, retenção, desempenho, matriz fina de permissões e categorias elegíveis exigem validação. Os IDs novos são proposta de rastreabilidade, não novas DEC aprovadas.
