# Registro de decisões

Versão 0.3 — 30/11/2026 — rascunho para validação. As 42 decisões estão aprovadas; detalhes complementares não constituem aprovação automática.

| ID      | Opção | Decisão                                              |
| ------- | ----- | ---------------------------------------------------- |
| DEC-001 | B     | Catálogo público e painel administrativo             |
| DEC-002 | B     | Identificação simplificada sem conta                 |
| DEC-003 | B     | Entrega por bairro                                   |
| DEC-004 | C     | Pedidos e estoque integrados                         |
| DEC-005 | C     | Reserva temporária configurável                      |
| DEC-006 | B     | Produtos simples e variações                         |
| DEC-007 | B     | Promoções programadas                                |
| DEC-008 | C     | Horários inteligentes e pausa manual                 |
| DEC-009 | B     | Administrador e funcionário                          |
| DEC-010 | B     | WhatsApp e acompanhamento por link                   |
| DEC-011 | A     | Dashboard básico                                     |
| DEC-012 | B     | Identidade visual personalizável                     |
| DEC-013 | B     | Preferência de pagamento sem processamento           |
| DEC-014 | C     | Movimentações e pedidos manuais                      |
| DEC-015 | B     | Estorno de estoque controlado                        |
| DEC-016 | A     | Aviso informativo de idade                           |
| DEC-017 | B     | Política de retenção de dados                        |
| DEC-018 | C     | Temas claro e escuro                                 |
| DEC-019 | B     | Navegação híbrida                                    |
| DEC-020 | B     | Pesquisa dinâmica com filtros                        |
| DEC-021 | A     | Carrinho temporário                                  |
| DEC-022 | A     | Checkout em página única                             |
| DEC-023 | B     | Preenchimento por CEP                                |
| DEC-024 | B     | Notificações em tempo real                           |
| DEC-025 | C     | Kanban e listagem                                    |
| DEC-026 | B     | Mídias otimizadas                                    |
| DEC-027 | B     | Categorias e subcategorias                           |
| DEC-028 | A     | SEO básico                                           |
| DEC-029 | A     | Web responsiva                                       |
| DEC-030 | A     | Cadastro manual                                      |
| DEC-031 | A     | Full Stack integrada                                 |
| DEC-032 | A     | Next.js + React + TypeScript                         |
| DEC-033 | A     | Tailwind CSS + shadcn/ui + Lucide React              |
| DEC-034 | B     | MySQL + Prisma                                       |
| DEC-035 | B     | Supabase Auth + MySQL                                |
| DEC-036 | A     | Supabase Storage + Sharp                             |
| DEC-037 | A     | Supabase Realtime Broadcast                          |
| DEC-038 | B     | Inngest + Cron Jobs                                  |
| DEC-039 | A     | Vercel + Railway + Supabase + Inngest                |
| DEC-040 | B     | Testes automatizados completos                       |
| DEC-041 | A     | GitHub + deploy Vercel; testes iniciados manualmente |
| DEC-042 | B     | Sentry + monitoramento nativo                        |


## DEC-044 — Matriz de permissões RBAC

Status: APROVADA
Data: 05/12/2026
Opção escolhida: A

### Decisão

Implementar controle de acesso baseado em papéis (RBAC),
com permissões estáticas centralizadas em TypeScript.

Papéis disponíveis:

- ADMIN: acesso administrativo completo.
- EMPLOYEE: acesso operacional restrito.

### Matriz de permissões

| Permissão | ADMIN | EMPLOYEE |
|---|---|---|
| dashboard:view | Sim | Sim |
| orders:view | Sim | Sim |
| orders:confirm | Sim | Sim |
| orders:update_status | Sim | Sim |
| orders:create_manual | Sim | Sim |
| orders:cancel_pending | Sim | Sim |
| orders:cancel_confirmed | Sim | Não |
| products:view | Sim | Sim |
| products:create | Sim | Não |
| products:update | Sim | Não |
| products:deactivate | Sim | Não |
| categories:manage | Sim | Não |
| inventory:view | Sim | Sim |
| inventory:adjust | Sim | Não |
| inventory:movements_view | Sim | Sim |
| promotions:manage | Sim | Não |
| banners:manage | Sim | Não |
| delivery:regions_manage | Sim | Não |
| payments:methods_manage | Sim | Não |
| store:hours_manage | Sim | Não |
| store:pause | Sim | Não |
| store:branding_manage | Sim | Não |
| financial:view | Sim | Não |
| notifications:view | Sim | Sim |
| users:manage | Sim | Não |
| audit:logs_view | Sim | Não |

### Regras de segurança

- Aplicar o princípio de menor privilégio.
- Negar acessos por padrão.
- Validar a autorização no servidor.
- Consultar o papel do usuário no MySQL.
- Não confiar em permissões enviadas pelo cliente.
- Bloquear usuários inativos.
- Bloquear usuários sem vínculo no MySQL.
- Rejeitar papéis e permissões desconhecidos.
- Validar separadamente as transições de pedidos.
- Não utilizar a interface como única barreira de acesso.

### Implementação

Arquivos:

- src/lib/auth/permissions.ts
- src/lib/auth/rbac.ts
- src/lib/auth/authorization.ts

Funções de autorização:

- requireAuthenticatedUser()
- requirePermission()
- requireAllPermissions()
- requireAnyPermission()

Respostas de autorização:

- 401: usuário não autenticado ou inativo.
- 403: usuário sem a permissão necessária ou papel inválido.

### Validação

- 30 testes unitários de RBAC aprovados.
- 18 testes unitários de autorização aprovados.
- Testes com ADMIN aprovados.
- Testes com EMPLOYEE aprovados.
- Testes sem autenticação aprovados.
- Testes com usuários inativos aprovados.
- Testes com usuários sem vínculo no MySQL aprovados.

### Impacto arquitetural

Nenhuma alteração no schema Prisma.

A autorização deverá ser aplicada nas rotas,
Server Actions e operações protegidas.

A proteção centralizada das rotas administrativas
será implementada na TASK-027.
