# Task Manager

Aplicação web de gerenciamento de tarefas desenvolvida como desafio técnico, utilizando Next.js 15, TypeScript, tRPC e TanStack Query.

O projeto implementa operações completas de criação, listagem, atualização e exclusão de tarefas, com validação de dados, feedback visual e carregamento infinito.

## Tecnologias

- **Next.js 15** — framework React com App Router e Server Components.
- **TypeScript** — tipagem estática.
- **tRPC** — comunicação tipada entre frontend e backend.
- **TanStack Query** — gerenciamento de cache, consultas e mutations.
- **Zod** — validação dos dados de entrada.
- **Tailwind CSS** — estilização da interface.

## Funcionalidades

- Cadastro de tarefas com título obrigatório e descrição opcional.
- Listagem de tarefas.
- Atualização de tarefas existentes.
- Exclusão de tarefas.
- Validação de dados no frontend e backend.
- Tratamento de erros e feedback visual de sucesso e falha.
- Indicadores de carregamento durante as operações.
- Paginação no backend.
- Infinite scroll com carregamento automático de novas páginas.
- SSR com prefetch e hidratação dos dados utilizando TanStack Query.

## Arquitetura

### Backend e API

O backend utiliza tRPC para disponibilizar as operações de gerenciamento de tarefas.

As procedures são organizadas em um router específico (`taskRouter`), integrado ao router principal da aplicação (`appRouter`).

O armazenamento dos dados é feito em memória, utilizando um array de tarefas. Não é necessário configurar um banco de dados para executar o projeto.

### Comunicação entre frontend e backend

A comunicação é realizada por meio do tRPC, com tipagem compartilhada entre cliente e servidor.

O TanStack Query é utilizado para gerenciar as consultas, mutations, cache e atualização dos dados após as operações.

### Server-Side Rendering (SSR)

A página inicial utiliza um Server Component para antecipar a consulta das tarefas no servidor.

O resultado é armazenado no cache do TanStack Query e transferido ao navegador utilizando `dehydrate` e `HydrationBoundary`.

Dessa forma, o componente cliente recebe os dados iniciais previamente carregados.

### Infinite Scroll

A listagem utiliza paginação no backend, retornando até cinco tarefas por página.

No frontend, o `IntersectionObserver` identifica quando o usuário se aproxima do final da lista e solicita automaticamente a próxima página.

## Estrutura do projeto

```text
src/
├── app/
│   ├── api/
│   │   └── trpc/
│   │       └── [trpc]/
│   │           └── route.ts
│   ├── layout.tsx
│   ├── page.tsx
│   ├── providers.tsx
│   └── task-manager.tsx
├── server/
│   └── api/
│       ├── routers/
│       │   └── task.ts
│       ├── root.ts
│       └── trpc.ts
└── trpc/
    ├── client.ts
    ├── query-client.ts
    └── server.ts
```

## Como executar

### Pré-requisitos

- Node.js 20 ou superior.
- npm.

### Instalação

Clone o repositório:

```bash
git clone https://github.com/sudo-lu/task-manager.git
```

Acesse a pasta:

```bash
cd task-manager
```

Instale as dependências:

```bash
npm install
```

Inicie o servidor de desenvolvimento:

```bash
npm run dev
```

A aplicação estará disponível em:

```text
http://localhost:3000
```

## Verificações

Para executar o ESLint:

```bash
npm run lint
```

Para verificar os tipos TypeScript:

```bash
npx tsc --noEmit
```

Para gerar a versão de produção:

```bash
npm run build
```

## Observações

Os dados das tarefas são armazenados em memória e não possuem persistência em banco de dados.

Consequentemente, os registros são perdidos quando o processo do servidor é reiniciado. Essa abordagem atende ao escopo do desafio técnico, que não exige integração com banco de dados.

---
