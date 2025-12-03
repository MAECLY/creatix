# YouTube Analytics Dashboard

Dashboard de analisis para canales de YouTube. Permite visualizar estadisticas mensuales, anuales, top videos y mas ingresando solo la URL del canal.

## Caracteristicas

- **Estadisticas Generales**: Total de videos, vistas, duracion promedio, etc.
- **Analisis Mensual**: Graficos de barras y tablas con datos mes a mes
- **Analisis Anual**: Comparativas por ano con graficos interactivos
- **Top Videos**: Rankings por vistas y duracion
- **Lista Completa**: Tabla con todos los videos, ordenable y con busqueda
- **Autenticacion**: Login con Google o Email/Password via Supabase
- **Perfil de Usuario**: Pagina de perfil editable

## Requisitos

- Node.js 18+
- YouTube Data API v3 Key
- Cuenta en Supabase (gratis)

## Configuracion

### 1. Configurar Supabase

1. Crea un proyecto en [Supabase](https://supabase.com)
2. Ve a **Settings > API** y copia:
   - Project URL
   - anon public key
3. Ve a **Authentication > Providers** y habilita:
   - Email (ya habilitado por defecto)
   - Google (requiere credenciales de Google Cloud)
4. Ejecuta el siguiente SQL en **SQL Editor** para crear la tabla de perfiles:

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

create policy "Usuarios pueden insertar su propio perfil"
  on public.profiles for insert
  with check (auth.uid() = id);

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

### 2. Configurar Google OAuth (Opcional)

1. Ve a [Google Cloud Console](https://console.cloud.google.com/)
2. Crea un proyecto o usa uno existente
3. Ve a **APIs & Services > Credentials**
4. Crea **OAuth 2.0 Client ID** (Web application)
5. Agrega redirect URIs:
   - `https://<tu-proyecto>.supabase.co/auth/v1/callback`
   - `http://localhost:3000/auth/callback` (desarrollo)
6. Copia Client ID y Client Secret
7. En Supabase, ve a **Authentication > Providers > Google** y pega las credenciales

### 3. Obtener API Key de YouTube

1. En [Google Cloud Console](https://console.cloud.google.com/)
2. Habilita la **YouTube Data API v3**
3. Ve a **Credentials** y crea una **API Key**

### 4. Configurar Variables de Entorno

```bash
cp .env.example .env.local
```

Edita `.env.local`:

```
YOUTUBE_API_KEY=tu_youtube_api_key
NEXT_PUBLIC_SUPABASE_URL=tu_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=tu_supabase_anon_key
```

### 5. Instalar y Ejecutar

```bash
npm install
npm run dev
```

Abre [http://localhost:3000](http://localhost:3000)

## Deploy a Vercel

### 1. Push a GitHub

```bash
git init
git add .
git commit -m "Initial commit"
git remote add origin https://github.com/tu-usuario/youtube-analytics.git
git push -u origin main
```

### 2. Conectar con Vercel

1. Ve a [Vercel](https://vercel.com)
2. Click en "New Project"
3. Importa tu repositorio de GitHub
4. Configura las variables de entorno:
   - `YOUTUBE_API_KEY`
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
5. Click en "Deploy"

### 3. Configurar Supabase para Produccion

En Supabase Dashboard > Authentication > URL Configuration:
1. **Site URL**: `https://tu-proyecto.vercel.app`
2. **Redirect URLs**: Agrega `https://tu-proyecto.vercel.app/auth/callback`

Si usas Google OAuth, actualiza los redirect URIs en Google Cloud Console.

## Estructura del Proyecto

```
youtube-analytics/
├── src/
│   ├── app/
│   │   ├── api/youtube/route.ts
│   │   ├── auth/
│   │   │   ├── login/
│   │   │   ├── register/
│   │   │   ├── callback/
│   │   │   └── logout/
│   │   ├── profile/
│   │   ├── page.tsx
│   │   └── layout.tsx
│   ├── components/
│   │   ├── Header.tsx
│   │   ├── Charts.tsx
│   │   ├── StatsCard.tsx
│   │   └── ...
│   └── lib/
│       ├── youtube.ts
│       └── supabase/
│           ├── client.ts
│           ├── server.ts
│           └── middleware.ts
├── .env.example
└── README.md
```

## Tecnologias

- **Next.js 16** - Framework React
- **TypeScript** - Tipado estatico
- **Tailwind CSS** - Estilos
- **Recharts** - Graficos
- **date-fns** - Manejo de fechas
- **Supabase** - Autenticacion y base de datos
- **YouTube Data API v3** - Datos de YouTube

## Limites

### YouTube API
- 10,000 unidades por dia (gratis)
- Un canal de 500 videos usa ~130 unidades

### Supabase (Plan Gratis)
- 50,000 usuarios activos mensuales
- 500 MB de base de datos
- Autenticacion ilimitada

## Licencia

MIT
