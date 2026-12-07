
# Infraestrutura e deploy

## 1. Arquitetura de infraestrutura

- Vercel: aplicação Next.js com Node runtime.
- Railway: banco de dados MySQL.
- Supabase: Auth, Storage e Realtime.
- Inngest: processamento de jobs.
- Sentry: observabilidade.
- Docker: ambiente local de testes de integração.
- GitHub: versionamento e colaboração.

A arquitetura prevê ambientes isolados de
development, preview/staging e production.

Bancos de desenvolvimento e produção não devem ser
utilizados em testes destrutivos.

## 2. Status da infraestrutura

| Componente | Status |
| --- | --- |
| Railway MySQL | Desenvolvimento configurado |
| Supabase Auth | Configurado em desenvolvimento |
| Docker Desktop | Configurado e validado |
| MySQL local | Configurado e validado |
| Prisma ORM | Configurado e validado |
| Vitest | Configurado e validado |
| GitHub | Configurado |
| Vercel | Validação de deploy pendente |
| Supabase Storage | Implementação futura |
| Supabase Realtime | Implementação futura |
| Inngest | Implementação futura |
| Sentry | Implementação futura |

## 3. Variáveis de ambiente

Variáveis atuais ou previstas:

- DATABASE_URL
- DATABASE_MODE
- NEXT_PUBLIC_APP_URL
- NEXT_PUBLIC_SUPABASE_URL
- NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY
- SUPABASE_SECRET_KEY
- APP_SECRET
- INNGEST_EVENT_KEY
- INNGEST_SIGNING_KEY
- SENTRY_DSN
- NEXT_PUBLIC_SENTRY_DSN
- SENTRY_AUTH_TOKEN

Somente valores públicos devem utilizar NEXT_PUBLIC_.

Os nomes das variáveis de serviços ainda não
implementados devem ser revisados conforme os SDKs.

Arquivos:

- .env.example: modelo versionado.
- .env.local: ambiente de desenvolvimento.
- .env.test: ambiente local de testes.

Credenciais reais não devem ser versionadas.

## 4. Banco de desenvolvimento

O banco MySQL hospedado no Railway utiliza:

- Prisma ORM.
- Adaptador PrismaMariaDb.
- TLS com validação de certificado CA.
- Certificado em certs/mysql-ca.pem.
- Validação estrita do certificado.
- TLS mínimo 1.2 no cliente da aplicação.

Arquivos relacionados:

- prisma7.config.ts
- prisma/schema.prisma
- prisma/migrations/
- src/lib/prisma.ts
- src/lib/database-config.ts

## 5. Ambiente de integração local

O ambiente de testes não depende das credenciais
do Railway ou do Supabase.

### Requisitos

- Node.js compatível com o projeto.
- npm.
- Docker Desktop.
- Git.
- Espaço suficiente em disco.

### Banco de testes

| Configuração | Valor |
| --- | --- |
| Imagem | mysql:8.4 |
| Container | tabacaria-mysql-test |
| Host | 127.0.0.1 |
| Porta | 3307 |
| Database | tabacaria_test |
| Usuário | tabacaria_test |
| Compose | docker-compose.test.yml |

O acesso é limitado à interface local pelo
mapeamento de porta do Docker.

O volume Docker mantém os dados entre reinicializações.

O banco deve ser reservado exclusivamente aos testes
durante a execução das suítes de integração.

### Preparação

Instalar as dependências:

    npm ci

Iniciar o MySQL:

    docker compose -f docker-compose.test.yml up -d

Verificar o container:

    docker compose -f docker-compose.test.yml ps

Criar o arquivo .env.test com DATABASE_URL apontando
para o banco local, utilizando as credenciais
descartáveis definidas no Docker Compose.

### Configuração do Prisma

No PowerShell:

    $env:DATABASE_MODE = "test"

Gerar o Prisma Client:

    npx prisma generate --config prisma7.config.ts

Conferir obrigatoriamente o banco de destino:

    npx prisma migrate status --config prisma7.config.ts

O endereço deve ser 127.0.0.1:3307 e o nome
do banco deve ser tabacaria_test.

Aplicar as migrations existentes:

    npx prisma migrate deploy --config prisma7.config.ts

Remover a variável temporária:

    Remove-Item Env:DATABASE_MODE

Executar os testes:

    npm run test:integration

### Migrations validadas

- 0_init
- 1_password_recovery

Estrutura validada: 26 tabelas, incluindo
_prisma_migrations.

### Encerramento do ambiente

    docker compose -f docker-compose.test.yml stop

Esse comando interrompe o container sem excluir
o volume de dados.

## 6. Segurança do ambiente de testes

O modo DATABASE_MODE=test valida:

- Protocolo MySQL.
- Host local.
- Porta esperada.
- Nome do banco.
- Usuário esperado.
- Ausência de parâmetros inesperados na URL.

Conexões incompatíveis são bloqueadas.

O modo de testes é proibido em produção.

A configuração local dispensa o certificado CA
exclusivamente no modo de testes validado.

O ambiente remoto mantém a exigência de TLS.

Nunca executar migrations ou testes destrutivos sem
confirmar previamente o banco de destino.

## 7. Deploy

Fluxo definido pela DEC-041:

- Desenvolvimento em branches feature/fix.
- Validação manual dos testes.
- Revisão de lint e typecheck.
- Execução dos testes E2E aplicáveis.
- Validação de build.
- Revisão das migrations.
- Validação do preview.
- Merge autorizado na main.
- Deploy.

Não utilizar GitHub Actions nesta etapa.

Migrations de produção devem ser controladas e
compatíveis com a versão anterior.

Não executar migrations automaticamente a cada
invocação de funções serverless.

Realizar backup antes de alterações críticas.

Rollback de código não reverte automaticamente
o schema do banco de dados.

## 8. Verificações pendentes

- Plano comercial e limites da Vercel.
- Limites de execução e upload.
- Pooling e proximidade das regiões.
- Cotas e custos dos provedores.
- Validação completa de SMTP.
- Backup e teste de restauração.
- Definição de RPO e RTO.
- Upload temporário privado.
- Processamento de imagens.
- Endpoint de health sem segredos.
- Alertas de disponibilidade.
- Monitoramento de falhas de auditoria.
- Revisão das permissões do banco de dados.
- Política de rotação de credenciais.

## 9. Evidências de validação

Data: 07/12/2026.

- Docker Desktop operacional.
- Container MySQL saudável.
- Prisma Client conectado ao banco local.
- Duas migrations aplicadas.
- 26 tabelas verificadas.
- 46 testes de integração aprovados.
- Nenhum registro fictício residual de usuário
  ou auditoria após a execução.

A validação completa dos serviços externos
e do ambiente de produção permanece pendente.
