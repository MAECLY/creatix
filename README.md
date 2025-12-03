# YouTube Analytics Profiles

Dashboard de análisis para canales de YouTube con sistema premium, internacionalización y cumplimiento de privacidad.

*YouTube channel analytics dashboard with premium tiers, i18n support, and privacy compliance.*

![Next.js](https://img.shields.io/badge/Next.js-16-black?logo=next.js)
![TypeScript](https://img.shields.io/badge/TypeScript-5-blue?logo=typescript)
![Tailwind CSS](https://img.shields.io/badge/Tailwind-4-38bdf8?logo=tailwindcss)
![Supabase](https://img.shields.io/badge/Supabase-PostgreSQL-3ecf8e?logo=supabase)

---

## Características

### Analytics
- Estadísticas completas: videos, vistas, duración, promedios
- Análisis mensual y anual con gráficos interactivos
- Top videos por vistas y duración
- Tabla completa con búsqueda y ordenamiento
- Exportación a CSV y PDF

### Sistema Premium (Ko-fi)
| Tier | Precio | Análisis/día | Comparar | Exportar | Ads |
|------|--------|--------------|----------|----------|-----|
| Free | $0 | 5 | - | - | Sí |
| Supporter | $3+ | 25 | 2 canales | - | Sí |
| Pro | $10+ | Ilimitado | 5 canales | CSV | No |
| VIP | $25+ | Ilimitado | 5 canales | CSV + PDF | No |

### Autenticación
- Email/Password con verificación
- Google OAuth 2.0
- Perfiles editables
- Email secundario para vincular donaciones

### Internacionalización
- Español (default) e Inglés
- Rutas localizadas: `/es/`, `/en/`
- 664 claves de traducción

### Privacidad (GDPR, CCPA, PIPEDA)
- Banner de cookies con opciones granulares
- Anonimización de IPs después de 30 días
- Link "Do Not Sell" para CCPA
- Políticas de privacidad, términos y cookies

---

## Tech Stack

| Categoría | Tecnología |
|-----------|------------|
| Framework | Next.js 16 (App Router + Turbopack) |
| Lenguaje | TypeScript (strict) |
| Estilos | Tailwind CSS 4 |
| Auth & DB | Supabase (PostgreSQL) |
| Gráficos | Recharts |
| i18n | next-intl |
| Animaciones | Framer Motion |
| Email | Resend |
| Exportación | jsPDF, PapaParse |
| Iconos | Lucide React |

---

## Requisitos

- Node.js 18+
- YouTube Data API v3 Key
- Cuenta en Supabase

---

## Instalación

```bash
# Clonar repositorio
git clone https://github.com/tu-usuario/youtube-analytics-profiles.git
cd youtube-analytics-profiles

# Instalar dependencias
npm install

# Configurar variables de entorno
cp .env.example .env.local

# Ejecutar migraciones en Supabase SQL Editor
# (ver archivos en supabase/migrations/)

# Iniciar desarrollo
npm run dev
```

---

## Variables de Entorno

| Variable | Requerida | Descripción |
|----------|-----------|-------------|
| `YOUTUBE_API_KEY` | Sí | YouTube Data API v3 key |
| `NEXT_PUBLIC_SUPABASE_URL` | Sí | URL del proyecto Supabase |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Sí | Clave anónima de Supabase |
| `SUPABASE_SERVICE_ROLE_KEY` | Sí | Clave de servicio (admin) |
| `KOFI_VERIFICATION_TOKEN` | No | Token de verificación Ko-fi |
| `RESEND_API_KEY` | No | API key de Resend |
| `RESEND_FROM_EMAIL` | No | Email remitente |

---

## Base de Datos

Las migraciones SQL están en `supabase/migrations/`:

| Archivo | Descripción |
|---------|-------------|
| `001_donations_premium.sql` | Tablas: donations, user_premium, analysis_usage |
| `002_channel_handle_cache.sql` | Cache de handles para optimizar API |
| `003_secondary_email.sql` | Verificación de email secundario |
| `004_ip_address_cleanup.sql` | Función de limpieza GDPR |

### Tablas Principales

- `profiles` - Perfiles de usuario
- `donations` - Transacciones Ko-fi
- `user_premium` - Estado premium y tier
- `analysis_usage` - Rate limiting
- `search_history` - Historial de búsquedas
- `channel_handle_cache` - Cache @handle → ID

---

## Estructura del Proyecto

```
src/
├── app/
│   ├── [locale]/           # Páginas localizadas
│   │   ├── page.tsx        # Home (analytics)
│   │   ├── auth/           # Login, register, logout
│   │   ├── profile/        # Perfil de usuario
│   │   ├── compare/        # Comparar canales (premium)
│   │   ├── support/        # Pricing/donaciones
│   │   ├── partners/       # Partners
│   │   ├── privacy/        # Política de privacidad
│   │   ├── terms/          # Términos
│   │   └── cookies/        # Política de cookies
│   └── api/
│       ├── youtube/        # Analytics endpoint (SSE)
│       ├── webhooks/kofi/  # Webhook de donaciones
│       └── verify-secondary-email/
├── components/
│   ├── shared/
│   │   ├── layout/         # Header, Footer, Logo
│   │   ├── premium/        # PremiumGate, KofiWidget
│   │   ├── cookies/        # CookieBanner, CookieSettings
│   │   └── modals/         # RegistrationPromptModal
│   ├── home/
│   │   ├── analytics/      # Charts, Tables, Stats
│   │   └── history/        # SearchHistory components
│   ├── support/            # PricingCard, FAQ
│   ├── auth/               # GoogleButton
│   └── ads/                # Adsterra components
├── hooks/
│   ├── useYouTubeAnalysis.ts   # SSE streaming
│   ├── useSearchHistory.ts     # Historial
│   └── usePremium.ts           # Estado premium
├── lib/
│   ├── youtube.ts          # YouTube API utils
│   ├── kofi.ts             # Ko-fi tiers config
│   ├── cookies.ts          # Cookie consent
│   ├── export.ts           # CSV/PDF export
│   ├── email.ts            # Resend service
│   └── supabase/           # Supabase clients
├── messages/
│   ├── en.json             # English
│   └── es.json             # Español
└── i18n/                   # Routing config
```

---

## API Endpoints

### POST `/api/youtube`
Analiza un canal de YouTube con streaming SSE.

```json
// Request
{ "url": "https://youtube.com/@channel" }

// Response (SSE stream)
data: {"type":"progress","progress":25,"step":"finding_channel"}
data: {"type":"progress","progress":50,"step":"fetching_videos"}
data: {"type":"complete","data":{...analytics}}
```

### POST `/api/webhooks/kofi`
Recibe donaciones de Ko-fi y actualiza el tier del usuario.

### POST `/api/verify-secondary-email`
Envía/verifica código para vincular email secundario.

---

## Comandos

```bash
npm run dev       # Desarrollo (Turbopack)
npm run build     # Build de producción
npm run start     # Servidor de producción
npm run lint      # ESLint
npm run typecheck # Verificar tipos
npm run tunnel    # Cloudflare tunnel (requiere cloudflared)
```

---

## Deploy (Vercel)

1. Push a GitHub
2. Importar en [Vercel](https://vercel.com)
3. Configurar variables de entorno
4. En Supabase: agregar URL de producción a Redirect URLs

---

## Límites

### YouTube API
- 10,000 unidades/día (gratis)
- Canal de 500 videos ≈ 130 unidades
- Handle cache reduce uso ~90%

### Supabase (Plan Gratis)
- 50,000 usuarios activos/mes
- 500 MB base de datos

---

## Licencia

MIT
