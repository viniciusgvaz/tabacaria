# Plano inicial — Task Breakdown

Sequência proposta, sem estimativas ou implementação executada. Cada tarefa exige requisitos, critérios, testes e revisão antes de merge.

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
