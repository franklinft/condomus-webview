# Playbook de services do frontend

Este documento define o padrão para criar e evoluir services no frontend do
Condomus.

## Organização

Services específicos de um domínio devem ficar em:

```text
app/src/domain/<dominio>/services/
```

Services compartilhados devem ficar em `app/src/shared/` somente quando forem
reutilizados por mais de um domínio.

## Contrato dos services

Cada operação da API deve ser exposta por uma função assíncrona, com tipos
explícitos para entrada, resposta e erro.

Os services devem:

- usar `nativeCommunication` como transporte compartilhado;
- retornar `Result<T>`;
- preservar o envelope `{ data }` da API;
- reutilizar a autenticação, renovação de token e repetição após `401`
  implementadas pelo transporte;
- manter compatibilidade com o mock HTTP quando o domínio possuir mock;
- mapear respostas para tipos de domínio sem expor detalhes do transporte.
- consumir estados de negócio explicitamente retornados pela API; não inferir
  tenant inativa, conta inelegível ou outra regra de negócio a partir de
  `401`, `403`, `404` ou mensagens genéricas de transporte.

Exemplo conceitual:

```ts
export type TenantRecord = {
    id: string;
    name: string;
    status: "active" | "inactive";
};

export const fetchTenants = (): Promise<Result<TenantRecord[]>> =>
    nativeCommunication<TenantRecord[]>({
        method: "GET",
        path: "/v1/tenants",
    });
```

## Responsabilidades

O service não deve conter estado de interface, renderização, redirecionamento
ou classes visuais. A página, o container ou um hook de aplicação deve
orquestrar o service e controlar os estados de carregamento, vazio, sucesso e
erro.

Componentes visuais recebem dados, estados e callbacks por props e não chamam
services diretamente.

## Checklist

- [ ] O arquivo está no domínio correto.
- [ ] Entradas, respostas e erros possuem tipos explícitos.
- [ ] O transporte usado é `nativeCommunication`.
- [ ] O retorno usa `Result<T>` e o envelope `{ data }`.
- [ ] A autenticação não foi duplicada no service.
- [ ] A página ou container orquestra a chamada.
- [ ] O mock foi mantido compatível, quando aplicável.
- [ ] Estados de negócio possuem campos ou códigos explícitos no contrato da
  API; a UI não interpreta status HTTP como regra de domínio.
- [ ] `npm run lint` e `npm run build` foram executados em `app/`.
