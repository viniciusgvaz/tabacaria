
# Tabacaria — Technical Handoff

Última atualização: 03/12/2026
Metodologia: Spec Driven Development (SDD)
Branch: feature/database-authentication
Repositório: https://github.com/viniciusgvaz/tabacaria.git

## 1. Objetivo do projeto

Aplicação web de catálogo comercial com painel administrativo,
controle de estoque, gerenciamento de pedidos e integração
com WhatsApp.

O sistema não realizará processamento de pagamentos online.

## 2. Stack tecnológica

- Next.js — App Router
- React
- TypeScript
- Tailwind CSS
- shadcn/ui
- Lucide
- MySQL 8.4 — Railway
- Prisma ORM 7
- Supabase Auth
- Supabase Storage
- Supabase Realtime
- Inngest
- Vercel
- Vitest
- Playwright
- Sentry

Storage, Realtime, Inngest, Vercel e Sentry fazem parte da
arquitetura planejada, mas ainda não estão totalmente implementados.

## 3. Metodologia de desenvolvimento

O projeto segue Spec Driven Development.

Regras:

- Ler o AGENTS.md antes de implementar funcionalidades.
- Consultar os documentos da pasta docs/.
- Respeitar as decisões arquiteturais existentes.
- Não alterar requisitos aprovados sem registrar uma nova decisão.
- Desenvolver uma tarefa por vez.
- Executar testes e validações após cada implementação.
- Atualizar a documentação quando houver mudanças arquiteturais.

## 4. Estado atual do desenvolvimento

### EPIC-01 — Foundation

Status: CONCLUÍDA
Progresso: 14/14 tarefas (100%)

### EPIC-02 — Database & Authentication

Status: EM DESENVOLVIMENTO
Progresso: 11/16 tarefas (68,75%)

- [x] TASK-015 — Criar branch de desenvolvimento
- [x] TASK-016 — Configurar MySQL no Railway
- [x] TASK-017 — Configurar Prisma ORM
- [x] TASK-018 — Validar conexão com MySQL
- [x] TASK-019 — Definir schema relacional
- [x] TASK-020 — Executar migrations
- [x] TASK-021 — Configurar seed
- [x] TASK-022 — Criar projeto Supabase
- [x] TASK-023 — Integrar Supabase Auth
- [x] TASK-024 — Implementar login administrativo
- [x] TASK-025 — Implementar recuperação de senha
- [ ] TASK-026 — Implementar RBAC
- [ ] TASK-027 — Proteger rotas administrativas
- [ ] TASK-028 — Implementar auditoria
- [ ] TASK-029 — Executar testes de integração
- [ ] TASK-030 — Commit e merge da EPIC-02

## 5. Banco de dados

- MySQL hospedado no Railway.
- Conexão criptografada por TLS.
- Certificado CA localizado em certs/mysql-ca.pem.
- Prisma ORM com adapter MariaDB.
- 25 entidades de negócio e infraestrutura.

Migrations aplicadas:

- 0_init
- 1_password_recovery

Não modificar migrations que já foram aplicadas.

Não executar prisma migrate reset no banco compartilhado.

## 6. Autenticação

O Supabase Auth é responsável pela autenticação.

O MySQL é responsável pelos dados internos dos usuários,
papéis, permissões e informações operacionais.

Funcionalidades implementadas:

- Login com e-mail e senha.
- Logout.
- Verificação de usuário ativo.
- Verificação de e-mail confirmado.
- Gerenciamento de sessão.
- Recuperação de senha via SMTP.
- Página intermediária de confirmação.
- Proteção contra scanners automáticos de e-mail.
- Validação CSRF por origem.
- Cookie de autorização assinado com HMAC-SHA256.
- Expiração da autorização em 15 minutos.
- Consumo atômico da autorização no MySQL.
- Proteção contra reutilização concorrente na aplicação.
- Revogação global das sessões após redefinição.
- Mensagens de erro e sucesso.

Os testes funcionais foram aprovados pelo desenvolvedor
no ambiente de desenvolvimento.

## 7. Decisões registradas

As decisões DEC-001 até DEC-043 foram aprovadas
durante a especificação do projeto.

Consultar a documentação original para conhecer
os requisitos e decisões detalhadamente.

A DEC-044 ainda está pendente de aprovação.

## 8. Próxima tarefa

TASK-026 — RBAC e permissões

Primeiro passo:

Aprovar a DEC-044 — Matriz de permissões.

Papéis existentes:

- ADMIN
- EMPLOYEE

Proposta inicial:

ADMIN possui acesso administrativo completo.

EMPLOYEE possui acesso operacional, incluindo:

