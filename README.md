# Burguer System — Full Stack

Aplicação full stack completa com autenticação JWT, sistema de pedidos de hamburgueria, CRUD de usuários e itens, e design responsivo para desktop e mobile.

## Tecnologias

| Camada    | Stack                                      |
|-----------|--------------------------------------------|
| Frontend  | React 18, TypeScript, Tailwind CSS, Vite   |
| Backend   | Node.js, Express, TypeScript, PostgreSQL   |
| Infra     | Docker, Docker Compose, Nginx              |

---

## Como executar

### Pré-requisitos
- [Docker Desktop](https://www.docker.com/products/docker-desktop/) instalado e em execução

### Subir a aplicação completa

```bash
# Clone o repositório
git clone https://github.com/sgpcodes/SISTEMA-FULL-STACK.git
cd SISTEMA-FULL-STACK

# Suba todos os serviços (banco, backend, frontend)
docker-compose up --build
```

Aguarde o build (~2 min na primeira vez) e acesse:

| Serviço  | URL                   | Descrição                   |
|----------|-----------------------|-----------------------------|
| Frontend | http://localhost:5173 | Interface web (Nginx)       |
| Backend  | http://localhost:3001 | API REST (Express)          |
| Banco    | interno               | PostgreSQL (não exposto)    |

> O banco de dados e o usuário admin são criados automaticamente na primeira execução.

---

## Variáveis de ambiente

Copie o arquivo de exemplo e ajuste se necessário:

```bash
cp .env.example .env
```

| Variável        | Descrição                                  | Padrão                                        |
|-----------------|--------------------------------------------|-----------------------------------------------|
| `JWT_SECRET`    | Segredo para assinar tokens JWT            | `meu_jwt_secret_super_seguro_2024`            |
| `DATABASE_URL`  | String de conexão PostgreSQL (dev local)   | `postgresql://admin:password123@localhost/appdb` |
| `VITE_API_URL`  | URL base da API (dev local sem Docker)     | `http://localhost:3001/api`                   |

> No Docker, o frontend acessa a API via proxy Nginx (`/api` → `http://backend:3001`), portanto `VITE_API_URL` não é necessária.

---

## Credenciais padrão

| Campo | Valor           |
|-------|-----------------|
| Email | admin@admin.com |
| Senha | admin123        |

---

## Funcionalidades

### Autenticação
- Login com email e senha — gera token JWT válido por 24h
- Cadastro de nova conta diretamente na tela de login
- Token armazenado em `localStorage` e enviado automaticamente em todas as requisições
- Redirecionamento automático para `/login` em caso de token expirado (401)
- Rotas protegidas — usuário não autenticado é redirecionado ao login

### Páginas

| Rota        | Acesso       | Descrição                                         |
|-------------|--------------|---------------------------------------------------|
| `/login`    | Público      | Login e cadastro de conta                         |
| `/`         | Autenticado  | Dashboard com estatísticas do sistema             |
| `/cardapio` | Autenticado  | Cardápio com fotos, filtros por categoria e carrinho |
| `/pedidos`  | Admin        | Histórico de todos os pedidos                     |
| `/items`    | Admin        | CRUD completo de itens do cardápio                |
| `/users`    | Admin        | CRUD completo de usuários                         |

### Sistema de pedidos (Cardápio)
- Listagem de produtos com fotos, descrição e preço
- Filtro por categoria (Lanches, Acompanhamentos, Bebidas…)
- Carrinho de compras com controle de quantidade
- Bottom sheet no mobile para o carrinho
- Finalização de pedido com mensagem de sucesso

### CRUD de Itens
- Listar, cadastrar, editar e remover itens do cardápio
- Campos: nome, descrição, categoria, preço, quantidade, status (ATIVO/INATIVO)
- Filtro de busca por nome

### CRUD de Usuários (Admin)
- Listar, cadastrar, editar e remover usuários
- Campos: nome, email, senha, papel (USER/ADMIN), ativo
- Não é possível excluir o próprio usuário logado

---

## Estrutura do projeto

```
SISTEMA-FULL-STACK/
├── backend/
│   ├── src/
│   │   ├── config/db.ts          # Conexão com PostgreSQL
│   │   ├── middleware/auth.ts    # Middleware JWT + adminOnly
│   │   ├── migrations.ts         # Criação de tabelas + seed
│   │   ├── routes/
│   │   │   ├── auth.ts           # Login, cadastro, /me
│   │   │   ├── users.ts          # CRUD usuários
│   │   │   ├── items.ts          # CRUD itens
│   │   │   ├── orders.ts         # Pedidos
│   │   │   └── stats.ts          # Dashboard
│   │   └── index.ts              # App Express + listen
│   ├── Dockerfile
│   ├── package.json
│   └── tsconfig.json
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── Header.tsx        # Barra superior + botão mobile
│   │   │   ├── Layout.tsx        # Layout com sidebar responsiva
│   │   │   ├── PrivateRoute.tsx  # Proteção de rotas
│   │   │   └── Sidebar.tsx       # Navegação lateral
│   │   ├── contexts/
│   │   │   └── AuthContext.tsx   # Estado global de autenticação
│   │   ├── pages/
│   │   │   ├── LoginPage.tsx     # Login + cadastro
│   │   │   ├── DashboardPage.tsx # Estatísticas
│   │   │   ├── MenuPage.tsx      # Cardápio + carrinho
│   │   │   ├── OrdersPage.tsx    # Histórico de pedidos
│   │   │   ├── ItemsPage.tsx     # CRUD itens
│   │   │   └── UsersPage.tsx     # CRUD usuários
│   │   └── services/
│   │       └── api.ts            # Axios + interceptors JWT
│   ├── nginx.conf                # Proxy /api → backend
│   ├── Dockerfile
│   └── package.json
├── docker-compose.yml
├── .env.example
└── README.md
```

---

## Portas e comunicação

- **5173** → Frontend (Nginx dentro do container na porta 80)
- **3001** → Backend (API REST Express)
- **5432** → PostgreSQL (rede interna Docker, não exposta ao host)

O frontend comunica com o backend via proxy reverso Nginx:  
`/api/*` → `http://backend:3001/api/*`
