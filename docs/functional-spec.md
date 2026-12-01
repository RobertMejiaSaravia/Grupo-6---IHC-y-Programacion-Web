# StudyTime — Especificación funcional

> **Nota Sprint 2 (versión 2.0.0):** este documento conserva la propuesta de diseño original. La implementación usa módulos ES, localStorage y dos funciones serverless de Netlify únicamente para Gemini y Open Library. Consulta README.md, agente-ia.md y sprint-2-entrega.md para el código, alcance real y pruebas. Los nombres concretos de campos/archivos pueden diferir de esta propuesta.

**Versión:** 1.0
**Estado:** Borrador para desarrollo
**Proyecto:** StudyTime

## 1. Objetivo

StudyTime es una aplicación web responsiva que permite a estudiantes universitarios organizar grupos de estudio, compartir recursos, programar sesiones y realizar actividades académicas colaborativas.

Esta especificación define el comportamiento funcional de la aplicación y las reglas que deberá cumplir su implementación con JavaScript.

## 2. Alcance del proyecto

La aplicación se desarrollará utilizando:

* HTML5.
* CSS3.
* JavaScript puro (Vanilla JavaScript).
* localStorage para la persistencia de datos.
* JSON para organizar la información.

No se utilizarán frameworks ni bibliotecas externas.

El proyecto no tendrá backend, base de datos remota ni sincronización entre dispositivos. Las funcionalidades de autenticación, notificaciones y comunicación serán simulaciones locales para fines académicos.

## 3. Usuarios y roles

### 3.1. Usuarios

Cada usuario tendrá una cuenta con información personal y académica.

Podrá:

* Registrarse.
* Iniciar y cerrar sesión.
* Consultar y editar su perfil.
* Explorar grupos.
* Crear grupos.
* Participar en varios grupos.

### 3.2. Roles dentro de los grupos

Los roles serán independientes para cada grupo.

**Organizador:**

* Administrar la información del grupo.
* Gestionar integrantes.
* Aceptar y rechazar solicitudes.
* Crear, modificar y cancelar sesiones.
* Crear, editar y eliminar actividades.
* Reabrir actividades resueltas.
* Archivar, reactivar y eliminar el grupo.
* Transferir la organización.

**Participante:**

* Consultar información del grupo.
* Proponer sesiones.
* Responder solicitudes de asistencia.
* Consultar y resolver actividades.
* Compartir materiales.
* Participar en el chat de las sesiones.

Un usuario podrá ser organizador en un grupo y participante en otros.

## 4. Funcionalidades principales

### 4.1. Autenticación

**Registro:**

* Registrar nombre, apellidos, correo y contraseña.
* Validar los campos obligatorios.
* Validar el formato del correo.
* Comprobar que el correo no esté registrado.
* Exigir una contraseña de más de 12 caracteres, según el diseño de registro.
* Comprobar que ambas contraseñas coincidan.
* Guardar la cuenta localmente.

**Inicio de sesión:**

* Validar correo y contraseña.
* Identificar al usuario.
* Iniciar su sesión.
* Permitir la opción «Recordarme» dentro de las posibilidades del almacenamiento local.

**Cierre de sesión:**

* Finalizar la sesión actual.
* Regresar a la página de inicio.

No se implementará recuperación de contraseña ni autenticación real mediante Google o Microsoft.

### 4.2. Dashboard

El Dashboard mostrará información personalizada según la actividad del usuario:

* Grupos activos.
* Próximas sesiones.
* Actividades pendientes.
* Progreso de los grupos.
* Novedades y notificaciones.

Para usuarios recién registrados:

* No se mostrarán grupos ficticios como si ya pertenecieran a ellos.
* Los contadores comenzarán en cero.
* Se mostrarán mensajes de bienvenida.
* Se ofrecerán las opciones «Explorar grupos» y «Crear grupo».

Se utilizará un único dashboard dinámico.

### 4.3. Explorar grupos

