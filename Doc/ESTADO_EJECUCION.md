# Estado de ejecución · PriceVerify

| Prompt | Estado | Build | Tests | Fecha de cierre |
|---|---|---|---|---|
| P00 Auditoría | completado | correcto | no configurados | 2026-10-31 |
| P01 Base de datos | completado | correcto | no configurados | 2026-10-31 |
| P02 Reglas | completado | correcto | 23 pasaron | 2026-10-31 |
| P03 Servidor | completado; Blob requiere configurar token | correcto | 23 pasaron | 2026-10-31 |
| P04 Datos | completado | correcto | 23 pasaron | 2026-10-31 |
| P05 API | completado; falta prueba interactiva con sesión admin | correcto | 23 pasaron | 2026-10-31 |
| P06 Catálogo admin | completado localmente; falta prueba admin interactiva | correcto | 23 pasaron | 2026-10-31 |
| P07 Consulta pública | completado | correcto | 23 pasaron | 2026-10-31 |
| P08 Carrito y aceptación | completado localmente; aceptación Vercel pendiente | correcto | 23 pasaron | 2026-10-31 |
| P09 Opcionales | completado localmente; faltan cámara real, subida de foto y aceptación Vercel | correcto | 23 pasaron | 2026-10-31 |
| P10 Fix de sesión y recuperación | completado | correcto | 27 pasaron | 2026-11-14 |
| P11 Rediseño visual | completado | correcto | 27 pasaron | 2026-11-14 |
| P12 Experiencia de compra destacada | completado | correcto | 27 pasaron | 2026-11-14 |
| P13 Pulido visual de administración | completado | correcto | 27 pasaron | 2026-11-14 |
| P14 Interacciones visuales y QR | completado | correcto | 27 pasaron | 2026-11-14 |
| P15 Visibilidad de cerrar sesión | completado | correcto | 27 pasaron | 2026-11-14 |
| P16 Identidad visual PriceVerify | completado | correcto | 27 pasaron | 2026-11-14 |
| P17 Rediseño visual de autenticación | completado | correcto | 27 pasaron | 2026-11-14 |
| P18 Autorregistro de clientes | completado | correcto | 30 pasaron | 2026-11-27 |
| P19 Registro sin confirmación por correo | completado | correcto | 30 pasaron | 2026-11-27 |
| P20 Inicio automático tras registro | completado | correcto | 31 pasaron | 2026-11-27 |
| P21 Prueba interactiva de registro | completado | no requerido | sesión automática correcta | 2026-11-27 |
| P22 Acceso a gestión de usuarios desde administración | completado | correcto | 31 pasaron | 2026-11-27 |

## Bitácora

### P22 · Acceso a gestión de usuarios desde administración · 2026-11-27

- Se añadió el enlace **Usuarios** a la barra del panel administrativo. Abre
  `/users`, que ya permite consultar cuentas registradas y crear usuarios; sus
  endpoints verifican el rol administrador.
- Verificación: build correcto, 31 pruebas aprobadas y `git diff --check`
  limpio.

### P21 · Prueba interactiva de registro · 2026-11-27

- Se reinició el servidor local tras detectar una carpeta `.next` inconsistente
  por la ejecución simultánea de desarrollo y build.
- Se creó una cuenta de prueba en el proyecto Supabase configurado localmente.
  El formulario completó el registro y la sesión se inició automáticamente;
  `/comprar`, el perfil y el carrito respondieron correctamente.
- Se usó un correo de ejemplo reservado y no se guardó la contraseña de prueba
  en el repositorio ni en esta bitácora.

### P20 · Inicio automático tras registro · 2026-11-27

- Tras crear la cuenta confirmada, PriceVerify inicia sesión con las credenciales
  ingresadas, crea la cookie HttpOnly existente y redirige al cliente a
  `/comprar`.
- El registro y el login comparten la creación de la cookie de sesión. Si se
  crea la cuenta pero falla el login automático, se informa y se ofrece ingresar
  manualmente sin intentar recrear la cuenta.
- Verificación: `npm run build` correcto, `npm test` con 31 pruebas aprobadas,
  `npm run type-check` correcto y `git diff --check` limpio. No se creó una
  cuenta real para la prueba.

### P19 · Registro sin confirmación por correo · 2026-11-27

- PriceVerify ahora crea las cuentas de `/registro` mediante Supabase Auth
  Admin con `email_confirm: true`; después del registro ya pueden iniciar
  sesión sin verificar el correo. Esto no comprueba que la persona controle
  la dirección introducida.
- La clave de servicio se utiliza solo en el servidor. Las cuentas públicas
  siguen sin recibir permisos administrativos.
