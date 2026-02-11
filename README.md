# C-Ketal - Prontuário Eletrônico

Projeto Next.js com App Router, TypeScript, Tailwind CSS e shadcn/ui.

## Configuração

1. Instale as dependências:
```bash
npm install
```

2. Configure as variáveis de ambiente:
```bash
cp env.example .env.local
```

Edite o arquivo `.env.local` e adicione suas credenciais do Supabase:
- `NEXT_PUBLIC_SUPABASE_URL`: URL do seu projeto Supabase
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`: Chave anônima do Supabase

3. Execute o servidor de desenvolvimento:
```bash
npm run dev
```

## Estrutura

- `/app` - Rotas protegidas que exigem autenticação
- `/login` - Página de login com suporte a senha e magic link
- `/register` - Página de registro
- `/components` - Componentes reutilizáveis
- `/hooks` - Hooks customizados para autenticação e sessão
- `/lib` - Utilitários e configurações

## Autenticação

O projeto usa Supabase para autenticação. As rotas `/app` são protegidas e redirecionam para `/login` se o usuário não estiver autenticado.

### Hooks Disponíveis

#### `useSession()`
Hook para gerenciar a sessão do usuário:
```tsx
import { useSession } from '@/hooks/useSession'

const { user, session, loading, error } = useSession()
```

#### `useAuth()`
Hook para gerenciar autenticação (login e logout):
```tsx
import { useAuth } from '@/hooks/useAuth'

const { loginWithPassword, loginWithMagicLink, logout, loading, error } = useAuth()

// Login com senha
await loginWithPassword(email, password)

// Login com magic link
await loginWithMagicLink(email)

// Logout
await logout()
```

#### `useTeam()`
Hook para gerenciar o team_id atual:
```tsx
import { useTeam } from '@/hooks/useTeam'

const { teamId, setTeamId, loading, error } = useTeam()

// Definir team_id
await setTeamId('team-123')

// Remover team_id
await setTeamId(null)
```

O `team_id` é armazenado em:
- **Cliente**: localStorage (para acesso rápido)
- **Servidor**: Cookie seguro (HttpOnly, Secure) via API route `/api/team`

## Magic Link

O login com magic link está disponível na página de login. O usuário recebe um email com um link que o redireciona para `/auth/callback` após a autenticação.

## Team ID

O `team_id` atual é gerenciado através do hook `useTeam()` e sincronizado entre cliente e servidor. Use a API route `/api/team` para operações no servidor.

## Subir o projeto no GitHub

Repositório: [https://github.com/mateusmativi/ketal](https://github.com/mateusmativi/ketal)

1. **Configure seu nome e e-mail no Git** (se ainda não configurou):
   ```bash
   git config --global user.name "Seu Nome"
   git config --global user.email "seu@email.com"
   ```

2. **Na raiz do projeto** (pasta `c_ketal`), execute:
   ```bash
   git add .
   git commit -m "chore: subir projeto C-Ketal ao repositório ketal"
   git branch -M main
   git remote add origin https://github.com/mateusmativi/ketal.git
   git push -u origin main
   ```
   Se o remote `origin` já existir, use `git remote set-url origin https://github.com/mateusmativi/ketal.git` antes do push.

   Ou execute o script: `.\scripts\push-to-github.ps1`
