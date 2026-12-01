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

Nenhum teste executado ainda. Cada tarefa deverá ligar requisitos e critérios existentes a casos concretos e evidência de execução.
