# StudyTime — Arquitectura JavaScript

> **Nota Sprint 2 (versión 2.0.0):** este documento conserva la propuesta de diseño original. La implementación usa módulos ES, localStorage y dos funciones serverless de Netlify únicamente para Gemini y Open Library. Consulta README.md, agente-ia.md y sprint-2-entrega.md para el código, alcance real y pruebas. Los nombres concretos de campos/archivos pueden diferir de esta propuesta.

**Versión:** 1.0
**Estado:** Propuesta para implementación
**Tecnología:** JavaScript puro (Vanilla JavaScript)

## 1. Objetivo

Definir la organización del código JavaScript de StudyTime, estableciendo las responsabilidades de cada módulo, sus dependencias y la comunicación entre las páginas HTML y los datos almacenados localmente.

La arquitectura debe facilitar el desarrollo progresivo de las funcionalidades, evitar la duplicación de código y permitir que las diferentes pantallas compartan la misma información.

## 2. Principios de arquitectura

La implementación seguirá estos principios:

1. JavaScript puro, sin frameworks ni bibliotecas externas.
2. Utilización de módulos nativos de JavaScript mediante `<span>import</span>` y `<span>export</span>`.
3. Separación entre almacenamiento, lógica de negocio y comportamiento de las páginas.
4. Reutilización de servicios para evitar duplicar operaciones.
5. Persistencia mediante `<span>localStorage</span>`.
6. Uso de JSON para organizar los datos.
7. Validación de permisos y reglas de negocio antes de modificar información.
8. Utilización de `<span>addEventListener</span>` para gestionar interacciones.
9. No se utilizarán eventos inline como `<span>onclick</span>`.
10. Las páginas HTML conservarán su estructura y navegación mediante enlaces relativos.

## 3. Estructura de archivos

La carpeta `<span>js/</span>` tendrá la siguiente organización:

```
js/
│
├── app.js
│
├── core/
│   ├── storage.js
│   ├── auth-session.js
│   ├── ids.js
│   ├── validation.js
│   └── ui.js
│
├── data/
│   └── seed.js
│
├── services/
│   ├── auth.service.js
│   ├── groups.service.js
│   ├── sessions.service.js
│   ├── activities.service.js
│   ├── materials.service.js
│   ├── notifications.service.js
│   ├── messages.service.js
│   └── profile.service.js
│
└── pages/
    ├── auth.js
    ├── dashboard.js
    ├── notifications.js
    ├── explore.js
    ├── groups.js
    ├── group-creation.js
    ├── materials.js
    ├── sessions.js
    ├── calendar.js
    ├── tasks.js
    ├── progress.js
    └── settings.js
```

La estructura es una propuesta inicial de implementación. Podrá ajustarse si durante el desarrollo se identifica una necesidad real, evitando crear módulos innecesarios.

## 4. Responsabilidad de cada módulo

### 4.1. Archivo principal

`<strong><span>app.js</span></strong>`

Será el punto de entrada de JavaScript.

Responsabilidades:

* Identificar la página HTML actual.
* Leer el atributo `<span>data-page</span>` del elemento `<span>body</span>`.
* Importar el módulo correspondiente.
* Ejecutar la función de inicialización de la página.
* Comprobar que los datos de StudyTime estén inicializados.

Cada módulo de página tendrá una función `<span>init()</span>` que ejecutará sus eventos y comportamientos.

### 4.2. Core

`<strong><span>storage.js</span></strong>`

Administrará la persistencia de datos.

Responsabilidades:

* Leer la base de datos local.
* Guardar cambios en `<span>localStorage</span>`.
* Inicializar una estructura vacía cuando corresponda.
* Validar que los datos almacenados puedan recuperarse.
* Proporcionar funciones centralizadas para consultar y actualizar información.

`<strong><span>auth-session.js</span></strong>`

Administrará la sesión del usuario autenticado.

Responsabilidades:

* Identificar al usuario actual.
* Mantener la sesión.
* Aplicar la opción «Recordarme».
* Finalizar la sesión.
* Comprobar si el usuario tiene una sesión activa.

`<strong><span>ids.js</span></strong>`

Generará identificadores únicos para nuevos registros.

Se utilizarán identificadores de texto, sin depender de bibliotecas externas.

`<strong><span>validation.js</span></strong>`

Contendrá validaciones reutilizables.

Ejemplos:

* Comprobación de campos obligatorios.
* Validación de correos.
* Validación de contraseñas.
* Comprobación de fechas y horarios.
* Validación de enlaces.

`<strong><span>ui.js</span></strong>`

Contendrá funciones visuales reutilizables.

Ejemplos:

* Mostrar ventanas modales.
* Cerrar ventanas modales.
* Mostrar mensajes de éxito o error.
* Solicitar confirmaciones.
* Gestionar mensajes temporales.

### 4.3. Data