- Dashboard operacional.
- Visualização de pedidos.
- Confirmação de pedidos.
- Atualização de status dos pedidos.
- Criação de pedidos manuais.
- Cancelamento de pedidos pendentes.
- Visualização de produtos.
- Consulta de estoque.
- Consulta de movimentações de estoque.
- Notificações operacionais.

A matriz acima ainda não foi aprovada.

Após aprovação:

1. Definir constantes e tipos de permissões.
2. Implementar serviço RBAC.
3. Implementar funções de autorização no servidor.
4. Implementar testes unitários.
5. Validar permissões com usuários reais.

Não implementar a matriz proposta sem aprovação.

## 9. Configuração do ambiente

Requisitos:

- Git
- Node.js 26
- npm
- VS Code ou IDE equivalente

Clonar o repositório:

git clone https://github.com/viniciusgvaz/tabacaria.git

Acessar o projeto:

cd tabacaria

Selecionar a branch:

git switch feature/database-authentication

Instalar dependências:

npm ci

Criar o arquivo de ambiente:

Copy-Item .env.example .env.local

Preencher as variáveis com credenciais autorizadas.

Variáveis utilizadas:

- DATABASE_URL
- NEXT_PUBLIC_APP_URL
- NEXT_PUBLIC_SUPABASE_URL
- NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY
- SUPABASE_SECRET_KEY
- APP_SECRET

A APP_SECRET deve possuir 64 caracteres hexadecimais
gerados criptograficamente.

Gerar Prisma Client:

npx prisma generate

Verificar as migrations:

npx prisma migrate status

Iniciar aplicação:

npm run dev

URL local:

http://localhost:3000

Painel administrativo:

http://localhost:3000/admin

Login:

http://localhost:3000/auth/login

## 10. Validações obrigatórias

npx tsc --noEmit
npm run lint
npx vitest run
npm run build

## 11. Débitos técnicos e pendências

- Atualizar os documentos SDD com as mudanças da EPIC-02.
- Implementar RBAC.
- Implementar proteção centralizada das rotas.
- Implementar auditoria.
- Implementar rate limiting.
- Configurar limpeza de autorizações expiradas pelo Inngest.
- Implementar testes de integração permanentes.
- Revisar a exposição de tokens nos logs de requisições.
- Configurar SMTP definitivo de produção.
- Confirmar rotação da senha root do MySQL.
- Configurar usuário MySQL com privilégios mínimos.
- Revisar gerenciamento de sessões e revogação de tokens.
- Revisar configuração de TLS para produção.

## 12. Segurança

Nunca publicar no GitHub:

- Arquivos .env.local.
- Senhas do banco de dados.
- APP_SECRET.
- Supabase Secret Key.
- Credenciais SMTP.
- Chaves privadas TLS.
- Tokens de autenticação.

Utilizar .env.example apenas como modelo de configuração.

As credenciais devem ser compartilhadas por meio seguro
ou provisionadas individualmente.

Não executar migrations destrutivas no banco compartilhado.

## 13. Continuidade

O próximo desenvolvedor deve iniciar pela TASK-026.1,
referente à aprovação da DEC-044.

A EPIC-02 permanece incompleta.

Não realizar merge na main antes de concluir
os critérios de aceitação da EPIC-02.

### EPIC-02 — Database & Authentication

Status: EM DESENVOLVIMENTO
Progresso: 12/16 tarefas (75%)

- [x] TASK-026 — Implementar RBAC
- [ ] TASK-027 — Proteger rotas administrativas
- [ ] TASK-028 — Implementar auditoria
- [ ] TASK-029 — Executar testes de integração
- [ ] TASK-030 — Commit e merge da EPIC-02

## Atualização de continuidade — 05/12/2026

### Status atual

- EPIC-01 — Foundation: 100%.
- EPIC-02 — Database & Authentication: 81,25% (13/16).
- TASK-026 — RBAC: concluída.
- TASK-027 — Proteção de rotas: concluída.
- TASK-028 — Audit Logs: 81,82% (9/11).

### Implementações realizadas

- Controle de acesso RBAC.
- 26 permissões para ADMIN e 10 para EMPLOYEE.
- Proteção de páginas administrativas e APIs.
- Sistema centralizado de auditoria.
- Sanitização e validação de metadados.
- Auditoria de login, logout e recuperação de senha.
- Auditoria de falhas de autorização e CSRF.
- Suporte à auditoria transacional.
- Serviço protegido de consulta de registros.
- Filtros e paginação de registros de auditoria.

### Testes

- 14 arquivos de testes aprovados.
- 363 testes automatizados aprovados.
- Taxa de aprovação: 100%.
- Persistência dos eventos de autenticação e auditoria validada no MySQL.

