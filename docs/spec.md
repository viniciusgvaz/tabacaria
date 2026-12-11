# Especificação funcional

Versão 0.4 — 11/12/2026 — proposta de consolidação SAAS-002. DEC-045 a DEC-061 orientam o escopo; detalhes novos requerem revisão. Não representa implementação ou aprovação de PR.

## Escopo e jornadas
- Institucional: apresentação, plano único, solicitação pública, aprovação administrativa e convite; nenhuma promoção de privilégio por cadastro público.
- SUPER_ADMIN: login e MFA, dashboard global, solicitações, cadastro manual, assinatura, cobrança, limites, estados e auditoria global. Sem acesso comercial irrestrito.
- OWNER: login global, seleção de loja quando houver mais de um vínculo ativo; gestão interna do tenant, catálogo elegível, estoque, marca, horários, assinatura, limites e auditoria comercial.
- Público: vitrine responsiva por slug sem conta, somente conteúdo autorizado. Operações comerciais condicionadas a validação legal e de canal; não habilitar por padrão.

## Modelo operacional
Uma aplicação compartilhada, estabelecimentos independentes (sem organizações/filiais), MySQL com storeId, Supabase Auth para identidade. Vínculo e papel no servidor; revogação efetiva na próxima operação. Uma assinatura por loja; preço configurável, pagamento manual confirmado pelo SUPER_ADMIN, automação de vencimentos e suspensão. Estado financeiro, operacional e publicação independentes. Layout padronizado, marca básica por estabelecimento; nome e identidade global pendentes.

## Compatibilidade e refinamento
Manter RF/RN existentes e revisar DEC-018 (temas), DEC-016 (elegibilidade), DEC-044 (RBAC substituído por DEC-049). Sem checkout de pagamento do consumidor, API oficial WhatsApp, organizações, filiais, múltiplos planos ou domínios personalizados. Parâmetros antigos de mídia, reserva, CEP e interface são propostas; não aprovar implicitamente. Ver requirements, business-rules, architecture, data-model, api-contracts e acceptance-criteria.

## Pendências de produto
Preço, quotas, tolerância, retenção, elegibilidade, transições e matriz fina. Definir condições de ativação e acesso limitado de OWNER suspenso; não expor motivo financeiro ao público. Histórico v0.3 permanece no Git e ZIP original.
