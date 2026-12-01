# StudyTime — Modelo de datos

> **Nota Sprint 2 (versión 2.0.0):** este documento conserva la propuesta de diseño original. La implementación usa módulos ES, localStorage y dos funciones serverless de Netlify únicamente para Gemini y Open Library. Consulta README.md, agente-ia.md y sprint-2-entrega.md para el código, alcance real y pruebas. Los nombres concretos de campos/archivos pueden diferir de esta propuesta.

**Versión:** 1.0
**Estado:** Aprobado para desarrollo

## 1. Objetivo

Este documento define la estructura de datos que utilizará StudyTime para representar usuarios, grupos, integrantes, solicitudes, sesiones, asistencias, actividades, materiales, notificaciones y mensajes.

La información se almacenará localmente mediante `<span>localStorage</span>`, utilizando estructuras JavaScript que podrán convertirse a JSON.

## 2. Convenciones generales

* Todos los registros tendrán un identificador único (`<span>id</span>`).
* Los identificadores serán de tipo `<span>String</span>`.
* Las fechas se representarán utilizando el formato ISO 8601.
* Los campos opcionales podrán almacenar `<span>null</span>`.
* Las relaciones se establecerán mediante identificadores, no duplicando objetos completos.
* Los estados se representarán mediante valores definidos previamente.
* Los nombres de campos utilizarán `<span>camelCase</span>`.

### Tipos de datos


| Tipo    | Descripción                    |
| ------- | ------------------------------- |
| String  | Cadena de texto                 |
| Number  | Valor numérico                 |
| Boolean | Verdadero o falso               |
| Array   | Colección de elementos         |
| null    | Valor inexistente o no definido |

## 3. Entidades principales

### 3.1. Usuario (User)

Representa a una persona registrada en StudyTime.


| Campo                     | Tipo   | Descripción                 |
| ------------------------- | ------ | ---------------------------- |
| `<span>id</span>`         | String | Identificador único         |
| `<span>firstName</span>`  | String | Nombre                       |
| `<span>lastName</span>`   | String | Apellidos                    |
| `<span>email</span>`      | String | Correo electrónico único   |
| `<span>password</span>`   | String | Contraseña de demostración |
| `<span>university</span>` | String | Universidad                  |
| `<span>career</span>`     | String | Carrera                      |
| `<span>semester</span>`   | Number | Semestre académico          |
| `<span>about</span>`      | String | Descripción personal        |
| `<span>createdAt</span>`  | String | Fecha de registro            |

**Reglas:**

* El correo electrónico no podrá repetirse.
* El correo se almacenará de manera normalizada para evitar duplicados por mayúsculas.
* Los campos académicos podrán completarse o modificarse posteriormente.
* El usuario no tendrá un rol global.
* Los roles se determinarán mediante su integración en cada grupo.
* La contraseña se utilizará únicamente para la simulación académica local. No se almacenarán credenciales personales reales ni se considerará un sistema de autenticación seguro.

### 3.2. Grupo (Group)

Representa un grupo de estudio.


| Campo                          | Tipo          | Descripción                             |
| ------------------------------ | ------------- | ---------------------------------------- |
| `<span>id</span>`              | String        | Identificador único                     |
| `<span>name</span>`            | String        | Nombre del grupo                         |
| `<span>course</span>`          | String        | Curso                                    |
| `<span>topic</span>`           | String        | Tema principal                           |
| `<span>description</span>`     | String        | Descripción                             |
| `<span>objective</span>`       | String        | Objetivo de estudio                      |
| `<span>modality</span>`        | String        | Modalidad general                        |
| `<span>maxMembers</span>`      | Number        | Capacidad máxima                        |
| `<span>createdByUserId</span>` | String        | Usuario que creó originalmente el grupo |
| `<span>status</span>`          | String        | Estado del grupo                         |
| `<span>createdAt</span>`       | String        | Fecha de creación                       |
| `<span>archivedAt</span>`      | String / null | Fecha de archivado                       |

**Valores de modalidad:**

* `<span>in_person</span>`: Presencial.
* `<span>virtual</span>`: Virtual.
* `<span>hybrid</span>`: Híbrido.

**Estados:**

* `<span>active</span>`: Activo.
* `<span>archived</span>`: Archivado.

**Reglas:**

