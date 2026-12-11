# Critérios de aceitação

Versão 0.4 — 11/12/2026 — proposta de consolidação SAAS-002. DEC-045 a DEC-061 orientam o escopo; detalhes novos requerem revisão. Não representa implementação ou aprovação de PR.

## Critérios SaaS (propostos, não executados)
Cada cenário usa fixtures fictícias de lojas A/B. Critérios positivos devem ser acompanhados de tentativa sem sessão, vínculo revogado e ID cruzado quando aplicável.

| ID | Requisito | Dado / quando / então (resultado observável) |
|---|---|---|
| CA-032 | RF-032 | Dois estabelecimentos distintos possuem IDs diferentes; slug repetido é rejeitado. |
| CA-033 | RF-033 | Alterar slug ou ID para loja sem vínculo não concede acesso. |
| CA-034 | RF-034 | Consulta e alteração com ID de outro tenant não retornam nem modificam dados. |
| CA-035 | RF-035 | Evento, cache ou mídia privada de A não é entregue a B. |
| CA-036 | RF-036 | Pagamento não remove suspensão administrativa e publicação não ativa assinatura. |
| CA-037 | RF-037 | Sessão válida sem perfil ativo não autoriza acesso. |
| CA-038 | RF-038 | Papel antigo ou desconhecido não concede privilégio automaticamente. |
| CA-039 | RF-039 | Sessão sem nível MFA exigido não acessa API administrativa global. |
| CA-040 | RF-040 | Zero, um e dois vínculos produzem respectivamente bloqueio, acesso direto e seleção. |
| CA-041 | RF-041 | Após revogação, a próxima operação protegida falha. |
| CA-042 | RF-042 | Solicitação registrada não autoriza painel. |
| CA-043 | RF-043 | OWNER não aprova solicitação nem cria tenant global. |
| CA-044 | RF-044 | Rejeição não cria vínculo; aprovação duplicada não duplica loja. |
| CA-045 | RF-045 | Falha no convite fica recuperável sem conceder acesso indevido. |
| CA-046 | RF-046 | Loja em configuração não é publicada automaticamente. |
| CA-047 | RF-047 | Mudança de preço não altera cobrança histórica. |
| CA-048 | RF-048 | Criações concorrentes não geram duas assinaturas vigentes. |
| CA-049 | RF-049 | Reexecução da geração não duplica competência. |
| CA-050 | RF-050 | OWNER não confirma pagamento; repetição não duplica recebimento. |
| CA-051 | RF-051 | OWNER A não consulta cobrança de B. |
| CA-052 | RF-052 | Job repetido preserva resultado e não duplica notificações. |
| CA-053 | RF-053 | Reativação financeira não remove bloqueio de segurança. |
| CA-054 | RF-054 | Correção mantém lançamento original e autoria. |
| CA-055 | RF-055 | Apenas SUPER_ADMIN altera política global. |
| CA-056 | RF-056 | Exceção em A não altera limite de B. |
| CA-057 | RF-057 | Painel reflete política efetiva e contagem do tenant. |
| CA-058 | RF-058 | Duas criações no último espaço não ultrapassam limite; redução não apaga registros. |
| CA-059 | RF-059 | Contagem distingue lojas ativas, suspensas e em configuração. |
| CA-060 | RF-060 | Recebimentos e receita recorrente são distintos e conciliáveis. |
| CA-061 | RF-061 | Mudança autorizada é auditada e respeita transições. |
| CA-062 | RF-062 | Painel indica dependências indisponíveis sem credenciais. |
| CA-063 | RF-063 | OWNER não acessa configuração ou auditoria global. |
| CA-064 | RF-064 | Dados de B não integram indicadores de A. |
| CA-065 | RF-065 | Mutação de recurso de outro tenant falha. |
| CA-066 | RF-066 | Painel mostra apenas cobrança e limites da loja selecionada. |
| CA-067 | RF-067 | Eventos globais e de outros tenants não aparecem. |
| CA-068 | RF-068 | Slug reservado ou duplicado é rejeitado. |
| CA-069 | RF-069 | Alteração de marca de A não modifica B. |
| CA-070 | RF-070 | Loja não elegível ou suspensa não tem vitrine comercial ativa. |
| CA-071 | RF-071 | Resposta pública não contém dados privados ou itens inelegíveis. |
| CA-072 | RF-072 | Mutação crítica e auditoria persistem juntas ou falham juntas. |
| CA-073 | RF-073 | Tokens e segredos ausentes; OWNER não vê auditoria global. |
| CA-074 | RF-074 | Job duplicado ou atrasado não duplica efeitos nem cruza tenant. |
| CA-075 | RF-075 | Evento de A não chega a B; reconexão consulta estado oficial. |

