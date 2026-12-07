# Estratégia de testes

Vitest (unitários e integração), React Testing Library (componentes), Playwright (E2E). MySQL real isolado para concorrência; mocks para dependências externas nos testes rápidos, ambiente de homologação para integração real. Execução iniciada manualmente antes de merge conforme DEC-041. Metas propostas: cobertura global 80%, branches críticos 90%, cenários críticos e critérios de aceitação 100% aprovados.

| ID      | Cenário e resultado esperado                                   | Decisão |
| ------- | -------------------------------------------------------------- | ------- |
| TST-001 | Duas reservas concorrentes para uma unidade: apenas uma aceita | 005     |
| TST-002 | Reserva expirada libera disponibilidade mesmo com job atrasado | 005,038 |
| TST-003 | Dupla confirmação: baixa única                                 | 004     |
| TST-004 | Repetição de checkout idempotente: mesmo pedido                | 004     |
| TST-005 | Cancelamento com retorno: reposição única                      | 015     |
| TST-006 | Cancelamento sem retorno: estoque físico inalterado            | 015     |
| TST-007 | Venda manual não consome reserva ativa                         | 014     |
| TST-008 | Sem sessão: 401; usuário desativado bloqueado                  | 009,035 |
| TST-009 | Funcionário não altera preços ou permissões                    | 009     |
| TST-010 | Token inválido não revela pedido; logs sem token               | 010,017 |
| TST-011 | Promoção começa/termina na janela correta                      | 007     |
| TST-012 | Bairro inativo bloqueia entrega; retirada sem taxa             | 003,023 |
| TST-013 | Horário cruza meia-noite; pausa bloqueia checkout              | 008     |
| TST-014 | Alteração de preço exige novo aceite                           | 022     |
| TST-015 | Link WhatsApp codificado; registro não equivale a envio        | 010     |
| TST-016 | Reconexão recupera estado oficial e notificações               | 024,037 |
| TST-017 | Job duplicado não repete efeito; outbox recupera falha         | 038     |
| TST-018 | Retenção anonimiza somente dados elegíveis                     | 017     |
| TST-019 | Upload inválido rejeitado; arquivo válido otimizado            | 026,036 |
| TST-020 | Temas, teclado, mobile e desktop sem overflow                  | 018,029 |
| TST-021 | Sentry não recebe PII, tokens ou credenciais                   | 042     |


## Estratégia de execução implementada

Os testes automatizados estão separados em:

- tests/unit/: testes unitários.
- tests/components/: testes de componentes.
- tests/integration/: testes com MySQL real.
- tests/e2e/: testes end-to-end.

### Testes unitários e de componentes

Configuração: vitest.config.mts.

Ambiente: jsdom.

Comando:

    npx vitest run

Os testes unitários não executam a suíte de integração
nem dependem do banco de dados MySQL.

### Testes de integração

Configuração: vitest.integration.config.mts.

Ambiente: Node.js.

Banco de dados: MySQL 8.4 executado em Docker.

Comando:

    npm run test:integration

Características:

- Carregamento obrigatório do .env.test.
- Validação do endereço do banco de testes.
- Bloqueio de conexões remotas em modo de testes.
- Execução sequencial dos arquivos.
- Utilização do Prisma Client real.
- Limpeza seletiva dos registros criados.
- Encerramento das conexões ao final da execução.
- Identificadores UUID exclusivos para os dados de teste.
- Banco reservado exclusivamente à execução dos testes.

Nos testes de consultas de auditoria, a identidade
autenticada é simulada. A autorização, o RBAC,
a persistência e as consultas são reais.

## Cobertura funcional da auditoria

| Categoria | Testes aprovados |
| --- | ---: |
| Ambiente MySQL | 5 |
| Persistência da auditoria | 7 |
| Integridade referencial | 6 |
| Commit de transações | 4 |
| Rollback de transações | 5 |
| Consultas de auditoria | 19 |
| Total de integração | 46 |

Cenários validados:

- Conexão real com MySQL.
- Isolamento do banco de testes.
- Aplicação das migrations.
- Existência das 26 tabelas esperadas.
- Persistência de eventos de auditoria.
- Sanitização de metadados.
- Eventos anônimos.
- Integridade de chaves estrangeiras.
- Restrição de exclusão de usuários vinculados.
- Commit e rollback de transações.
- Filtros individuais e combinados.
- Paginação.
- Ordenação determinística.
- Consulta por identificador.
- Bloqueio de usuários não autenticados.
- Bloqueio de usuários inativos.
- Bloqueio de funcionários sem permissão.
- Autorização anterior à validação dos parâmetros.
- Proteção dos dados pessoais do usuário.
- Registro de tentativas de acesso não autorizado.

## Validação consolidada — 07/12/2026

| Validação | Resultado |
| --- | ---: |
| Suítes unitárias e componentes | 15 |
| Testes unitários e componentes | 378 |
| Suítes de integração | 6 |
| Testes de integração | 46 |
| Total de suítes | 21 |
| Total de testes aprovados | 424 |
| Erros TypeScript | 0 |
| Erros ESLint | 0 |
| Usuários fictícios residuais | 0 |
| Registros de auditoria residuais | 0 |

As violações de chave estrangeira exibidas durante
os testes negativos são intencionais.

## Comandos de validação

    npx vitest run
    npm run test:integration
    npm run typecheck
    npm run lint

## Pendências

- Validação integrada com Supabase Auth real.
- Execução consolidada dos testes E2E aplicáveis.
- Validação de build e preview.
- Medição formal da cobertura de código.
- Validação dos cenários comerciais ainda não implementados.

As metas de cobertura global e de branches críticos
permanecem como objetivos, não como resultados comprovados.

TASK-028.9: concluída.
TASK-028.10: concluída.
TASK-029: pendente.
