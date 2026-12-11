# Plano de migração e backlog

Versão 0.4 — 11/12/2026 — proposta de consolidação SAAS-002. DEC-045 a DEC-061 orientam o escopo; detalhes novos requerem revisão. Não representa implementação ou aprovação de PR.

## Histórico e dependências
Baseline `02bbc5f`; SAAS-001 commit `a0ed2fa` publicado, PR informado como criado e ainda sem aprovação confirmada. SAAS-002 branch dependente; integração após SAAS-001, conferir diff se houver squash. Não renumerar TASKs históricas. TASK-029 suspensa; TASK-030 não presumida concluída.

## Backlog proposto (IDs novos, confirmar com GitHub Projects)
| ID | Entrega | Responsável principal | Depende de | RF / critério de saída |
|---|---|---|---|---|
| SAAS-001 | Decisões, visão, constituição, agentes | Nicolas | — | PR revisado e integrado |
| SAAS-002 | Especificações e rastreabilidade | Nicolas | 001 | pacote revisado e integrado |
| SAAS-003 | Board, CI e divisão de tarefas | Ambos | 002 | issues, responsáveis, gates |
| SAAS-004 | Inventário schema, migration/backfill ensaiados | Nicolas | 002 | RF-032–036; TST-032 |
| SAAS-005 | Shells e design system neutro | Vinicius | 002 | RNF-001, CA-030 |
| SAAS-006 | Guardas, vínculo, MFA e seleção (backend) | Nicolas | 004 | RF-037–041; TST-023 |
| SAAS-007 | UI autenticação e seleção | Vinicius | 005, contrato 006 | CA-037–041 |
| SAAS-008 | Onboarding backend | Nicolas | 006 | RF-042–046; TST-024 |
| SAAS-009 | UI institucional e onboarding | Vinicius | 005, contrato 008 | CA-042–046 |
| SAAS-010 | Assinaturas, cobranças, limites | Nicolas | 008 | RF-047–058; TST-025–027 |
| SAAS-011 | UI plataforma financeira e limites | Vinicius | 005, contrato 010 | CA-047–063 |
| SAAS-012 | Dashboard e auditoria plataforma backend | Nicolas | 010 | RF-059–063,072–073 |
| SAAS-013 | Recursos internos do tenant e autorização | Nicolas | 006,010 | RF-064–067; TST-022 |
| SAAS-014 | Painel OWNER e marca | Vinicius | 005, contrato 013 | CA-064–070 |
| SAAS-015 | Publicação, mídia e leitura elegível | Nicolas | 013 | RF-068–071; TST-029 |
| SAAS-016 | Vitrine responsiva elegível | Vinicius | 005, contrato 015 | CA-068–071 |
| SAAS-017 | Automação, notificações e reconciliação | Nicolas | 010,012,015 | RF-074–075; TST-031 |
| SAAS-018 | Regressão, homologação, gates de produção | Ambos | 007–017 | TST-022–033 e pendências TASK-029 |

## Paralelização
Após integração documental, Nicolas trabalha na fundação DB e Vinicius nos shells neutros. UI pode usar mocks fictícios após contrato aprovado; integração real depende do backend. Não compartilhar arquivos de schema/migrations sem coordenação. Uma pessoa responsável por issue, outra revisa. Nenhuma estimativa de prazo foi assumida.

## Board sugerido
Backlog → Ready → In progress → In review → Done; Blocked quando dependência não satisfeita. Campos: ID, owner, branch, dependências, RF/CA/TST, PR e evidência.

## Definition of Done
Escopo e contrato aprovados, critérios satisfeitos, testes aplicáveis evidenciados, documentação e handoff atualizados, PR revisado pelo outro desenvolvedor, integração autorizada. Sem merge direto main; nenhuma tarefa é concluída apenas por criação de branch.

## Gates antes de operações comerciais
Elegibilidade legal e de canal revisada, privacidade e segurança aprovadas; não habilitar módulos condicionados automaticamente. Backlog de funcionalidades condicionadas será refinado somente após esses gates.

## Referência histórica v0.3 (não normativa)

As regras abaixo são histórico do ZIP original, não contratos vigentes. Em conflito, aplicar a seção v0.4; não implementar itens comerciais sem validação de elegibilidade.

# Plano inicial — Task Breakdown
Sequência proposta, sem estimativas ou implementação executada. Cada tarefa exige requisitos, critérios, testes e revisão antes de merge.

| ID | Entrega | Depende de | Decisões |
|---|---|---|---|
| TASK-001 | Bootstrap Next.js, TS, Tailwind, shadcn, Git, .env.example | — | 031–034,041 |
| TASK-002 | MySQL local, Prisma, migrations iniciais e testes DB | 001 | 034,040 |
| TASK-003 | Supabase Auth, perfil local, RBAC, recuperação | 002 | 009,035 |
| TASK-004 | Design System, layouts público/admin, temas | 001 | 012,018,019,033 |
| TASK-005 | Categorias, produtos, variantes, CRUD administrativo | 002,003,004 | 006,027,030 |
| TASK-006 | Upload, Sharp, Storage e limpeza | 005 | 026,036 |
| TASK-007 | Estoque, movimentos, reservas transacionais | 005 | 004,005,014,015 |
| TASK-008 | Configurações, horários, regiões, pagamentos, promoções | 003,005 | 003,007,008,012,013 |
| TASK-009 | Catálogo público, busca, filtros, SEO e carrinho | 004,005,006,007,008 | 019–021,028,029 |
| TASK-010 | CEP, cotação, checkout, criação idempotente e WhatsApp | 007,008,009 | 002,010,022,023 |
| TASK-011 | Pedidos manuais, estados, cancelamento, Kanban/listagem | 007,010 | 014,015,025 |
| TASK-012 | Outbox, Inngest, expiração e reconciliação | 007,010 | 037,038 |
| TASK-013 | Tracking seguro, Realtime, notificações | 011,012 | 010,024,037 |
| TASK-014 | Dashboard básico, auditoria, retenção | 011,012 | 011,017 |
| TASK-015 | Sentry, saúde, staging, backup e validação de infraestrutura | 003,012 | 039,042 |
| TASK-016 | Regressão, E2E, revisão legal e release | 009–015 | 016,040,041 |

## Definition of Done
Código alinhado à especificação, validação server-side, testes aplicáveis aprovados, documentação atualizada, sem segredos, revisão de migrations, preview aprovado. Gate manual antes do merge. Pendências transversais: prazos de retenção/token, compatibilidade e custos de provedores, política de produtos restritos, design final, CEP, metas de desempenho, RPO/RTO, autorização Realtime anônima.
