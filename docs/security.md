# Segurança e privacidade

- Supabase Auth valida identidade no servidor; MySQL valida papel e active em cada operação protegida. Cadastro público desabilitado. Credenciais administrativas somente no servidor. Recuperação via e-mail; MFA ainda não aprovado.
- Cookies seguros conforme SDK/SSR; proteção CSRF nas mutações autenticadas, validação de origem e rate limiting. Validar todas entradas e uploads. Nunca confiar em valores comerciais do navegador.
- Admin gerencia produtos, promoções, usuários, configuração e relatórios; funcionário opera pedidos, estoque e pausa; matriz fina proposta na conversa deve ser revisada.
- Tokens aleatórios de alta entropia, hash no banco, sem token em logs, analytics, referrer ou cache. Página de acompanhamento minimiza dados. Expiração/revogação do link pendente.
- Sentry: sanitizar headers, cookies, query strings, caminhos contendo token, corpos, breadcrumbs e dados pessoais. Desativar captura de PII e replay por padrão. Testar sanitização com dados fictícios.
- LGPD: definir finalidade, base legal, prazo de retenção, procedimento de acesso/correção/exclusão e política pública. Anonimizar quando permitido, preservar snapshots não pessoais. Backups também sujeitos à retenção.
- Aviso etário conforme DEC-016 não substitui verificação legal. Antes de publicar, validar legalidade de cada categoria, regras de venda remota e políticas do WhatsApp; não habilitar categorias proibidas. Nenhum pagamento online.