* El grupo tendrá un único organizador actual.
* El organizador actual se identificará mediante la integración correspondiente.
* El creador original se conservará en `<span>createdByUserId</span>`, incluso después de una transferencia de organización.
* La capacidad máxima incluirá al organizador.
* Los grupos archivados conservarán su historial.
* Los contadores de integrantes y lugares disponibles se calcularán a partir de las integraciones activas.

### 3.3. Integración al grupo (Membership)

Representa la pertenencia de un usuario a un grupo y su rol dentro de este.


| Campo                   | Tipo          | Descripción             |
| ----------------------- | ------------- | ------------------------ |
| `<span>id</span>`       | String        | Identificador único     |
| `<span>userId</span>`   | String        | Usuario relacionado      |
| `<span>groupId</span>`  | String        | Grupo correspondiente    |
| `<span>role</span>`     | String        | Rol dentro del grupo     |
| `<span>status</span>`   | String        | Estado de pertenencia    |
| `<span>joinedAt</span>` | String        | Fecha de incorporación  |
| `<span>endedAt</span>`  | String / null | Fecha de salida o retiro |

**Roles:**

* `<span>organizer</span>`: Organizador.
* `<span>participant</span>`: Participante.

**Estados:**

* `<span>active</span>`: Pertenencia activa.
* `<span>left</span>`: El usuario abandonó el grupo.
* `<span>removed</span>`: El usuario fue retirado.

**Reglas:**

* Cada grupo tendrá exactamente una integración activa con rol `<span>organizer</span>`.
* Un usuario podrá tener diferentes roles en distintos grupos.
* No podrá existir más de una integración activa del mismo usuario en un grupo.
* Las integraciones históricas se conservarán para mantener la trazabilidad.
* La transferencia de organización modificará los roles de las integraciones correspondientes.

### 3.4. Solicitud (Request)

Representa una petición realizada por un usuario para ingresar a un grupo.


| Campo                            | Tipo          | Descripción                           |
| -------------------------------- | ------------- | -------------------------------------- |
| `<span>id</span>`                | String        | Identificador único                   |
| `<span>userId</span>`            | String        | Usuario solicitante                    |
| `<span>groupId</span>`           | String        | Grupo solicitado                       |
| `<span>status</span>`            | String        | Estado de la solicitud                 |
| `<span>createdAt</span>`         | String        | Fecha de envío                        |
| `<span>processedAt</span>`       | String / null | Fecha de resolución                   |
| `<span>processedByUserId</span>` | String / null | Organizador que resolvió la solicitud |

**Estados:**

* `<span>pending</span>`: Pendiente.
* `<span>accepted</span>`: Aceptada.
* `<span>rejected</span>`: Rechazada.
* `<span>cancelled</span>`: Cancelada por el solicitante.

**Reglas:**

* No se permiten solicitudes pendientes duplicadas del mismo usuario al mismo grupo.
* El usuario podrá cancelar una solicitud pendiente.
* El organizador podrá aceptar o rechazar solicitudes.
* La aceptación generará una integración con rol `<span>participant</span>`.
* Antes de aceptar se comprobará la capacidad disponible.
* Los grupos completos o archivados no aceptarán nuevas solicitudes.
* Una solicitud rechazada o cancelada no impedirá realizar una nueva solicitud posteriormente, siempre que se cumplan las condiciones de ingreso.

### 3.5. Sesión (Session)

Representa un encuentro de estudio de un grupo.


| Campo                           | Tipo          | Descripción                           |
| ------------------------------- | ------------- | -------------------------------------- |
| `<span>id</span>`               | String        | Identificador único                   |
| `<span>groupId</span>`          | String        | Grupo al que pertenece                 |
| `<span>title</span>`            | String        | Nombre de la sesión                   |
| `<span>description</span>`      | String        | Descripción                           |
| `<span>createdByUserId</span>`  | String        | Usuario que creó o propuso la sesión |
| `<span>date</span>`             | String        | Fecha del encuentro                    |
| `<span>startTime</span>`        | String        | Hora de inicio                         |
| `<span>endTime</span>`          | String        | Hora de finalización                  |
| `<span>modality</span>`         | String        | Modalidad de la sesión                |
| `<span>location</span>`         | String / null | Ubicación física                     |
| `<span>meetingUrl</span>`       | String / null | Enlace de reunión                     |
| `<span>status</span>`           | String        | Estado de la sesión                   |
| `<span>createdAt</span>`        | String        | Fecha de creación                     |
| `<span>reviewedByUserId</span>` | String / null | Organizador que revisó la propuesta   |
| `<span>reviewedAt</span>`       | String / null | Fecha de revisión                     |
| `<span>updatedAt</span>`        | String        | Última modificación                  |

