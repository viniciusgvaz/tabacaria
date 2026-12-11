# Stack tecnológica

Versão 0.4 — 11/12/2026 — proposta de consolidação SAAS-002. DEC-045 a DEC-061 orientam o escopo; detalhes novos requerem revisão. Não representa implementação ou aprovação de PR.

## Stack preservada
Next.js App Router, React, TypeScript, Node; Tailwind, shadcn/ui, Lucide; MySQL InnoDB, Prisma; Supabase Auth/Storage/Realtime; Sharp; Inngest; Vercel/Railway; Sentry; Vitest/RTL/Playwright. GitHub com CI proposta conforme colaboração.

## Compatibilidade
Versões reais são as do lockfile e package.json no branch de integração; não atualizar dependências neste pacote. Consultar documentação local do Next.js, preservar regras AGENTS.md, adapter Prisma e TLS existentes. Não presumir integração real com provedores. Mudanças relevantes exigem justificativa e decisão. Histórico de execução manual permanece registrado.

## Referência histórica v0.3 (não normativa)

As regras abaixo são histórico do ZIP original, não contratos vigentes. Em conflito, aplicar a seção v0.4; não implementar itens comerciais sem validação de elegibilidade.

# Stack aprovada
| Camada | Escolha |
|---|---|
| Aplicação | Next.js App Router, React, TypeScript, Node.js |
| UI | Tailwind CSS, shadcn/ui, Lucide React, CSS Variables |
| Persistência | MySQL InnoDB, Prisma ORM e Migrate |
| Identidade | Supabase Auth; RBAC no MySQL |
| Mídias | Supabase Storage, Sharp, WebP |
| Eventos | Supabase Realtime Broadcast |
| Jobs | Inngest e cron |
| Deploy | Vercel, Railway para MySQL |
| Testes | Vitest, React Testing Library, Playwright, MySQL isolado |
| Versionamento | GitHub; execução manual dos testes; sem GitHub Actions |
| Observabilidade | Sentry e logs nativos |
| Integrações | CEP (provedor ainda pendente), WhatsApp via link |

Versões exatas, compatibilidade, limites, preços e regiões ainda não verificados. Fixar versões compatíveis e lockfile na inicialização.
