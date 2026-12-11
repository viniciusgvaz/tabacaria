# Design system SaaS

Versão 0.4 — 11/12/2026 — proposta de consolidação SAAS-002. DEC-045 a DEC-061 orientam o escopo; detalhes novos requerem revisão. Não representa implementação ou aprovação de PR.

## Direção proposta
Identidade global ainda indefinida. Layouts institucionais, plataforma, OWNER e vitrine separados; tokens CSS sem CSS arbitrário do tenant. Marca básica: logo, cores, banner, texto e contato permitidos. Validar contraste e fallback; layout único responsivo. Tema claro/escuro pendente de revisão DEC-018/055.

## Componentes e estados
Sidebar responsiva, cabeçalhos, cards, tabelas, filtros, formulários, seleção de tenant, estados loading/empty/error/forbidden, indicador de suspensão, confirmação de ações críticas. Vitrine somente conteúdo elegível; sem dados privados, sem razão financeira de suspensão. Foco visível, teclado, labels, feedback de erro e redução de movimento.

## Trabalho paralelo
Vinicius pode preparar tokens neutros, shells e componentes genéricos com dados fictícios em branch própria após atribuição; contratos e estados de negócio precisam de revisão. Não definir marca, paleta final ou novos módulos sem aprovação.

## Referência histórica v0.3 (não normativa)

As regras abaixo são histórico do ZIP original, não contratos vigentes. Em conflito, aplicar a seção v0.4; não implementar itens comerciais sem validação de elegibilidade.

# Design System proposto
Tailwind + shadcn/ui + Lucide; tokens CSS sem estilos duplicados. Tema do sistema no primeiro acesso, preferência local; carrinho temporário separado em sessionStorage. Paleta provisória: claro fundo #F8FAFC, superfície #FFFFFF, texto #18181B, primária #7C3AED; escuro fundo #09090B, superfície #18181B, texto #FAFAFA, primária #A78BFA. Validar contraste de cores configuradas, inclusive texto sobre botões.

Mobile-first; breakpoints propostos 640/1024/1440 px. Cabeçalho, busca, categorias, cards, modal/bottom sheet, drawer desktop, carrinho mobile, checkout único, tracking, estados loading/empty/error. Admin: sidebar responsiva, dashboard, Kanban/listagem, formulários, alertas, confirmação de ações destrutivas. Acessibilidade por teclado, foco visível, rótulos e redução de movimento. Nome, logo e paleta definitiva pendentes; design autoral sem copiar referência.
