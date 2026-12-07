# Plano inicial — Task Breakdown

Sequência originalmente proposta para o desenvolvimento.
O acompanhamento detalhado da implementação está registrado
nas EPICs e tarefas executadas, conforme a seção de progresso.
Cada tarefa exige requisitos, critérios, testes e revisão antes
do merge.

| ID       | Entrega                                                      | Depende de          | Decisões            |
| -------- | ------------------------------------------------------------ | ------------------- | ------------------- |
| TASK-001 | Bootstrap Next.js, TS, Tailwind, shadcn, Git, .env.example   | —                   | 031–034,041         |
| TASK-002 | MySQL local, Prisma, migrations iniciais e testes DB         | 001                 | 034,040             |
| TASK-003 | Supabase Auth, perfil local, RBAC, recuperação               | 002                 | 009,035             |
| TASK-004 | Design System, layouts público/admin, temas                  | 001                 | 012,018,019,033     |
| TASK-005 | Categorias, produtos, variantes, CRUD administrativo         | 002,003,004         | 006,027,030         |
| TASK-006 | Upload, Sharp, Storage e limpeza                             | 005                 | 026,036             |
| TASK-007 | Estoque, movimentos, reservas transacionais                  | 005                 | 004,005,014,015     |
| TASK-008 | Configurações, horários, regiões, pagamentos, promoções      | 003,005             | 003,007,008,012,013 |
| TASK-009 | Catálogo público, busca, filtros, SEO e carrinho             | 004,005,006,007,008 | 019–021,028,029     |
| TASK-010 | CEP, cotação, checkout, criação idempotente e WhatsApp       | 007,008,009         | 002,010,022,023     |
| TASK-011 | Pedidos manuais, estados, cancelamento, Kanban/listagem      | 007,010             | 014,015,025         |
| TASK-012 | Outbox, Inngest, expiração e reconciliação                   | 007,010             | 037,038             |
| TASK-013 | Tracking seguro, Realtime, notificações                      | 011,012             | 010,024,037         |
| TASK-014 | Dashboard básico, auditoria, retenção                        | 011,012             | 011,017             |
| TASK-015 | Sentry, saúde, staging, backup e validação de infraestrutura | 003,012             | 039,042             |
| TASK-016 | Regressão, E2E, revisão legal e release                      | 009–015             | 016,040,041         |

## Definition of Done

Código alinhado à especificação, validação server-side, testes aplicáveis aprovados, documentação atualizada, sem segredos, revisão de migrations, preview aprovado. Gate manual antes do merge. Pendências transversais: prazos de retenção/token, compatibilidade e custos de provedores, política de produtos restritos, design final, CEP, metas de desempenho, RPO/RTO, autorização Realtime anônima.

## Acompanhamento da execução

Atualização: 07/12/2026.

A numeração do planejamento inicial foi detalhada
em EPICs e tarefas de implementação.

Os identificadores da tabela inicial permanecem
como referência histórica do planejamento.

### EPIC-01 — Foundation

Status: concluída.

- Total de tarefas: 14.
- Tarefas concluídas: 14.
- Progresso: 100%.

### EPIC-02 — Database & Authentication

| Tarefa | Entrega | Status |
| --- | --- | --- |
| TASK-015 | Branch de implementação | Concluída |
| TASK-016 | Railway | Concluída |
| TASK-017 | Prisma ORM | Concluída |
| TASK-018 | Conexão com banco | Concluída |
| TASK-019 | Schema relacional | Concluída |
| TASK-020 | Migrations | Concluída |
| TASK-021 | Seed inicial | Concluída |
| TASK-022 | Supabase Auth | Concluída |
| TASK-023 | Integração de autenticação | Concluída |
| TASK-024 | Login | Concluída |
| TASK-025 | Recuperação de senha | Concluída |
| TASK-026 | RBAC | Concluída |
| TASK-027 | Proteção de rotas | Concluída |
| TASK-028 | Auditoria | Documentação em andamento |
| TASK-029 | Validação integrada | Pendente |
| TASK-030 | Commit final e merge | Pendente |

### TASK-028 — Auditoria

- Serviço de auditoria implementado.
- Sanitização implementada.
- Validação de eventos implementada.
- Auditoria de autenticação integrada.
- Auditoria de autorização integrada.
- Consultas administrativas implementadas.
- Testes unitários aprovados.
- Testes de integração aprovados.

| Subtarefa | Status |
| --- | --- |
| TASK-028.9 | Concluída |
| TASK-028.10 | Concluída |
| TASK-028.11 | Em andamento |

### TASK-028.10 — Testes de integração

| Subtarefa | Entrega | Status |
| --- | --- | --- |
| 028.10.1 | Preparação do ambiente | Concluída |
| 028.10.2 | Persistência | Concluída |
| 028.10.3 | Integridade referencial | Concluída |
| 028.10.4 | Commit de transações | Concluída |
| 028.10.5 | Rollback de transações | Concluída |
| 028.10.6 | Consultas de auditoria | Concluída |
| 028.10.7 | Consolidação | Concluída |

### Evidências

- 378 testes unitários e de componentes.
- 46 testes de integração.
- 424 testes automatizados aprovados.
- TypeScript sem erros.
- ESLint sem erros.
- Nenhum dado fictício residual de usuário
  ou auditoria no banco de testes.

### Próximas etapas

1. Finalizar a documentação da auditoria.
2. Encerrar a TASK-028.
3. Publicar as alterações na branch de desenvolvimento.
4. Executar a TASK-029.
5. Executar a TASK-030.
6. Realizar merge autorizado na main.

O merge permanece condicionado à validação
integral da EPIC-02.
