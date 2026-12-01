# StudyTime

Aplicación web responsiva para crear y gestionar grupos de estudio universitarios, compartir materiales y organizar sesiones de aprendizaje colaborativo.

## 1. Información del proyecto

* **Nombre:** StudyTime.
* **Interfaz:** HTML5 y CSS3.
* **Lógica:** JavaScript puro (Vanilla JavaScript).
* **Persistencia:** localStorage.
* **Formato de datos:** JSON.
* **Diseño de referencia:** Figma.

El proyecto se desarrolla en dos fases:

* **Fase 1 — Interfaz:** construcción de las pantallas mediante HTML y CSS.
* **Fase 2 — Funcionalidad:** implementación de interacciones y reglas de negocio mediante JavaScript.

La Fase 1 mantiene sus restricciones originales. La Fase 2 habilita JavaScript para implementar el comportamiento de la aplicación.

## 2. Cómo trabajar

* Trabajar únicamente en la pantalla o funcionalidad solicitada.
* Revisar el diseño correspondiente en Figma antes de implementar cambios visuales.
* Reutilizar los componentes y estilos existentes.
* Evitar modificar variables, estilos o estructuras de otras pantallas sin necesidad.
* Verificar los cambios en el navegador, tanto en escritorio como en móvil.
* Al terminar, indicar los archivos creados o modificados y las tareas pendientes.
* Mantener la documentación actualizada cuando cambien las reglas funcionales o técnicas.

Las instrucciones específicas del profesor tendrán prioridad ante cualquier decisión de implementación que entre en conflicto con ellas.

## 3. Estructura del proyecto

La estructura general del repositorio es:

```
study-time/
│
├── index.html
│
├── css/
│   └── styles.css
│
├── js/
│   ├── app.js
│   ├── core/
│   ├── data/
│   ├── services/
│   └── pages/
│
├── img/
│
├── docs/
│   ├── functional-spec.md
│   ├── data-model.md
│   └── javascript-architecture.md
│
└── pages/
    ├── ambos/
    ├── auth/
    ├── organizador/
    └── participante/
```

La carpeta `<span>js/</span>` contendrá la lógica funcional de la aplicación.

La carpeta `<span>docs/</span>` contendrá la documentación complementaria del desarrollo.

## 4. Reglas de HTML

* Utilizar HTML5 semántico.
* Emplear elementos como `<span>header</span>`, `<span>nav</span>`, `<span>main</span>`, `<span>section</span>` y `<span>footer</span>` cuando correspondan.
* Mantener un solo `<span><h1></span>` por página.
* Incluir atributos `<span>alt</span>` en las imágenes.
* Asociar un `<span><label></span>` a cada campo de formulario.
* Utilizar atributos `<span>name</span>` en los campos.
* Incluir validaciones HTML como `<span>required</span>`, `<span>type="email"</span>` y `<span>minlength</span>` cuando corresponda.
* Mantener rutas relativas para imágenes, estilos y navegación.
* Evitar estilos inline.
* No utilizar atributos de eventos JavaScript inline, como `<span>onclick</span>`.

### Formularios

Los formularios deberán contar con:

* Etiquetas asociadas a sus campos.
* Validaciones HTML nativas.
* Mensajes de error en el idioma de la interfaz.
* Validaciones adicionales de negocio cuando sean necesarias.

La validación mediante JavaScript complementará las validaciones nativas del navegador.

### Navegación

* Utilizar `<span><a href></span>` para navegar entre páginas.
* Utilizar botones HTML para ejecutar acciones.
* Utilizar `<span><button type="submit"></span>` para enviar formularios.
* Utilizar `<span><button type="button"></span>` para acciones que no envíen formularios.

## 5. Reglas de CSS

* Utilizar un único archivo compartido: `<span>css/styles.css</span>`.
* Mantener las variables de diseño al inicio del archivo.
* Utilizar nombres de clases claros, preferentemente siguiendo BEM.
* Organizar los estilos por pantalla mediante comentarios.
* Reutilizar componentes y estilos existentes.
* No utilizar estilos inline.
* Evitar `<span>!important</span>`.
* No modificar innecesariamente los estilos de otras pantallas.
* Mantener consistencia visual con Figma.

### Diseño responsive

* Aplicar un enfoque Mobile First.
* Implementar las versiones móvil y escritorio en el mismo HTML.
* Utilizar Flexbox y Grid cuando corresponda.
* Utilizar `<span>@media (min-width: 768px)</span>` como punto de referencia para adaptar el diseño de escritorio.
* No crear archivos HTML independientes para versiones móviles.

## 6. Fase 2 — Implementación funcional con JavaScript

En esta fase se permitirá utilizar JavaScript puro para implementar la lógica y el comportamiento de StudyTime.

### Tecnologías permitidas

* JavaScript nativo.
* Módulos ES mediante `<span>import</span>` y `<span>export</span>`.
* localStorage.
* sessionStorage para la sesión temporal cuando corresponda.
* JSON.
* APIs nativas del navegador cuando sean necesarias.

### Restricciones

* No utilizar frameworks como React, Angular o Vue.
* No utilizar bibliotecas externas, CDNs ni preprocesadores.
* No utilizar bases de datos remotas. Excepción Sprint 2 (rúbrica): dos Netlify Functions para intermediar las APIs Gemini y Open Library, sin almacenar datos ni gestionar autenticación.
* No incorporar dependencias innecesarias.
* No utilizar eventos inline como `<span>onclick</span>`.
* Mantener el código JavaScript en archivos externos dentro de `<span>js/</span>`.