### Ambiente de desenvolvimento

- Novo diretório local: C:\Projetos\tabacaria.
- Projeto removido do OneDrive devido aos conflitos de permissão.
- WSL instalado, conforme confirmação do desenvolvedor.
- Docker Desktop ainda precisa ser configurado e validado.

### Próxima tarefa

TASK-028.10.1 — Configurar ambiente de testes de integração.

1. Validar a instalação do WSL 2.
2. Instalar o Docker Desktop.
3. Executar docker run hello-world.
4. Criar docker-compose.test.yml.
5. Configurar um MySQL isolado para testes.
6. Configurar as variáveis do ambiente de testes.
7. Validar persistência, integridade referencial, commit, rollback e consultas.

### Pendências técnicas

- Testes de integração com MySQL.
- Reforço da coerência semântica dos metadados de auditoria.
- Política de retenção dos registros.
- Rate limiting.
- Monitoramento de falhas de auditoria.
- Rotação das credenciais do banco de desenvolvimento.
- Finalização da documentação SDD.
- TASK-029 — Testes de integração da EPIC-02.
- TASK-030 — Commit final e merge.

### Orientações de continuidade

Continuar seguindo a metodologia Spec Driven Development e consultar o AGENTS.md e os documentos da pasta docs.

Não executar testes destrutivos no banco de desenvolvimento do Railway.

Não realizar merge com a main antes da conclusão e validação da EPIC-02.
## Atualização de continuidade — Nicolas — 06/12/2026

### Implementações realizadas

- Clonagem e configuração do ambiente de desenvolvimento.
- Atualização do Node.js para v26.14.0 e npm para 11.21.3.
- Instalação e configuração do Docker Desktop.
- Criação do container MySQL 8.4 para testes de integração.
- Criação do docker-compose.test.yml.
- Criação do database-config.ts.
- Adaptação do prisma7.config.ts para suportar o ambiente de testes.
- Adaptação do cliente Prisma para conexão local isolada.
- Preservação da conexão TLS com o Railway.
- Proteção contra utilização indevida do banco de testes em produção.

### Validações

- 14 suítes de testes aprovadas.
- 363 testes automatizados aprovados.
- Taxa de aprovação: 100%.

### Próxima etapa

- Confirmar o funcionamento do container MySQL.
- Aplicar e validar as migrations no banco tabacaria_test.
- Testar as proteções de isolamento do banco.
- Implementar testes de integração de persistência, integridade referencial, commit e rollback.
- Finalizar a TASK-028.10.

### Pendências

- Acesso às credenciais do Railway e Supabase.
- Confirmação das migrations no MySQL local.
- Revisão dos scripts de instalação das dependências npm.
- Finalização da TASK-028.
- TASK-029 e TASK-030.

Não realizar merge com a main antes da conclusão da EPIC-02.

## Atualização de continuidade — Nicolas — 07/12/2026

### Implementações realizadas

- Aplicação das migrations no MySQL local.
- Validação das 26 tabelas.
- Separação dos testes unitários e de integração.
- Configuração do executor Vitest de integração.
- Implementação dos testes de proteção do banco.
- Implementação dos testes de persistência.
- Implementação dos testes de integridade referencial.
- Implementação dos testes de commit.
- Implementação dos testes de rollback.
- Implementação dos testes de consultas de auditoria.
- Validação da autorização utilizando RBAC real.
- Consolidação dos testes de integração.
- Atualização da documentação técnica.

### Resultados

- 378 testes unitários e de componentes aprovados.
- 46 testes de integração aprovados.
- Total: 424 testes automatizados.
- TypeScript sem erros.
- ESLint sem erros.
- Zero usuários fictícios residuais.
- Zero registros de auditoria residuais.

### Ambiente

- Docker Desktop.
- MySQL 8.4.
- Container tabacaria-mysql-test.
- Porta local 3307.
- Database tabacaria_test.
- Prisma ORM.
- Vitest 5.1.2.

### Comandos de continuidade

    docker compose -f docker-compose.test.yml up -d
    npx vitest run
    npm run test:integration
    npm run typecheck
    npm run lint

### Status

TASK-028.10 concluída.

TASK-028.11 em finalização.

Branch: feature/database-authentication.

### Pendências

- Validar e publicar as alterações de documentação.
- Encerrar formalmente a TASK-028.
- TASK-029: validação integrada da EPIC-02.
- TASK-030: commit final e merge.
- Validação da autenticação com Supabase real.

Não utilizar o banco de desenvolvimento do Railway
para testes destrutivos.

Não realizar merge com a main antes da conclusão
e validação da EPIC-02.