Los usuarios podrán consultar los grupos disponibles.

La búsqueda permitirá encontrar grupos por:

* Nombre.
* Curso.
* Tema.
* Identificador del grupo.

También podrán filtrar por modalidad:

* Presencial.
* Virtual.
* Híbrido.

Cada grupo mostrará información pública:

* Nombre.
* Curso y tema.
* Descripción general.
* Organizador.
* Modalidad.
* Capacidad y lugares disponibles.

La información privada, como los nombres de los integrantes, el calendario detallado, las actividades y los materiales, estará disponible únicamente para los miembros aceptados.

### 4.4. Crear grupos

Cualquier usuario registrado podrá crear un grupo.

El formulario incluirá:

**Información del grupo:**

* Nombre.
* Curso.
* Tema.
* Descripción.
* Objetivo.

**Primera sesión:**

* Fecha.
* Hora de inicio.
* Hora de finalización.
* Modalidad.
* Ubicación.
* Enlace de reunión.

**Integrantes y organización:**

* Capacidad máxima.
* Modalidad de ingreso.
* Descripción textual del material inicial.

Reglas:

* El creador será automáticamente el organizador.
* El organizador contará dentro de la capacidad máxima.
* El ingreso será exclusivamente mediante solicitud.
* La primera sesión se registrará junto con el grupo y quedará aprobada automáticamente.
* El resumen del grupo se actualizará mientras se completa el formulario.
* Cancelar la creación regresará siempre a Explorar.

### 4.5. Solicitudes de ingreso

Los usuarios podrán solicitar incorporarse a grupos que tengan disponibilidad.

Estados:

* Pendiente.
* Aceptada.
* Rechazada.
* Cancelada.

Reglas:

* No se permiten solicitudes pendientes duplicadas.
* El usuario podrá cancelar su solicitud mientras esté pendiente.
* El organizador podrá aceptar o rechazar solicitudes.
* La aceptación generará una integración con rol de participante.
* Se comprobará nuevamente la capacidad antes de aceptar.
* Si una solicitud es rechazada o cancelada, el usuario podrá solicitar nuevamente si existe disponibilidad.
* No habrá lista de espera.
* Los grupos archivados o completos no aceptarán nuevas solicitudes.

### 4.6. Gestión de grupos

El organizador podrá:

* Modificar curso, tema y descripción.
* Modificar la capacidad máxima.
* Consultar integrantes.
* Retirar integrantes.
* Gestionar solicitudes.
* Modificar sesiones.
* Transferir la organización.
* Archivar y reactivar el grupo.
* Eliminar permanentemente el grupo.

Reglas para integrantes:

* Los participantes podrán abandonar libremente el grupo.
* El organizador deberá transferir la organización antes de abandonar un grupo que tenga otros integrantes.
* Si es el único integrante, podrá eliminar el grupo.
* Cuando un integrante sea retirado o abandone el grupo, perderá acceso al contenido privado, pero se conservará su autoría en mensajes y materiales anteriores.

**Transferencia de organización:**

* Solo podrá transferirse a un integrante activo.
* El nuevo organizador asumirá el rol organizador.
* El organizador anterior pasará a participante.

**Archivado:**

* Archivar y finalizar representan el mismo estado.
* El grupo dejará de aparecer entre los grupos activos.
* Se conservará su historial.
* No se permitirán nuevas sesiones, actividades ni solicitudes.
* El organizador podrá reactivarlo.

**Eliminación permanente:**

* Se eliminará el grupo y su información asociada, incluyendo sesiones, asistencias, solicitudes, actividades, materiales y mensajes.

### 4.7. Sesiones de estudio

Los grupos podrán tener múltiples sesiones.

El formulario de programación se implementará como una ventana modal dentro de Mi grupo.

Campos:

* Nombre de la sesión.
* Descripción.
* Fecha.
* Hora de inicio y finalización.
* Modalidad.
* Ubicación.
* Enlace de reunión.

