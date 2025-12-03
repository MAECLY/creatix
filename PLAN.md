# Plan de Implementacion: Deploy, Autenticacion y Perfil

## Resumen
Implementar deploy a Vercel, autenticacion con Supabase (Google + Email/Password) y pagina de perfil de usuario.

---

## Fase 1: Configuracion de Supabase

### 1.1 Crear proyecto en Supabase
- Ir a https://supabase.com y crear nuevo proyecto
- Guardar las credenciales:
  - `NEXT_PUBLIC_SUPABASE_URL`
  - `NEXT_PUBLIC_SUPABASE_ANON_KEY`

### 1.2 Configurar autenticacion
- En Supabase Dashboard > Authentication > Providers:
  - Habilitar **Email** (ya habilitado por defecto)
  - Habilitar **Google OAuth**:
    - Crear credenciales en Google Cloud Console
    - Configurar OAuth consent screen
    - Agregar Client ID y Secret en Supabase

### 1.3 Crear tabla de perfiles
```sql
-- Tabla de perfiles de usuario
create table public.profiles (
  id uuid references auth.users on delete cascade primary key,
  email text,
  full_name text,
  avatar_url text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- RLS (Row Level Security)
alter table public.profiles enable row level security;

-- Politicas
create policy "Usuarios pueden ver su propio perfil"
  on public.profiles for select
  using (auth.uid() = id);

create policy "Usuarios pueden actualizar su propio perfil"
  on public.profiles for update
  using (auth.uid() = id);

-- Trigger para crear perfil automaticamente
create function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, email, full_name, avatar_url)
  values (
    new.id,
    new.email,
    new.raw_user_meta_data->>'full_name',
    new.raw_user_meta_data->>'avatar_url'
  );
  return new;
end;
$$ language plpgsql security definer;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();
```

---

## Fase 2: Integracion con Next.js

### 2.1 Instalar dependencias
```bash
npm install @supabase/supabase-js @supabase/ssr
```

### 2.2 Estructura de archivos a crear
```
src/
├── lib/
│   └── supabase/
│       ├── client.ts       # Cliente para el browser
│       ├── server.ts       # Cliente para server components
│       └── middleware.ts   # Helper para middleware
├── app/
│   ├── auth/
│   │   ├── login/
│   │   │   └── page.tsx    # Pagina de login
│   │   ├── register/
│   │   │   └── page.tsx    # Pagina de registro
│   │   ├── callback/
│   │   │   └── route.ts    # Callback OAuth
│   │   └── logout/
│   │       └── route.ts    # Logout endpoint
│   ├── profile/
│   │   └── page.tsx        # Pagina de perfil
│   └── (protected)/
│       └── layout.tsx      # Layout para rutas protegidas
├── components/
│   ├── auth/
│   │   ├── LoginForm.tsx
│   │   ├── RegisterForm.tsx
│   │   ├── GoogleButton.tsx
│   │   └── AuthProvider.tsx
│   └── profile/
│       ├── ProfileCard.tsx
│       └── ProfileForm.tsx
└── middleware.ts           # Middleware de autenticacion
```

### 2.3 Variables de entorno
```env
# Supabase
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key

# Google OAuth (para referencia)
# Configurar en Supabase Dashboard, no en .env

# YouTube API (existente)
YOUTUBE_API_KEY=your_youtube_api_key
```

---

## Fase 3: Implementacion de Autenticacion

### 3.1 Cliente Supabase (src/lib/supabase/client.ts)
- Crear cliente singleton para uso en browser
- Usar `createBrowserClient` de `@supabase/ssr`

### 3.2 Server Client (src/lib/supabase/server.ts)
- Crear funcion para obtener cliente en server components
- Usar `createServerClient` con cookies

