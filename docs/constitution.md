# Constituição do projeto

Versão 0.4 — 11/12/2026 — Transformação SaaS.

## 1. Desenvolvimento orientado por especificações

1. Especificações precedem implementação.
2. Mudanças de escopo exigem decisão registrada.
3. Requisitos devem ser rastreáveis a critérios de aceitação e testes.
4. Decisões anteriores devem ser preservadas como histórico.
5. A documentação versionada constitui a fonte oficial do projeto.

## 2. Princípios arquiteturais

1. Priorizar simplicidade, modularidade e manutenção.
2. Preservar a stack tecnológica aprovada.
3. Utilizar arquitetura de monólito modular.
4. Utilizar infraestrutura compartilhada entre estabelecimentos.
5. Garantir isolamento lógico dos dados por storeId.
6. Evitar funcionalidades antecipadas sem necessidade comprovada.
7. Não introduzir microserviços sem decisão arquitetural registrada.

## 3. Segurança e privacidade

1. Aplicar defesa em profundidade.
2. Negar acessos por padrão.
3. Aplicar o princípio de menor privilégio.
4. Validar autenticação e autorização no servidor.
5. Garantir isolamento entre estabelecimentos.
6. Exigir MFA para SUPER_ADMIN.
7. Não confiar em identificadores ou permissões enviados pelo cliente.
8. Proteger credenciais e informações sensíveis.
9. Registrar operações críticas em auditoria.
10. Respeitar a privacidade e as obrigações legais aplicáveis.
11. Impedir acesso irrestrito aos dados comerciais dos clientes.
12. Segurança, privacidade e integridade de estoque são condições obrigatórias de entrega.

## 4. Integridade dos dados

1. Utilizar transações em operações críticas.
2. Garantir integridade referencial no MySQL.
3. Implementar idempotência quando aplicável.
4. Impedir relacionamentos indevidos entre estabelecimentos.
5. Validar migrations em ambiente isolado.
6. Não executar alterações destrutivas em produção sem planejamento e backup.
7. Garantir recuperação controlada dos dados.

## 5. Regras comerciais

1. Cada estabelecimento possui ambiente administrativo independente.
2. Cada estabelecimento possui assinatura individual.
3. O MVP utiliza plano comercial único.
4. A confirmação dos pagamentos das assinaturas será inicialmente manual.
5. O processamento de pagamentos dos consumidores permanece fora do MVP.
6. Funcionalidades comerciais devem respeitar as restrições legais aplicáveis.
7. Suspensões e cancelamentos não devem provocar exclusão imediata dos dados.
8. Limites comerciais devem ser validados no backend.

## 6. Desenvolvimento colaborativo

1. Nicolas possui responsabilidade principal pelo backend e infraestrutura.
2. Vinicius possui responsabilidade principal pelo frontend e experiência do usuário.
3. Ambos podem assumir tarefas full-stack.
4. Cada TASK deve possuir um responsável principal.
5. Cada TASK deve possuir uma branch específica.
6. Contratos de APIs devem preceder implementação e integração.
7. Pull Requests e revisão de código são obrigatórios.
8. Alterações no schema Prisma devem ser coordenadas.
9. Nenhum desenvolvedor poderá integrar alterações diretamente à main.
10. Os ambientes locais de desenvolvimento e testes devem ser independentes.
11. O GitHub constitui a fonte oficial de acompanhamento das tarefas.

## 7. Qualidade e testes

1. Toda funcionalidade deve possuir critérios de aceitação.
2. Testes automatizados devem acompanhar as implementações.
3. Testes de isolamento multi-tenant são obrigatórios.
4. Erros de TypeScript e ESLint devem ser corrigidos antes da integração.
5. Testes de regressão devem preservar funcionalidades existentes.
6. Mocks não substituem a validação integrada.
7. Nenhuma funcionalidade crítica poderá ser disponibilizada em produção sem validação.
8. A Definition of Done deve ser respeitada.

## 8. Identidade visual e experiência

1. Manter identidade visual autoral.
2. Não copiar código ou ativos de terceiros sem autorização.
3. Priorizar responsividade e acessibilidade.
4. Utilizar componentes reutilizáveis.
5. Permitir personalização básica por estabelecimento.
6. Manter consistência visual em toda a plataforma.

## 9. Controle de escopo

1. Priorizar a entrega do MVP.
2. Não implementar gestão de filiais inicialmente.
3. Não implementar papéis administrativos adicionais sem decisão registrada.
4. Não implementar múltiplos planos comerciais no MVP.
5. Não ampliar o escopo sem avaliar impacto técnico e comercial.

## 10. Referências

- DEC-001 a DEC-044: especificação original.
- DEC-045 a DEC-061: transformação SaaS.
- Commit de referência: 02bbc5f.
- Branch de integração: feature/saas-transformation.