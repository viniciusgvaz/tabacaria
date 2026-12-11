# Regras de negócio

Versão 0.4 — 11/12/2026 — proposta de consolidação SAAS-002. DEC-045 a DEC-061 orientam o escopo; detalhes novos requerem revisão. Não representa implementação ou aprovação de PR.

## Regras SaaS propostas
- RN-025: cada loja é um tenant; storeId interno imutável; slug público único, não é autorização.
- RN-026: vínculo ativo e papel validados no servidor; SUPER_ADMIN global não equivale a OWNER.
- RN-027: aprovação de cadastro é idempotente; convite externo recuperável; nenhum acesso antes da verificação.
- RN-028: uma assinatura vigente por loja; preço acordado e valores históricos preservados.
- RN-029: cobrança única por assinatura e competência; moeda exata e vencimento em fuso definido.
- RN-030: confirmação manual exclusiva do SUPER_ADMIN; correção por lançamento compensatório auditado.
- RN-031: tolerância e suspensão automáticas dependem de política aprovada; extensão administrativa tem data de término.
- RN-032: pagamento não remove bloqueio administrativo/de segurança.
- RN-033: publicação exige estado operacional elegível e conteúdo permitido; despublicação invalida cache.
- RN-034: suspensão impede novas operações comerciais; consulta de assinatura/histórico conforme política; resposta pública genérica.
- RN-035: limite efetivo = exceção válida ou padrão; validar atomicamente operações de crescimento.
- RN-036: redução de limite não exclui dados; bloqueia crescimento até adequação.
- RN-037: auditoria crítica e mutação na mesma transação; escopo PLATFORM ou STORE.
- RN-038: jobs idempotentes com tenant explícito; atraso não libera ações indevidas.
- RN-039: cancelamento não implica exclusão imediata; exportação e retenção sob política aprovada.
- RN-040: operações e conteúdo comercial bloqueados por padrão até validação de elegibilidade.

## Estados candidatos — validar antes de implementar
| Agregado | Estados | Transições / guardas |
|---|---|---|
| Solicitação | PENDING, APPROVED, REJECTED | decisão administrativa auditada; aprovação repetida sem duplicação |
| Loja | ONBOARDING, ACTIVE, SUSPENDED, CANCELED | ativação após configuração/condições; suspensão com motivo interno; reativação só sem bloqueios; cancelamento sob política |
| Assinatura | PENDING, ACTIVE, PAST_DUE, SUSPENDED, CANCELED | confirmação válida, vencimento, tolerância, regularização; cancelamento sob política |
| Publicação | DRAFT, PUBLISHED | OWNER autorizado; elegibilidade verificada em toda leitura pública |

## Parâmetros ainda não aprovados
Tolerância candidata de 7 dias; lembretes antes/depois do vencimento; preço e quotas indefinidos; retenção e recuperação dependem de política. Não codificar valores como decisão definitiva. Métricas: MRR soma mensalidades recorrentes elegíveis; recebimento soma pagamentos confirmados líquidos de correções; critérios de churn e inadimplência a validar.

## Regras legadas
RN-001 a RN-024 mantêm seus IDs; aplicar isolamento a todas, RN-015 e RN-024 requerem avaliação legal e bloqueio por padrão; operações comerciais não liberadas ficam condicionadas. RN-022 passa a SKU único por tenant.

## Referência histórica v0.3 (não normativa)

As regras abaixo são histórico do ZIP original, não contratos vigentes. Em conflito, aplicar a seção v0.4; não implementar itens comerciais sem validação de elegibilidade.

# Regras de negócio — propostas detalhadas

Versão 0.3 — 30/11/2026 — rascunho para validação. As 42 decisões estão aprovadas; detalhes complementares não constituem aprovação automática.

- RN-001: Estoque disponível = estoque físico menos reservas vigentes.
- RN-002: Carrinho não reserva unidades; registro da solicitação reserva após validação.
- RN-003: Confirmação consome a reserva e reduz estoque físico em uma única transação.
- RN-004: Expiração libera reserva; cancelamento pendente também.
- RN-005: Estorno confirmado é controlado, auditado e executado no máximo uma vez.
- RN-006: Vendas manuais não consomem reservas alheias nem geram estoque negativo.
- RN-007: Promoções não se sobrepõem na mesma variante; preço registrado é preservado durante reserva válida.
- RN-008: Entrega somente para bairros ativos; retirada sem frete.
- RN-009: Loja fechada permite navegação, não novos pedidos públicos.
- RN-010: Pausa manual prevalece sobre horários automáticos.
- RN-011: WhatsApp aberto não prova mensagem enviada nem venda concluída.
- RN-012: Vendas confirmadas não equivalem a recebimentos financeiros; excluir cancelamentos do indicador.
- RN-013: Link de acompanhamento usa token imprevisível e minimiza exposição de dados.
- RN-014: Não armazenar dados de cartão nem imagens de documentos.
- RN-015: Aviso de idade não substitui verificação presencial quando exigida; validar restrições legais antes da publicação.
- RN-016: Dados pessoais são anonimizados conforme política de retenção aprovada, preservando agregados comerciais.

## Complementos propostos
- RN-017: Sessão temporária do carrinho; SessionStorage é candidato, sem dados pessoais persistentes.
- RN-018: CEP não comprova endereço; validar bairro, cidade e UF e calcular frete no servidor.
- RN-019: Eventos de notificação deduplicados; recuperar após reconexão; som sujeito ao navegador.
- RN-020: Transições de pedido validadas no servidor; confirmação concorrente não pode duplicar baixa.
- RN-021: Categorias com até dois níveis; desativação não altera estoque nem histórico.
- RN-022: Cadastro individual com SKU único; sem importação.
- RN-023: Não indexar páginas privadas; autenticação ou token seguro continuam necessários.
- RN-024: Não publicar produtos cuja comercialização remota ou divulgação seja vedada; validar categorias e canais antes do lançamento.
