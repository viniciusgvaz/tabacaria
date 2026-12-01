# Requisitos

Versão 0.3 — 30/11/2026 — rascunho para validação. As 42 decisões estão aprovadas; detalhes complementares não constituem aprovação automática.

## Funcionais

| ID     | Módulo           | Requisito                                                                                                      | Decisões                  |
| ------ | ---------------- | -------------------------------------------------------------------------------------------------------------- | ------------------------- |
| RF-001 | Catálogo         | Exibir produtos ativos, categorias, preços, imagens, variações, pesquisa e destaques.                          | DEC-001, DEC-006, DEC-012 |
| RF-002 | Carrinho         | Adicionar, remover e alterar quantidades; calcular subtotal e revalidar disponibilidade.                       | DEC-001, DEC-004, DEC-005 |
| RF-003 | Identificação    | Solicitar nome e modalidade; endereço para entrega; sem conta.                                                 | DEC-002                   |
| RF-004 | Entrega          | Calcular taxa pelo bairro ativo; retirada sem taxa.                                                            | DEC-003                   |
| RF-005 | Pedidos          | Registrar solicitação e protocolo antes do redirecionamento; distinguir pedido registrado de mensagem enviada. | DEC-004, DEC-010          |
| RF-006 | Reserva          | Reservar estoque atomicamente por prazo configurável; liberar por expiração ou cancelamento.                   | DEC-005                   |
| RF-007 | Produtos         | Gerenciar produtos simples e variantes com preço, SKU e estoque independentes.                                 | DEC-006                   |
| RF-008 | Promoções        | Aplicar preços promocionais manuais ou por janela de vigência.                                                 | DEC-007                   |
| RF-009 | Funcionamento    | Configurar horários semanais, especiais e pausa; bloquear finalização quando fechado.                          | DEC-008                   |
| RF-010 | Acesso           | Autenticar equipe e aplicar permissões de administrador e funcionário no servidor.                             | DEC-009                   |
| RF-011 | Acompanhamento   | Disponibilizar link seguro sem conta, status e modelos de mensagens manuais.                                   | DEC-010                   |
| RF-012 | Dashboard        | Exibir pedidos, vendas confirmadas, pendências e alertas de estoque.                                           | DEC-011                   |
| RF-013 | Marca            | Configurar nome, logo, favicon, cores, banners, contato, redes, categorias e destaques.                        | DEC-012                   |
| RF-014 | Pagamento        | Selecionar método habilitado e troco quando aplicável; não processar pagamento.                                | DEC-013                   |
| RF-015 | Operação manual  | Registrar entradas, saídas, perdas, ajustes e pedidos presenciais ou WhatsApp direto.                          | DEC-014                   |
| RF-016 | Cancelamento     | Registrar motivo e decisão de reposição em pedido confirmado, sem duplicar estorno.                            | DEC-015                   |
| RF-017 | Restrição etária | Exibir aviso informativo para produtos restritos; sem barreira digital obrigatória.                            | DEC-016                   |
| RF-018 | Privacidade      | Restringir acesso a dados pessoais, atender solicitações e anonimizar conforme retenção definida.              | DEC-017                   |

## Não funcionais — propostas

- RNF-001: interface responsiva, navegável por teclado e com contraste adequado.
- RNF-002: HTTPS, autenticação segura, autorização no servidor e limitação de requisições.
- RNF-003: transações atômicas e idempotentes em pedidos e estoque.
- RNF-004: auditoria sem exposição desnecessária de dados pessoais.
- RNF-005: backup e recuperação testados; metas de disponibilidade e desempenho pendentes.
- RNF-006: valores monetários em centavos ou decimal exato; horários com fuso explícito.

## Requisitos complementares da v0.2

| ID     | Módulo                        | Requisito                                                                                                                                                                                | Decisão |
| ------ | ----------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------- |
| RF-019 | Temas claro e escuro          | Interface com alternância de tema e preferência local.                                                                                                                                   | DEC-018 |
| RF-020 | Navegação híbrida             | Home, catálogo, categorias, detalhe compartilhável, modal/bottom sheet, carrinho lateral desktop e tela cheia mobile, checkout e acompanhamento; navegação inferior mobile.              | DEC-019 |
| RF-021 | Pesquisa dinâmica com filtros | Buscar por nome, marca e descrição ignorando acentos e caixa; combinar categoria, faixa de preço, disponibilidade e promoção; ordenar por preço, relevância e novidades; limpar filtros. | DEC-020 |
| RF-022 | Carrinho temporário           | Preservar itens e quantidades na sessão; sem persistência permanente ou reserva antes do pedido.                                                                                         | DEC-021 |
| RF-023 | Checkout em página única      | Reunir identificação, modalidade, endereço condicional, pagamento, observações e resumo; validar no servidor, registrar e reservar antes do WhatsApp.                                    | DEC-022 |
| RF-024 | Preenchimento por CEP         | Consultar CEP e preencher rua, bairro, cidade e estado; número manual; permitir correção e fallback manual; validar região.                                                              | DEC-023 |
| RF-025 | Notificações em tempo real    | Central interna, contador, alertas visuais e sonoros de novos pedidos, silenciamento, contagem de reserva, aviso de expiração e alertas de estoque.                                      | DEC-024 |
| RF-026 | Kanban e listagem             | Alternar visualizações, pesquisar e filtrar por status, período, canal e modalidade, consultar detalhes, destacar expiração e atualizar status.                                          | DEC-025 |
| RF-027 | Mídias otimizadas             | Upload de múltiplas imagens e por variação, principal e ordenação, logo/favicon/banners, compressão, WebP, redimensionamento, armazenamento em nuvem e lazy loading.                     | DEC-026 |
| RF-028 | Categorias e subcategorias    | Hierarquia de dois níveis, edição, ordenação, ativação, nome, descrição, imagem e slug.                                                                                                  | DEC-027 |
| RF-029 | SEO básico                    | Título, descrição, favicon, URLs amigáveis e imagem padrão de compartilhamento.                                                                                                          | DEC-028 |
| RF-030 | Web responsiva                | Acesso por navegador em desktop, tablet e celular; sem instalação, PWA ou aplicativos nativos.                                                                                           | DEC-029 |
| RF-031 | Cadastro manual               | Cadastrar e editar individualmente produtos, variantes, imagens, preços, estoque inicial, categorias, SKU, destaque e limite de estoque baixo; sem importação em massa.                  | DEC-030 |

IDs consolidados preservam RF-001 a RF-018; os IDs por módulo apresentados nas conversas são detalhamentos a mapear no refinamento.