### Organización del código

El código deberá separar:

1. **Core:** almacenamiento, sesión, identificadores y funciones generales.
2. **Data:** información inicial de demostración.
3. **Services:** operaciones y reglas de negocio.
4. **Pages:** interacción entre las páginas HTML y los servicios.

La arquitectura detallada se especifica en `<span>docs/javascript-architecture.md</span>`.

### Inicialización

Se utilizará `<span>js/app.js</span>` como punto de entrada de las páginas que requieran JavaScript.

Cada página identificará su tipo mediante un atributo `<span>data-page</span>` en el elemento `<span>body</span>`.

Ejemplo:

```
<body data-page="dashboard">
```

Los módulos necesarios se ejecutarán según la página actual.

Se utilizarán rutas relativas para cargar el archivo principal.

Desde `<span>index.html</span>`:

```
<script type="module" src="js/app.js"></script>
```

Desde una página dentro de `<span>pages/<grupo>/</span>`:

```
<script type="module" src="../../js/app.js"></script>
```

La aplicación deberá ejecutarse mediante un servidor local compatible con módulos ES, como Live Server de Visual Studio Code.

## 7. Almacenamiento y persistencia

Los datos de la aplicación se almacenarán localmente mediante `<span>localStorage</span>`.

La estructura principal incluirá:

* Usuarios.
* Grupos.
* Integraciones a grupos.
* Solicitudes.
* Sesiones.
* Asistencias.
* Actividades.
* Materiales.
* Notificaciones.
* Mensajes.

Los datos se organizarán mediante estructuras JavaScript y se serializarán a JSON para su almacenamiento.

### Datos iniciales

La primera inicialización incluirá diez grupos de demostración y cuentas de prueba.

Los datos iniciales se cargarán una sola vez y no deberán sobrescribir las modificaciones realizadas posteriormente.

Los usuarios nuevos no pertenecerán automáticamente a los grupos de demostración.

### Limitaciones

El almacenamiento local implica que:

* Los datos pertenecen al navegador utilizado.
* No existe sincronización entre diferentes dispositivos.
* No existe comunicación en tiempo real entre usuarios.
* Los datos pueden ser modificados por quien tenga acceso al navegador.
* La autenticación es únicamente una simulación académica.

No se deben almacenar contraseñas personales reales ni considerar esta implementación un sistema de autenticación seguro.

## 8. Alcance funcional

Las funcionalidades principales de StudyTime son:

* Registro, inicio y cierre de sesión.
* Dashboard dinámico.
* Exploración y creación de grupos.
* Solicitudes de ingreso.
* Gestión de integrantes y roles.
* Administración y archivado de grupos.
* Transferencia de organización.
* Programación y consulta de sesiones.
* Control de asistencia.
* Actividades y tareas compartidas.
* Materiales mediante enlaces y apuntes.
* Notificaciones internas.
* Calendario.
* Progreso colectivo.
* Edición del perfil.
* Simulación de una sala de estudio y chat textual.

Las reglas detalladas de cada funcionalidad se encuentran en `<span>docs/functional-spec.md</span>`.

La estructura de entidades y sus relaciones se encuentran en `<span>docs/data-model.md</span>`.

## 9. Funcionalidades fuera del alcance

Por las limitaciones de tiempo y la ausencia de backend, no se implementarán:

* Recuperación de contraseña.
* Autenticación real mediante Google o Microsoft.
* Videollamadas y transmisión de audio.
* Compartir pantalla real.
* Almacenamiento o subida real de archivos.
* Sincronización entre dispositivos.
* Notificaciones push o por correo electrónico.
* Chat en tiempo real entre diferentes dispositivos.

Las funcionalidades que se mantienen como simulaciones deberán indicarse claramente y no presentarse como servicios reales.

## 10. Pruebas y verificación

Cada funcionalidad deberá probarse antes de continuar con la siguiente.

Se comprobará:

* Navegación entre páginas.
* Validación de formularios.
* Permisos según el rol del usuario.
* Integridad de las relaciones entre entidades.
* Persistencia de los datos.
* Actualización de información entre pantallas.
* Estados vacíos y mensajes de error.
* Comportamiento responsive.

Se deberá verificar que las operaciones no generen registros duplicados ni relaciones inválidas.

## 11. Documentación complementaria

Los siguientes documentos amplían las reglas de desarrollo:


| Documento                                      | Contenido                                       |
| ---------------------------------------------- | ----------------------------------------------- |
| `<span>docs/functional-spec.md</span>`         | Funcionalidades y reglas de negocio             |
| `<span>docs/data-model.md</span>`              | Entidades, atributos y relaciones               |
| `<span>docs/javascript-architecture.md</span>` | Organización y responsabilidades de JavaScript |

`<span>SPEC.md</span>` establece las reglas generales del proyecto. Los documentos complementarios detallan su implementación.

---

## 12. Implementación Sprint 2

Consulta README.md, docs/agente-ia.md y docs/sprint-2-entrega.md para la arquitectura implementada, las pruebas, los pasos de Netlify y las limitaciones comprobadas.

**Fin de SPEC.md.**