- Se actualizó el mensaje de registro y la descripción en el plan técnico.
- Verificación: `npm run build` correcto, `npm test` con 30 pruebas aprobadas,
  `npm run type-check` correcto y `git diff --check` limpio. No se creó una
  cuenta real para la prueba.

### P18 · Autorregistro de clientes · 2026-11-27

- Se añadió el botón «Registrarse» al login y una pantalla de autorregistro con
  validación de correo, contraseña y confirmación de contraseña.
- El endpoint usa la clave pública de Supabase Auth, solicita confirmación al
  correo según la configuración del proyecto y no concede rol administrativo.
  La confirmación devuelve a login con un mensaje para acceder.
- Se permitió el acceso público solo a `/registro` y `/api/auth/registro`; las
  demás protecciones del middleware se conservan.
- Se actualizó el plan técnico para reflejar este cambio de alcance.
- Verificación: `npm run build` correcto, `npm test` con 30 pruebas aprobadas,
  `npm run type-check` correcto y `git diff --check` limpio. La prueba interactiva
  de registro depende del proveedor de correo configurado en Supabase.

### P17 · Rediseño visual de autenticación · 2026-11-14

- Se reemplazó la tarjeta aislada de acceso por una composición adaptable con
  panel ilustrado de marca, formulario elevado y estados visuales coherentes.
- Se unificaron las pantallas de inicio de sesión, recuperación y cambio de
  contraseña. Se conservaron intactos los flujos y validaciones.
- Verificación: build correcto y 27 pruebas aprobadas.

### P16 · Identidad visual PriceVerify · 2026-11-14

- Se creó un logotipo SVG original que combina bolsa de compra, fruta y etiqueta
  verificada, y un componente reutilizable para mostrarlo.
- Se reemplazaron las marcas «PV» y se añadió el logotipo a navegación,
  administración, acceso, recuperación/restablecimiento, carga y página 404;
  también se configuró como icono de pestaña del navegador.
- Verificación: build correcto y 27 pruebas aprobadas.

### P15 · Visibilidad de cerrar sesión · 2026-11-14

- Se eliminó el fondo blanco global aplicado a todos los elementos `nav`, que
  cubría la navegación del comprador y dejaba invisibles sus enlaces y el botón
  blanco de cerrar sesión sobre la cabecera verde.
- La navegación del comprador queda transparente sobre la cabecera y mantiene
  controles blancos con contraste adecuado. La sesión sigue determinando cuándo
  aparece el botón.
- Verificación: build correcto y 27 pruebas aprobadas.

### P14 · Interacciones visuales y QR · 2026-11-14

- Se agregó una guía visual animada al visor QR durante el escaneo y estilos
  adaptables para cámara y controles.
- Se añadieron respuestas visuales de hover, pulsación, enfoque y cambio de
  estado para selección de producto, cantidad, subtotal, total, eliminación de
  artículos, cierre de carrito, cierre de sesión, login y acciones admin.
- Se respetan las preferencias del sistema para reducir movimiento. Solo se
  añadieron clases de presentación y estilos; las acciones y flujos existentes
  se mantienen intactos.
- Verificación: build correcto, 27 pruebas aprobadas y `git diff --check` limpio.

### P13 · Pulido visual de administración · 2026-11-14

- Se renovó la cabecera y el encabezado del catálogo admin, se mejoraron filtros,
  tabla, tarjetas para móvil y formularios de alta/edición, y se ajustó el
  tratamiento de campos claros en las páginas heredadas de cuenta y usuarios.
- Los cambios de JSX solo agregan clases, títulos y textos de presentación; no
  modifican llamadas, validaciones, permisos ni comportamiento.
- La vista admin requiere sesión, por lo que su comprobación visual en navegador
  depende de iniciar sesión. Build correcto, tests: 27 aprobados y `git diff
  --check` limpio.

### P12 · Experiencia de compra destacada · 2026-11-14

- Se hizo más atractiva la página de compra con una portada promocional verde,
  ilustración decorativa de productos frescos y llamada visual para escanear,
  además de tratamientos más notorios para búsqueda, resultados y total del
  carrito.
- Los cambios de JSX son exclusivamente de presentación; no se alteraron
  eventos, datos ni reglas de compra.
- Verificación: `npm run build` correcto y `npm test` con 27 pruebas aprobadas.

### P11 · Rediseño visual · 2026-11-14

- Se actualizó únicamente `src/app/globals.css`: tema claro de supermercado,
  verde de confianza y tonos naturales, superficies luminosas, mejor contraste
  en formularios y controles, y un estilo visual unificado para las páginas
  públicas, administrativas y de acceso.
- No se modificaron la lógica ni los comportamientos de la aplicación.
- Verificación: `npm run build` correcto y `npm test` con 27 pruebas aprobadas.