## Revisão de critérios antigos
CA-010 e CA-031 passam a verificar OWNER autorizado versus identidade sem vínculo; CA-017 verifica bloqueio de conteúdo inelegível, não mera presença de aviso. CA-019 depende da decisão de temas. Demais critérios mantêm IDs, com fixtures do tenant e gate de elegibilidade. RNF-001–012 exigem evidência de acessibilidade, segurança, concorrência, backup/restauração, integridade e CI.


## Referência histórica v0.3 (não normativa)

As regras abaixo são histórico do ZIP original, não contratos vigentes. Em conflito, aplicar a seção v0.4; não implementar itens comerciais sem validação de elegibilidade.

# Critérios de aceitação iniciais

Versão 0.3 — 30/11/2026 — rascunho para validação. As 42 decisões estão aprovadas; detalhes complementares não constituem aprovação automática.

- CA-001 (RF-001): Produto inativo não aparece no catálogo público.
- CA-002 (RF-002): Quantidade inválida é rejeitada pelo servidor na finalização.
- CA-003 (RF-003): Entrega sem endereço obrigatório é rejeitada; retirada não exige endereço.
- CA-004 (RF-004): Bairro inativo impede entrega e taxa é calculada no servidor.
- CA-005 (RF-005): Repetir a mesma submissão não cria pedido duplicado; WhatsApp não confirma a venda.
- CA-006 (RF-006): Com uma unidade disponível, duas solicitações simultâneas não reservam duas unidades; expiração libera a unidade.
- CA-007 (RF-007): Venda de uma variante não reduz estoque de outra.
- CA-008 (RF-008): Preço promocional vigora somente na janela configurada.
- CA-009 (RF-009): Pausa manual bloqueia nova finalização mesmo em horário aberto.
- CA-010 (RF-010): Funcionário não pode alterar preços por chamada direta à API.
- CA-011 (RF-011): Token inválido não revela dados do pedido; token válido mostra status atualizado.
- CA-012 (RF-012): Cancelar venda confirmada retira seu valor do indicador.
- CA-013 (RF-013): Alterar nome e cores pelo painel atualiza a interface pública.
- CA-014 (RF-014): Método desabilitado não é aceito; troco inferior ao total é rejeitado.
- CA-015 (RF-015): Venda manual confirmada baixa estoque e aparece no dashboard.
- CA-016 (RF-016): Cancelar com reposição aumenta estoque uma única vez; sem reposição mantém baixa.
- CA-017 (RF-017): Aviso etário aparece conforme categoria e não exige cadastro.
- CA-018 (RF-018): Após anonimização, dados pessoais não são exibidos e totais comerciais permanecem.

Critérios iniciais, não executados. Devem ser expandidos em cenários Given/When/Then e casos negativos na revisão de cada módulo.

## Critérios complementares propostos — v0.2

- CA-019 (RF-019, DEC-018): Alternar tema e recarregar preserva preferência; ambos mantêm contraste e legibilidade.
- CA-020 (RF-020, DEC-019): Abrir URL de produto diretamente e navegar entre catálogo, carrinho e checkout em ambos dispositivos.
- CA-021 (RF-021, DEC-020): Busca sem acento encontra nome acentuado; filtros combinados retornam apenas itens elegíveis pelo preço vigente e estoque disponível.
- CA-022 (RF-022, DEC-021): Navegação na sessão mantém itens; nova sessão independente começa vazia; adicionar item não reserva estoque.
- CA-023 (RF-023, DEC-022): Entrega exige endereço e taxa válida; retirada não exige endereço; submissão repetida não duplica pedido.
- CA-024 (RF-024, DEC-023): Consulta válida preenche campos; falha permite preenchimento manual; região não atendida impede entrega.
- CA-025 (RF-025, DEC-024): Novo pedido aparece sem recarga; silenciar impede som; reconexão recupera eventos sem duplicação; prazo vem do servidor.
- CA-026 (RF-026, DEC-025): Alterar status permitido em uma visão reflete na outra; transição inválida é rejeitada pelo servidor.
- CA-027 (RF-027, DEC-026): Upload inválido é rejeitado; fotografia válida é otimizada; ordem e principal aparecem no catálogo.
- CA-028 (RF-028, DEC-027): Terceiro nível é rejeitado; categoria inativa oculta descendentes do catálogo sem apagar histórico.
- CA-029 (RF-029, DEC-028): Páginas públicas exibem metadados configurados; acompanhamento e checkout não são indexáveis e não expõem dados pessoais em metadados.
- CA-030 (RF-030, DEC-029): Jornada pública e operações administrativas essenciais funcionam em tamanhos de tela definidos sem overflow involuntário.
- CA-031 (RF-031, DEC-030): Administrador cadastra produto simples e com variantes; funcionário não altera cadastro por API; SKU duplicado é rejeitado.
