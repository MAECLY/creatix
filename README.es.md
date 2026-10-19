<h1 align="center">Creatix YT</h1>

<p align="center">
  <b>Herramientas gratuitas y de código abierto para creadores de YouTube.</b><br>
  Analiza cualquier canal público, compara canales y mejora tus títulos, tags, descripciones y miniaturas.
</p>

<p align="center">
  <b>100% gratis</b> · <b>Sin anuncios</b> · <b>Sin necesidad de cuenta</b> · <b>Código abierto</b>
</p>

<p align="center">
  <a href="https://creatix-yt.maecly.com/es"><img alt="Abrir Creatix" src="https://img.shields.io/badge/Abrir-creatix--yt.maecly.com-06b6d4?style=for-the-badge&labelColor=18181b"></a>
</p>

<p align="center">
  <a href="LICENSE"><img alt="Licencia: AGPL-3.0" src="https://img.shields.io/badge/licencia-AGPL--3.0-7c3aed?style=flat-square&labelColor=18181b"></a>
  <img alt="Next.js 16" src="https://img.shields.io/badge/Next.js-16-06b6d4?style=flat-square&labelColor=18181b">
  <img alt="Firebase Spark" src="https://img.shields.io/badge/Firebase-Spark-06b6d4?style=flat-square&labelColor=18181b">
  <a href="README.md"><img alt="Español e inglés" src="https://img.shields.io/badge/Espa%C3%B1ol%20%C2%B7%20English-interfaz-06b6d4?style=flat-square&labelColor=18181b"></a>
  <img alt="Sin anuncios" src="https://img.shields.io/badge/anuncios-ninguno-06b6d4?style=flat-square&labelColor=18181b">
  <a href="https://creatix-yt.maecly.com/es"><img alt="Estado: en producción" src="https://img.shields.io/badge/estado-en%20producci%C3%B3n-22c55e?style=flat-square&labelColor=18181b"></a>
</p>

<p align="center">
  <a href="https://creatix-yt.maecly.com/es"><b>Web</b></a> ·
  <a href="#funciones">Funciones</a> ·
  <a href="#capturas">Capturas</a> ·
  <a href="#autoalojamiento">Autoalojamiento</a> ·
  <a href="CONTRIBUTING.md">Contribuir</a> ·
  <a href="README.md">English</a>
</p>

