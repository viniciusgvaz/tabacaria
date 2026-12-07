
# Segurança e privacidade

## 1. Autenticação

- Supabase Auth responsável pela validação da identidade.
- MySQL responsável pela identificação do usuário interno,
  papel administrativo e situação de atividade.
- Cadastro público desabilitado.
- Credenciais administrativas restritas ao servidor.
- Recuperação de senha por e-mail.
- Sessão de recuperação isolada da sessão administrativa.
- Autorização de recuperação temporária e de uso único.
- MFA ainda não aprovado.

## 2. Autorização e RBAC

A autorização é realizada no servidor, independentemente
das permissões apresentadas pela interface.

Papéis administrativos:

- ADMIN: 26 permissões.
- EMPLOYEE: 10 permissões.

A matriz de permissões segue a DEC-044.

O sistema implementa:

- Validação de usuário autenticado.
- Validação de usuário ativo.
- Validação de papel administrativo.
- Validação de permissões individuais.
- Validação de todas ou quaisquer permissões solicitadas.
- Proteção de páginas administrativas.
- Proteção de rotas de API.
- Respostas HTTP 401 e 403.
- Registro de tentativas de acesso não autorizado.

Acesso negado por padrão quando os requisitos de
autorização não são atendidos.

## 3. Auditoria

### 3.1. Objetivo

Registrar eventos relevantes de segurança e operações
administrativas, permitindo rastreabilidade e investigação.

### 3.2. Estrutura do módulo

Diretório: src/modules/audit/

Arquivos:

- audit.types.ts
- audit.schema.ts
- audit.validator.ts
- audit.sanitizer.ts
- audit.service.ts
- audit.query.ts

### 3.3. Persistência

Os registros são armazenados na tabela audit_logs.

Campos:

- id: identificador UUID.
- actorId: identificador opcional do usuário responsável.
- action: ação executada.
- entityType: tipo da entidade.
- entityId: identificador opcional da entidade.
- redactedChanges: metadados permitidos e sanitizados.
- createdAt: data e hora do evento.

Eventos anônimos são permitidos.

Quando informado, o actorId deve referenciar um usuário
existente no banco de dados.

A exclusão de usuários vinculados a registros de auditoria
é restringida pelo relacionamento referencial.

### 3.4. Eventos

O módulo define 29 tipos de eventos de auditoria.

Eventos de autenticação integrados:

- AUTH_LOGIN_SUCCESS
- AUTH_LOGIN_FAILED
- AUTH_LOGOUT
- AUTH_PASSWORD_RESET_REQUESTED
- AUTH_PASSWORD_RESET_SUCCESS
- AUTH_PASSWORD_RESET_FAILED
- AUTH_ACCESS_DENIED

Também existem eventos definidos para futuras operações
de usuários, produtos, categorias, estoque, pedidos,
promoções e configurações.

A definição desses eventos não implica que todos os
respectivos módulos comerciais estejam implementados.

### 3.5. Sanitização e validação

A auditoria utiliza validação de ações, entidades,
identificadores e metadados.

Os metadados de autenticação passam por uma lista de
campos e valores permitidos.

O sanitizador possui mecanismos adicionais para reduzir
o risco de exposição de informações sensíveis, incluindo:

- Senhas.
- Tokens.
- Cookies.
- Chaves de API.
- Credenciais.
- URLs de conexão.
- Documentos pessoais.
- E-mails.
- Telefones.
- Endereços.
- Dados de cartões.

Informações sensíveis não devem ser incluídas em campos
de texto livre.

A sanitização não substitui a seleção explícita de
metadados permitidos para cada evento.

### 3.6. Serviços de auditoria

createAuditLog:

- Valida os dados recebidos.
- Sanitiza os metadados.
- Persiste o evento.
- Propaga falhas de validação e persistência.
- Aceita um cliente transacional do Prisma.

safeCreateAuditLog:

- Utiliza createAuditLog.
- Captura falhas de auditoria.
- Registra mensagens de erro controladas.
- Retorna true ou false.
- Não interrompe a operação principal por falha
  de persistência da auditoria.

Falhas no serviço seguro podem resultar na ausência
de registros de auditoria e devem ser monitoradas.

### 3.7. Transações

Operações que exigem atomicidade devem utilizar
createAuditLog com o mesmo cliente transacional da
operação de negócio.

Em caso de sucesso, as alterações são persistidas
conjuntamente.

