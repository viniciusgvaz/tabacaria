# Estratégia de testes

Versão 0.4 — 11/12/2026 — proposta de consolidação SAAS-002. DEC-045 a DEC-061 orientam o escopo; detalhes novos requerem revisão. Não representa implementação ou aprovação de PR.

## Estratégia SaaS
Vitest unitário/componentes, integração MySQL real isolado, Playwright E2E. Mocks externos não comprovam autenticação real. CI proposta conforme DEC-061; manter testes manuais até pipeline verificado. Executar scripts existentes após conferir package.json. Registrar comando, commit, ambiente, contagem e falhas; não declarar aprovação sem evidência.

| ID | Cenário | Critérios |
|---|---|---|
| TST-022 | A/B leitura, escrita, join e agregação cruzadas | CA-032–035,064–067 |
| TST-023 | Vínculo revogado, papel desconhecido, MFA ausente | CA-037–041 |
| TST-024 | Onboarding concorrente e falha de convite | CA-042–046 |
| TST-025 | Assinatura única, preço histórico e competência duplicada | CA-047–049 |
| TST-026 | Confirmação financeira concorrente, reversão e acesso cruzado | CA-050–054 |
| TST-027 | Limite concorrente, override e redução sem exclusão | CA-055–058 |
| TST-028 | Métricas, estado e auditoria de plataforma | CA-059–063 |
| TST-029 | Slug reservado, publicação, suspensão e cache | CA-068–071 |
| TST-030 | Auditoria atômica, escopo, sanitização | CA-072–073 |
| TST-031 | Job duplicado/atrasado e reconexão isolada | CA-074–075 |
| TST-032 | Backfill, constraints, recuperação e regressão | RNF-005,007,010,011 |
| TST-033 | Fluxos de OWNER e SUPER_ADMIN com identidade real em staging | CA-037–046 |

## Execução e gates
1. Conferir branch, DB e variáveis; usar banco descartável local. 2. Unitários/componentes, lint e typecheck. 3. Integração real com dois tenants e concorrência. 4. Build e E2E quando aplicáveis. 5. Homologação Auth/Storage/Jobs e restauração. 6. Evidências no PR. Testes TST-001–021 históricos permanecem rastreáveis, TST-009 muda para ausência de vínculo/papel antigo; cenários comerciais condicionados à elegibilidade. Cobertura 80%/90% era proposta, não meta aprovada. Nenhum teste de aplicação executado para este pacote.

## Referência histórica v0.3 (não normativa)

As regras abaixo são histórico do ZIP original, não contratos vigentes. Em conflito, aplicar a seção v0.4; não implementar itens comerciais sem validação de elegibilidade.

# Estratégia de testes
Vitest (unitários e integração), React Testing Library (componentes), Playwright (E2E). MySQL real isolado para concorrência; mocks para dependências externas nos testes rápidos, ambiente de homologação para integração real. Execução iniciada manualmente antes de merge conforme DEC-041. Metas propostas: cobertura global 80%, branches críticos 90%, cenários críticos e critérios de aceitação 100% aprovados.

| ID | Cenário e resultado esperado | Decisão |
|---|---|---|
| TST-001 | Duas reservas concorrentes para uma unidade: apenas uma aceita | 005 |
| TST-002 | Reserva expirada libera disponibilidade mesmo com job atrasado | 005,038 |
| TST-003 | Dupla confirmação: baixa única | 004 |
| TST-004 | Repetição de checkout idempotente: mesmo pedido | 004 |
| TST-005 | Cancelamento com retorno: reposição única | 015 |
| TST-006 | Cancelamento sem retorno: estoque físico inalterado | 015 |
| TST-007 | Venda manual não consome reserva ativa | 014 |
| TST-008 | Sem sessão: 401; usuário desativado bloqueado | 009,035 |
| TST-009 | Funcionário não altera preços ou permissões | 009 |
| TST-010 | Token inválido não revela pedido; logs sem token | 010,017 |
| TST-011 | Promoção começa/termina na janela correta | 007 |
| TST-012 | Bairro inativo bloqueia entrega; retirada sem taxa | 003,023 |
| TST-013 | Horário cruza meia-noite; pausa bloqueia checkout | 008 |
| TST-014 | Alteração de preço exige novo aceite | 022 |
| TST-015 | Link WhatsApp codificado; registro não equivale a envio | 010 |
| TST-016 | Reconexão recupera estado oficial e notificações | 024,037 |
| TST-017 | Job duplicado não repete efeito; outbox recupera falha | 038 |
| TST-018 | Retenção anonimiza somente dados elegíveis | 017 |
| TST-019 | Upload inválido rejeitado; arquivo válido otimizado | 026,036 |
| TST-020 | Temas, teclado, mobile e desktop sem overflow | 018,029 |
| TST-021 | Sentry não recebe PII, tokens ou credenciais | 042 |

Nenhum teste executado ainda. Cada tarefa deverá ligar requisitos e critérios existentes a casos concretos e evidência de execução.