**Estados:**

* `<span>pending</span>`: Pendiente de aprobación.
* `<span>programmed</span>`: Programada.
* `<span>rejected</span>`: Rechazada.
* `<span>completed</span>`: Completada.
* `<span>cancelled</span>`: Cancelada.

**Reglas:**

* Las sesiones creadas por el organizador se aprobarán automáticamente.
* Las propuestas realizadas por participantes comenzarán como pendientes.
* El organizador podrá aprobar, modificar o rechazar propuestas.
* Las sesiones aprobadas aparecerán en el calendario.
* Las sesiones podrán modificarse o cancelarse por el organizador.
* Una sesión realizada podrá marcarse como completada.
* La primera sesión del grupo se registrará junto con su creación.
* La ubicación y el enlace dependerán de la modalidad.

### 3.6. Asistencia (Attendance)

Representa la respuesta de un integrante respecto a su participación en una sesión.


| Campo                      | Tipo   | Descripción            |
| -------------------------- | ------ | ----------------------- |
| `<span>id</span>`          | String | Identificador único    |
| `<span>sessionId</span>`   | String | Sesión correspondiente |
| `<span>userId</span>`      | String | Usuario que responde    |
| `<span>status</span>`      | String | Estado de asistencia    |
| `<span>respondedAt</span>` | String | Fecha de respuesta      |

**Estados:**

* `<span>going</span>`: Voy a asistir.
* `<span>not_going</span>`: No voy a asistir.
* `<span>no_response</span>`: Sin respuesta.

**Reglas:**

* Cada usuario tendrá una sola respuesta por sesión.
* Solo los integrantes activos del grupo podrán responder.
* La respuesta podrá modificarse antes del inicio de la sesión.
* Al comenzar la sesión, se bloquearán los cambios.
* Los conteos de asistencia se calcularán a partir de estas respuestas.
* La ausencia de un registro de asistencia se interpretará como ausencia de respuesta.

### 3.7. Actividad (Activity)

Representa una tarea o actividad de estudio compartida por los integrantes de un grupo.


| Campo                           | Tipo          | Descripción             |
| ------------------------------- | ------------- | ------------------------ |
| `<span>id</span>`               | String        | Identificador único     |
| `<span>groupId</span>`          | String        | Grupo correspondiente    |
| `<span>title</span>`            | String        | Nombre de la actividad   |
| `<span>description</span>`      | String        | Descripción             |
| `<span>createdByUserId</span>`  | String        | Usuario que la creó     |
| `<span>dueDate</span>`          | String / null | Fecha límite            |
| `<span>status</span>`           | String        | Estado                   |
| `<span>createdAt</span>`        | String        | Fecha de creación       |
| `<span>updatedAt</span>`        | String        | Última modificación    |
| `<span>resolvedAt</span>`       | String / null | Fecha de resolución     |
| `<span>resolvedByUserId</span>` | String / null | Usuario que la resolvió |

**Estados:**

* `<span>available</span>`: Disponible.
* `<span>resolved</span>`: Resuelta.

**Reglas:**

* El organizador podrá crear, editar y eliminar actividades.
* Cualquier integrante activo podrá marcar una actividad como resuelta.
* Solo el organizador podrá reabrir una actividad.
* Al reabrirla se limpiarán los campos de resolución.
* Las actividades serán compartidas y no tendrán asignaciones individuales.
* La fecha límite será opcional.

### 3.8. Material (Material)

Representa un recurso educativo compartido en un grupo.


| Campo                         | Tipo          | Descripción              |
| ----------------------------- | ------------- | ------------------------- |
| `<span>id</span>`             | String        | Identificador único      |
| `<span>groupId</span>`        | String        | Grupo correspondiente     |
| `<span>title</span>`          | String        | Nombre del material       |
| `<span>description</span>`    | String        | Descripción              |
| `<span>type</span>`           | String        | Tipo de recurso           |
| `<span>url</span>`            | String / null | Enlace externo            |
| `<span>content</span>`        | String / null | Contenido textual         |
| `<span>sharedByUserId</span>` | String        | Usuario que lo compartió |
| `<span>createdAt</span>`      | String        | Fecha de publicación     |