> [!TIP]
> **Disponible en [creatix-yt.maecly.com](https://creatix-yt.maecly.com/es).**
> Todas las herramientas funcionan sin cuenta; inicia sesión con Google o con
> email para sincronizar tu historial y recibir informes programados por email.

---

## Funciones

Diez herramientas y todas las exportaciones, para todo el mundo. Los únicos
límites son diarios y sirven para proteger la cuota compartida de la API de
YouTube (ver [`src/config/limits.ts`](src/config/limits.ts)).

| Herramienta | Qué hace |
|---|---|
| **Analizador de canales** | Estadísticas y rendimiento de cualquier canal público, en streaming mientras carga: tendencias mensuales y anuales, mejores vídeos, gráficos. |
| **Comparador de canales** | Hasta 5 canales lado a lado: métricas, gráficos, análisis de títulos y desglose de Shorts. |
| **Extractor de tags** | Extrae y analiza los tags de cualquier vídeo para mejorar el SEO. |
| **Generador de títulos** | Analiza los patrones de títulos de un canal y optimiza tu próximo título. |
| **Analizador de descripciones** | Analiza y optimiza descripciones de vídeo para SEO. |
| **Analizador de comentarios** | Sentimiento, temas, idiomas y spam en los comentarios de un vídeo. |
| **Previsualizador de miniaturas** | Mira cómo se ve tu miniatura en móviles, tablets, ordenadores y televisores. |
| **Miniaturas en tendencia** | Explora las miniaturas de los vídeos en tendencia para inspirarte. |
| **Calculadora de ingresos** | Estimaciones de ingresos con rangos de CPM, proyecciones y análisis de patrocinios. *Son estimaciones, no datos de YouTube.* |
| **Analizador de anuncios** | Planifica campañas de anuncios en YouTube con estimaciones de ROI, selección de vídeos y presupuesto. |

- **Exportaciones para todos:** PDF, Excel (XLSX), CSV y TXT, generadas en tu navegador.
- **Español e inglés**, con URLs localizadas (`/es`, `/en`).
- **Instalable** como Progressive Web App.
- **Cuenta opcional** (Google o email y contraseña, con Firebase Auth) para sincronizar tu historial de búsquedas y tus canales guardados.
- **Informes programados por email**: un correo semanal o mensual con los suscriptores, las visualizaciones y los vídeos recientes más vistos de hasta 3 canales (requiere email verificado).

## Capturas

<p align="center">
  <img src="docs/screenshots/home.webp" width="100%" alt="Portada de Creatix: 10 herramientas gratuitas para creadores de YouTube, con el buscador de canales">
</p>

| Analizador de canales | Previsualizador de miniaturas |
|---|---|
| <img src="docs/screenshots/channel-analyzer.webp" alt="Resultados del analizador: totales, medias y gráficos mensuales de un canal público"> | <img src="docs/screenshots/thumbnail-previewer.webp" alt="Previsualizador de miniaturas: una miniatura subida en los resultados de búsqueda de YouTube en móvil y escritorio"> |

<p align="center">
  <img src="docs/screenshots/profile-reports.webp" width="100%" alt="Perfil, informes por email: añadir un canal y elegir un informe semanal o mensual">
</p>

<sub>Capturas de <a href="https://creatix-yt.maecly.com/es">creatix-yt.maecly.com</a> (interfaz en inglés). La captura del perfil usa una cuenta de demostración en la misma versión con los emuladores de Firebase.</sub>

## Autoalojamiento

Creatix está pensado para funcionar con planes gratuitos. Necesitas:

- **Node.js 22 o superior** y npm.
- Una **clave de la YouTube Data API v3** (`YOUTUBE_API_KEY`), de un proyecto de
  Google Cloud con la YouTube Data API v3 activada. La cuota gratuita es de
  10.000 unidades al día.
- Un **proyecto de Firebase en el plan Spark (gratis)** para las cuentas, el
  historial y los contadores de uso. No hace falta el plan Blaze ni Cloud
  Functions. Para desarrollar en local bastan los emuladores de Firebase.
- *(Opcional)* Una cuenta de **Resend** y un dominio verificado para enviar correos.

### Inicio rápido

```bash
git clone https://github.com/MAECLY/creatix.git
cd creatix
npm ci
cp .env.example .env.local    # como mínimo, YOUTUBE_API_KEY
npm run dev                   # http://localhost:3000
```

La app arranca sin credenciales de backend: las herramientas funcionan solo con
`YOUTUBE_API_KEY`, y lo que necesita Firebase o Resend queda desactivado hasta
que lo configures.

### Firebase en local con los emuladores

```bash
npm install -g firebase-tools
firebase emulators:start      # Auth en :9099, Firestore en :8080, UI en :4000
```

Y añade a `.env.local`:

```bash
FIREBASE_AUTH_EMULATOR_HOST=127.0.0.1:9099
NEXT_PUBLIC_FIREBASE_AUTH_EMULATOR_HOST=127.0.0.1:9099   # SDK del navegador; sin ella el cliente usa el proyecto real
FIRESTORE_EMULATOR_HOST=127.0.0.1:8080
```

### Despliegue

La instancia oficial corre en Vercel. Otros servidores Node.js sirven para las
herramientas, pero los límites de uso y el restablecimiento de contraseña usan
la IP del cliente que pone el edge de Vercel (`x-vercel-forwarded-for` /
`x-real-ip`, ver `src/server/request.ts`): sin una cabecera de IP de confianza
no hay límites por IP y el restablecimiento responde 429. Haz que tu proxy
ponga `x-real-ip` (y descarte el valor que envíe el cliente).

1. Crea un proyecto de Firebase (plan Spark) con una web app, y activa
   Authentication (email/contraseña y Google) y Cloud Firestore. Despliega las
   reglas con `firebase deploy --only firestore`.
2. Define en tu proveedor las variables de [`.env.example`](.env.example):
   `YOUTUBE_API_KEY`, `APP_URL`, la configuración web `NEXT_PUBLIC_FIREBASE_*`,
   las credenciales de Firebase Admin (Workload Identity Federation o una clave
   de cuenta de servicio), `USAGE_HASH_SECRET` (obligatoria con credenciales
   reales: sin ella las herramientas con límite responden 503) y,
   opcionalmente, `RESEND_API_KEY`, `RESEND_FROM_EMAIL` y `CRON_SECRET`.
3. **Cambia la marca y enlaza tu código.** El nombre "Creatix", el logo y el
   dominio oficial no están cubiertos por la licencia (ver
   [TRADEMARKS.md](TRADEMARKS.md)), y la sección 13 de la AGPL-3.0 exige que una
   instancia pública enlace al código fuente que ejecuta. Apunta
   `SOURCE_REPO_URL` en [`src/config/site.ts`](src/config/site.ts) a tu fork y
   cambia las etiquetas de verificación de buscadores de
   `src/app/[locale]/layout.tsx`.

## Arquitectura

| Capa | Tecnología |
|---|---|
| Web y API | Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS 4, en **Vercel** |
| Cuentas | **Firebase Authentication** (plan Spark), con cookie de sesión verificada en el servidor |
| Datos | **Cloud Firestore** (plan Spark): historial, favoritos, contadores de uso, feedback |
| Email | **Resend** (plan gratuito) |
| Datos de YouTube | YouTube Data API v3, llamada solo desde el servidor |
| i18n | next-intl (`es`, `en`) |
| Exportaciones | jsPDF, ExcelJS, Papa Parse, en el navegador |

Las rutas y los hooks nunca llaman a Firebase directamente: la autenticación y
los datos pasan por pequeños seams en `src/server/auth`, `src/server/data` y
`useAuth()`, descritos en [CLAUDE.md](CLAUDE.md).

## Servicios de la API de YouTube

Creatix usa los Servicios de la API de YouTube. Al usarlo aceptas los
[Términos de Servicio de YouTube](https://www.youtube.com/t/terms), y se aplica
la [Política de Privacidad de Google](https://policies.google.com/privacy).

- **Regla de los 30 días.** Las estadísticas de canales que Creatix guarda
  (historial, cachés) se actualizan o se borran en un plazo de 30 días, como
  exigen las Políticas para Desarrolladores de los Servicios de la API de
  YouTube. El plazo está en `YOUTUBE_DATA_RETENTION_DAYS` (`src/config/limits.ts`).
- **Las estimaciones van etiquetadas.** Los ingresos, el CPM y cifras similares
  los calcula Creatix y siempre se muestran como estimaciones, nunca como datos
  de YouTube.
- **Solo datos públicos.** Creatix lee datos públicos y no pide acceso a la
  cuenta de YouTube de nadie.
- Creatix no está afiliado a YouTube ni a Google, ni cuenta con su respaldo o
  patrocinio.

## Desarrollo

```bash
npm run dev          # servidor de desarrollo
npm run lint         # ESLint
npm run typecheck    # TypeScript
npm test             # tests unitarios con Vitest
npm run test:e2e     # tests de humo con Playwright (sin backend)
npm run i18n:check   # paridad español/inglés
npm run build        # build de producción
npm run notices      # regenera THIRD-PARTY-NOTICES.md
```

## Contribuir

Se agradecen reportes de errores, traducciones y pull requests. Lee
[CONTRIBUTING.md](CONTRIBUTING.md) y acepta el
[Acuerdo de Licencia de Contribuidor](CLA.md); conservas los derechos de autor
de lo que escribas. Todas las personas que participan siguen el
[Código de Conducta](CODE_OF_CONDUCT.md). Los problemas de seguridad se
reportan en privado, como explica [SECURITY.md](SECURITY.md).

---

Creatix es software libre bajo la [GNU Affero General Public License v3.0](LICENSE).
Si ofreces una versión modificada a otras personas, debes ofrecerles también su
código fuente. Las contribuciones se aceptan bajo el [CLA](CLA.md). Los nombres
"Creatix" y "Creatix YT" y el logo pertenecen a MAECLY y no están cubiertos por
esa licencia; ver [TRADEMARKS.md](TRADEMARKS.md). Licencias de terceros:
[THIRD-PARTY-NOTICES.md](THIRD-PARTY-NOTICES.md). Para una licencia comercial o
cualquier otra cosa, escribe a creatix@maecly.com.

<p align="center">
  <sub>Hecho por <a href="https://www.maecly.com/about">Miguel Angel Esparza Calero</a> · MAECLY · <a href="https://creatix-yt.maecly.com/es">creatix-yt.maecly.com</a></sub>
</p>
