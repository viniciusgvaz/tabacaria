# Arquitetura SaaS

Versão 0.4 — 11/12/2026 — proposta de consolidação SAAS-002. DEC-045 a DEC-061 orientam o escopo; detalhes novos requerem revisão. Não representa implementação ou aprovação de PR.

## Estrutura proposta
```mermaid
flowchart TD
  UI[Institucional / Plataforma / Owner / Vitrine] --> APP[Next.js Node]
  APP --> AUTH[Supabase Auth]
  APP --> GUARD[Autorização e contexto tenant]
  GUARD --> MOD[Serviços modulares]
  MOD --> DB[(MySQL Prisma)]
  MOD --> MEDIA[Storage privado / mídia autorizada]
  DB --> OUT[Outbox]
  OUT --> JOB[Inngest]
  JOB --> RT[Broadcast autorizado]
  APP --> OBS[Sentry sanitizado]
```

## Limites e módulos
Identidade, tenant, onboarding, billing, limits, platform, store, catálogo, inventário, mídia, auditoria e jobs. Serviços compartilhados por Server Actions e Route Handlers, sem acesso DB do navegador. Contexto discriminado PLATFORM/STORE/PUBLIC, construído por guardas; não aceitar contexto do cliente como autoridade. Repositórios comerciais exigem storeId, inclusive joins e agregados; ausência de contexto falha. MySQL não fornece RLS de tenant neste desenho; defesa por queries e FKs compostas.

## Rotas candidatas
`/`, `/planos`, `/cadastro`, `/login`, `/platform/*`, `/admin/[storeSlug]/*`, `/[storeSlug]`. Resolver slug em ID interno; lista reservada inclui api, admin, platform, auth, login, cadastro, planos, suporte. Validar colisões com rotas reais.

## Segurança e consistência
Cache inclui storeId, visibilidade e versão; invalidação por tenant. Dados privados no-store. Storage privado por padrão; autorização antes de URL assinada. Jobs recebem IDs explícitos e revalidam estado, deduplicam efeitos e reconciliação. Outbox atômico com mutação; entrega pelo menos uma vez, consumidores idempotentes. Realtime apenas sinal de atualização e canais autorizados; fallback via consulta.

## Migração incremental
1. Inventário do schema e serviços atuais; teste de baseline. 2. Criar entidades globais e tenant, adicionar colunas compatíveis. 3. Backfill verificável da loja legada sem inferir proprietários. 4. Adicionar índices e FKs compostas após conferir órfãos. 5. Atualizar guards e serviços, testar A/B. 6. Remover compatibilidade antiga somente após validação e estratégia de rollback. Nenhuma alteração remota nesta entrega.

## Decisões técnicas pendentes
Precisão de cache, contratos de jobs, matriz de autorização, plano de backfill, mapeamento de usuários e rollout. Conferir documentação da versão instalada do Next.js antes de implementar.

## Referência histórica v0.3 (não normativa)

As regras abaixo são histórico do ZIP original, não contratos vigentes. Em conflito, aplicar a seção v0.4; não implementar itens comerciais sem validação de elegibilidade.

# Arquitetura — v0.3
Decisões DEC-031 a DEC-042 aprovadas. Detalhes abaixo são propostas para revisão, não código implementado.

```mermaid
flowchart TD
  UI[Catálogo e admin React] --> APP[Next.js App Router / Node.js]
  APP --> DOMAIN[Serviços de domínio]
  DOMAIN --> DB[(MySQL Railway via Prisma)]
  DOMAIN --> AUTH[Supabase Auth]
  DOMAIN --> MEDIA[Supabase Storage + Sharp]
  DOMAIN --> OUT[Outbox MySQL]
  OUT --> JOB[Inngest]
  JOB --> RT[Supabase Broadcast]
  RT --> UI
  APP --> SENTRY[Sentry]
```

## Limites
- Um repositório e uma aplicação; rotas públicas e administrativas com layouts separados. Módulos de domínio não dependem da UI. Server Actions e Route Handlers delegam aos mesmos serviços.
- MySQL é fonte de verdade; nenhum acesso direto do navegador. Eventos são sinais de atualização, não estado autoritativo.
- Checkout: validar loja, região, pagamento, preço e disponibilidade; transação cria pedido, snapshots, reserva e outbox; só então devolver protocolo, link e mensagem. Registro não prova envio pelo WhatsApp.
- Estoque: bloquear linhas em ordem estável, revalidar estoque físico menos reservas ainda válidas, gravar mudanças e eventos na mesma transação. Retentar deadlocks com limite. Confirmar após expiração exige nova validação e revisão comercial se condições mudarem.
- Outbox: publicar após commit, reclamar registros com lease, retentar com backoff, deduplicar por eventId; reconciliação periódica. Não prometer entrega exatamente uma vez.
- Realtime: canais privados autorizados; espelhar permissões mínimas no Supabase ou emitir credenciais curtas restritas. Cliente sem conta precisa trocar token de acompanhamento por autorização de canal específica; até validar este mecanismo, usar consulta autenticada pelo token como fallback. Nunca transmitir PII pelo Broadcast.
- Inngest: agendar expiração e alerta; cron reconcilia reservas e outbox. expires_at é autoritativo mesmo se job atrasar. Tarefas idempotentes.
- Sharp em runtime Node; upload direto autorizado para área temporária privada, validar e transformar antes de publicar; reconciliar arquivos órfãos.

## Estados
PENDING → CONFIRMED → PREPARING → OUT_FOR_DELIVERY ou READY_FOR_PICKUP → COMPLETED. PENDING → EXPIRED; EXPIRED → CONFIRMED somente com revalidação. Cancelamento permitido conforme DEC-015; cancelamento após conclusão ainda exige definição. Registrar transições e ator. Sem processamento de pagamento.
