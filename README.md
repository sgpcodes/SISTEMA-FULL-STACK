# Sistema de Gestão — Full Stack

Aplicação full stack com autenticação JWT, gerenciamento de usuários e itens.

## Tecnologias

- **Backend**: Node.js, Express, TypeScript, PostgreSQL
- **Frontend**: React, TypeScript, Tailwind CSS, Vite
- **Infra**: Docker, Docker Compose, Nginx

## Como executar com Docker

```bash
# Clone o repositório
git clone <url-do-repositorio>
cd PROVA_FULL_STACK

# Suba todos os serviços
docker-compose up --build
```

Aguarde o build e acesse:

| Serviço   | URL                    |
|-----------|------------------------|
| Frontend  | http://localhost:5173  |
| Backend   | http://localhost:3001  |

## Credenciais padrão

| Campo | Valor           |
|-------|-----------------|
| Email | admin@admin.com |
| Senha | admin123        |

> O usuário admin é criado automaticamente na primeira execução.

## Variáveis de ambiente

Copie `.env.example` para `.env` e ajuste se necessário:

```bash
cp .env.example .env
```

## Funcionalidades

- Login com JWT (token válido por 24h)
- Rotas protegidas — redireciona para login se não autenticado
- **Dashboard** com estatísticas reais do banco
- **Itens**: listar, cadastrar, editar e remover (todos os usuários)
- **Usuários**: listar, cadastrar, editar e remover (somente ADMIN)
- Responsivo para desktop e mobile
- Mensagens de sucesso e erro em todas as operações

## Estrutura do projeto

```
PROVA_FULL_STACK/
├── backend/          # API Express + TypeScript
│   ├── src/index.ts  # Rotas, middleware JWT e migrations
│   └── Dockerfile
├── frontend/         # React + Tailwind CSS
│   ├── src/
│   │   ├── contexts/ # AuthContext (JWT)
│   │   ├── pages/    # Login, Dashboard, Itens, Usuários
│   │   ├── components/ # Layout, Sidebar, Header, PrivateRoute
│   │   └── services/ # API client com interceptor JWT
│   ├── nginx.conf    # Proxy /api → backend
│   └── Dockerfile
├── docker-compose.yml
└── .env.example
```

## Portas utilizadas

- `5173` → Frontend (Nginx dentro do container na porta 80)
- `3001` → Backend (API REST)
- `5432` → PostgreSQL (interno ao Docker, não exposto)
