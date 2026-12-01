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
