# Tarefas: gestão de condomínios

## Implementação

- [x] Criar tipos e serviços de tenants.
- [x] Adicionar endpoints mock de listagem e criação.
- [x] Criar guarda de acesso administrativo.
- [x] Criar formulário de criação e lista de tenants.
- [x] Renomear a terminologia da interface para condomínios.
- [x] Adicionar upload opcional de logomarca na criação do condomínio.
- [x] Persistir e exibir a logomarca no contrato mock.
- [x] Adicionar rota administrativa autenticada `/admin/tenants`.
- [x] Estruturar usuários mockados com `role` e `permissions`.
- [x] Adicionar contratos mock de token, refresh e perfil do usuário.
- [x] Evitar redirecionamento prematuro da rota administrativa durante a leitura
  da sessão no cliente.
- [x] Separar o administrador master das rotas e da navegação operacional.
- [x] Melhorar o estado visual de acesso restrito com contexto e ações de saída.
- [x] Alinhar o estado de acesso restrito ao padrão visual da tela de erro global.
- [x] Impedir rolagem vertical acidental no estado de acesso restrito e na tela
  de erro global.
- [x] Integrar listagem e criação ao contrato real configurado por
  `NEXT_PUBLIC_API_URL`, mantendo compatibilidade com o envelope da API e o
  mock HTTP.
- [x] Mapear respostas e erros tipados e exibir estados de falha e sucesso na
  página.

## Validação

- [x] Executar `cd app && npm run lint`; concluído sem erros, com warnings
  existentes.
- [x] Executar `cd app && npm run build`.
- [x] Validar os contratos mock de token, perfil administrativo e refresh.
- [x] Executar novamente lint e build após a correção das guards; lint sem
  erros, com warnings preexistentes, e build concluído.
- [x] Executar lint e build após a integração do backend real.
- [x] Normalizar `role` e `permissions` do perfil real antes de persistir e
  avaliar o acesso administrativo, mantendo a exigência de papel e permissão.
- [x] Autorizar o administrador global com `admin` + `ALL`, sem exigir
  permissões específicas de tenants e mantendo permissões granulares para
  perfis não administrativos.
- [x] Aceitar a resposta direta em array retornada pela API real na listagem
  de tenants, mantendo compatibilidade com o envelope mockado.
- [x] Normalizar tenants sem status como ativas para evitar ícone de inatividade
  incorreto.
- [x] Criar tela de inelegibilidade para autenticações com `tenantActive: false`.
- [ ] Adicionar CNPJ obrigatório, host sugerido e validação no formulário.
- [ ] Persistir CNPJ e host únicos no backend.
- [ ] Atualizar contratos e mocks de criação/listagem de tenants.
- [x] Adicionar endpoint administrativo para atualizar o status da tenant.
- [x] Adicionar ação de ativação/inativação na lista administrativa, com
  estados de carregamento e erro.
- [x] Atualizar o mock HTTP para suportar o PUT dinâmico de status.
- [x] Adicionar manifest, ícones e registro seguro do service worker para
  instalação como PWA.
- [x] Criar link público `/install` com instalação nativa e instruções para
  Android e iPhone.
