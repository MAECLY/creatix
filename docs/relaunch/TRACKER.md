# Relanzamiento de Creatix en Firebase: tracker

Objetivo: relanzar Creatix como herramienta **100% gratis y open source (AGPL-3.0)**:
- Front y API en **Vercel Pro**: proyecto `creatix`, equipo `migelangelecs-projects`.
- **Firebase Spark**: proyecto `youtube-analytics-profile`, nombre visible "Creatix".
- **Resend Free**: dominio `maecly.com`, 100 correos al día.
- DNS en **Cloudflare**: zona `3fd532fe3ec5022c584073a96c3886e8`.

El repo es **privado hasta terminar**. Al final se transfiere a `MAECLY` y se hace público, previa confirmación de Miguel.

## Reglas
- Rama de integración: `relaunch` (sale de `main`). Cada fase va en una rama `feat/*` o `chore/*` con PR hacia `relaunch`.
  - `main` = producción en Vercel. Solo se toca en la fase P8.
- Commits granulares, conventional, con push y **sin Co-Authored-By**.
- PRs en inglés, sin "Generated with Claude Code" ni enlaces a conversaciones.
- Mergear solo con los gates locales en verde (`npm run lint`, `npm run typecheck`, `npm run build`, tests, `npm run i18n:check`) y un comentario de evidencia en el PR.
- E2E:
  - Chrome DevTools MCP para lo que no necesita sesión.
  - Claude-in-Chrome para lo que requiere login.
- Nada de Blaze, Cloud Functions, Supabase ni pagos.
- No guardar estadísticas de canales ajenos más de 30 días: lo prohíbe la política de la API de YouTube.
- Mostrar las estimaciones con la etiqueta "no son datos de YouTube".

## Alcance
**Se queda:**
- Herramientas: analizador de canal (SSE), comparar canales, tags, títulos, descripción, comentarios, previsualizador de miniaturas, trending, calculadora de ingresos (etiquetada como estimación), análisis de anuncios.
- Exportar a PDF, XLSX, CSV y TXT para todos.
- i18n es/en, SEO y PWA.
- Login opcional con Google y email/contraseña (Firebase Auth).
- Historial y favoritos sincronizados.
- Límite diario por IP o usuario, que protege la cuota de la API de YouTube.
- Feedback con aviso por email.
- FAQ y dispositivos de miniaturas como datos estáticos.
- Informes programados por email del canal propio (Vercel Cron + Resend).

**Se va:**
- Ko-fi, niveles premium y canje de trials.
- Twitch (requiere Blaze).
- Repo separado de admin.
- Snapshots históricos y comparación histórica.
- Email secundario y cambio de contraseña con código propio.
- Anuncios de Adsterra.
- Supabase (SQL, edge functions, plantillas).

## Fases

