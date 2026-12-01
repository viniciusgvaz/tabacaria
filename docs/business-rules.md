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
