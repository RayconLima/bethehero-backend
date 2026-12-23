# Be The Hero - Backend

![Logo Be The Hero](images/logo.svg)

API REST do projeto Be The Hero. Responsável por persistir ONGs e casos, validar entradas e autorizar operações administrativas de cada ONG.

## Objetivos

- Cadastrar ONGs e gerar um ID de acesso.
- Autenticar a ONG pelo ID retornado no cadastro.
- Cadastrar, listar e remover casos.
- Permitir que o frontend consulte os casos da ONG autenticada.
- Disponibilizar casos públicos ao aplicativo mobile com dados da ONG.

## Tecnologias

- Node.js
- Express
- Knex.js
- SQLite para desenvolvimento local e testes
- PostgreSQL e Redis via Docker Compose
- Celebrate/Joi para validação
- Jest e Supertest para testes

## Estrutura

```text
src/
├── app/
│   ├── controllers/       # Regras das operações HTTP
│   ├── database/
│   │   ├── migrations/    # Estrutura das tabelas
│   │   └── connection.js  # Configuração do Knex
│   ├── routes.js          # Rotas REST
│   └── app.js             # Middlewares e configuração do Express
├── utils/                 # Utilitários compartilhados
└── server.js              # Inicialização HTTP
```

## Instalação e execução

### Com Docker (PostgreSQL e Redis)

Requer Docker Engine e Docker Compose:

```bash
cp .env.example .env
docker compose up --build
```

O arquivo `.env.example` contém valores de exemplo para desenvolvimento local; copie-o para `.env` e ajuste as portas ou credenciais se necessário. O `.env` é ignorado pelo Git, portanto não coloque credenciais de produção nele nem o versione.

O Compose inicia a API em `http://localhost:3333`, PostgreSQL na porta `5432` e Redis na porta `6379`. As migrations do PostgreSQL são aplicadas automaticamente antes da API iniciar. Os dados dos dois serviços são persistidos em volumes Docker. As credenciais do exemplo são somente para desenvolvimento local; em produção, use credenciais fortes e não exponha as portas do banco ou do Redis publicamente.

O Redis fica acessível à API pelo endereço `redis://redis:6379` (variável `REDIS_URL`); a aplicação ainda não implementa operações de cache.

Para encerrar os serviços:

```bash
docker compose down
```

Para também apagar os dados persistidos:

```bash
docker compose down -v
```

### Execução local sem Docker

```bash
cd bethehero-backend
npm install
npx knex migrate:latest
npm start
```

A execução local continua usando SQLite. A API inicia em `http://localhost:3333` por padrão. Para usar outra porta:

```bash
PORT=4000 npm start
```

Para executar com recarregamento automático:

```bash
npm run monitor
```

## Testes

```bash
npm test
```

O ambiente de teste usa `src/app/database/test.sqlite`. Antes de cada teste de ONG, o banco é revertido e atualizado pelas migrations. A suíte cobre a criação de ONG e a geração de IDs.

## Modelo de dados

### ONGs

| Campo | Tipo | Observação |
|---|---|---|
| `id` | string | Chave primária, gerada com 8 caracteres |
| `name` | string | Obrigatório |
| `email` | string | Obrigatório e válido |
| `whatsapp` | string | 10 ou 11 caracteres |
| `city` | string | Obrigatório |
| `uf` | string | Dois caracteres |

### Casos

| Campo | Tipo | Observação |
|---|---|---|
| `id` | inteiro | Chave primária incremental |
| `title` | string | Obrigatório |
| `descriptions` | string | Obrigatório |
| `value` | decimal | Obrigatório |
| `ong_id` | string | Referência à ONG proprietária |

## API

| Método | Rota | Finalidade |
|---|---|---|
| `POST` | `/sessions` | Valida o ID da ONG e retorna seu nome |
| `POST` | `/ongs` | Cadastra uma ONG |
| `GET` | `/ongs` | Lista todas as ONGs |
| `GET` | `/profile` | Lista casos da ONG informada no header `Authorization` |
| `GET` | `/incidents?page=N` | Lista casos públicos em páginas de 5 itens |
| `POST` | `/incidents` | Cadastra um caso para a ONG informada no header |
| `DELETE` | `/incidents/:id` | Remove um caso do proprietário informado no header |

### Testando com Insomnia

Importe a coleção [payload_insomnia](docs/payload_insomnia) no Insomnia usando **Import > From File**. Com a API em execução, as requisições usam `http://localhost:3333`.

Comece por `Ongs > Store` para cadastrar uma ONG. Depois, use o ID retornado para substituir os IDs de exemplo nas requisições `login`, `profile` e nas requisições de incidentes que enviam o header `Authorization`.

![Coleção e resposta da API no Insomnia](images/insomnia_rest_api.png)

Exemplo de criação de caso:

```http
POST /incidents
Authorization: ID_DA_ONG
Content-Type: application/json

{
  "title": "Castração de animais",
  "descriptions": "Campanha para castrar animais resgatados.",
  "value": 120.50
}
```

## Decisões técnicas

- CORS está habilitado para consumo pelas aplicações web e mobile.
- SQLite é usado no desenvolvimento local e nos testes para simplificar a instalação.
- O Compose usa PostgreSQL na API e oferece Redis para futura integração.
- O ID da ONG funciona como credencial nesta versão e é enviado pelo header `Authorization`.
- Exclusão de casos verifica se o `Authorization` corresponde ao `ong_id` do caso.
- A listagem pública é paginada em lotes de cinco casos e informa o total pelo header `X-Total-Count`.
- Rotas com Celebrate validam corpo, query, parâmetros e headers; erros retornam HTTP 400 com mensagem específica em `message` e detalhes por segmento em `validation`.
- A API não implementa senha, JWT, expiração de sessão ou controle de roles.

## Deploy

O `Procfile` define o processo web para plataformas PaaS compatíveis. O servidor usa `PORT` quando fornecida pela plataforma e, caso contrário, inicia na porta `3333`:

```bash
npm start
```

Antes de iniciar o serviço, aplique as migrations:

```bash
npx knex migrate:latest
```

O workflow do GitHub Actions executa `npm test` em pushes e pull requests para `develop`; ele não publica uma versão automaticamente. Em staging e produção, configure `DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USER` e `DB_PASSWORD` para apontar a aplicação ao PostgreSQL.