`<strong><span>seed.js</span></strong>`

Contendrá los datos iniciales de demostración.

Incluirá:

* Diez grupos de estudio.
* Cinco cuentas de organizadores.
* Cinco cuentas adicionales de participantes.
* Integraciones entre usuarios y grupos.
* Sesiones de ejemplo.
* Actividades de ejemplo.
* Materiales de ejemplo.
* Notificaciones iniciales cuando sean necesarias para las demostraciones.

Los datos iniciales se cargarán únicamente durante la primera inicialización de la aplicación.

No deberán sobrescribir los cambios realizados posteriormente.

### 4.4. Services

Los servicios concentrarán las operaciones y reglas de negocio.

`<strong><span>auth.service.js</span></strong>`

* Registrar usuarios.
* Iniciar sesión.
* Validar credenciales.
* Comprobar correos duplicados.

`<strong><span>groups.service.js</span></strong>`

* Crear grupos.
* Consultar grupos.
* Buscar y filtrar grupos.
* Gestionar integrantes.
* Crear y procesar solicitudes.
* Transferir organización.
* Archivar, reactivar y eliminar grupos.
* Comprobar permisos y capacidades.

`<strong><span>sessions.service.js</span></strong>`

* Crear sesiones.
* Registrar propuestas.
* Aprobar, rechazar y modificar sesiones.
* Cancelar y completar sesiones.
* Registrar respuestas de asistencia.

`<strong><span>activities.service.js</span></strong>`

* Crear actividades.
* Editar y eliminar actividades.
* Resolver y reabrir actividades.
* Consultar tareas pendientes.

`<strong><span>materials.service.js</span></strong>`

* Compartir materiales.
* Registrar enlaces y apuntes.
* Buscar y filtrar recursos.

`<strong><span>notifications.service.js</span></strong>`

* Generar notificaciones.
* Consultar notificaciones por usuario.
* Marcar notificaciones como leídas.

`<strong><span>messages.service.js</span></strong>`

* Enviar mensajes.
* Consultar el historial de una sesión.
* Conservar la autoría de cada mensaje.

`<strong><span>profile.service.js</span></strong>`

* Consultar perfiles.
* Actualizar información personal y académica.

Los servicios no deberán depender de los módulos visuales de las páginas.

### 4.5. Pages

Los módulos de páginas gestionarán la interacción entre el HTML y los servicios.

`<strong><span>auth.js</span></strong>`

* Registro.
* Inicio de sesión.
* Validaciones de formularios.
* Mostrar u ocultar contraseñas.

`<strong><span>dashboard.js</span></strong>`

* Saludo personalizado.
* Indicadores y grupos.
* Próximas sesiones.
* Actividades pendientes.
* Novedades.

`<strong><span>notifications.js</span></strong>`

* Lista de notificaciones.
* Filtros de lectura.
* Navegación hacia los elementos relacionados.

`<strong><span>explore.js</span></strong>`

* Búsqueda de grupos.
* Filtros por modalidad.
* Detalles públicos.
* Solicitudes de ingreso.
* Confirmación del envío.

`<strong><span>groups.js</span></strong>`

* Mis grupos.
* Detalles del grupo.
* Administración del grupo.
* Integrantes y solicitudes pendientes.

`<strong><span>group-creation.js</span></strong>`

* Formulario de creación.
* Primera sesión.
* Actualización del resumen.
* Confirmación de creación.

`<strong><span>materials.js</span></strong>`

* Consulta de materiales.
* Registro de recursos.
* Búsqueda y filtros.

`<strong><span>sessions.js</span></strong>`

* Propuestas de sesiones.
* Aprobación y modificación.
* Asistencia.
* Sala de estudio simulada.
* Chat textual.

`<strong><span>calendar.js</span></strong>`

* Vista mensual.
* Navegación entre meses.
* Filtros por grupo.
* Consulta de sesiones.

`<strong><span>tasks.js</span></strong>`

* Consulta de actividades.
* Filtros y ordenamiento.
* Cambios de estado.

`<strong><span>progress.js</span></strong>`

* Cálculo del progreso colectivo.
* Indicadores de avance de los grupos.

`<strong><span>settings.js</span></strong>`

* Consulta y edición del perfil.

## 5. Inicialización de la aplicación

Todas las páginas que necesiten JavaScript utilizarán `<span>app.js</span>` como punto de entrada.

Se identificará la pantalla mediante un atributo en el elemento `<span>body</span>`.

Ejemplo:

```
<body data-page="dashboard">
```

La página principal y las páginas internas cargarán el archivo principal utilizando sus respectivas rutas relativas.

Ejemplo para `<span>index.html</span>`:

```
<script type="module" src="js/app.js"></script>
```

Ejemplo para una página dentro de `<span>pages/ambos/</span>`:

```
<script type="module" src="../../js/app.js"></script>
```