| Fase | Contenido | Estado | Evidencia |
|---|---|---|---|
| P-prep | WIP archivado en `archive/redeem-wip` (creatix) y `archive/turnstile-login-wip` (creatix-admin); rama `relaunch` creada; Firebase añadido y renombrado | ✅ | commits en las ramas de archivo |
| P0 Infra | Web app de Firebase y su config; Auth (email/contraseña y Google); Firestore (nam5); credenciales de Admin para Vercel (preferir Workload Identity Federation con Vercel OIDC, si no, clave de cuenta de servicio); variables de entorno en Vercel (Preview y Development); `vercel link` al proyecto `creatix`; `firebase.json`, `.firebaserc`, reglas e índices en el repo | ✅ | PR #30 (merge 9b8b47c). WIF creado por Miguel el 2026-10-18 y verificado (proveedor ACTIVE, condición production/preview). PR `chore/firebase-infra`, ver `docs/relaunch/INFRA.md`. Hecho: web app, Firestore nam5 (free tier), Auth (email/contraseña + Google), dominios autorizados, env de Vercel (en Preview todo lo que no es `NEXT_PUBLIC_*` es Sensitive y no se puede leer ni hacer pull), reglas deny-all desplegadas. El desarrollo local usa emuladores. Pendiente para P2/P3: que `APP_URL` sustituya a `NEXT_PUBLIC_SITE_URL` y `NEXT_PUBLIC_BASE_URL` |
| P1 Tests | Vitest + Testing Library + Playwright; tests de regresión base sobre la lógica pura de `src/lib` antes de tocar nada; scripts `test`, `test:e2e`, `test:rules` | ✅ | PR #31 (merge 44f4c58): 283 tests unitarios, 21 E2E de humo, GitHub Actions en verde (Lint, Typecheck, Unit en Node 20/22, i18n, Build, E2E). Ver `docs/relaunch/TESTING.md`. Pendiente: el `toCsv` con `escapeFormulae: true` no escapa valores multilínea; se corrige en P2 |
| P2 Poda | Eliminar Supabase, Ko-fi, premium/PremiumGate, Twitch, Adsterra, historial/snapshots, email secundario, cambio de contraseña, indexnow si no aplica; las herramientas quedan libres; textos de precios/premium fuera de la UI y de i18n | ✅ | PR #32 (merge 981822c): 372 tests, 41 E2E, CI verde; corrige los límites en endpoints que gastan mucha cuota y descuenta solo los análisis que salen bien. Cero código de Supabase, Ko-fi, premium, Twitch, Adsterra, snapshots, email secundario e indexnow. Las herramientas y exportaciones quedan libres para todos y `/support` pasa a `/open-source`. Seams: `getCurrentUser()` (`src/server/auth/session.ts`), `AuthProvider`/`useAuth()` con el flag `AUTH_ENABLED` y `src/server/data/{handleCache,usage,history,feedback}` en memoria (`TODO(P4)`). Límites en `src/config/limits.ts` (5/día por IP, 25/día por uid). FAQ y dispositivos son datos estáticos en `src/data/`. `getAppUrl()` lee `APP_URL`. CSV: regex explícita contra fórmulas multilínea. Gates locales: lint, typecheck, 329 tests unitarios, i18n, build sin variables de entorno de backend y 41 E2E de humo, todo en verde. `npm audit fix` sin majors (next 16.4.2, dompurify 3.4.17); quedan jspdf 4.x y herramientas de desarrollo, que requieren majors |
| P3 Auth | Firebase Auth en el cliente; cookie de sesión (`createSessionCookie`, CSRF); `proxy.ts` con `verifySessionCookie`; login, registro, reset, verificación de email, logout, Google; perfil y cuentas; borrado de cuenta desde el perfil (usuario de Firebase Auth, datos de `users/{uid}` y suscripciones a informes; `privacy.deletionDesc` en es/en lo menciona junto al correo); correos de auth con `generate*Link` y Resend (plantillas es/en) | ✅ | PR #34 (rama `feat/firebase-auth`), mergeado en `relaunch`. firebase-admin con emulador, WIF (Vercel OIDC, sin claves) o clave de SA en `src/server/firebase/admin.ts`. Cookie `__session` httpOnly, Secure, SameSite=Lax de 7 días; CSRF por mismo origen más doble envío; el logout revoca todas las sesiones. El cliente usa `inMemoryPersistence` y cierra la sesión del SDK tras crear la cookie. Correos de verificación y reset por Resend con plantillas es/en y enlaces a `/{locale}/auth/action`; el reset no revela si existe la cuenta y tiene límite por IP y por email, y todo envío pasa por un tope de 90 al día. UI: login, registro, recuperar contraseña, aviso de verificación, handler de acciones, perfil (nombre, verificación, cambio de contraseña por email, cerrar sesión en todas partes, borrar cuenta con reautenticación). `AUTH_ENABLED` activo. Arregla el open redirect de `safe-redirect`. Gates locales (tras la revisión y el merge de `relaunch`): lint, typecheck, 469 tests unitarios, `test:rules` (se salta, reglas deny-all hasta P4), i18n, build y 87 E2E de humo (1 skipped); además 13 tests de integración y 7 E2E de auth contra el emulador. WIF verificado en el preview de Vercel: sesión 200 con cookie, `GET` de sesión y logout con revocación, y usuario de prueba borrado. Override de `jose@5` para `jwks-rsa`, porque el runtime de Vercel no cargaba jose 6 (solo ESM). Revisión: una caída transitoria de Firebase/WIF ya no borra la cookie (`verifySessionDetailed` distingue rechazo de error; el proxy redirige sin borrar y `GET /api/auth/session` responde 503); el reset busca la cuenta y envía el correo en `after()`, así que el tiempo de respuesta no revela si existe; override de `@grpc/grpc-js` ^1.13.6 para `@firebase/firestore` (GHSA-m9gg-hp2v-232j, GHSA-f596-whhp-79r4). El borrado de cuenta usa el seam `history.clear`: P4 y P5 deben borrar `users/{uid}` y las suscripciones a informes. Pendiente para P4: los contadores de `usage`, y con ellos los límites y el tope de Resend, siguen en memoria por instancia |
| P4 Datos | Firestore: `channelHandleCache`, `usage` (límites diarios con transacción e incremento), `users/{uid}/history`, `feedback`; reglas de seguridad y test con el emulador; índices; FAQ y dispositivos estáticos | 🔍 | PR #35 (rama `feat/firestore-data`), pendiente de revisión y merge. Firestore solo desde el servidor (Admin SDK); reglas deny-all para todos los clientes, desplegadas junto con el índice compuesto de `history`. Factory de stores: Firestore con emulador o credenciales reales (WIF o SA), memoria en el resto de casos; `DATA_BACKEND` fuerza uno de los dos. Modelo: `channelHandleCache/{handle}` (solo id, caduca a los 30 días al leer), `usage/{bucket}_{kind}_{hmac}_{periodo}` (transacción + increment, HMAC con `USAGE_HASH_SECRET`, sin IPs en claro), `users/{uid}/history/{channelId}` (sin estadísticas, máximo 50 por lista), `feedback/{autoId}` (solo escritura, límites con buckets de usage). TTL imposible en Spark (403 billing disabled tanto con gcloud como con field override): la caducidad se comprueba al leer y la limpieza queda para P5. Seguridad: CSRF + JSON en history, feedback y auth (cookie CSRF con path `/`); caché de sesión invalidada por uid al revocar y sin caché en mutaciones; cupo de correo para notificaciones de 20 dentro del tope de 90; IP de confianza `x-vercel-forwarded-for` y `x-real-ip`, el reset falla cerrado y tiene un tope global de 40 al día; el borrado de cuenta falla cerrado (`delete_failed` antes de `deleteUser`) y borra `users/{uid}`, `reports/{uid}` y el feedback del usuario. `getAdminFirestore` crea el cliente de Firestore con el `authClient` de WIF, porque `getFirestore()` de firebase-admin rechaza credenciales custom (`firestore/invalid-credential` en el preview). `@google-cloud/firestore` pasa a ser dependencia directa y el proyecto exige Node 22+; CI corre en Node 22 y 24. Gates locales: lint, typecheck, 519 unitarios, `test:rules` (120), `test:integration` (33), `test:e2e:auth` (10, con 3 de datos y servidor fixture de YouTube), i18n, notices, build y 87 E2E de humo (1 skipped). Preview vía WIF: `POST /api/feedback` → 200; documento `feedback/*` y contadores `usage/feedback*_ip_<hmac>_*` verificados por REST y borrados después; lectura REST anónima → 403. `USAGE_HASH_SECRET` añadido en Preview (Sensitive) y Development |
| P5 Informes | Vercel Cron, ruta protegida con `CRON_SECRET`, informes semanales/mensuales del canal propio vía Resend, baja de un clic, límite según la cuota de Resend; **además** limpieza periódica (al menos semanal) de `usage` y `channelHandleCache` con `expiresAt` vencido, porque Spark no permite TTL; suscripciones en `reports/{uid}` (el borrado de cuenta ya lo elimina) | ⏳ | |
| P6 Licencia/marca | LICENSE AGPL-3.0, TRADEMARKS (7e), CLA, CONTRIBUTING, THIRD-PARTY-NOTICES, README es/en (como versorium-app), SPDX, enlace al código en el footer, privacidad y términos actualizados | ✅ | PR #33 (merge cb4f185): AGPL-3.0, TRADEMARKS (7e), CLA, CONTRIBUTING, CoC, SECURITY, THIRD-PARTY-NOTICES (`npm run notices`), README en/es, enlace al código en el footer, páginas legales actualizadas. Se quitaron GA/GTM (el banner de consentimiento no controlaba nada); Vercel Analytics sin cookies. Test E2E de privacidad |
| P7 QA | Unitarios, integración, funcionales, API, E2E, regresión, UI/responsive, manejo de errores, permisos (reglas), smoke, logs/monitorización, contra el preview de Vercel de la rama `relaunch` | ⏳ | |
| P8 Lanzamiento | Variables de entorno de producción; PR `relaunch`→`main`; deploy a producción; smoke en `creatix-yt.maecly.com`; limpiar DNS `send.creatix-yt*`; archivar el repo y el proyecto Vercel de `creatix-admin`; **preguntar** antes de transferir a MAECLY y hacerlo público | ⏳ | |

