# Plano: gestão de tenants

## Abordagem

1. Adicionar tipos e serviços no domínio de tenants.
2. Integrar os serviços ao contrato real configurado por ambiente, preservando
   os endpoints mock para desenvolvimento.
3. Criar componentes visuais separados para formulário e lista.
4. Criar a rota autenticada com orquestração dos serviços.
5. Estruturar o mock de autenticação com `role` e `permissions`.
6. Restringir o acesso por papel administrativo e permissão global `ALL`;
   manter permissões granulares para os demais perfis.
7. Mapear envelopes de resposta, erros e estados de carregamento, vazio,
   sucesso e falha na página.
8. Normalizar `role` e `permissions` no mapeamento do perfil, exigindo
   `admin` + `all` para a área administrativa e preservando o formato do mock.
9. Adicionar CNPJ normalizado e host único ao contrato de criação de tenants,
   sugerindo o host a partir do nome sem substituir a validação do backend.

## Validação

```bash
cd app
npm run lint
npm run build
```
