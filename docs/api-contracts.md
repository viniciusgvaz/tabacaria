# Contratos HTTP propostos

Prefixo /api/v1. JSON, valores monetários string decimal, datas ISO UTC, erros {code,message,requestId,fieldErrors?}. Paginação por cursor ou página a definir. 400 inválido, 401 sem sessão, 403 sem permissão, 404 inexistente, 409 conflito comercial/versão, 429 limite, 503 dependência indisponível. Não expor stack traces.

| Método e rota                          | Entrada → saída                                                                                                                                                      | Acesso                                |
| -------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------- |
| GET /catalog/products                  | q,category,minPrice,maxPrice,available,sale,sort,page → items,pagination                                                                                             | Público                               |
| GET /catalog/products/:slug            | slug → produto, variantes, disponibilidade                                                                                                                           | Público                               |
| GET /catalog/categories                | — → hierarquia ativa                                                                                                                                                 | Público                               |
| GET /store                             | — → marca, status, regiões e meios habilitados                                                                                                                       | Público                               |
| GET /addresses/:cep                    | CEP → endereço ou erro recuperável                                                                                                                                   | Público limitado                      |
| POST /checkout/quote                   | items[{variantId,quantity}],regionId,fulfillment → subtotal,fee,total,availability                                                                                   | Público limitado                      |
| POST /orders                           | Idempotency-Key; items, acceptedQuote, name, fulfillment, address?, regionId?, paymentMethod, changeFor?, notes? → protocol,status,expiresAt,trackingUrl,whatsappUrl | Público limitado                      |
| GET /tracking/:token                   | token → protocolo, status, total, histórico mínimo                                                                                                                   | Token válido                          |
| POST /tracking/:token/realtime         | token → autorização curta e restrita                                                                                                                                 | Token válido                          |
| GET /admin/orders                      | filtros, paginação → pedidos                                                                                                                                         | Equipe                                |
| POST /admin/orders                     | dados comerciais e canal → pedido                                                                                                                                    | Equipe                                |
| POST /admin/orders/:id/confirm         | expectedVersion → pedido atualizado                                                                                                                                  | Equipe                                |
| POST /admin/orders/:id/status          | target, expectedVersion → pedido atualizado                                                                                                                          | Equipe                                |
| POST /admin/orders/:id/cancel          | reason, restoreStock, expectedVersion → pedido atualizado                                                                                                            | Equipe                                |
| GET /admin/inventory                   | filtros → estoque físico,reservado,disponível                                                                                                                        | Equipe                                |
| POST /admin/inventory/movements        | variantId,delta,reason,operationKey → movimento                                                                                                                      | Equipe                                |
| GET/POST/PATCH /admin/products[/:id]   | dados produto/variações → produto                                                                                                                                    | Admin (leitura operacional equipe)    |
| GET/POST/PATCH /admin/categories[/:id] | dados categoria → categoria                                                                                                                                          | Admin                                 |
| GET/POST/PATCH /admin/promotions[/:id] | vigência e preços → promoção                                                                                                                                         | Admin                                 |
| GET/POST/PATCH /admin/regions[/:id]    | região e taxa → região                                                                                                                                               | Admin                                 |
| GET/PATCH /admin/settings              | dados de marca, horários e pagamento → configurações                                                                                                                 | Admin                                 |
| POST /admin/store/pause                | paused → status                                                                                                                                                      | Equipe                                |
| GET/POST/PATCH /admin/users[/:id]      | nome,email,role,active → perfil                                                                                                                                      | Admin                                 |
| POST /admin/media/upload-intent        | mime,size,purpose → autorização curta                                                                                                                                | Admin                                 |
| POST /admin/media/:id/finalize         | referência → estado de processamento                                                                                                                                 | Admin                                 |
| GET /admin/notifications               | cursor,read → notificações                                                                                                                                           | Equipe                                |
| POST /admin/notifications/:id/read     | — → leitura                                                                                                                                                          | Equipe                                |
| GET /admin/dashboard                   | período → indicadores                                                                                                                                                | Admin; equipe sem valores financeiros |
| GET /admin/audit                       | filtros → registros sanitizados                                                                                                                                      | Admin                                 |
| GET /health                            | — → saúde mínima sem detalhes sensíveis                                                                                                                              | Público limitado                      |

## Exemplo checkout

```json
{
  "items": [{ "variantId": "uuid", "quantity": 2 }],
  "acceptedQuote": { "subtotal": "80.00", "fee": "5.00", "total": "85.00" },
  "name": "Cliente Exemplo",
  "fulfillment": "DELIVERY",
  "regionId": "uuid",
  "address": { "cep": "00000000", "street": "Rua Exemplo", "number": "10" },
  "paymentMethod": "PIX"
}
```

Servidor recalcula valores; divergência retorna 409 com cotação nova para aceite explícito. Mesma chave e mesmo conteúdo não criam outro pedido; chave reutilizada com conteúdo diferente retorna 409. Rastreamento usa no-store, noindex e referrer-policy no-referrer. Contratos e schemas finais serão detalhados por tarefa antes da implementação.