### P10 · Fix de sesión y recuperación · 2026-11-14

- Se corrigió la selección de `anonKey` en `src/lib/supabase-config.ts` para priorizar la clave real de Supabase Auth y descartar `sb_publishable_*` cuando ambas están presentes; esto arregla que el login y el restablecimiento fallaran por usar una clave incorrecta.
- Se robusteció la recuperación de contraseña en `src/app/restablecer-contrasena/page.tsx` para aceptar tokens en hash (`#access_token=...`) o query string (`?token=...`) y manejar errores con `error_description`.
- Se añadieron pruebas enfocadas en `src/lib/supabase-config.test.ts` y `src/lib/auth/reset-password.test.ts`.
- Verificación: `npm run build` correcto y `npm test` con 27 pruebas aprobadas.


### Ajuste de acceso tras P09 · 2026-10-31

- Por solicitud de la usuaria, el login ahora es obligatorio para la app, la
  compra y sus endpoints API.
- Los administradores (`app_metadata.role=admin`) entran a `/admin`; los
  clientes autenticados entran a `/comprar`. El carrito conserva su
  `device_id`.
- Verificación runtime sin sesión: `/comprar` redirige a `/login` (307) y
  `/api/publico/carrito` responde 401. `/login` responde 200.
- `npm run build` correcto y `npm test` con 23 pruebas aprobadas.
- A-05 se actualizó para cliente autenticado y se añadió A-20. Una sesión
  válida existente se conserva hasta cerrar sesión o expirar; por eso un
  navegador ya autenticado no vuelve a pedir credenciales.

### P00 · Auditoría

- **Archivos creados:** `Doc/ESTADO_ACTUAL.md`, `.github/copilot-instructions.md`,
  `Doc/ESTADO_EJECUCION.md` y `Doc/checkpoints/FASE_0_COMPLETADA.md`.
- **Archivos modificados:** ninguno.
- **Comandos:** `npm run build` — correcto (Next 14.2.35; compilación, lint,
  tipos y generación estática); inspección de nombres de variables sin imprimir
  valores.
- **Resultado:** existe `POSTGRES_URL_NON_POOLING`; no aparece
  `BLOB_READ_WRITE_TOKEN`; `.env.local` está ignorado y no está versionado.
  Login de administrador con `app_metadata.role=admin`. Se confirmó que la
  persona usuaria ya cambió la contraseña expuesta.
- **Consulta remota de solo lectura:** no existen `productos`, `sesiones`,
  `items_carrito` ni `_migrations` en `public`; no se encontraron conflictos de
  esquema para P01. Al probar TLS, la URL de Postgres incluía un parámetro
  `sslmode` que anulaba `rejectUnauthorized: false`; se retiró solo ese
  parámetro en memoria para la consulta.
- **Riesgo pendiente:** no abrir ni versionar `usuarios-registrados.md`, que
  está no versionado.

### P01 · Base de datos

- **Archivos creados:** dos migraciones de PriceVerify, `scripts/db-connection.mjs`,
  `scripts/migrar.mjs`, `scripts/verificar-bd.mjs` y
  `Doc/checkpoints/FASE_1_COMPLETADA.md`.
- **Archivos modificados:** `package.json` y `package-lock.json` (cliente `pg`,
  tipos y scripts `db:migrar` / `db:verificar`).
- **Migraciones aplicadas:** M1 y M2. La inspección previa confirmó que las
  tablas de destino y `_migrations` no existían.
- **Verificación:** `npm run db:verificar` — 0 fallas; todas las restricciones,
  RLS y pruebas transaccionales correctas. `npm run build` — correcto.
- **Incidencias resueltas:** los scripts CLI cargan `.env.local` con
  `@next/env`; el helper de conexión retira `sslmode` de la URL en memoria para
  que se respete la configuración TLS explícita.

### P02 · Reglas de negocio

- **Archivos creados:** `src/lib/config/priceverify.ts`,
  `src/lib/reglas/*` y `tests/reglas/*`.
- **Archivos modificados:** `package.json`, `vitest.config.ts`; se conservó el
  test existente de health y el alias `@data`.
- **Comandos:** `npm test` — 23 pruebas correctas (22 del plan y una existente);
  `npm run build` — correcto.
- **Nota:** Vitest advierte que la API CJS de Vite está obsoleta; no afecta las
  pruebas y no se cambió tooling de forma innecesaria.

### P03 · Infraestructura del servidor

- **Archivos creados:** conexión Postgres, sesión admin, device ID, respuestas,
  esquemas, formato, Blob, `/api/admin/ping` y hook del device.