El archivo `<span>app.js</span>` identificará el valor de `<span>data-page</span>` y ejecutará el módulo correspondiente.

Se utilizará una única entrada de JavaScript por página.

## 6. Comunicación entre módulos

La arquitectura seguirá tres niveles:

1. **Pages:** reciben acciones del usuario y actualizan la interfaz.
2. **Services:** ejecutan operaciones y verifican las reglas de negocio.
3. **Core:** administra almacenamiento, sesiones y funciones generales.

Ejemplo de una solicitud de ingreso:

```
explore.js
    |
    v
groups.service.js
    |
    v
storage.js
    |
    v
notifications.service.js
    |
    v
storage.js
```

El módulo visual no modificará directamente la estructura de datos. Las operaciones se realizarán mediante los servicios correspondientes.

## 7. Almacenamiento

La aplicación utilizará una estructura central en `<span>localStorage</span>`.

Clave principal:

`<span>studyTimeDB</span>`

Contenido:

```
const studyTimeDB = {
  version: 1,

  users: [],
  groups: [],
  memberships: [],
  requests: [],

  sessions: [],
  attendances: [],

  activities: [],
  materials: [],

  notifications: [],
  messages: []
};
```

La estructura se convertirá a JSON antes de almacenarse.

Se utilizarán funciones centralizadas de lectura y escritura para evitar que cada página modifique directamente el almacenamiento.

### Sesión del usuario

La identificación del usuario autenticado se manejará separadamente de los datos principales.

* Si el usuario selecciona «Recordarme», la sesión podrá conservarse en `<span>localStorage</span>`.
* Si no selecciona esa opción, se utilizará `<span>sessionStorage</span>`.
* Al cerrar sesión se eliminará la identificación de sesión correspondiente.

### Consistencia de los datos

Las operaciones relacionadas deberán validarse y prepararse antes de guardar el estado actualizado.

Ejemplo: aceptar una solicitud deberá actualizar la solicitud, crear la integración y generar las notificaciones relacionadas antes de persistir el resultado.

No se guardarán los cambios si las validaciones fallan.

## 8. Inicialización de datos de demostración

La aplicación comprobará si existe una base de datos local inicializada.

Si no existe:

1. Se creará la estructura inicial.
2. Se cargarán los diez grupos.
3. Se registrarán las diez cuentas de demostración.
4. Se crearán sus integraciones.
5. Se incorporarán los datos de ejemplo.
6. Se guardará la estructura inicial.

Si la base de datos ya existe:

* Se recuperarán los datos guardados.
* No se volverán a insertar los grupos.
* No se sobrescribirán modificaciones anteriores.

La reinicialización de los datos se realizará únicamente mediante una acción explícita de desarrollo.

## 9. Navegación y comportamiento de las páginas

* La navegación entre páginas utilizará enlaces HTML con rutas relativas.
* Los formularios utilizarán eventos `<span>submit</span>`.
* Los botones de acciones utilizarán `<span>addEventListener</span>`.
* Las operaciones de creación y eliminación tendrán validaciones.
* Las acciones importantes podrán solicitar confirmación.
* Los estados vacíos se mostrarán dinámicamente.
* Los mensajes y datos de usuario se insertarán en el DOM de forma segura.

No se utilizarán eventos inline ni se incluirá lógica JavaScript directamente en los documentos HTML.

## 10. Ejecución del proyecto

Como se utilizarán módulos nativos de JavaScript, el proyecto deberá ejecutarse mediante un servidor local.

Se podrá utilizar Live Server de Visual Studio Code.

No se recomienda abrir directamente los archivos HTML mediante `<span>file://</span>`, porque los módulos JavaScript pueden no funcionar correctamente en ese contexto.

## 11. Limitaciones técnicas

La arquitectura está diseñada para una demostración académica local.

No incluirá:

* Backend.
* Base de datos remota.
* Autenticación segura.
* Sincronización entre dispositivos.
* Comunicación en tiempo real.
* Videollamadas.
* Subida real de archivos.
* Servicios externos de autenticación.
* Notificaciones push.

Los datos de `<span>localStorage</span>` podrán ser modificados por quien tenga acceso al navegador y no deben considerarse seguros.

## 12. Orden de implementación

El desarrollo se realizará progresivamente:

1. Core y almacenamiento.
2. Datos iniciales y cuentas de demostración.
3. Autenticación.
4. Dashboard dinámico.
5. Exploración y creación de grupos.
6. Solicitudes e integrantes.
7. Notificaciones.
8. Gestión de grupos.
9. Sesiones y asistencias.
10. Actividades y tareas.
11. Materiales y mensajes.
12. Calendario y progreso.
13. Perfil.
14. Pruebas de integración.

Cada etapa deberá probarse antes de avanzar a la siguiente.

---

**Fin de la arquitectura JavaScript.**
