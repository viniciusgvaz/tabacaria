# Infraestrutura e deploy

Versão 0.4 — 11/12/2026 — proposta de consolidação SAAS-002. DEC-045 a DEC-061 orientam o escopo; detalhes novos requerem revisão. Não representa implementação ou aprovação de PR.

## Ambientes
Vercel Node, Railway MySQL, Supabase Auth/Storage/Realtime, Inngest, Sentry. Desenvolvimento independente por colaborador, teste MySQL descartável, staging separado e produção isolada. Nenhum preview usa banco de produção. Preservar configuração TLS estrita e CA existentes; não alterar serviços remotos nesta fase.

## Configuração e operação
Conferir `.env.example`, package.json e configuração Prisma; segredos locais/gerenciador de deploy, nunca no Git. Separar credenciais e projetos por ambiente; privilégios mínimos, rotação e logs sanitizados. Backups e restauração ensaiada, RPO/RTO a aprovar. Health mínimo público sem segredos e diagnóstico protegido para SUPER_ADMIN. Confirmar quotas, custos, SMTP e regiões antes do release.

## Pipeline proposto
PR para branch SaaS: lint, typecheck, unitários, integração DB descartável, build e E2E conforme tarefa. Configurar GitHub Actions após verificar comandos e permissões; bloquear segredos de produção no CI. Não presumir proteções ativas. Migrations por processo controlado, nunca por cada invocação serverless. Backup e rollback de código/schema planejados separadamente. Deploy de produção apenas após gates e PR autorizado para main.

## Pendências
Acesso a provedores, configuração CI, políticas de branch, custos, observabilidade, recuperação e limites técnicos. TASK-029 antiga permanece suspensa, seus testes reais entram no gate de homologação.

## Referência histórica v0.3 (não normativa)

As regras abaixo são histórico do ZIP original, não contratos vigentes. Em conflito, aplicar a seção v0.4; não implementar itens comerciais sem validação de elegibilidade.

# Infraestrutura e deploy
Vercel (Next.js Node runtime), Railway (MySQL), Supabase (Auth/Storage/Realtime), Inngest (jobs), Sentry (observabilidade). Proposta: development, preview/staging e production isolados. Não usar banco real em previews/testes.

## Configuração
DATABASE_URL; NEXT_PUBLIC_APP_URL; NEXT_PUBLIC_SUPABASE_URL; NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY; SUPABASE_SECRET_KEY; INNGEST_EVENT_KEY; INNGEST_SIGNING_KEY; APP_SECRET; SENTRY_DSN; NEXT_PUBLIC_SENTRY_DSN; SENTRY_AUTH_TOKEN (build, se necessário). Nomes finais dependem do SDK. Somente valores públicos com NEXT_PUBLIC_. Versionar .env.example, nunca segredos.

## Deploy
GitHub branches feature/fix; executar manualmente lint, typecheck, unit/integration/E2E e build; validar preview; revisar migrations; merge main dispara deploy. Sem GitHub Actions. Migrations de produção controladas, compatíveis com versão anterior, não disparadas por toda função serverless. Backup antes de mudanças críticas; rollback de código não reverte automaticamente schema.

## Verificações prévias
Confirmar plano comercial Vercel, limites de execução/upload, TLS e acesso externo MySQL Railway, pooling e regiões próximas, cotas Supabase/Inngest/Sentry, SMTP e custos. Backup com teste de restauração; RPO/RTO ainda pendentes. Upload direto temporário privado e processamento em lotes se necessário. Endpoint health sem segredos; alertas e verificação externa de disponibilidade a configurar. Nenhum provedor contratado ou testado nesta entrega.