Em caso de falha propagada, as alterações são revertidas.

Não utilizar safeCreateAuditLog quando a falha de
auditoria precisar provocar rollback da operação.

### 3.8. Consultas

O módulo disponibiliza:

- listAuditLogs
- getAuditLogById

Ambas exigem a permissão audit:logs_view.

Funcionalidades:

- Filtro por ação.
- Filtro por tipo de entidade.
- Filtro por usuário.
- Filtro por identificador da entidade.
- Filtro por período.
- Combinação de filtros.
- Paginação.
- Ordenação por data e identificador.
- Consulta individual.

A listagem utiliza isolamento RepeatableRead para
a consulta dos registros e sua contagem.

Os dados relacionados ao usuário são limitados a:

- id
- name
- role

O papel retornado corresponde ao estado atual do usuário,
não necessariamente ao papel histórico no momento do evento.

## 4. Proteção de sessões e requisições

- Cookies seguros conforme SDK e SSR.
- Proteção CSRF nas mutações autenticadas.
- Validação de origem.
- Validação de entradas e uploads.
- Nunca confiar em valores comerciais enviados pelo navegador.
- Rate limiting ainda precisa ser consolidado.

## 5. Tokens de acompanhamento

- Tokens aleatórios de alta entropia.
- Armazenamento de hash no banco.
- Não incluir tokens em logs, analytics, referrer ou cache.
- Minimização de dados na página de acompanhamento.
- Expiração e revogação ainda pendentes.

## 6. Segurança do banco de dados

O banco de desenvolvimento utiliza MySQL no Railway
com validação TLS e certificado CA.

O ambiente de integração utiliza MySQL 8.4 local,
executado em Docker.

O modo de testes exige:

- DATABASE_MODE=test.
- Host 127.0.0.1.
- Porta 3307.
- Database tabacaria_test.
- Usuário tabacaria_test.

Conexões incompatíveis são bloqueadas.

O modo de testes é proibido em produção.

A dispensa do certificado CA aplica-se exclusivamente
ao ambiente local de testes validado.

Testes destrutivos não devem ser executados no Railway.

## 7. Monitoramento

Sentry:

- Sanitizar headers, cookies, query strings e corpos.
- Sanitizar caminhos contendo tokens.
- Sanitizar breadcrumbs e dados pessoais.
- Desativar captura de PII e replay por padrão.
- Validar a sanitização com dados fictícios.

A integração e a política de monitoramento de falhas
de auditoria ainda precisam ser consolidadas.

## 8. LGPD

Definir:

- Finalidade e base legal.
- Prazo de retenção.
- Procedimentos de acesso, correção e exclusão.
- Política pública de privacidade.
- Anonimização quando permitida.
- Preservação de snapshots não pessoais.
- Retenção e proteção de backups.

A política de retenção dos registros de auditoria
ainda precisa ser formalizada.

## 9. Restrições legais e comerciais

O aviso etário previsto na DEC-016 não substitui
a verificação legal.

Antes da publicação, validar a legalidade de cada
categoria, as regras de venda remota e as políticas
do WhatsApp.

Não habilitar categorias proibidas.

O sistema não processa pagamentos online.

## 10. Validação técnica

Validação realizada em 07/12/2026:

- 378 testes unitários e de componentes aprovados.
- 46 testes de integração aprovados.
- 424 testes automatizados aprovados.
- TypeScript sem erros.
- ESLint sem erros.
- Nenhum usuário fictício residual no banco de testes.
- Nenhum registro de auditoria residual no banco de testes.

Os testes de integração utilizam MySQL e Prisma reais.

Nos testes de consultas, somente a identidade autenticada
é simulada, mantendo autorização e RBAC reais.

## 11. Pendências e débitos técnicos

- Validação integrada com Supabase Auth real.
- Consolidação de rate limiting.
- Política de retenção e anonimização da auditoria.
- Monitoramento de falhas de persistência.
- Validação semântica específica dos metadados por evento.
- Expansão dos metadados permitidos para eventos comerciais.
- Integração da auditoria aos futuros módulos de negócio.
- Revisão das permissões de acesso ao banco de dados.
- Avaliação de mecanismos adicionais de proteção contra
  alteração ou exclusão indevida dos registros de auditoria.

## 12. Status

TASK-028.10: concluída.

TASK-028.11: documentação em andamento.

TASK-029: validação integrada pendente.
