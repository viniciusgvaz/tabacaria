# Visão do produto

Versão 0.4 — 11/12/2026 — Transformação SaaS.

## 1. Visão geral

Plataforma SaaS multissegmento destinada a estabelecimentos comerciais independentes, oferecendo catálogo digital responsivo, gestão de produtos, estoque, pedidos e personalização visual.

Cada estabelecimento possui ambiente administrativo independente, assinatura individual e endereço público exclusivo dentro do domínio da plataforma.

A aplicação utiliza infraestrutura compartilhada, com isolamento lógico dos dados por estabelecimento.

Nome e identidade visual definitivos da plataforma permanecem pendentes.

## 2. Objetivos

- Permitir que estabelecimentos comerciais disponibilizem seus próprios catálogos digitais.
- Centralizar a gestão de produtos, categorias, estoque e pedidos.
- Oferecer uma solução acessível, responsiva e personalizável.
- Garantir segurança, privacidade e isolamento entre estabelecimentos.
- Gerar receita recorrente por meio de assinaturas mensais.
- Permitir crescimento gradual sem reconstrução da arquitetura.

## 3. Público-alvo

Estabelecimentos comerciais independentes de pequeno e médio porte, respeitando as restrições legais aplicáveis aos produtos e às operações de cada segmento.

O MVP não contempla redes de estabelecimentos, franquias ou gestão de filiais.

## 4. Atores

### SUPER_ADMIN

Administrador da plataforma SaaS.

Responsável pela aprovação de estabelecimentos, gestão de clientes, assinaturas, cobranças, limites, configurações globais, monitoramento e auditoria administrativa.

Não possui acesso irrestrito aos dados comerciais privados dos estabelecimentos por padrão.

### OWNER

Proprietário de um estabelecimento contratado.

Responsável pela gestão do próprio catálogo, produtos, categorias, estoque, pedidos, promoções, configurações comerciais e identidade visual.

Possui acesso exclusivamente aos estabelecimentos com vínculo ativo e autorizado.

### Consumidor

Visitante da vitrine pública de um estabelecimento.

Não necessita criar conta ou realizar autenticação para consultar informações públicas.

As funcionalidades de solicitação e acompanhamento de pedidos estarão disponíveis somente para produtos e operações comercialmente permitidos.

## 5. Modelo comercial

- Plano único com mensalidade fixa e valor configurável.
- Uma assinatura por estabelecimento.
- Cadastro híbrido com aprovação administrativa.
- Confirmação manual de pagamentos no MVP.
- Controle automatizado de vencimentos e suspensões.
- Limites de utilização configuráveis.
- Integração financeira externa prevista para evolução futura.

## 6. Escopo do MVP

- Arquitetura multi-tenant.
- Autenticação global com Supabase Auth.
- Isolamento de dados por storeId.
- Papéis SUPER_ADMIN e OWNER.
- MFA obrigatório para SUPER_ADMIN.
- Painel administrativo da plataforma.
- Painel administrativo do estabelecimento.
- Cadastro e aprovação de estabelecimentos.
- Gestão de assinaturas e mensalidades.
- Gestão de produtos, categorias e variantes.
- Controle de estoque.
- Gestão de promoções.
- Personalização básica da vitrine.
- Catálogo público responsivo.
- Endereço exclusivo por slug.
- Gestão de pedidos para operações permitidas.
- Auditoria com isolamento por escopo.
- Notificações e automações essenciais.
- Monitoramento e testes automatizados.

## 7. Fora do MVP

- Gestão de organizações e filiais.
- Gestão de franquias.
- Papéis ADMIN e EMPLOYEE.
- Permissões personalizáveis.
- Múltiplos planos comerciais.
- Integração automática com provedores de pagamentos.
- Processamento de pagamentos dos consumidores.
- Subdomínios e domínios personalizados.
- Integração oficial com a API do WhatsApp.
- Integrações com ERP e marketplaces.
- Aplicativos nativos e PWA.
- Importação de produtos em massa.
- Inteligência artificial aplicada aos módulos comerciais.
- Editor visual avançado.
- Templates adicionais.
- CRM completo.
- Cupons avançados e agendamento de pedidos.

## 8. Arquitetura

A plataforma mantém a stack tecnológica definida anteriormente:

- Next.js, React e TypeScript.
- Tailwind CSS, shadcn/ui e Lucide React.
- MySQL e Prisma ORM.
- Supabase Auth e Storage.
- Inngest para tarefas assíncronas.
- Vercel e Railway.
- Sentry para monitoramento.
- Vitest e Playwright para testes.

A arquitetura utiliza um monólito modular com banco de dados compartilhado e mecanismos obrigatórios de isolamento entre estabelecimentos.

## 9. Desenvolvimento colaborativo

O desenvolvimento segue a metodologia Spec Driven Development.

Nicolas possui responsabilidade principal pelo backend e infraestrutura.

Vinicius possui responsabilidade principal pelo frontend e experiência do usuário.

Ambos poderão assumir tarefas full-stack mediante atribuição explícita.

O GitHub e a documentação versionada constituem a fonte oficial de acompanhamento do projeto.

## 10. Critérios gerais de sucesso

- Estabelecimentos independentes operando na mesma plataforma.
- Isolamento comprovado por testes automatizados.
- Proprietários capazes de administrar seus estabelecimentos.
- Consumidores capazes de acessar vitrines públicas sem autenticação.
- Controle administrativo e financeiro funcional.
- Segurança, estabilidade e responsividade validadas.
- Deploy de produção aprovado após validação técnica e comercial.

## 11. Referências

- DEC-001 a DEC-044: histórico da especificação original.
- DEC-045 a DEC-061: transformação SaaS e desenvolvimento colaborativo.
- Commit de referência: 02bbc5f.
- Branch de integração: feature/saas-transformation.
