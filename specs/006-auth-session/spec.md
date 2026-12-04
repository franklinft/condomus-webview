# Encerramento de sessão

## Objetivo

Permitir que usuários autenticados encerrem a sessão a partir de qualquer tela
protegida do Condomus.

## Escopo

- Exibir uma ação de saída no cabeçalho compartilhado das telas autenticadas.
- Remover a sessão persistida no navegador ao acionar a saída.
- Redirecionar o usuário para `/login` após o encerramento.

## Regras

- A ação deve ser identificada por texto alternativo e permanecer acessível por
  teclado.
- O encerramento deve reutilizar o serviço existente de sessão.
- Nenhuma chamada de rede é necessária para encerrar a sessão local.

## Critérios de aceite

- [x] Usuário autenticado visualiza o botão de saída no cabeçalho.
- [x] Ao acionar o botão, a sessão persistida é removida.
- [x] Após sair, o usuário é direcionado para a tela de login.
- [x] O botão funciona nas telas operacionais e administrativas.
- [x] O layout continua utilizável em telas estreitas, sem rolagem horizontal.
