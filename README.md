# Creatix YT

Suite de herramientas gratuitas y de código abierto para creadores de YouTube.

*Free, open-source creator tools for YouTube analytics and optimization.*

![Next.js](https://img.shields.io/badge/Next.js-16-black?logo=next.js)
![TypeScript](https://img.shields.io/badge/TypeScript-5-blue?logo=typescript)
![Tailwind CSS](https://img.shields.io/badge/Tailwind-4-38bdf8?logo=tailwindcss)
![Firebase](https://img.shields.io/badge/Firebase-Spark-ffca28?logo=firebase)

> Relanzamiento en curso: ver `docs/relaunch/TRACKER.md`. El README completo (es/en), la licencia AGPL-3.0 y la guía de contribución llegan en la fase P6.

## Herramientas

Todas las herramientas y exportaciones (PDF, Excel, CSV y TXT) son gratis para todo el mundo. Solo hay límites diarios de análisis de canal para proteger la cuota de la API de YouTube (`src/config/limits.ts`).

| Herramienta | Descripción |
|-------------|-------------|
| **Channel Analyzer** | Estadísticas completas de cualquier canal público |
| **Channel Compare** | Comparar hasta 5 canales lado a lado |
| **Description Analyzer** | SEO scoring y análisis de descripciones |
| **Thumbnail Previewer** | Vista previa en diferentes dispositivos y contextos |
| **Title Generator** | Análisis de patrones de títulos exitosos |
| **Trending Thumbnails** | Explorar miniaturas de vídeos en tendencia |
| **Comments Analyzer** | Sentimiento, temas y detección de spam |
| **Tags Extractor** | Extraer y analizar tags de vídeos |
| **Ads Analyzer** | Detección de promociones pagadas y ROI |
| **Revenue Calculator** | Estimación de ingresos (no son datos de YouTube) |

## Stack

| Capa | Tecnología |
|------|------------|
| Framework | Next.js 16 (App Router) en Vercel |
| Auth y datos | Firebase Auth + Firestore (plan Spark) |
| Email | Resend |
| i18n | next-intl (es, en) |

## Desarrollo

```bash
npm ci
cp .env.example .env.local   # rellena YOUTUBE_API_KEY
npm run dev
```

Gates locales: `npm run lint`, `npm run typecheck`, `npm test`, `npm run i18n:check`, `npm run build`. La arquitectura (seams de auth y datos) está descrita en `CLAUDE.md`.
