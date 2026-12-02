# Campus Events API

> API REST para gerenciamento de eventos acadêmicos e inscrições de participantes, desenvolvida com Node.js, Express, TypeScript e PostgreSQL.

[![CI](https://github.com/vitoravalmeida/campus-events-api-trabalho-ciencia-computacao/actions/workflows/ci.yml/badge.svg)](https://github.com/vitoravalmeida/campus-events-api-trabalho-ciencia-computacao/actions/workflows/ci.yml)

**Repositório:** https://github.com/vitoravalmeida/campus-events-api-trabalho-ciencia-computacao  
**Ambiente publicado:** https://campus-events-api-trabalho-ciencia-computacao-production.up.railway.app  
**Health check:** https://campus-events-api-trabalho-ciencia-computacao-production.up.railway.app/health

## 1. Objetivo e contexto

O **Campus Events API** é um projeto integrador voltado ao gerenciamento de eventos em um campus educacional, como palestras, workshops e feiras. A API permite cadastrar e consultar eventos, alterar suas informações, excluir eventos e controlar inscrições de participantes.

O sistema foi desenvolvido a partir de um template de API Node.js/Express, posteriormente adaptado ao domínio de eventos. Além das funcionalidades de negócio, o trabalho contempla persistência em banco relacional, testes automatizados, integração contínua, Docker, GitHub e publicação em nuvem.

## 2. Funcionalidades implementadas

### Eventos

- Cadastrar eventos com título, descrição, data e horário, local e capacidade.
- Listar os eventos cadastrados.
- Consultar um evento pelo identificador.
- Atualizar os dados de um evento.
- Excluir um evento.

### Inscrições

- Inscrever participantes em um evento, informando nome e e-mail.
- Listar os participantes inscritos em um evento.
- Cancelar uma inscrição.
- Impedir inscrição em eventos inexistentes.
- Impedir inscrições além da capacidade máxima.
- Impedir inscrições duplicadas para o mesmo e-mail e evento.
- Excluir inscrições vinculadas quando um evento é removido.

A capacidade é conferida durante uma transação SQL com bloqueio da linha do evento (`SELECT ... FOR UPDATE`), reduzindo o risco de exceder as vagas em inscrições simultâneas. A duplicidade também é protegida por uma restrição `UNIQUE` no PostgreSQL.

As rotas `/people` permanecem no projeto como exemplos herdados do template e não integram o domínio principal.

## 3. Tecnologias utilizadas

| Tecnologia | Aplicação |
| --- | --- |
| Node.js | Ambiente de execução da API |
| Express | Servidor HTTP e definição de rotas |
| TypeScript | Linguagem de implementação |
| PostgreSQL 17 | Persistência relacional de dados |
| `pg` | Consultas SQL e pool de conexões |
| Zod | Validação dos dados de entrada e da configuração |
| node-pg-migrate | Versionamento e execução de migrations |
| Vitest | Execução de testes automatizados |
| Supertest | Testes de integração dos endpoints HTTP |
| ESLint e Prettier | Qualidade e padronização do código |
| Pino e pino-http | Registro de logs e requisições |
| Docker e Docker Compose | Ambientes locais de desenvolvimento e teste |
| GitHub Actions | Pipeline de integração contínua |
| GitHub | Versionamento, Issues, branches e Pull Requests |
| Railway | Hospedagem da API e PostgreSQL em produção |

O projeto usa Node.js 22 no Dockerfile e executa verificações de CI com Node.js 20 e 22.

## 4. Arquitetura e componentes

A API segue uma separação simples de responsabilidades:

```text
Cliente HTTP (Postman, navegador ou outro consumidor)
                       |
                       v
                 src/routes/
            Endpoints e métodos HTTP
                       |
                       v
              src/controllers/
      Validação Zod e respostas HTTP
                       |
                       v
            src/database/queries.ts
           Regras e consultas SQL
                       |
                       v
                    PostgreSQL
```

Estrutura principal:

```text
.
├── .github/
│   ├── workflows/
│   │   ├── ci.yml
│   │   └── lint.yml
│   └── dependabot.yml
├── migrations/
│   ├── 1681229663482_create-tables.sql
│   ├── 1796168000000_create-events.sql
│   └── 1796170000000_create-registrations.sql
├── src/
│   ├── controllers/
│   │   ├── events.ts
│   │   └── registrations.ts
│   ├── database/
│   │   ├── migrate.ts
│   │   ├── pool.ts
│   │   ├── queries.ts
│   │   └── types.ts
│   ├── errors/
│   ├── middleware/
│   ├── routes/
│   │   ├── events.ts
│   │   ├── registrations.ts
│   │   └── events-registrations.test.ts
│   ├── app.ts
│   ├── config.ts
│   └── index.ts
├── docker-compose.yml
├── Dockerfile
├── package.json
└── README.md
```

Também existem arquivos do template para as rotas `/people` e `/health`, bem como testes adicionais em `src/routes/` e `src/database/`.

**Responsabilidades:**

- `src/app.ts`: cria a aplicação Express e registra as rotas e os middlewares.
- `src/routes/`: associa os caminhos HTTP aos controllers.
- `src/controllers/`: valida parâmetros e corpo das requisições e produz respostas HTTP.
- `src/database/types.ts`: contém schemas de entrada e tipos dos registros.
- `src/database/queries.ts`: executa o acesso ao banco e as transações, incluindo regras de inscrições.
- `src/database/migrate.ts`: aplica e reverte migrations.
- `src/middleware/`: gerencia logs, erros e rotas inexistentes.
- `src/config.ts`: carrega e valida as variáveis de ambiente.

O projeto **não utiliza ORM**; o acesso ao PostgreSQL é realizado com SQL parametrizado por meio do pacote `pg`.

## 5. Requisitos para execução local

- Node.js 22 recomendado.
- npm.
- Docker e Docker Compose.
- Git para clonar o repositório.

## 6. Configuração e execução local

1. Clone o repositório:

   ```bash
   git clone https://github.com/vitoravalmeida/campus-events-api-trabalho-ciencia-computacao.git
   cd campus-events-api-trabalho-ciencia-computacao
   ```

2. Crie o arquivo `.env` com base no exemplo. No PowerShell do Windows:

   ```powershell
   Copy-Item .env.example .env
   ```

   Em sistemas Unix:

   ```bash
   cp .env.example .env
   ```

3. Instale as dependências:

   ```bash
   npm ci
   ```

4. Inicie os bancos locais:

   ```bash
   npm run db:up
   ```

5. Inicie a API:

   ```bash
   npm run dev
   ```

6. Teste o funcionamento:

   ```text
   http://localhost:3001/health
   http://localhost:3001/health/deep
   http://localhost:3001/events
   ```

O arquivo `src/index.ts` aplica as migrations pendentes ao iniciar a API. Em um ambiente recém-criado, são criadas as tabelas `people`, `events` e `registrations`.

Para parar os serviços locais:

```bash
npm run db:down
```

### Scripts npm

| Comando | Descrição |
| --- | --- |
| `npm run dev` | Inicia o servidor com recarregamento para desenvolvimento |
| `npm run build` | Compila TypeScript para `dist/` |
| `npm start` | Executa a aplicação compilada |
| `npm run lint` | Verifica padrões de código, sem permitir avisos |
| `npm run lint:fix` | Aplica correções automáticas de lint |
| `npm test -- --run` | Executa a suíte de testes uma vez |
| `npm run db:up` | Inicia os bancos locais em containers |
| `npm run db:down` | Encerra os containers do Compose |

Para testar o modo compilado localmente, use `npm run build` seguido de `npm start`.

## 7. Variáveis de ambiente

O arquivo `.env.example` define os valores usados no desenvolvimento local:

```dotenv
PORT="3001"
DATABASE_URL="postgres://api:password@localhost:4329/api_dev"

TEST_PORT="3002"
TEST_DATABASE_URL="postgres://api:password@localhost:4328/api_test"
```

| Variável | Finalidade |
| --- | --- |
| `PORT` | Porta HTTP utilizada pela aplicação |
| `DATABASE_URL` | String de conexão com o banco da API |
| `TEST_PORT` | Porta definida para o contexto de testes |
| `TEST_DATABASE_URL` | String de conexão com o banco exclusivo de testes |
| `NODE_ENV` | Identifica o ambiente de execução, por exemplo `production` |

`PORT` e `DATABASE_URL` são validadas na inicialização com Zod. A aplicação não inicia se sua configuração obrigatória for inválida.

As credenciais do `.env.example` são destinadas exclusivamente ao desenvolvimento local. **Não versione o arquivo `.env` com segredos reais.**

## 8. Banco de dados e migrations

O `docker-compose.yml` configura duas instâncias de PostgreSQL 17:

| Serviço | Banco | Porta local |
| --- | --- | --- |
| `postgres-dev` | `api_dev` | `4329` |
| `postgres-test` | `api_test` | `4328` |

A API usa migrations SQL versionadas na pasta `migrations/`.

### Tabelas principais

**`events`**

| Coluna | Finalidade |
| --- | --- |
| `id` | Identificador do evento |
| `title` | Título |
| `description` | Descrição |
| `date` | Data e horário |
| `location` | Local |
| `capacity` | Limite de participantes |
| `created_at` | Data de cadastro |

**`registrations`**

| Coluna | Finalidade |
| --- | --- |
| `id` | Identificador da inscrição |
| `event_id` | Referência ao evento |
| `participant_name` | Nome do participante |
| `participant_email` | E-mail do participante |
| `created_at` | Data da inscrição |

`registrations.event_id` referencia `events.id`. A tabela também define unicidade para o par `(event_id, participant_email)` e exclusão em cascata com o evento.

A tabela `people` é mantida como parte do template original.

## 9. Endpoints disponíveis

### Verificação de saúde

| Método | Endpoint | Descrição |
| --- | --- | --- |
| GET | `/health` | Verifica se a API está respondendo |
| GET | `/health/deep` | Verifica a API e a conexão com o PostgreSQL |

### Eventos

| Método | Endpoint | Descrição | Sucesso |
| --- | --- | --- | --- |
| POST | `/events` | Cria um evento | 201 |
| GET | `/events` | Lista eventos | 200 |
| GET | `/events/:id` | Consulta evento por ID | 200 |
| PUT | `/events/:id` | Atualiza um evento | 200 |
| DELETE | `/events/:id` | Remove um evento | 204 |

Exemplo de corpo para `POST /events` e `PUT /events/:id`:

```json
{
  "title": "Workshop de Inteligência Artificial",
  "description": "Introdução à inteligência artificial",
  "date": "2026-12-15T14:00:00-03:00",
  "location": "Auditório do campus",
  "capacity": 50
}
```

Os endpoints retornam os registros do banco. A criação inclui o identificador gerado e a data de cadastro.

### Inscrições

| Método | Endpoint | Descrição | Sucesso |
| --- | --- | --- | --- |
| POST | `/events/:id/registrations` | Inscreve participante em evento | 201 |
| GET | `/events/:id/registrations` | Lista inscrições do evento | 200 |
| DELETE | `/registrations/:id` | Cancela uma inscrição | 204 |

Exemplo de corpo para `POST /events/:id/registrations`:

```json
{
  "participant_name": "João Silva",
  "participant_email": "joao@email.com"
}
```

O e-mail é validado e normalizado em letras minúsculas pelo schema Zod.

### Rotas herdadas do template

| Método | Endpoint | Descrição |
| --- | --- | --- |
| GET | `/people` | Lista registros de exemplo |
| POST | `/people` | Cria registro de exemplo |

### Respostas de erro

| Código | Exemplo de situação |
| --- | --- |
| 400 | Dados inválidos, incluindo e-mail malformado ou capacidade negativa |
| 404 | Evento, inscrição ou rota inexistente |
| 409 | Inscrição duplicada ou evento sem vagas |
| 500 | Falha interna não tratada |
| 503 | Falha na verificação de saúde do banco |

Exemplo de erro de inscrição duplicada:

```json
{
  "status": 409,
  "message": "Participant already registered",
  "name": "HttpError"
}
```

As mensagens HTTP geradas pelo código estão em inglês.

## 10. Testes e validação

Os testes automatizados utilizam **Vitest** e **Supertest**, com um PostgreSQL separado do ambiente de desenvolvimento.

A suíte cobre:

- Health checks e exemplos do template.
- Operações de acesso ao banco.
- Criação, consulta, listagem, atualização e exclusão de eventos.
- Rejeição de eventos inválidos e inexistentes.
- Cadastro, listagem e cancelamento de inscrições.
- Rejeição de e-mail inválido.
- Prevenção de inscrições duplicadas.
- Controle de capacidade e rejeição de inscrições em eventos lotados.
- Tentativa de inscrição em evento inexistente.

### Como executar

Com os containers disponíveis:

```bash
npm run db:up
npm test -- --run
```

Na validação local da entrega foram aprovados **27 testes distribuídos em 4 arquivos de teste**.

Os testes aplicam as migrations necessárias e limpam os dados de teste entre cenários. O `vitest.config.mts` limita a execução paralela dos arquivos para evitar conflitos no uso compartilhado do banco de testes.

Também podem ser executadas:

```bash
npm run lint
npm run build
npm audit --audit-level=high
```

**Nota:** o total de testes aprovados não representa, por si só, uma porcentagem de cobertura de código. A medição formal de cobertura pode ser acrescentada como evolução futura.

## 11. Pipeline de integração contínua

A integração contínua utiliza os workflows em `.github/workflows/`:

**`ci.yml`**

- Executa em push para a branch `main`, em Pull Requests e por disparo manual ou reutilização do workflow.
- Configura Node.js 20 e 22.
- Instala dependências com `npm ci`.
- Executa auditoria de segurança com `npm audit --audit-level=high`.
- Compila a aplicação com `npm run build`.
- Executa testes com PostgreSQL 17 em um serviço de container do GitHub Actions.

**`lint.yml`**

- Executa em push para `main` e em Pull Requests, além de permitir execução manual ou reutilização.
- Configura Node.js 22.
- Instala as dependências com `npm ci`.
- Executa `npm run lint`.

Os workflows utilizam Actions reutilizáveis referenciadas por `uses:`, incluindo `actions/checkout@v4` e `actions/setup-node@v4`. O Dependabot está configurado no repositório para auxiliar na manutenção das dependências.

As etapas de build, testes, auditoria e lint contribuem para identificar problemas antes da integração de alterações na branch principal.

## 12. Publicação no Railway

A aplicação está publicada no **Railway**, com dois serviços no mesmo projeto:

1. Serviço da API Express, vinculado ao repositório GitHub e à branch `main`.
2. Serviço PostgreSQL para persistência em produção.

**URL pública:**

https://campus-events-api-trabalho-ciencia-computacao-production.up.railway.app

### Endpoints para validar o ambiente publicado

- [Health check](https://campus-events-api-trabalho-ciencia-computacao-production.up.railway.app/health)
- [Health check com banco](https://campus-events-api-trabalho-ciencia-computacao-production.up.railway.app/health/deep)
- [Listagem de eventos](https://campus-events-api-trabalho-ciencia-computacao-production.up.railway.app/events)

Os três endpoints foram verificados após a implantação. Uma lista de eventos vazia (`[]`) é uma resposta válida quando o banco de produção ainda não contém eventos.

### Configuração de produção

O Railway utiliza variáveis de ambiente no serviço da API:

```text
DATABASE_URL = referência à DATABASE_URL do serviço PostgreSQL
NODE_ENV     = production
PORT         = porta configurada pelo ambiente de execução
```

O valor real de `DATABASE_URL` contém credenciais e não deve ser exposto no README nem nos commits.

O repositório contém um `Dockerfile` multi-stage que realiza o build do TypeScript e executa o código compilado com `npm start`. Na inicialização, `src/index.ts` aplica migrations pendentes antes de disponibilizar o servidor.

Para verificar uma publicação, consulte os logs de implantação no Railway e execute os endpoints de health check. Um deployment concluído sem erros e um `/health/deep` saudável indicam que a aplicação está respondendo e consegue acessar o banco.

## 13. Organização do desenvolvimento colaborativo

O trabalho utilizou recursos do GitHub para organizar e registrar sua evolução:

- **Issues:** descrição de funcionalidades, melhorias e critérios de aceite.
- **Branches:** isolamento de alterações para cada atividade.
- **Commits:** registro incremental das mudanças.
- **Pull Requests:** revisão e integração na `main`.
- **Code Review e verificações de CI:** avaliação das alterações antes de sua integração.

Algumas entregas relevantes:

| Issue | Entrega |
| --- | --- |
| [#4](https://github.com/vitoravalmeida/campus-events-api-trabalho-ciencia-computacao/issues/4) | Documentação inicial do repositório |
| [#5](https://github.com/vitoravalmeida/campus-events-api-trabalho-ciencia-computacao/issues/5) | CRUD de eventos |
| [#6](https://github.com/vitoravalmeida/campus-events-api-trabalho-ciencia-computacao/issues/6) | Inscrições de participantes |
| [#1](https://github.com/vitoravalmeida/campus-events-api-trabalho-ciencia-computacao/issues/1) | Testes de integração de eventos e inscrições |

As melhorias de auditoria e validação de ambiente também foram trabalhadas em Pull Requests. O histórico do repositório permite consultar alterações, revisões e eventuais reversões.

### Padrões de branches e commits

Branches seguem nomes descritivos, como:

```text
feat/events-crud
feat/event-registrations
test/events-registrations-coverage
docs/readme-final
```

Os commits seguem a convenção **Conventional Commits**, por exemplo:

```text
feat(events): implementa CRUD de eventos
feat(registrations): implementa inscricoes em eventos
test: adiciona testes de eventos e inscricoes
docs: atualiza documentacao final
```

Para contribuir, crie uma branch, implemente a alteração, execute as verificações locais, envie os commits e abra um PR direcionado à `main`.

## 14. Principais decisões técnicas

- **Express e TypeScript:** manutenção de uma API REST simples, com tipagem e rotas organizadas por responsabilidade.
- **SQL com `pg`:** acesso direto ao PostgreSQL, sem ORM, preservando o padrão do template.
- **Zod:** centralização das validações de entrada e da configuração do ambiente.
- **Migrations SQL:** estrutura do banco versionada junto ao código.
- **Transações no cadastro de inscrições:** consistência na checagem de vagas, mesmo diante de requisições simultâneas.
- **Restrição `UNIQUE`:** garantia de não duplicidade também no nível do banco.
- **Banco exclusivo de testes:** isolamento dos dados usados pela suíte automatizada.
- **Docker e Railway:** ambientes reproduzíveis localmente e publicação da API em nuvem.

## 15. Dificuldades encontradas e soluções

| Dificuldade | Solução adotada |
| --- | --- |
| Migration de eventos não reconhecida na ordem correta | Ajuste do identificador da migration para manter a ordem de execução |
| Rotas inicialmente não reconhecidas pelo Express | Registro correto das rotas antes dos middlewares de erro |
| Incompatibilidade entre tipo de entrada e retorno do PostgreSQL | Separação dos tipos `Event` e `EventRecord` |
| Avisos do ESLint/Prettier bloqueando a pipeline | Correção de formatação e validação local antes do PR |
| Dependências vulneráveis detectadas pelo `npm audit` | Atualização de dependências e nova execução do lint, build e testes |
| Vitest executando arquivos compilados de `dist/` | Restrição dos testes aos arquivos `src/**/*.test.ts` |
| Conflitos entre migrations executadas em paralelo | Execução sequencial dos arquivos de teste |
| Configuração do banco no ambiente publicado | Uso de referência interna ao serviço PostgreSQL do Railway |
| Necessidade de disponibilizar a API publicamente | Implantação da API e geração de um domínio no Railway |

Esses ajustes fazem parte da evolução técnica e do processo de diagnóstico de falhas durante o semestre.

## 16. Limitações e possibilidades de evolução

O projeto atende ao escopo central de eventos e inscrições, mas ainda apresenta limitações:

- Não possui autenticação e autorização para restringir a criação, atualização e exclusão de eventos.
- Não possui interface web própria; a API pode ser consumida por clientes HTTP.
- Ainda mantém as rotas `/people` do template.
- As regras de negócio e o acesso ao banco estão concentrados em `queries.ts`; a extração de uma camada de serviços pode melhorar a manutenção e os testes unitários.
- A alteração da capacidade de um evento não impede, atualmente, que ela seja reduzida para menos do que o número de inscrições já existentes.
- Não há paginação ou filtros de busca nos endpoints de listagem.
- A cobertura percentual de testes ainda não foi documentada.

Como evoluções futuras, destacam-se autenticação, interface web, paginação, controle de acesso, refatoração da camada de serviços e ampliação da suíte de testes.

## 17. Considerações finais

O desenvolvimento do Campus Events API permitiu aplicar conceitos de desenvolvimento backend, bancos de dados, validação de entradas, integração contínua, testes automatizados, Docker, deploy e colaboração via GitHub.

A versão final reúne funcionalidades de gerenciamento de eventos e inscrições, regras de negócio essenciais, testes de integração e um ambiente publicado, possibilitando demonstrar tanto o funcionamento da aplicação quanto a evolução das práticas técnicas adotadas ao longo da disciplina.