### 3.3 Middleware (src/middleware.ts)
- Interceptar requests
- Refrescar sesion si es necesario
- Redirigir usuarios no autenticados de rutas protegidas
- Redirigir usuarios autenticados de /auth/* a /

### 3.4 Pagina de Login (src/app/auth/login/page.tsx)
- Formulario con email/password
- Boton de Google OAuth
- Link a registro
- Manejo de errores

### 3.5 Pagina de Registro (src/app/auth/register/page.tsx)
- Formulario con email/password/confirmar password
- Opcion de Google OAuth
- Validacion de campos
- Email de confirmacion

### 3.6 Callback OAuth (src/app/auth/callback/route.ts)
- Manejar codigo de autorizacion
- Intercambiar por sesion
- Redirigir a home

---

## Fase 4: Pagina de Perfil

### 4.1 Pagina de Perfil (src/app/profile/page.tsx)
- Mostrar informacion del usuario:
  - Avatar
  - Nombre
  - Email
  - Fecha de registro
- Formulario para editar:
  - Nombre completo
  - Avatar (URL o upload)
- Boton de logout
- Opcion de cambiar password

### 4.2 Componentes de Perfil
- `ProfileCard.tsx`: Muestra info del usuario
- `ProfileForm.tsx`: Formulario de edicion

---

## Fase 5: Proteccion de Rutas

### 5.1 Rutas publicas
- `/` - Home (analisis de YouTube)
- `/auth/login` - Login
- `/auth/register` - Registro

### 5.2 Rutas protegidas
- `/profile` - Perfil de usuario

### 5.3 Middleware de proteccion
- Verificar sesion en cada request
- Redirigir a login si no autenticado
- Redirigir a home si ya autenticado (en paginas de auth)

---

## Fase 6: UI/UX

### 6.1 Header con estado de autenticacion
- Modificar layout para mostrar:
  - Si no autenticado: Botones Login/Register
  - Si autenticado: Avatar + Dropdown (Perfil, Logout)

### 6.2 Estilos consistentes
- Usar el tema oscuro existente (zinc-900, cyan-500)
- Formularios con estilo consistente
- Botones de Google con branding oficial

---

## Fase 7: Deploy a Vercel

### 7.1 Preparacion
- Verificar que el proyecto compila (`npm run build`)
- Asegurar que .env.local no este en git
- Crear .env.example con todas las variables

### 7.2 Configuracion en Vercel
1. Conectar repositorio de GitHub
2. Configurar variables de entorno:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `YOUTUBE_API_KEY`
3. Deploy automatico

### 7.3 Configurar dominio en Supabase
- Agregar URL de Vercel a:
  - Authentication > URL Configuration > Site URL
  - Authentication > URL Configuration > Redirect URLs

### 7.4 Configurar Google OAuth para produccion
- Agregar dominio de Vercel a Authorized redirect URIs en Google Cloud

---

## Orden de Implementacion

1. **Supabase Setup** (~15 min)
   - Crear proyecto
   - Configurar auth providers
   - Crear tabla profiles

2. **Dependencias y estructura base** (~10 min)
   - Instalar paquetes
   - Crear estructura de carpetas
   - Configurar clientes Supabase

3. **Middleware y proteccion** (~15 min)
   - Implementar middleware
   - Configurar rutas protegidas

4. **Paginas de Auth** (~30 min)
   - Login page
   - Register page
   - Callback route
   - Logout route

5. **Pagina de Perfil** (~20 min)
   - Profile page
   - Componentes de perfil

6. **Header con auth state** (~15 min)
   - Modificar layout
   - Agregar dropdown de usuario

7. **Deploy a Vercel** (~10 min)
   - Push a GitHub
   - Configurar Vercel
   - Variables de entorno

---

## Consideraciones Tecnicas

### Supabase SSR
- Next.js 14+ requiere `@supabase/ssr` para manejo correcto de cookies
- Usar `createBrowserClient` en componentes cliente
- Usar `createServerClient` en server components y route handlers

### Seguridad
- RLS habilitado en todas las tablas
- Tokens almacenados en cookies httpOnly
- Refresh token automatico via middleware

### Google OAuth
- Requiere configuracion en Google Cloud Console
- Scopes necesarios: email, profile
- Callback URL: `{SUPABASE_URL}/auth/v1/callback`
