# Infraestrutura e deploy

Vercel (Next.js Node runtime), Railway (MySQL), Supabase (Auth/Storage/Realtime), Inngest (jobs), Sentry (observabilidade). Proposta: development, preview/staging e production isolados. Não usar banco real em previews/testes.

## Configuração

DATABASE_URL; NEXT_PUBLIC_APP_URL; NEXT_PUBLIC_SUPABASE_URL; NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY; SUPABASE_SECRET_KEY; INNGEST_EVENT_KEY; INNGEST_SIGNING_KEY; APP_SECRET; SENTRY_DSN; NEXT_PUBLIC_SENTRY_DSN; SENTRY_AUTH_TOKEN (build, se necessário). Nomes finais dependem do SDK. Somente valores públicos com NEXT_PUBLIC_. Versionar .env.example, nunca segredos.

## Deploy

GitHub branches feature/fix; executar manualmente lint, typecheck, unit/integration/E2E e build; validar preview; revisar migrations; merge main dispara deploy. Sem GitHub Actions. Migrations de produção controladas, compatíveis com versão anterior, não disparadas por toda função serverless. Backup antes de mudanças críticas; rollback de código não reverte automaticamente schema.

## Verificações prévias

Confirmar plano comercial Vercel, limites de execução/upload, TLS e acesso externo MySQL Railway, pooling e regiões próximas, cotas Supabase/Inngest/Sentry, SMTP e custos. Backup com teste de restauração; RPO/RTO ainda pendentes. Upload direto temporário privado e processamento em lotes se necessário. Endpoint health sem segredos; alertas e verificação externa de disponibilidade a configurar. Nenhum provedor contratado ou testado nesta entrega.
