# Contratos de API — proposta Contract First

Versão 0.4 — 11/12/2026 — proposta de consolidação SAAS-002. DEC-045 a DEC-061 orientam o escopo; detalhes novos requerem revisão. Não representa implementação ou aprovação de PR.

## Convenções
Prefixo candidato `/api/v1`. JSON UTF-8, dinheiro string decimal, datas ISO UTC; `{code,message,requestId,fieldErrors?}`. 400 validação, 401 sem sessão, 403 ausência de privilégio, 404 recurso inexistente/inacessível, 409 conflito, 429 limite de requisições, 503 dependência. Não expor IDs privados de outro tenant. Paginação proposta page/pageSize com limites definidos por tarefa. Reutilizar serviços existentes; não criar endpoints redundantes sem revisão.

| Método / caminho (após prefixo) | Entrada → saída mínima | Acesso | RF |
|---|---|---|---|
| GET /me | — → identidade, papéis, vínculos ativos | Autenticado | 037–041 |
| POST /registration-requests | nome, email, loja, segmento, consentimento → protocolo genérico | Público limitado | 042 |
| GET /platform/registration-requests | status,page → itens | SUPER_ADMIN MFA | 043 |
| POST /platform/registration-requests/:id/decision | decisão,motivo,Idempotency-Key → estado | SUPER_ADMIN MFA | 044–045 |
| POST /platform/stores | nome,slug,dados mínimos → storeId,estado | SUPER_ADMIN MFA | 032,043 |
| GET /platform/stores | filtros,page → itens | SUPER_ADMIN MFA | 061 |
| PATCH /platform/stores/:id/status | target,reason,expectedVersion → estado | SUPER_ADMIN MFA | 053,061 |
| GET/PATCH /platform/plan | preço,versão → plano | SUPER_ADMIN MFA | 047 |
| GET /platform/invoices | filtros,page → itens | SUPER_ADMIN MFA | 049 |
| POST /platform/invoices/:id/confirm-payment | amount,reference,Idempotency-Key → confirmação | SUPER_ADMIN MFA | 050 |
| POST /platform/payments/:id/reverse | reason,Idempotency-Key → correção | SUPER_ADMIN MFA | 054 |
| GET/PATCH /platform/limits | limites,versão → política | SUPER_ADMIN MFA | 055 |
| PATCH /platform/stores/:id/limits | exceções,versão → política efetiva | SUPER_ADMIN MFA | 056 |
| GET /platform/dashboard | período → indicadores operacionais e financeiros | SUPER_ADMIN MFA | 059–060 |
| GET /platform/health | — → saúde sanitizada | SUPER_ADMIN MFA | 062 |
| GET/PATCH /platform/settings | configuração validada → dados | SUPER_ADMIN MFA | 063 |
| GET /platform/audit | filtros,page → eventos PLATFORM | SUPER_ADMIN MFA | 063,073 |
| GET /stores/:slug/admin/dashboard | período → indicadores próprios | OWNER vinculado | 064 |
| GET/PATCH /stores/:slug/admin/settings | marca/horários,versão → configuração | OWNER vinculado | 065,069 |
| GET /stores/:slug/admin/subscription | — → assinatura,cobranças próprias | OWNER vinculado | 051,066 |
| GET /stores/:slug/admin/limits | — → uso/limite | OWNER vinculado | 057,066 |
| GET /stores/:slug/admin/audit | filtros,page → eventos STORE | OWNER vinculado | 067 |
| POST /stores/:slug/admin/publication | published,expectedVersion → estado | OWNER vinculado | 070 |
| GET /public/stores/:slug | — → marca e conteúdo público elegível | Público | 068,071 |

## Contratos comuns
Exemplo de erro: `{"code":"FORBIDDEN","message":"Acesso não permitido","requestId":"uuid"}`. Exemplo de valor: `{"amount":"99.00","currency":"BRL"}` (valor meramente fictício). Campos de versão, DTOs, enums e schemas Zod devem ser aprovados antes de implementação. Mutação financeira/administrativa exige autorização atual e idempotência onde houver repetição; resposta nunca inclui token ou segredo. APIs de recursos comerciais internos recebem tenant resolvido no servidor, sem confiar em body.storeId. Interfaces de operações comerciais públicas ficam bloqueadas até validação de elegibilidade; contratos antigos são referência, não autorização de implementação.

## Integração frontend/backend
Vinicius pode criar shells e mocks com dados fictícios e contratos aprovados por tarefa; Nicolas implementa e testa serviços. Alteração incompatível exige revisão dos dois. Sem simular autorização real apenas na UI.