**Tipos:**

* `<span>document</span>`: Documento.
* `<span>presentation</span>`: Presentación.
* `<span>video</span>`: Vídeo.
* `<span>drive</span>`: Recurso de Drive.
* `<span>website</span>`: Página web.
* `<span>note</span>`: Apunte textual.

**Reglas:**

* Los integrantes activos podrán compartir recursos.
* Los materiales pertenecerán a un grupo.
* Los enlaces se abrirán externamente.
* Los apuntes textuales podrán almacenarse en `<span>content</span>`.
* Los documentos y archivos no se almacenarán físicamente.
* Se conservará la autoría de cada material.

### 3.9. Notificación (Notification)

Representa un aviso dirigido a un usuario.


| Campo                          | Tipo          | Descripción                   |
| ------------------------------ | ------------- | ------------------------------ |
| `<span>id</span>`              | String        | Identificador único           |
| `<span>recipientUserId</span>` | String        | Usuario destinatario           |
| `<span>actorUserId</span>`     | String / null | Usuario que originó el evento |
| `<span>type</span>`            | String        | Tipo de notificación          |
| `<span>title</span>`           | String        | Título                        |
| `<span>message</span>`         | String        | Contenido                      |
| `<span>groupId</span>`         | String / null | Grupo relacionado              |
| `<span>sessionId</span>`       | String / null | Sesión relacionada            |
| `<span>requestId</span>`       | String / null | Solicitud relacionada          |
| `<span>activityId</span>`      | String / null | Actividad relacionada          |
| `<span>materialId</span>`      | String / null | Material relacionado           |
| `<span>isRead</span>`          | Boolean       | Indica si fue leída           |
| `<span>createdAt</span>`       | String        | Fecha de creación             |

**Tipos principales:**

* `<span>join_request_received</span>`
* `<span>join_request_accepted</span>`
* `<span>join_request_rejected</span>`
* `<span>session_proposed</span>`
* `<span>session_approved</span>`
* `<span>session_rejected</span>`
* `<span>session_modified</span>`
* `<span>session_cancelled</span>`
* `<span>activity_created</span>`
* `<span>material_shared</span>`
* `<span>member_removed</span>`
* `<span>organizer_transferred</span>`

**Reglas:**

* Cada notificación tendrá un destinatario.
* Comenzará con `<span>isRead: false</span>`.
* El usuario podrá marcarla como leída.
* Leer una notificación no ejecutará automáticamente su acción.
* Cuando corresponda, la notificación permitirá navegar al grupo o evento relacionado.
* Los campos de referencia serán opcionales, dependiendo del tipo de notificación.
* Las notificaciones se almacenarán localmente.

### 3.10. Mensaje (Message)

Representa un mensaje textual enviado dentro del chat de una sesión.


| Campo                       | Tipo   | Descripción                  |
| --------------------------- | ------ | ----------------------------- |
| `<span>id</span>`           | String | Identificador único          |
| `<span>sessionId</span>`    | String | Sesión correspondiente       |
| `<span>senderUserId</span>` | String | Usuario que envió el mensaje |
| `<span>content</span>`      | String | Contenido del mensaje         |
| `<span>createdAt</span>`    | String | Fecha y hora de envío        |

**Reglas:**

* Cada mensaje pertenecerá a una sesión.
* Solo los integrantes autorizados podrán consultar el chat.
* Los mensajes serán exclusivamente textuales.
* Se conservarán los autores y el historial.
* Los mensajes no se sincronizarán entre dispositivos.
* Al eliminar permanentemente un grupo se eliminarán sus sesiones y mensajes relacionados.

## 4. Relaciones entre entidades

Las relaciones principales serán:


