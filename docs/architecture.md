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
