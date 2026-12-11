<!-- BEGIN:nextjs-agent-rules -->
## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.


<!-- END:nextjs-agent-rules -->

# Instruções do projeto SaaS

## 1. Contexto do projeto

O projeto consiste em uma plataforma SaaS multissegmento para estabelecimentos comerciais independentes.

O desenvolvimento segue a metodologia Spec Driven Development (SDD).

A transformação SaaS é orientada pelas decisões DEC-045 a DEC-061.

## 2. Documentação obrigatória

Antes de implementar qualquer tarefa, consultar os documentos aplicáveis:

- docs/constitution.md
- docs/vision.md
- docs/decisions.md
- docs/spec.md
- docs/requirements.md
- docs/business-rules.md
- docs/architecture.md
- docs/data-model.md
- docs/api-contracts.md
- docs/security.md
- docs/testing.md
- docs/acceptance-criteria.md
- docs/plan.md
- HANDOFF.md

Em caso de conflito entre especificações antigas e novas decisões, interromper a implementação afetada até que a inconsistência seja resolvida e documentada.

## 3. Responsabilidades dos desenvolvedores

### Nicolas

Responsabilidade principal:

- Backend.
- Banco de dados.
- Prisma e migrations.
- Autenticação e autorização.
- Segurança multi-tenant.
- Auditoria.
- APIs e regras de negócio.
- Infraestrutura.
- Testes de integração.

### Vinicius

Responsabilidade principal:

- Frontend.
- Design system.
- Experiência do usuário.
- Landing page.
- Painel SUPER_ADMIN.
- Painel OWNER.
- Vitrine digital.
- Responsividade.
- Integração com APIs.
- Testes de componentes e interfaces.

Ambos podem assumir tarefas full-stack mediante atribuição explícita.

## 4. Desenvolvimento colaborativo

Antes de iniciar uma tarefa:

1. Identificar o desenvolvedor responsável.
2. Consultar a tarefa no planejamento oficial.
3. Verificar dependências e critérios de aceitação.
4. Confirmar a branch atual.
5. Verificar alterações pendentes.
6. Confirmar que outro desenvolvedor não está executando a mesma tarefa.

Não implementar tarefas atribuídas a outro desenvolvedor sem alinhamento prévio.

Não alterar arquivos fora do escopo da tarefa sem justificativa.

## 5. Versionamento

- main: versão estável.
- feature/database-authentication: implementação anterior preservada.
- feature/saas-transformation: branch de integração SaaS.
- feature/saas-ID-descricao: branches individuais de tarefas.

Cada tarefa deve possuir uma branch específica.

Pull Requests, revisão de código e testes são obrigatórios.

Não realizar merge direto na main.

Não executar force push, reset destrutivo ou exclusão de branches sem autorização explícita.

## 6. Arquitetura

Preservar a stack aprovada:

- Next.js.
- React.
- TypeScript.
- Tailwind CSS.
- shadcn/ui.
- Lucide React.
- MySQL.
- Prisma ORM.
- Supabase Auth.
- Supabase Storage.
- Inngest.
- Vercel.
- Railway.
- Sentry.
- Vitest.
- Playwright.

Manter a arquitetura de monólito modular.

Não introduzir novas tecnologias ou dependências relevantes sem justificativa e aprovação.

## 7. Segurança multi-tenant

- Cada estabelecimento representa um tenant independente.
- Utilizar storeId como identificador interno do tenant.
- Validar o contexto do estabelecimento no servidor.
- Restringir consultas comerciais ao estabelecimento autorizado.
- Aplicar integridade referencial entre entidades.
- Impedir acesso cruzado entre estabelecimentos.
- Isolar arquivos, cache, notificações e tarefas assíncronas.
- Aplicar o princípio de menor privilégio.
- Negar acessos por padrão.
- Não confiar em identificadores ou permissões fornecidos pelo navegador.
- Exigir MFA para SUPER_ADMIN.
- Nunca expor credenciais ou tokens.
- Não registrar informações sensíveis na auditoria.

## 8. Papéis e permissões

Papéis administrativos do MVP:

- SUPER_ADMIN: administração da plataforma.
- OWNER: administração dos estabelecimentos autorizados.

Consumidores acessam vitrines públicas sem autenticação.

Os papéis ADMIN e EMPLOYEE pertencem à implementação anterior e deverão ser adaptados durante a migração.

Não conceder acesso irrestrito aos dados comerciais privados dos clientes ao SUPER_ADMIN.

## 9. Banco de dados

- Coordenar alterações no schema Prisma.
- Validar migrations em banco isolado.
- Preservar dados existentes.
- Utilizar transações em operações críticas.
- Garantir idempotência quando necessário.
- Não executar migrations destrutivas em infraestrutura remota sem autorização, planejamento e backup.
- Nunca utilizar o banco de produção para testes automatizados.
- Não modificar migrations já aplicadas sem estratégia formal de recuperação.

## 10. Contratos de APIs

Adotar Contract First.

Antes de implementar uma API, definir:

- Endpoint ou interface.
- Método.
- Entrada.
- Resposta.
- Validações.
- Permissões.
- Contexto do estabelecimento.
- Tratamento de erros.
- Critérios de aceitação.

Frontend e backend devem seguir o mesmo contrato versionado.

Mocks devem respeitar os contratos aprovados e não podem substituir validações reais de segurança.

## 11. Qualidade e validação

Antes de concluir uma tarefa:

- Validar critérios de aceitação.
- Executar testes aplicáveis.
- Verificar TypeScript.
- Verificar ESLint.
- Executar build quando aplicável.
- Validar isolamento multi-tenant quando aplicável.
- Revisar alterações com git diff.
- Atualizar documentação.
- Registrar pendências e limitações.

Não declarar testes aprovados sem evidências de execução.

## 12. Definition of Done

Uma tarefa será considerada concluída após:

1. Implementação dos requisitos.
2. Validação dos critérios de aceitação.
3. Aprovação dos testes aplicáveis.
4. Correção dos erros identificados.
5. Atualização da documentação.
6. Pull Request revisado.
7. Integração à branch de desenvolvimento autorizada.

## 13. Comportamento dos agentes de IA

- Trabalhar passo a passo.
- Não avançar para outra tarefa sem validar a atual.
- Não presumir alterações realizadas em outras conversas.
- Consultar o estado real do repositório.
- Não inventar resultados de testes.
- Não alterar decisões aprovadas unilateralmente.
- Não ampliar o escopo sem autorização.
- Informar riscos, bloqueios e limitações.
- Preservar funcionalidades existentes.
- Priorizar segurança e simplicidade.
- Utilizar git --no-pager para consultas extensas no terminal.
- Nunca solicitar o compartilhamento de senhas, tokens ou chaves privadas no chat.

## 14. Continuidade do desenvolvimento

O GitHub e a documentação versionada constituem a fonte oficial do projeto.

Consultar HANDOFF.md antes de retomar o desenvolvimento.

Registrar tarefas concluídas, alterações relevantes, evidências de validação e próximas etapas.

Commit de referência anterior à transformação SaaS:

02bbc5fa3ffb8a8d194bf59aaae384d22e76a799

A implementação anterior deverá permanecer preservada durante a migração incremental.