Estados:

* Pendiente.
* Programada.
* Rechazada.
* Completada.
* Cancelada.

Reglas:

* Las sesiones creadas por el organizador se aprobarán automáticamente.
* Las propuestas de los participantes quedarán pendientes.
* El organizador podrá aprobar, modificar o rechazar propuestas.
* Las sesiones aprobadas aparecerán en el calendario.
* El organizador podrá marcar las sesiones como completadas o canceladas.

**Asistencia:**

Cada integrante podrá indicar:

* Voy.
* No voy.
* Sin respuesta.

La respuesta podrá cambiarse hasta el inicio de la sesión.

### 4.8. Actividades y tareas

Las actividades serán compartidas por todos los integrantes del grupo.

El organizador podrá:

* Crear actividades.
* Editar actividades.
* Eliminar actividades.
* Reabrir actividades resueltas.

Cualquier integrante podrá marcar una actividad como resuelta.

Estados:

* Disponible.
* Resuelta.

No habrá asignaciones individuales, puntuaciones ni obligaciones personales.

La pantalla Mis tareas reunirá las actividades de los grupos del usuario y permitirá filtrarlas y ordenarlas.

### 4.9. Materiales

Los integrantes podrán compartir recursos educativos.

Tipos:

* Documentos.
* Presentaciones.
* Vídeos.
* Enlaces de Google Drive.
* Páginas web.
* Apuntes textuales.

Reglas:

* Los materiales pertenecerán a un grupo.
* Se registrará quién compartió cada recurso.
* Se permitirá buscar y filtrar materiales.
* Los enlaces se abrirán externamente.
* Los apuntes podrán almacenarse como texto.

No se implementará almacenamiento ni subida real de archivos.

### 4.10. Notificaciones

StudyTime tendrá un centro de notificaciones interno.

Eventos principales:

* Nueva solicitud de ingreso.
* Solicitud aceptada o rechazada.
* Nueva propuesta de sesión.
* Sesión aprobada, modificada o cancelada.
* Nueva actividad.
* Nuevo material compartido.
* Integrante retirado.
* Transferencia de organización.

Cada notificación tendrá:

* Destinatario.
* Tipo.
* Título.
* Mensaje.
* Fecha.
* Estado de lectura.
* Referencia al grupo o evento relacionado, cuando corresponda.

Marcar una notificación como leída no ejecutará automáticamente su acción asociada.

No habrá notificaciones por correo electrónico ni notificaciones push.

### 4.11. Calendario

El calendario mostrará las sesiones programadas de los grupos a los que pertenece el usuario.

Permitirá:

* Consultar por mes.
* Navegar entre meses.
* Volver a la fecha actual.
* Filtrar por grupo.
* Consultar las próximas sesiones.
* Acceder a los detalles de una sesión.

### 4.12. Progreso

El progreso será colectivo y se calculará a partir de los datos de los grupos.

Se mostrarán:

* Grupos activos.
* Temas estudiados y pendientes, cuando estén definidos en el plan.
* Porcentaje de avance.
* Resumen de actividades completadas.

No se implementarán inicialmente rachas, logros avanzados ni puntuaciones individuales.

### 4.13. Perfil

El usuario podrá consultar y editar:

* Nombre.
* Apellidos.
* Información personal.
* Universidad.
* Carrera.
* Semestre.

El correo se mostrará, pero no se modificará desde el formulario básico de perfil.

La subida real de fotografías no será prioritaria. Se podrá utilizar un avatar predeterminado o iniciales.

Las pestañas de Cuenta y seguridad y preferencias avanzadas de Notificaciones quedan fuera del alcance inicial.

### 4.14. Sala de estudio

La sala de estudio será una simulación visual.

Se representarán:

* Participantes.
* Estado visual de micrófono y cámara.
* Cronómetro.
* Controles de reunión.
* Chat de la sesión.

No habrá videollamadas, audio, transmisión ni uso real de cámara o pantalla compartida.

