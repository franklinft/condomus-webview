# Plano técnico

O cabeçalho compartilhado será responsável por orquestrar a ação visual de
saída: chamará `clearAuthSession` e substituirá a rota atual por `/login`.
Como o cabeçalho já é usado pelas páginas autenticadas operacionais e
administrativas, a mudança cobre ambos os fluxos sem duplicar lógica.

Nenhuma dependência nova é necessária; serão reutilizados o serviço de sessão
existente, o roteador do Next.js e o ícone já disponível no projeto.