- **Archivos modificados:** `src/middleware.ts` abre las rutas públicas del
  módulo y conserva las demás protecciones; `src/app/login/page.tsx` cambia
  únicamente el destino de éxito a `/admin`.
- **Comandos:** `npm run build` — correcto; `npm test` — 23 pruebas correctas.
- **Prueba runtime:** `/api/admin/ping` sin sesión → 401 y `no-store`;
  `/comprar` sin sesión → 404 (todavía no se había creado la página), sin
  redirección al login.
- **Pendientes:** `BLOB_READ_WRITE_TOKEN` no está configurado; no se probaron
  subida real ni sesión autenticada interactiva.

### P04 · Datos y carrito

- **Archivos creados:** `src/lib/datos/*`, `src/lib/dataService.ts`,
  `scripts/limpiar-prueba.mjs`, `scripts/probar-flujo.ts` y
  `scripts/cargar-demo.ts`.
- **Archivos modificados:** `package.json` y `package-lock.json` (tsx y scripts
  de base de datos).
- **Verificación:** `npm run probar:flujo` — 15 pasos correctos, 0 fallas,
  incluida la prueba de precio congelado; `npm run db:demo` — ocho productos
  demo; `npm run db:limpiar -- --prueba` — sin datos de prueba residuales;
  `npm test` — 23 pasaron; `npm run build` — correcto.
- **Diseño:** el código de aplicación que importa `conexion.ts` está limitado a
  `src/lib/datos/`; los scripts usan el helper de base de datos y la fachada
  `dataService`.

### P05 · API

- **Archivos creados:** rutas públicas de productos y carrito; rutas admin de
  productos, edición, foto y desactivación.
- **Protección:** todas las rutas admin llaman `exigirUsuario()` antes de
  operar; las rutas públicas usan `device_id`, esquemas Zod y la respuesta
  `no-store`.
- **Verificación runtime:** GET/POST admin sin sesión → 401; búsqueda pública
  → 200 y ficha discrepante → alerta correcta. `npm run build` correcto y
  `npm test` con 23 pasaron.
- **Pendiente manual:** verificar creación/edición/foto con una sesión admin real
  en navegador; la subida además requiere `BLOB_READ_WRITE_TOKEN`.

### P06 · Interfaz base y catálogo admin

- **Archivos creados:** componentes UI, navegación y catálogo admin, formulario,
  carga de foto y páginas de alta/edición.
- **Archivos modificados:** tokens en Tailwind/CSS y raíz redirigida a
  `/comprar`.
- **Verificación:** `npm run build` correcto. Sesión admin y subida real
  pendientes por requisitos interactivos y token Blob ausente.

### P07 · Consulta pública

- **Archivos creados:** buscador, ficha y alerta de discrepancia.
- **Verificación:** navegador local encontró Arroz Diana y mostró la ficha y
  alerta de Aceite Premier. API pública respondió 200 sin sesión.

### P08 · Carrito y aceptación

- **Archivos creados:** carrito, ítems, total, experiencia de compra y
  `Doc/ACEPTACION.md`; README actualizado.
- **Verificación de navegador:** agregar Arroz Diana, ajustar a 2 unidades,
  agregar Aceite Premier, alerta visible, total $21.000 y vaciar correctamente.
- **Pendientes:** A-01 a A-16 en Vercel; el despliegue requiere commit/push y
  configuración de `BLOB_READ_WRITE_TOKEN`, acciones que no se ejecutaron.

### P09 · Opcionales

- **Implementación:** se confirmó la foto o marcador neutro en el ítem del
  carrito; se agregó el cierre por inactividad, el endpoint admin protegido
  `/api/admin/mantenimiento/cerrar-inactivas` y el escáner QR/código de barras
  con retorno al buscador y alternativa manual.
- **Pruebas de inactividad:** en Postgres se marcó una sesión de prueba con
  31 minutos de antigüedad. `verCarrito` la cerró y creó otra; la función de
  mantenimiento cerró la sesión vencida. Los datos de prueba se limpiaron.
- **Pruebas de interfaz/runtime:** el marcador «Sin foto» se vio en ficha y
  carrito; la ruta del escáner respondió 200 y el endpoint de mantenimiento
  sin sesión respondió 401 con `no-store`. Se simuló un navegador sin cámara
  y se confirmó el aviso con enlace a búsqueda manual.
- **Comandos:** `npm run db:verificar` — 0 fallas; `npm run probar:flujo` —
  15 pasos correctos; `npm test` — 23 pasaron; `npm run build` — correcto.
- **Pendientes:** no hay `BLOB_READ_WRITE_TOKEN` para probar una foto real;
  falta escanear un código con cámara física en HTTPS y completar A-01 a A-19
  en Vercel. No se hizo commit, push ni despliegue.
