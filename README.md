# StudyTime · Sprint 2

Aplicación web académica para crear grupos de estudio, coordinar sesiones y compartir recursos. Versión 3.0.0: rediseño visual unificado, navegación lateral responsiva y 25 pantallas funcionales.

## Inicio rápido

**Requisitos:** Node.js 22 o superior, navegador moderno. No se necesitan frameworks, dependencias npm ni una base de datos externa.

```bash
npm ci
npm test
npm start
```

Abre http://localhost:8000. El servidor de desarrollo tiene las mismas rutas de API que Netlify. No abras los archivos mediante `file://`, porque se utilizan módulos ES.

En la Landing Page pulsa **Probar demo**. También puedes seleccionar una cuenta demo en Inicio de sesión.

| Cuenta | Correo | Contraseña de demostración |
|---|---|---|
| Alex (organiza grupos y participa en otros) | alex@demo.edu.pe | StudyTime2026! |
| Jorge (para probar solicitudes a otros grupos) | jorge@demo.edu.pe | StudyTime2026! |

**Todas las cuentas demo** tienen la misma contraseña de prueba. También puedes registrar una cuenta nueva con un correo ficticio y una contraseña de 13 caracteres o más. Los datos nuevos no se incorporan automáticamente a los grupos existentes.

> La autenticación y la persistencia son simulaciones locales para la evaluación universitaria. No uses contraseñas personales reales. Los usuarios que cambian de sesión en el mismo navegador sí comparten la base demo; dispositivos y navegadores diferentes no sincronizan datos.

## Desplegar en Netlify

### Opción recomendada: repositorio de GitHub

1. Descomprime este ZIP. Si estás actualizando tu repositorio de StudyTime, copia estos archivos a la raíz del repositorio y conserva su historial Git. No elimines la carpeta `.git`.
2. Confirma y sube los cambios a tu rama `development` o a la rama que decida el equipo. Fusiona a la rama de producción cuando corresponda.
3. En Netlify crea/importa tu proyecto **desde Git** y selecciona el repositorio y la rama de publicación.
4. Netlify detectará `netlify.toml`. Si necesitas introducir los campos manualmente:

| Ajuste | Valor |
|---|---|
| Base directory | vacío (raíz del repositorio) |
| Build command | `npm run build` |
| Publish directory | `dist` |
| Functions directory | `netlify/functions` |
| Node.js | 22 |

5. En Google AI Studio crea una clave en https://aistudio.google.com/apikey. Usa un proyecto con nivel gratuito, sin activar facturación si deseas evitar cargos.
6. En Netlify, en **Project configuration → Environment variables**, agrega:
   - `GEMINI_API_KEY`: tu clave (secreto, disponible para Functions).
   - `GEMINI_MODEL`: opcional, por defecto `gemini-3.1-flash-lite`.
7. Realiza un nuevo despliegue para aplicar las variables. Abre el dominio asignado por Netlify.
8. Comprueba la Landing Page, inicia sesión con la cuenta demo, abre el asistente y consulta tus tareas. En Biblioteca o Materiales del grupo prueba buscar libros.

### Alternativa: Netlify CLI

Desde la raíz del proyecto:

```bash
npx netlify-cli login
npx netlify-cli init
npx netlify-cli deploy --build --prod
```

Configura las variables secretas desde la interfaz de Netlify y despliega nuevamente. No uses un despliegue exclusivamente estático de `dist` por arrastrar y soltar si necesitas las funciones serverless: estas deben desplegarse con la aplicación. La clave nunca debe colocarse en `js/`, HTML, el repositorio ni en `netlify.toml`.

### Probar Gemini localmente

Para PowerShell:

```powershell
$env:GEMINI_API_KEY = "TU_CLAVE"
npm start
```

En macOS/Linux:

```bash
GEMINI_API_KEY="TU_CLAVE" npm start
```

No es necesario configurar Gemini para usar las funcionalidades locales de StudyTime. El asistente indica claramente cuando está en modo local y puede consultar grupos, tareas y sesiones, sugerir un plan basado en tus datos, buscar libros y proponer solicitudes de ingreso o resolución de tareas con confirmación, sin generación de texto por IA.

## Funcionalidades

