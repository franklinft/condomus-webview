# Gestão de condomínios

## Objetivo

Permitir que administradores criem e consultem os condomínios do Condomus em uma
tela autenticada, com uma operação simples para o primeiro fluxo
administrativo.

## Escopo do MVP

- Listar condomínios disponíveis para o administrador.
- Criar um condomínio informando nome, CNPJ, host e, opcionalmente, sua
  logomarca.
- Exibir o status e a logomarca de cada condomínio quando informada.
- Restringir a tela a usuários com papel `admin` e permissão global `ALL`.
- Usar os endpoints versionados do backend, com o mock HTTP apenas como
  fallback de desenvolvimento.

## Modelo

```ts
type TenantRecord = {
  id: string;
  name: string;
  cnpj: string;
  host: string;
  logo?: string;
  status: "active" | "inactive";
};
```

O CNPJ é obrigatório, validado e armazenado normalizado somente com dígitos.
O host completo é informado no cadastro, deve ser válido e único, e não pode
ser alterado implicitamente após a criação. O frontend pode sugerir um host
derivado do nome, mas o valor enviado deve ser confirmado pelo administrador.
Uma colisão de CNPJ ou host deve ser rejeitada pelo backend.

Administradores podem atualizar o status por `PUT /v1/tenants/status`,
enviando `tenantId` no header e `{ "active": boolean }` no corpo. As relações
e identificadores técnicos continuam usando `tenant` para compatibilidade com
o backend.

O perfil autenticado possui uma `role` para identificar o tipo de usuário e
uma lista de `permissions` para as capacidades de interface. O frontend
normaliza `role` e cada permissão removendo espaços e convertendo para
minúsculas, preservando a compatibilidade com o mock e com respostas do
backend que usem outra capitalização. O
usuário `admin` é um administrador master da plataforma: ele gerencia tenants
e não deve acessar os fluxos operacionais de moradores ou portaria. O frontend
usa esses dados somente para regras de tela; a autorização definitiva deve ser
feita pelo backend.

O acesso administrativo exige simultaneamente a `role` normalizada `admin` e a
permissão global normalizada `all`. Essa combinação libera a administração
global sem exigir permissões específicas de tenants. Perfis que não são administradores continuam
submetidos às permissões granulares correspondentes; a permissão `all` não
eleva um perfil não administrativo.

Credenciais administrativas do mock:

- E-mail: `admin@condomus.com`
- Senha: `123456`
- Papel: `admin`
- Permissões: `ALL`

## Critérios de aceite

- [x] Administrador autenticado consegue abrir a tela de condomínios.
- [x] O administrador master é direcionado para condomínios após o login e não vê
  visitantes, encomendas, convites ou leitura de QR Code.
- [x] A leitura da sessão durante a hidratação não redireciona um administrador
  autenticado para o login antes de verificar o `localStorage`.
- [x] Usuário sem papel `admin` ou sem permissão global `ALL` vê uma mensagem
  de acesso negado, com explicação do motivo e ações para voltar ao início ou
  encerrar a sessão.
- [x] O estado de acesso negado segue o alinhamento, as margens e o
  posicionamento vertical da tela de erro global.
- [x] O estado de acesso negado ocupa a altura visível sem gerar rolagem
  vertical.
- [x] A lista exibe nome, logomarca quando informada e status dos condomínios.
- [x] O administrador consegue criar um condomínio informando nome, CNPJ e host.
- [x] O administrador consegue anexar uma logomarca em PNG, JPEG ou WebP de até
  5 MB na criação do condomínio.
- [x] O administrador consegue ativar ou inativar um condomínio pela lista,
  visualizando carregamento e erro da operação.
- [x] A tela exibe estados de carregamento, vazio, sucesso e erro.
- [x] A tela é responsiva e usa cards principais com `w-full` somente quando
  necessário.

## Contrato do backend

As operações usam a base configurada em `NEXT_PUBLIC_API_URL` e as relações
`/v1/tenants`. O cliente envia `Authorization: Bearer <accessToken>` por meio
do transporte compartilhado, renova a sessão quando necessário e repete uma
única vez a requisição após uma resposta `401`.