## Acciones manuales de Miguel (si una CLI no puede)
- ✅ (resuelto 2026-10-18) P0: crear la cuenta de servicio `creatix-vercel`, el pool y proveedor WIF `vercel` y sus roles. La condición del proveedor y el binding `workloadIdentityUser` solo admiten los entornos `production` y `preview`. Los comandos exactos están en `docs/relaunch/INFRA.md`, en "Manual actions". El agente no pudo hacerlo porque su política de permisos bloquea crear recursos IAM.

## Registro
- 2026-10-18: tracker creado.
- 2026-10-18: P0 infra. Firebase quedó configurado y las variables de Vercel listas para Preview y Development. Auth se inicializó desde la consola: en Spark, `initializeAuth` devuelve `BILLING_NOT_ENABLED`. Queda pendiente la parte IAM de WIF.
- 2026-10-18: P0 y P1 mergeados; WIF creado por Miguel; GitHub Actions sí funciona en este repo privado.
- 2026-10-18: P2 (poda) en el PR #32. La app compila y arranca sin Supabase. Auth y datos pasan por seams que P3 y P4 implementan.
- 2026-10-18: P2 mergeado. Pendiente de seguridad para P3: `src/lib/safe-redirect.ts` acepta `/.//evil.example` (open redirect tras normalizar). Pendiente para P8: confirmar que `creatix@maecly.com` recibe correo (Cloudflare Email Routing) y quitar de Vercel y GitHub las variables de entorno legacy.
- 2026-10-18: P3 (auth) en el PR #34. Firebase Auth con cookie de sesión, WIF verificado en el preview y correos por Resend. Añade los tests contra el emulador de Auth (`test:integration`, `test:e2e:auth`) y el job de CI `auth-emulator`.
- 2026-10-18: P3 (#34, merge 3ec13d4) y P6 (#33) mergeados. WIF verificado en el preview: sesión creada (200) y revocada. Hallazgos de seguridad pendientes para P4: CSRF en history y feedback, cupo de correo reservado para auth, IP de confianza (x-vercel-forwarded-for), borrar la cuenta debe fallar si falla la limpieza, invalidar la caché de sesión al revocar.
- 2026-10-18: P4 (datos) en el PR #35. Firestore verificado en el preview vía WIF. Pendiente para P5: limpieza de expirados (Spark no tiene TTL). Pendiente para P8: `USAGE_HASH_SECRET` en Production. Observado: en Preview, Resend rechaza la notificación de feedback con `validation_error` (revisar `ADMIN_EMAIL`/remitente en Preview); el guard devuelve la unidad.
