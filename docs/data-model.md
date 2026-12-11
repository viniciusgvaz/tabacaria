# Modelo de dados SaaS

Versão 0.4 — 11/12/2026 — proposta de consolidação SAAS-002. DEC-045 a DEC-061 orientam o escopo; detalhes novos requerem revisão. Não representa implementação ou aprovação de PR.

## Entidades propostas (não é schema Prisma executável)
UUID, datas UTC, Decimal exato; nomes físicos a conferir com schema e migrations atuais.

| Entidade | Campos mínimos e restrições |
|---|---|
| users | id, supabaseId único, email único, name, active; papel global separado |
| platform_admins | userId único FK, active |
| stores | id, slug único, name, segment, operationalStatus, publicationStatus, timezone |
| store_memberships | storeId, userId, active; UNIQUE(storeId,userId); papel OWNER |
| registration_requests | id, email, storeName, segment, status, decisionBy, decisionAt, storeId opcional, motivo |
| plans | id, name, monthlyPrice, active; apenas um plano ofertado |
| subscriptions | id, storeId, planId, agreedPrice, status, periodStart, periodEnd, graceUntil; unicidade vigente a definir |
| subscription_invoices | id, subscriptionId, storeId, periodKey, dueAt, amount, status; UNIQUE(subscriptionId,periodKey) |
| subscription_payments | id, invoiceId, storeId, amount, confirmedBy, confirmedAt, operationKey, reversalOf opcional |
| plan_limits | planId, resource, limit; UNIQUE(planId,resource) |
| store_limit_overrides | storeId, resource, limit, expiresAt opcional; UNIQUE(storeId,resource) |
| platform_settings | key único, value validado, updatedBy |
| platform_expenses | id, amount, category, occurredAt, description sanitizada; proposta para painel financeiro |
| audit_logs | id, scope, storeId opcional, actorId opcional, actorType, actorRole snapshot, action, entityType, entityId, redactedChanges, correlationId, createdAt |

## Entidades existentes a adaptar
Todas as entidades comerciais recebem storeId: categories, products, product_variants, product_images, inventory, inventory_movements, orders, order_items, stock_reservations, order_status_history, promotions, promotion_items, delivery_regions, payment_methods, store_settings, store_hours, special_hours, banners, notifications, notification_reads, outbox_events (escopo explícito), idempotency_keys. PasswordRecoveryGrant permanece vinculado à identidade global; confirmar schema atual. StoreSettings deixa de ser singleton global e passa a ter storeId único.

## Invariantes
- UNIQUE(storeId,sku) e UNIQUE(storeId,slug) nos recursos comerciais pertinentes; slug da loja global.
- FK composta (storeId, parentId) → (storeId,id) para impedir relação cruzada; índices correspondentes em cada pai.
- Chave de idempotência inclui tenant/escopo e operação; conflito de payload não repete mutação.
- Uma assinatura vigente por loja: candidato a ponteiro único na loja ou chave de vigência dedicada, com transação e histórico. Não depender de índice parcial inexistente no MySQL.
- Pagamento/cobrança/assinatura do mesmo tenant; não apagar histórico por cascata.
- Limites concorrentes: lock ou contador transacional consistente, reconciliável.
- Auditoria global não fica visível a OWNER apenas por referenciar storeId.

## Migração e evidência
Comparar `prisma/schema.prisma` e migrations aplicadas com o histórico abaixo. Inventariar contagens, nulos, órfãos, duplicatas e usuários sem mapeamento; usar ambiente isolado. Não converter ADMIN automaticamente em SUPER_ADMIN nem EMPLOYEE em OWNER. Backfill e constraints aprovados antes de qualquer deploy.

## Referência histórica v0.3 (não normativa)

As regras abaixo são histórico do ZIP original, não contratos vigentes. Em conflito, aplicar a seção v0.4; não implementar itens comerciais sem validação de elegibilidade.

# Modelo relacional proposto — v0.3
PKs UUID; datas UTC; dinheiro DECIMAL(12,2), serializado como string. FKs e índices explícitos; deleção restrita para registros históricos. Nomes finais sujeitos à revisão.

| Entidade | Campos principais e vínculos |
|---|---|
| users | id, supabase_id UNIQUE, email UNIQUE, name, role ADMIN/EMPLOYEE, active |
| categories | id, parent_id FK nullable, slug UNIQUE, name, description, image_key, sort_order, active |
| products | id, category_id FK, slug UNIQUE, name, brand, description, active, featured, restricted |
| product_variants | id, product_id FK, sku UNIQUE, label, price, active; produto simples tem variante padrão |
| product_images | id, product_id FK, variant_id nullable FK, storage_key UNIQUE, alt, sort_order, is_main |
| inventory | variant_id PK/FK, on_hand, low_stock_threshold, version |
| inventory_movements | id, variant_id FK, order_id nullable FK, actor_id nullable FK, delta, reason, operation_key UNIQUE, created_at |
| orders | id, protocol UNIQUE, token_hash UNIQUE, channel, status, fulfillment, customer_name nullable, region_id nullable FK, address snapshot nullable, subtotal, delivery_fee, total, payment_method snapshot, change_for nullable, notes, expires_at nullable, version, created_at, confirmed_at nullable |
| order_items | id, order_id FK, variant_id FK, sku/name/variant snapshots, unit_price, quantity, line_total |
| stock_reservations | id, order_id FK, variant_id FK, quantity, expires_at, state; UNIQUE(order_id,variant_id) |
| order_status_history | id, order_id FK, actor_id nullable FK, previous_status, next_status, reason, created_at |
| promotions | id, name, starts_at, ends_at nullable, active |
| promotion_items | promotion_id FK, variant_id FK, promotional_price; composite PK |
| delivery_regions | id, city, state, normalized_neighborhood, fee, active; unique region tuple |
| payment_methods | id, code UNIQUE, active |
| store_settings | singleton id, name, logo_key, favicon_key, theme tokens, whatsapp, address, socials, timezone, paused, reservation_minutes |
| store_hours | id, weekday, start_time, end_time, overnight |
| special_hours | id, local_date, closed, start_time nullable, end_time nullable |
| banners | id, desktop_key, mobile_key, alt, sort_order, active |
| notifications | id, event_key UNIQUE, type, reference_id, created_at |
| notification_reads | notification_id FK, user_id FK, read_at; composite PK |
| audit_logs | id, actor_id nullable FK, action, entity_id, redacted_changes, created_at |
| outbox_events | id, type, aggregate_id, safe_payload, attempts, available_at, lease_until, published_at |
| idempotency_keys | key_hash PK, request_hash, order_id FK, expires_at |

## Restrições
Quantidades positivas em itens/reservas, on_hand >= 0, preços não negativos; disponibilidade = físico menos reservas ACTIVE com expires_at > instante atual. Índices em reservas(variant_id,state,expires_at), pedidos(status,created_at), movimentações(variant_id,created_at), outbox(published_at,available_at). Validar vínculos de imagem/variante, hierarquia de dois níveis, promoção sem sobreposição e estorno único sob concorrência. Não apagar snapshots comerciais ao anonimizar. Token armazenado como hash; estratégia de recuperação idempotente do link sem guardar token em claro precisa ser validada (resposta cifrada de curta duração ou token derivado seguro).