- Landing Page con acceso directo a la demo, navegación y acciones.
- Registro, inicio/cierre de sesión, recordar sesión, validación y edición de perfil.
- Diseño adaptable con menú lateral de 11 secciones, búsqueda global, sección activa, contadores, colapso en escritorio y menú móvil.
- Dashboard ilustrado con métricas derivadas de los datos, avatares y estados vacíos.
- 13 ilustraciones SVG locales y portadas temáticas por curso.
- Pantallas dedicadas de Solicitudes, Biblioteca, Asistente Study, Actividades e Integrantes.
- Exploración por curso, nombre, tema, ID y modalidad; creación de grupos.
- Solicitudes de ingreso, aceptación, rechazo, cancelación, cupos e integrantes.
- Gestión de grupos, transferencia del rol, archivado, reactivación y eliminación con confirmación.
- Programación de sesiones o propuestas según rol, asistencia, calendario mensual y sala/chat local.
- Actividades compartidas, creación, edición, resolución, reapertura y eliminación.
- Plan de estudio con temas y progreso; material textual o mediante enlaces.
- API REST de Open Library para consultar libros y conservar enlaces académicos.
- Notificaciones internas y actualización de lectura.
- Agente Study con herramientas, conversación, voz cuando el navegador la permita y confirmaciones explícitas.

## APIs y arquitectura

| Servicio | Ruta de StudyTime | Proveedor |
|---|---|---|
| Agente IA generativa | POST `/api/chat` | Gemini API, `generateContent` + function calling |
| Biblioteca | GET `/api/books?q=algoritmos` | Open Library Search API |

Gemini ofrece una cuota gratuita para modelos compatibles, con límites y disponibilidad sujetos al proveedor. La API key se guarda en la configuración privada de Netlify. Las consultas y algunos datos mínimos de las herramientas se envían al proveedor; no compartas información personal o sensible (el nivel gratuito puede usar datos para mejorar sus productos). La API de libros no usa clave.

Los endpoints están implementados en `netlify/functions/`; los datos permanecen en un `localStorage` del navegador. Las funciones de Netlify solo actúan de intermediario de las APIs, no son un servidor de autenticación ni una base de datos.

```
index.html                 Landing Page
pages/                     24 pantallas internas (25 HTML con index.html)
css/styles.css             Sistema visual StudyTime 3.0
img/covers/                13 ilustraciones SVG locales
js/app.js                  Entrada, enrutamiento de módulos y sesión
js/core/                   Almacenamiento, sesión, utilidades DOM y accesibilidad
js/data/seed.js             Cuentas y diez grupos de demostración
js/services/               Reglas de negocio, autenticación, libros y agente
js/pages/                  Comportamiento de formularios y renderizado dinámico
netlify/functions/         Funciones chat y books
scripts/                   Build y servidor local sin dependencias
tests/                     Pruebas automatizadas de lógica, herramientas y APIs
docs/                      Especificaciones originales y documentación Sprint 2
netlify.toml               Configuración de despliegue
```

## Verificación

`npm test`: 20 pruebas automatizadas de negocio, permisos, almacenamiento, agente, navegación y renderizadores con DOM simulado y endpoints con respuestas de APIs simuladas. `npm run build` copia únicamente los recursos públicos a `dist/`. Se verificaron los 25 HTML y sus referencias locales, además de los enlaces generados y los manejadores de acciones. Consulta `docs/v3-diseno-y-pruebas.md`.

**Pendiente de comprobación en un navegador real / dominio publicado:** pruebas visuales escritorio y móvil, llamadas reales a Gemini con tu propia clave y resultados en vivo de Open Library. No se realizó un despliegue público desde este paquete y por ello todavía no hay URL pública. El plan de prueba manual y las evidencias reales requeridas por la rúbrica se describen en `docs/sprint-2-entrega.md`.

## Fuentes técnicas

- Gemini API – precios: https://ai.google.dev/gemini-api/docs/pricing
- Gemini API – function calling: https://ai.google.dev/gemini-api/docs/function-calling
- Open Library Search API: https://openlibrary.org/dev/docs/api/search
- Netlify Functions: https://docs.netlify.com/build/functions/get-started/
- Variables de entorno de Netlify: https://docs.netlify.com/build/functions/environment-variables/