### Listar condomínios

`GET /v1/tenants`

Resposta de sucesso:

```json
{
  "success": true,
  "data": [
    { "id": "tenant-1", "name": "Residencial Milano", "status": "active" }
  ]
}
```

O backend também pode retornar a lista diretamente, sem envelope:

```json
[
  { "id": "tenant-1", "name": "Residencial Milano", "status": "active" }
]
```

O service deve aceitar os dois formatos para manter compatibilidade entre a
API real e os contratos mockados.

Quando a API não informar o status do condomínio, o frontend deve tratá-lo como
ativo para não exibir falsamente o ícone de inatividade.

### Acesso de condomínio inativo

Se o perfil obtido em `GET /v1/auth/profile` retornar `tenantActive: false`, o
frontend não deve carregar o perfil operacional nem salvar a sessão. Deve direcionar o usuário para
`/ineligible`, explicando que o condomínio está inativo e oferecendo retorno ao
login e contato com a administração.

### Criar condomínio

`POST /v1/tenants`

Request:

```json
{
  "name": "Residencial Milano 1",
  "cnpj": "12345678000190",
  "host": "milano1.condommus.com.br",
  "logo": "data:image/jpeg;base64,..."
}
```

A resposta usa o mesmo envelope e retorna o tenant criado em `data`.
O backend retorna `id`, `name`, `cnpj`, `host` e `active`.

Respostas inválidas, `success: false`, `data: null` e erros HTTP são expostos à
orquestração da página para renderizar o estado de erro sem ocultar a falha.

### Atualizar status do condomínio

`PUT /v1/tenants/status`

Header obrigatório:

```text
tenantId: tenant-1
```

Request:

```json
{
  "active": false
}
```

A resposta retorna o tenant atualizado em `data` ou diretamente, contendo o
status normalizado para a apresentação. O botão da lista deve permanecer
desabilitado para o tenant em atualização. Falhas devem ser exibidas na tela
sem alterar localmente o status até que a listagem seja atualizada com sucesso.

## Contratos mock

- `GET /v1/tenants`
- `POST /v1/tenants`
- `PUT /v1/tenants/status`
- `POST /v1/auth/token`
- `POST /v1/auth/refresh`
- `GET /v1/tenants/{tenantId}/users/{personId}`

O mock deve manter os registros em memória durante a execução.

## Rota

A tela administrativa fica disponível em `/admin/tenants`, separada das rotas
operacionais do morador e da portaria.

## Instalação como aplicativo

O frontend publicado deve ser instalável como PWA em navegadores compatíveis,
permitindo que o usuário acesse o Condomus pela tela inicial sem redigitar o
domínio após a instalação.

- O manifest deve definir nome, ícone, escopo `/`, `start_url` `/login/`,
  `display: standalone` e as cores oficiais.
- O service worker deve ser registrado somente em produção e não pode
  armazenar respostas de autenticação, APIs ou dados pessoais.
- A instalação depende de acesso HTTPS pelo domínio CloudFront ou domínio
  customizado. A instalação inicial continua sendo iniciada pelo navegador
  por “Instalar aplicativo” ou “Adicionar à Tela de Início”.
- A rota pública `/install` deve ser compartilhável como link de instalação,
  exibindo o botão nativo de instalação quando o navegador oferecer esse
  recurso.
- Em navegadores sem o prompt nativo, a rota deve exibir instruções para
  adicionar o PWA à tela inicial, incluindo o fluxo do iPhone.

Critérios de aceite:

- [x] O build gera `manifest.webmanifest`, `sw.js` e os ícones PNG nos tamanhos
  192x192 e 512x512.
- [x] O manifest aponta para `/login/` e usa `display: standalone`.
- [x] O service worker não intercepta chamadas para origens externas nem
  persiste dados autenticados.
- [x] A rota `/install` permite instalar o PWA pelo prompt nativo quando
  disponível e mostra instruções alternativas nos demais navegadores.
