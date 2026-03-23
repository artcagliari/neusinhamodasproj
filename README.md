# Neusinha Modas (Plus Size)

E-commerce front-end premium construído com React 18 + TypeScript estrito + Vite.

## Stack

- React 18 + TypeScript estrito
- Vite
- React Router v6 com lazy loading
- Zustand (carrinho com persistência)
- TanStack Query
- Tailwind CSS
- Headless UI
- Framer Motion
- React Hook Form + Zod
- React Aria
- Lucide React + Heroicons
- MSW para mocks
- React Hot Toast
- React Window (virtualização no Admin)

## Rodar localmente

```bash
npm install
npm run dev
```

## Rotas

- `/` Home
- `/catalogo` Catálogo com filtros, ordenação e infinite scroll
- `/produto/:id` Detalhe de produto
- `/checkout` Checkout validado (requer login cliente)
- `/login-cliente` Login de cliente
- `/cadastro-cliente` Cadastro de cliente
- `/login-admin` Login administrativo
- `/admin` Dashboard com CRUD e reorder (requer role admin)

## Estrutura

- `src/app`
- `src/components/ui`
- `src/features/product`
- `src/features/cart`
- `src/features/checkout`
- `src/features/admin`
- `src/lib`
- `src/mocks`
- `src/styles`
- `src/types`
- `src/assets`

## Observações

- MSW pode ser ligado no desenvolvimento com `VITE_USE_MSW=true`.
- Service Worker básico e manifest estão em `public/`.
- JSON-LD de produto é injetado na página de detalhe.

## Configuracao Supabase

1. No painel do Supabase, copie:
   - `Project URL`
   - `anon public key`
2. Rode o schema completo em `supabase/schema.sql` no SQL Editor.
3. Crie o arquivo `.env` na raiz (use `.env.example` como base):

```bash
VITE_SUPABASE_URL=https://SEU-PROJETO.supabase.co
VITE_SUPABASE_ANON_KEY=SUA_ANON_KEY
VITE_USE_MSW=false
```

4. Rode o projeto:

```sql
```bash
npm run dev
```

Depois, para promover um usuário para admin:

```sql
update public.profiles
set role = 'admin'
where id = 'UUID_DO_USUARIO';
```