| Entidad principal | Entidad relacionada | Relación                                      |
| ----------------- | ------------------- | ---------------------------------------------- |
| Usuario           | Integración        | Un usuario puede tener muchas integraciones    |
| Grupo             | Integración        | Un grupo puede tener muchas integraciones      |
| Usuario           | Solicitud           | Un usuario puede enviar muchas solicitudes     |
| Grupo             | Solicitud           | Un grupo puede recibir muchas solicitudes      |
| Grupo             | Sesión             | Un grupo puede tener muchas sesiones           |
| Usuario           | Sesión             | Un usuario puede crear muchas sesiones         |
| Sesión           | Asistencia          | Una sesión puede tener muchas asistencias     |
| Usuario           | Asistencia          | Un usuario puede responder a muchas sesiones   |
| Grupo             | Actividad           | Un grupo puede tener muchas actividades        |
| Usuario           | Actividad           | Un usuario puede crear muchas actividades      |
| Grupo             | Material            | Un grupo puede tener muchos materiales         |
| Usuario           | Material            | Un usuario puede compartir muchos materiales   |
| Usuario           | Notificación       | Un usuario puede recibir muchas notificaciones |
| Sesión           | Mensaje             | Una sesión puede contener muchos mensajes     |
| Usuario           | Mensaje             | Un usuario puede enviar muchos mensajes        |

## 5. Reglas de integridad

El sistema deberá garantizar:

1. Los identificadores serán únicos.
2. No existirán correos electrónicos duplicados.
3. Cada grupo activo tendrá exactamente un organizador activo.
4. No existirán dos integraciones activas del mismo usuario en un grupo.
5. No existirán solicitudes pendientes duplicadas.
6. Una solicitud aceptada generará una integración válida.
7. No se superará la capacidad máxima del grupo.
8. Las sesiones pertenecerán a grupos existentes.
9. Cada usuario tendrá como máximo una asistencia por sesión.
10. Las actividades y materiales pertenecerán a grupos existentes.
11. Las notificaciones tendrán destinatarios existentes.
12. Las referencias opcionales de las notificaciones deberán corresponder a registros existentes cuando tengan un valor.
13. Los mensajes pertenecerán a sesiones existentes.
14. Al eliminar permanentemente un grupo se eliminarán sus registros dependientes.

## 6. Datos calculados

Los siguientes valores no se almacenarán como campos independientes:


| Dato                               | Cálculo                                                        |
| ---------------------------------- | --------------------------------------------------------------- |
| Cantidad de integrantes            | Integraciones activas del grupo                                 |
| Lugares disponibles                | Capacidad máxima menos integrantes activos                     |
| Cantidad de solicitudes pendientes | Solicitudes con estado`<span>pending</span>`                    |
| Tareas pendientes                  | Actividades con estado`<span>available</span>`                  |
| Tareas resueltas                   | Actividades con estado`<span>resolved</span>`                   |
| Porcentaje de progreso             | Actividades resueltas entre actividades totales, cuando existan |
| Asistencia confirmada              | Registros con estado`<span>going</span>`                        |
| Asistencia negativa                | Registros con estado`<span>not_going</span>`                    |
| Asistencia sin respuesta           | Integrantes sin respuesta registrada                            |

Si un grupo no tiene actividades, su porcentaje de progreso se mostrará como no disponible o sin datos, en lugar de presentar un porcentaje ficticio.

## 7. Modelo de almacenamiento

Todos los registros se organizarán dentro de una estructura central:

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

La estructura se serializará en formato JSON y se almacenará en `<span>localStorage</span>` mediante una clave principal.

La identificación del usuario autenticado se guardará por separado para administrar su sesión.

## 8. Datos iniciales de demostración

La primera inicialización incorporará:

* Diez grupos de demostración.
* Cinco cuentas de organizadores.
* Cinco cuentas adicionales de participantes.
* Integraciones distribuidas entre los grupos.
* Sesiones, actividades y materiales de ejemplo.

Los datos se cargarán solamente cuando la aplicación no tenga una base local inicializada.

Las modificaciones posteriores no deberán sobrescribirse al recargar o navegar por la aplicación.

La eliminación de datos de demostración y la reinicialización se realizarán únicamente mediante un procedimiento de reinicio explícito.

## 9. Consideraciones técnicas

* `<span>localStorage</span>` no proporciona una base de datos relacional ni restricciones automáticas.
* Las validaciones de relaciones e integridad deberán implementarse en los servicios JavaScript.
* Las modificaciones relacionadas deberán ejecutarse de forma coherente antes de guardar el estado actualizado.
* No se guardarán objetos duplicados cuando basten sus identificadores.
* Los porcentajes y contadores se calcularán al consultar los datos.
* Las contraseñas se utilizarán exclusivamente para la simulación académica local.

---

**Fin del modelo de datos.**
