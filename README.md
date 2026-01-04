# Creatix YT

Suite de herramientas inteligentes para creadores de YouTube.

*Smart creator tools suite for YouTube analytics and optimization.*

![Next.js](https://img.shields.io/badge/Next.js-16-black?logo=next.js)
![TypeScript](https://img.shields.io/badge/TypeScript-5-blue?logo=typescript)
![Tailwind CSS](https://img.shields.io/badge/Tailwind-4-38bdf8?logo=tailwindcss)
![Supabase](https://img.shields.io/badge/Supabase-PostgreSQL-3ecf8e?logo=supabase)

---

## Herramientas

| Herramienta | Tier | Descripción |
|-------------|------|-------------|
| **Channel Analyzer** | Free | Estadísticas completas de cualquier canal público |
| **Description Analyzer** | Free / Supporter | SEO scoring y análisis de descripciones |
| **Thumbnail Previewer** | Supporter | Vista previa en diferentes dispositivos y contextos |
| **Title Generator** | Supporter | Análisis de patrones de títulos exitosos |
| **Trending Thumbnails** | Supporter | Explorar miniaturas de videos trending |
| **Channel Compare** | Supporter | Comparar hasta 5 canales lado a lado |
| **Comments Analyzer** | Pro | Análisis de sentimiento, temas y spam detection |
| **Tags Extractor** | Pro | Extraer y analizar tags de videos |
| **Ads Analyzer** | Pro | Detección de promociones pagadas y ROI |
| **Revenue Calculator** | VIP | Estimación de ingresos, CPM y sponsorships |

---

## Sistema Premium (Ko-fi)

| Tier | Precio | Análisis/día | Comparar | Exportar | Ads |
|------|--------|--------------|----------|----------|-----|
| Free | $0 | 5 | - | - | Sí |
| Supporter | $3+ | 25 | 2 canales | - | Sí |
| Pro | $10+ | Ilimitado | 5 canales | CSV | No |
| VIP | $25+ | Ilimitado | 5 canales | CSV + PDF | No |

### Features por Tier

| Feature | Free | Supporter | Pro | VIP |
|---------|:----:|:---------:|:---:|:---:|
| Channel Analyzer | ✓ | ✓ | ✓ | ✓ |
| Description Analyzer (video) | ✓ | ✓ | ✓ | ✓ |
| Description Analyzer (canal) | - | ✓ | ✓ | ✓ |
| Thumbnail Previewer | - | ✓ | ✓ | ✓ |
| Title Generator | - | ✓ | ✓ | ✓ |
| Trending Thumbnails | - | ✓ | ✓ | ✓ |
| Channel Compare | - | ✓ | ✓ | ✓ |
| Comments Analyzer | - | - | ✓ | ✓ |
| Tags Extractor | - | - | ✓ | ✓ |
| Ads Analyzer | - | - | ✓ | ✓ |
| Revenue Calculator | - | - | - | ✓ |
| Engagement Score | - | ✓ | ✓ | ✓ |
| Historical Tracking | - | - | 3 meses | 12 meses |
| Export CSV | - | - | ✓ | ✓ |
| Export PDF | - | - | - | ✓ |

---

## Tech Stack

| Categoría | Tecnología |
|-----------|------------|
| Framework | Next.js 16 (App Router + Turbopack) |
| Lenguaje | TypeScript (strict) |
| Estilos | Tailwind CSS 4 |
| Auth & DB | Supabase (PostgreSQL) |
| Gráficos | Recharts |
| i18n | next-intl (ES, EN) |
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
git clone https://github.com/MigelAngelEC/youtube-analytics-profiles.git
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

## Estructura del Proyecto

```
src/
├── app/
│   ├── [locale]/                    # Páginas localizadas
│   │   ├── page.tsx                 # Home
│   │   ├── about/                   # Acerca de
│   │   ├── auth/                    # Login, register
│   │   ├── compare/                 # Comparar canales
│   │   ├── faq/                     # Preguntas frecuentes
│   │   ├── feedback/                # Feedback
│   │   ├── historical/              # Tracking histórico
│   │   ├── partners/                # Partners
│   │   ├── privacy/                 # Privacidad
│   │   ├── profile/                 # Perfil usuario
│   │   ├── support/                 # Pricing
│   │   ├── terms/                   # Términos
│   │   ├── cookies/                 # Cookies
│   │   └── tools/                   # Suite de herramientas
│   │       ├── ads-analyzer/
│   │       ├── channel-analyzer/
│   │       ├── comments-analyzer/
│   │       ├── description-analyzer/
│   │       ├── revenue-calculator/
│   │       ├── tags-extractor/
│   │       ├── thumbnail-previewer/
│   │       ├── title-generator/
│   │       └── trending-thumbnails/
│   └── api/                         # API Routes
│       ├── youtube/
│       │   ├── route.ts             # Análisis principal (SSE)
│       │   ├── channel/             # Metadata de canal
│       │   ├── comments/            # Comentarios
│       │   ├── comments-analysis/   # Análisis avanzado
│       │   ├── related-channels/    # Canales relacionados
│       │   ├── trending/            # Videos trending
│       │   ├── video-description/   # Descripciones
│       │   └── video-tags/          # Tags
│       ├── faqs/
│       ├── feedback/
│       ├── historical/
│       ├── password-change/
│       ├── verify-secondary-email/
│       └── webhooks/kofi/
├── components/
│   ├── shared/                      # Layout, modals, cookies
│   ├── home/                        # Charts, tables, stats
│   ├── channel-analyzer/            # Tool connections
│   ├── tools/                       # Componentes por herramienta
│   ├── support/                     # Pricing cards
│   ├── faq/                         # Accordion FAQ
│   ├── auth/                        # Google button
│   └── ads/                         # Adsterra
├── hooks/
│   ├── useYouTubeAnalysis.ts
│   ├── useSearchHistory.ts
│   ├── usePremium.ts
│   └── useDescriptionAnalyzer.ts
├── lib/
│   ├── youtube.ts
│   ├── kofi.ts
│   ├── descriptionAnalyzer.ts
│   ├── cookies.ts
│   ├── export.ts
│   ├── email.ts
│   └── supabase/
├── messages/
│   ├── en.json                      # ~2,700+ keys
│   └── es.json
├── types/
└── i18n/
```

---

## API Endpoints

### YouTube

| Endpoint | Método | Descripción |
|----------|--------|-------------|
| `/api/youtube` | POST | Análisis de canal con SSE streaming |
| `/api/youtube/channel` | GET | Metadata y stats de canal |
| `/api/youtube/channel/compare` | POST | Comparar múltiples canales |
| `/api/youtube/comments` | GET | Obtener comentarios |
| `/api/youtube/comments-analysis` | POST | Análisis avanzado (sentimiento, temas) |
| `/api/youtube/related-channels` | GET | Canales relacionados |
| `/api/youtube/trending` | GET | Videos/thumbnails trending |
| `/api/youtube/video-description` | GET | Descripción de video |
| `/api/youtube/video-tags` | GET | Tags de video |

### Otros

| Endpoint | Método | Descripción |
|----------|--------|-------------|
| `/api/faqs` | GET | Contenido FAQ |
| `/api/feedback` | POST | Enviar feedback |
| `/api/historical` | GET/POST | Datos históricos |
| `/api/historical/compare` | POST | Comparar históricos |
| `/api/webhooks/kofi` | POST | Webhook donaciones |
| `/api/verify-secondary-email` | POST | Verificar email secundario |
| `/api/password-change` | POST | Cambiar contraseña |

---

## Base de Datos

Las migraciones SQL están en `supabase/migrations/`:

| Tabla | Descripción |
|-------|-------------|
| `profiles` | Perfiles de usuario |
| `donations` | Transacciones Ko-fi |
| `user_premium` | Estado premium y tier |
| `analysis_usage` | Rate limiting |
| `search_history` | Historial de búsquedas |
| `channel_handle_cache` | Cache @handle → ID |
| `privacy_cleanup_log` | Auditoría GDPR |

---

## Comandos

```bash
npm run dev       # Desarrollo (Turbopack)
npm run build     # Build de producción
npm run start     # Servidor de producción
npm run lint      # ESLint
npm run typecheck # Verificar tipos
npm run tunnel    # Cloudflare tunnel
```

---

## Autenticación

- Email/Password con verificación
- Google OAuth 2.0
- Perfiles editables
- Email secundario para vincular donaciones

---

## Internacionalización

- Español (default) e Inglés
- Rutas localizadas: `/es/`, `/en/`
- ~2,700+ claves de traducción

---

## Privacidad (GDPR, CCPA, PIPEDA)

- Banner de cookies con opciones granulares
- Anonimización de IPs después de 30 días
- Link "Do Not Sell" para CCPA
- Políticas: privacidad, términos, cookies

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

## Contribuir

1. Fork el repositorio
2. Crea una rama: `git checkout -b feature/nueva-feature`
3. Commit: `git commit -m 'feat: descripción'`
4. Push: `git push origin feature/nueva-feature`
5. Abre un Pull Request

---

## Licencia

MIT

---

## Autor

**Miguel Angel Esparza Calero** - [@MigelAngel_ec](https://x.com/MigelAngel_ec)

[Ko-fi](https://ko-fi.com/migelangelec) | [GitHub](https://github.com/MigelAngelEC)
