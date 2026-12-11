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

---

# Transformação SaaS — Versão 0.4

Data: 11/12/2026

As opções das DEC-045 a DEC-061 foram selecionadas durante a revisão do produto. Detalhes complementares, valores comerciais e critérios técnicos específicos ainda estão sujeitos à validação.

## Novas decisões

| ID | Opção | Decisão |
|---|---|---|
| DEC-045 | B | SaaS multissegmento para estabelecimentos comerciais |
| DEC-046 | Revisada | Estabelecimentos independentes, sem gestão de filiais no MVP |
| DEC-047 | A | MySQL compartilhado com isolamento lógico por storeId |
| DEC-048 | C revisada | Identidade global com seleção inteligente de estabelecimento |
| DEC-049 | Revisada | SUPER_ADMIN e OWNER como únicos papéis administrativos do MVP |
| DEC-050 | C | Cadastro híbrido com aprovação administrativa |
| DEC-051 | A | Plano único com mensalidade fixa |
| DEC-052 | C | Limites padrão configuráveis e exceções por estabelecimento |
| DEC-053 | B | Painel administrativo operacional e financeiro |
| DEC-054 | A | URLs por caminho no domínio principal |
| DEC-055 | A | Personalização básica com layout padronizado |
| DEC-056 | C | Ciclo de vida híbrido com automação e intervenção administrativa |
| DEC-057 | C | Segurança multi-tenant com defesa em profundidade |
| DEC-058 | B | Auditoria compartilhada com isolamento por escopo e estabelecimento |
| DEC-059 | C | Cobrança manual inicial com preparação para integração futura |
| DEC-060 | C | Migração incremental orientada por especificações |
| DEC-061 | B | Desenvolvimento colaborativo com responsabilidades principais e atuação full-stack |

## Diretrizes da transformação

### Arquitetura

- Preservar a stack tecnológica existente.
- Manter a arquitetura de monólito modular.
- Utilizar uma aplicação compartilhada por todos os estabelecimentos.
- Utilizar storeId como identificador interno do tenant.
- Não implementar organizações e filiais no MVP.
- Garantir isolamento de dados, arquivos, cache, notificações e operações assíncronas.

### Identidade e acesso

- Utilizar Supabase Auth para identidade global.
- Utilizar MySQL para vínculos e autorização.
- Separar privilégios globais de privilégios comerciais.
- SUPER_ADMIN administra a plataforma.
- OWNER administra exclusivamente os estabelecimentos aos quais possui vínculo autorizado.
- Consumidores acessam vitrines públicas sem necessidade de conta.
- MFA obrigatório para SUPER_ADMIN.
- Negar acessos por padrão.

### Modelo comercial

- Uma assinatura por estabelecimento.
- Plano único no MVP.
- Mensalidade com valor configurável.
- Confirmação manual dos pagamentos.
- Controle automatizado de vencimentos e suspensões.
- Limites comerciais configuráveis pelo SUPER_ADMIN.
- Integração financeira externa prevista para evolução futura.

### Vitrine digital

- Endereço público exclusivo por slug.
- Layout único, responsivo e personalizável.
- Identidade visual independente por estabelecimento.
- Publicação controlada pelo OWNER.
- Disponibilização de funcionalidades comerciais somente quando legalmente permitidas.

### Desenvolvimento colaborativo

- Nicolas: responsabilidade principal pelo backend e infraestrutura.
- Vinicius: responsabilidade principal pelo frontend e experiência do usuário.
- Ambos poderão assumir tarefas full-stack.
- Cada tarefa deverá possuir um responsável principal.
- Cada tarefa deverá possuir uma branch específica.
- Pull Requests, revisão de código e testes são obrigatórios.
- Contratos de APIs devem preceder a implementação e integração.
- GitHub e documentação versionada constituem a fonte oficial do projeto.

## Revisão das decisões anteriores

| Decisão | Situação na versão SaaS |
|---|---|
| DEC-001 | Revisar escopo de estabelecimento único |
| DEC-009 | Substituída pela DEC-049 |
| DEC-011 | Revisar dashboards da plataforma e dos estabelecimentos |
| DEC-012 | Adaptada pela DEC-055 |
| DEC-016 | Revisar conforme legislação e categorias comerciais permitidas |
| DEC-017 | Ampliar política de retenção e privacidade |
| DEC-018 | Revisar compatibilidade com a personalização básica da DEC-055 |
| DEC-026 | Ampliar isolamento de arquivos por estabelecimento |
| DEC-030 | Revisar conforme escopo original e onboarding da DEC-050 |
| DEC-034 | Preservada, com ampliação da modelagem multi-tenant |
| DEC-035 | Adaptada pelas DEC-048 e DEC-049 |
| DEC-036 | Ampliar segurança do armazenamento |
| DEC-037 | Ampliar autorização dos canais Realtime |
| DEC-038 | Ampliar tarefas assíncronas e controle de assinaturas |
| DEC-040 | Ampliar testes de isolamento e regressão |
| DEC-041 | Revisar conforme integração contínua da DEC-061 |
| DEC-044 | Substituída pela DEC-049 |

As demais decisões serão preservadas quando compatíveis com a arquitetura SaaS, mediante revisão das especificações existentes.

### Regularização documental da DEC-043

- Status histórico: aprovação mencionada no HANDOFF.md.
- Conteúdo original: não localizado nos documentos e commits consultados.
- Investigação realizada em 11/12/2026.
- Nenhuma decisão será reconstruída retroativamente sem evidência suficiente.
- As diretrizes atuais de desenvolvimento orientado por especificações e colaboração estão estabelecidas na DEC-061 e na constituição do projeto.
- A ausência do conteúdo original permanece registrada como pendência documental histórica, sem bloquear a transformação SaaS.

## Preservação da implementação anterior

Commit de referência: 02bbc5fa3ffb8a8d194bf59aaae384d22e76a799

Branch de origem: feature/database-authentication

Branch de integração SaaS: feature/saas-transformation

A implementação anterior permanece preservada como referência técnica e de regressão.

A TASK-029 permanece temporariamente suspensa até a consolidação do plano de migração. Suas validações pendentes deverão ser incorporadas ao novo planejamento.

Nenhuma migration destrutiva ou alteração em infraestrutura remota poderá ser realizada sem planejamento, backup e validação prévia em ambiente isolado.
