# Especificação funcional

Versão 0.3 — 30/11/2026 — rascunho para validação. As 42 decisões estão aprovadas; detalhes complementares não constituem aprovação automática.

## Jornada pública

Catálogo → seleção de variantes → carrinho → identificação → entrega/retirada → preferência de pagamento → validação no servidor → registro e reserva → link de acompanhamento e redirecionamento ao WhatsApp.

## Jornada administrativa

Autenticação → dashboard → pedidos, produtos, categorias, estoque, promoções, configurações e usuários conforme papel. Confirmação manual efetiva baixa de estoque.

## Estados propostos

Pendente → Confirmado → Em preparação → Saiu para entrega ou Pronto para retirada → Concluído. Cancelado e Expirado são estados alternativos; reativação de expirado depende de nova validação e política a aprovar.

## Pendências de especificação

Permissões detalhadas; duração inicial da reserva (30 min sugeridos); regras para alteração de preço após expiração; reativação de pedidos; retenção e bases legais; categorias legalmente comercializáveis; política de devolução; critérios de acessibilidade e desempenho; revisão visual da referência.

Ver requirements.md, business-rules.md e acceptance-criteria.md.

## Complementos da interface

- **DEC-018 — Temas claro e escuro:** Interface com alternância de tema e preferência local.
- **DEC-019 — Navegação híbrida:** Home, catálogo, categorias, detalhe compartilhável, modal/bottom sheet, carrinho lateral desktop e tela cheia mobile, checkout e acompanhamento; navegação inferior mobile.
- **DEC-020 — Pesquisa dinâmica com filtros:** Buscar por nome, marca e descrição ignorando acentos e caixa; combinar categoria, faixa de preço, disponibilidade e promoção; ordenar por preço, relevância e novidades; limpar filtros.
- **DEC-021 — Carrinho temporário:** Preservar itens e quantidades na sessão; sem persistência permanente ou reserva antes do pedido.
- **DEC-022 — Checkout em página única:** Reunir identificação, modalidade, endereço condicional, pagamento, observações e resumo; validar no servidor, registrar e reservar antes do WhatsApp.
- **DEC-023 — Preenchimento por CEP:** Consultar CEP e preencher rua, bairro, cidade e estado; número manual; permitir correção e fallback manual; validar região.
- **DEC-024 — Notificações em tempo real:** Central interna, contador, alertas visuais e sonoros de novos pedidos, silenciamento, contagem de reserva, aviso de expiração e alertas de estoque.
- **DEC-025 — Kanban e listagem:** Alternar visualizações, pesquisar e filtrar por status, período, canal e modalidade, consultar detalhes, destacar expiração e atualizar status.
- **DEC-026 — Mídias otimizadas:** Upload de múltiplas imagens e por variação, principal e ordenação, logo/favicon/banners, compressão, WebP, redimensionamento, armazenamento em nuvem e lazy loading.
- **DEC-027 — Categorias e subcategorias:** Hierarquia de dois níveis, edição, ordenação, ativação, nome, descrição, imagem e slug.
- **DEC-028 — SEO básico:** Título, descrição, favicon, URLs amigáveis e imagem padrão de compartilhamento.
- **DEC-029 — Web responsiva:** Acesso por navegador em desktop, tablet e celular; sem instalação, PWA ou aplicativos nativos.
- **DEC-030 — Cadastro manual:** Cadastrar e editar individualmente produtos, variantes, imagens, preços, estoque inicial, categorias, SKU, destaque e limite de estoque baixo; sem importação em massa.

## Parâmetros preliminares, não aprovados isoladamente

30 minutos de reserva; aviso 5 minutos antes; debounce 300 ms; 24 produtos por página; SessionStorage; ViaCEP como candidato; até 6 fotos por produto e 4 por variante, 10 MB por arquivo, 1600 px para fotos, banners 1920×600 desktop e 1080×720 mobile; breakpoints 320/640/1024/1440 px; paleta roxa provisória. Validar na arquitetura e nos testes.
