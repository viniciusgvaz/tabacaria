# Segurança e privacidade

Versão 0.4 — 11/12/2026 — proposta de consolidação SAAS-002. DEC-045 a DEC-061 orientam o escopo; detalhes novos requerem revisão. Não representa implementação ou aprovação de PR.

## Modelo de ameaças e controles
| Ameaça | Controle | Evidência |
|---|---|---|
| IDOR entre lojas | contexto server-side, queries e FKs compostas | CA-033/034 |
| Elevação de papel | identidade global, autorização MySQL, MFA admin | CA-037–041 |
| Vazamento por cache/storage/realtime | escopo explícito, privado por padrão, canal autorizado | CA-035 |
| Replay de cobrança ou job | idempotência, transação, controle de versão | CA-049/050/074 |
| Vazamento em logs | allowlist, sanitização e testes com canários fictícios | CA-073 |
| Convite indevido | aprovação, verificação de identidade, recuperação de falhas | CA-042–045 |

## Regras obrigatórias
Negar por padrão; SUPER_ADMIN exige MFA validado no servidor (nível de garantia a verificar no SDK instalado); OWNER somente vínculo ativo. Nenhum papel antigo migra automaticamente. Proteção CSRF, cookies seguros, origem validada, CSP, rate limits, DTOs estritos, TLS, segregação de credenciais. Não expor senhas, tokens, cookies, dados de pagamento ou PII em logs; validar sanitização do Sentry. Operações críticas auditadas atomicamente. Buckets privados e acesso assinado condicionado à autorização.

## Privacidade e operação
Definir finalidade, base legal, retenção, exportação, anonimização, exclusão, backups e processo de incidente antes de produção. Sem dados de cartão ou imagens de documentos. Revisar elegibilidade de conteúdo e canais; não liberar categorias proibidas. Suspensão financeira não é autorização de acesso transversal. Acesso de suporte excepcional não integra MVP sem decisão própria.

## Gates
Testes negativos A/B, sessão revogada, MFA insuficiente, upload inválido, vazamento de cache e logs, restore de backup e revisão de configuração de produção. Pendências: MFA OWNER, tempos de sessão/reautenticação, retenção, resposta a incidentes, limites técnicos e política de suporte.

## Referência histórica v0.3 (não normativa)

As regras abaixo são histórico do ZIP original, não contratos vigentes. Em conflito, aplicar a seção v0.4; não implementar itens comerciais sem validação de elegibilidade.

# Segurança e privacidade
- Supabase Auth valida identidade no servidor; MySQL valida papel e active em cada operação protegida. Cadastro público desabilitado. Credenciais administrativas somente no servidor. Recuperação via e-mail; MFA ainda não aprovado.
- Cookies seguros conforme SDK/SSR; proteção CSRF nas mutações autenticadas, validação de origem e rate limiting. Validar todas entradas e uploads. Nunca confiar em valores comerciais do navegador.
- Admin gerencia produtos, promoções, usuários, configuração e relatórios; funcionário opera pedidos, estoque e pausa; matriz fina proposta na conversa deve ser revisada.
- Tokens aleatórios de alta entropia, hash no banco, sem token em logs, analytics, referrer ou cache. Página de acompanhamento minimiza dados. Expiração/revogação do link pendente.
- Sentry: sanitizar headers, cookies, query strings, caminhos contendo token, corpos, breadcrumbs e dados pessoais. Desativar captura de PII e replay por padrão. Testar sanitização com dados fictícios.
- LGPD: definir finalidade, base legal, prazo de retenção, procedimento de acesso/correção/exclusão e política pública. Anonimizar quando permitido, preservar snapshots não pessoais. Backups também sujeitos à retenção.
- Aviso etário conforme DEC-016 não substitui verificação legal. Antes de publicar, validar legalidade de cada categoria, regras de venda remota e políticas do WhatsApp; não habilitar categorias proibidas. Nenhum pagamento online.