El chat será local, textual y persistirá en el navegador.

## 5. Datos iniciales de demostración

La primera inicialización de StudyTime incorporará diez grupos:


| ID      | Nombre                            | Curso                             | Modalidad  | Integrantes / Cupo |
| ------- | --------------------------------- | --------------------------------- | ---------- | ------------------ |
| GRP-001 | Cálculo en equipo                | Cálculo II                       | Híbrido   | 6/8                |
| GRP-002 | Código compartido                | Estructuras de datos              | Virtual    | 5/10               |
| GRP-003 | Física paso a paso               | Física I                         | Presencial | 8/8                |
| GRP-004 | Matemática discreta              | Matemática discreta              | Híbrido   | 4/8                |
| GRP-005 | Álgebra sin dudas                | Álgebra lineal                   | Presencial | 5/8                |
| GRP-006 | Estadística aplicada             | Estadística I                    | Virtual    | 3/10               |
| GRP-007 | Algoritmos colaborativos          | Algoritmos II                     | Híbrido   | 6/10               |
| GRP-008 | Base de datos en práctica        | Diseño de bases de datos         | Virtual    | 4/8                |
| GRP-009 | Ingeniería de software           | Ingeniería de software           | Presencial | 5/8                |
| GRP-010 | Programación orientada a objetos | Programación orientada a objetos | Híbrido   | 7/8                |

Se incluirán:

* Cinco cuentas de organizadores.
* Cinco cuentas adicionales de participantes.
* Integrantes distribuidos entre los grupos.
* Sesiones, actividades y materiales de ejemplo.

Las cuentas iniciales utilizarán correos ficticios del dominio `<span>.test</span>` y una contraseña común de demostración: `<span>StudyTimeDemo2026!</span>`.

Los datos iniciales se cargarán una sola vez, sin sobrescribir las modificaciones realizadas posteriormente por los usuarios.

Una persona que se registre por primera vez no pertenecerá automáticamente a ninguno de estos grupos.

## 6. Persistencia y limitaciones

Todos los datos se guardarán localmente mediante localStorage.

La aplicación podrá simular diferentes cuentas dentro del mismo navegador, permitiendo cambiar de usuario para probar solicitudes, aprobaciones y notificaciones.

No existirá:

* Sincronización entre dispositivos.
* Comunicación en tiempo real entre usuarios.
* Backend ni base de datos remota.
* Autenticación segura.
* Almacenamiento real de documentos.
* Envío de correos o notificaciones externas.

Las credenciales de demostración no deben utilizarse como contraseñas personales reales.

## 7. Reglas generales de implementación

1. Todas las operaciones deberán comprobar las reglas de negocio antes de modificar los datos.
2. Los identificadores serán únicos.
3. Se evitarán registros duplicados.
4. Los roles y permisos se comprobarán según el grupo correspondiente.
5. Los contadores y porcentajes se calcularán a partir de los datos almacenados.
6. Las modificaciones deberán reflejarse en todas las pantallas que utilicen la información.
7. Las eliminaciones y acciones importantes deberán incluir confirmación cuando corresponda.
8. Se conservará el historial necesario de usuarios retirados, actividades y mensajes.
9. La interfaz mostrará estados vacíos cuando no existan datos.
10. Las pantallas utilizarán JavaScript externo y no eventos inline.

## 8. Prioridad de implementación

El desarrollo seguirá este orden:

1. Almacenamiento e inicialización de datos.
2. Datos iniciales y cuentas de demostración.
3. Registro e inicio de sesión.
4. Dashboard dinámico.
5. Exploración y creación de grupos.
6. Solicitudes e integrantes.
7. Notificaciones.
8. Gestión de grupos.
9. Sesiones y asistencias.
10. Actividades y tareas.
11. Materiales y mensajes.
12. Calendario y progreso.
13. Perfil y configuración básica.
14. Pruebas generales de integración.

---

**Fin de la especificación funcional.**
