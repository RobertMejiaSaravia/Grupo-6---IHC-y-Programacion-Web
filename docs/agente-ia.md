# Anatomía del agente Study

Arquitectura adaptada a StudyTime a partir del esquema de agente suministrado para la evaluación. Conserva el concepto de entrada → cerebro → herramientas → datos → salida, pero las acciones responden a las necesidades de estudiantes y organizadores de grupos de estudio.

## 1. Entrada

- Campo de mensaje más botón Enviar en el asistente flotante de las pantallas privadas.
- Cuatro accesos rápidos: Grupos, Sesiones, Tareas y Plan de estudio.
- Voz con SpeechRecognition / webkitSpeechRecognition si el navegador la soporta y da permiso.
- El micrófono se utiliza únicamente para el asistente, no para la sala de estudio.

## 2. Cerebro

```mermaid
flowchart TD
 A[Estudiante escribe o habla] --> B[js/services/agent.js]
 B --> C[Historial de conversación]
 C --> D[POST /api/chat]
 D --> E[Netlify Functions chat.js]
 E --> F[Gemini API]
 F --> G{¿Solicitó herramientas?}
 G -- No --> H[Respuesta en chat o voz]
 G -- Sí --> I[Validación y ejecución local]
 I --> J{¿Modifica datos?}
 J -- No --> K[Resultado de herramienta]
 K --> C
 J -- Sí --> L[Propuesta y botones de confirmación]
 L --> M{Confirmar o cancelar}
 M -- Confirmar --> N[Servicio valida rol, cupo y datos]
 N --> O[localStorage y actualización pantalla]
 M -- Cancelar --> P[No se guarda nada]
 O --> H
 P --> H
 D -. Error o falta de clave .-> Q[Modo local, identificado como no generativo]
 Q --> H
```

El modelo recibe instrucciones de Study y la lista de funciones permitidas. El navegador conserva las partes del historial (incluidas las respuestas a herramientas y metadatos del modelo), llama de nuevo al modelo cuando necesita datos, y limita cada consulta a cinco llamadas. El asistente no confunde una acción propuesta con una completada: las herramientas de escritura preparan un resumen y un botón de confirmación; los servicios de negocio solo se ejecutan tras el clic.

La clave de Gemini se lee en la función serverless desde GEMINI_API_KEY. El navegador nunca recibe la clave. El proveedor puede limitar la cuota gratuita; ante errores se informa el modo local. No se pretende que esta demo constituya autenticación de producción.

## 3. Herramientas

| Función | Información o acción | Validación |
|---|---|---|
| buscar_grupos | Grupos activos con cupos, por tema/modalidad | Excluye membresías y solicitudes pendientes |
| mis_grupos | Grupos, roles, avance colectivo | Sesión activa |
| mis_sesiones | Sesiones programadas del usuario | Solo grupos activos propios |
| mis_tareas | Actividades pendientes del usuario | Solo grupos propios |
| buscar_libros | Consulta Open Library, enlaces reales | Longitud de búsqueda, respuesta REST |
| proponer_solicitud | Preparar solicitud de ingreso | Cupo, estado, no duplicados; confirmar |
| proponer_actividad | Preparar actividad | Solo organizador; confirmar |
| proponer_sesion | Programar o proponer sesión | Rol, horarios, fecha, modalidad; confirmar |
| proponer_completar_tarea | Preparar resolución de tarea | Membresía activa, tarea pendiente; confirmar |

No se ofrecen herramientas de eliminación o transferencia al modelo. El código verifica las reglas incluso si el modelo intenta saltarse una restricción.

## 4. Datos

- `studytime_db_v2`: almacena usuarios, grupos, miembros, sesiones, actividades, materiales, solicitudes, notificaciones y mensajes.
- `st_session`: identificador de usuario en sessionStorage o localStorage si se eligió Recordarme.
- El historial de conversación es temporal, en memoria de la página. Las operaciones confirmadas sí persisten.
- No se envían credenciales, emails ni la base de datos completa. Los datos de herramientas se limitan a lo que responde la consulta.
- Texto de consultas y resultados pertinentes pueden enviarse a Gemini. No se debe introducir información sensible.

## 5. Salida

Texto seguro en el chat, sin inyectar HTML del modelo. SpeechSynthesis permite leer la respuesta en español si la consulta se realizó por voz. Los resultados confirmados actualizan la página actual o aparecen al navegar a la vista correspondiente.

## 6. Casos de demostración

| Usuario | Mensaje sugerido | Resultado esperado |
|---|---|---|
| Alex | ¿Cuáles son mis próximas sesiones? | Consulta mis_sesiones y resume fechas |
| Alex | Hazme un plan para organizar mis tareas de esta semana | Consulta tareas/sesiones y propone un plan |
| Alex | Recomiéndame grupos para estudiar bases de datos | Consulta buscar_grupos y recomienda con cupos |
| Jorge | Busca un grupo de Cálculo II y prepara una solicitud para unirme | Busca grupo y propone una solicitud, pide confirmación |
| Alex | Crea una actividad llamada Practicar integrales para mañana en Cálculo en equipo | Prepara actividad del grupo del organizador y exige confirmación |
| Usuario | Encuentra libros sobre algoritmos | Consulta buscar_libros y responde con resultados de Open Library |

Los ejemplos son escenarios de prueba, no transcripciones de una ejecución real de Gemini. Para la exposición, captura los resultados tras configurar GEMINI_API_KEY y desplegar.

## 7. Guardas

- Clave no expuesta en HTML, JavaScript del cliente ni repositorio.
- Lista blanca de funciones; la herramienta no puede ejecutar código arbitrario.
- Confirmación visible para toda acción de escritura del agente, con validación en el momento de la ejecución.
- Separación entre datos públicos y privados por rol local.
- Manejo de estados HTTP, JSON inválido, cuotas y timeout.
- Si Gemini falla, se identifica el modo local y no se simula una respuesta generativa.
- Para producción serían necesarias autenticación real, autorización de servidor, base de datos remota y límites de uso robustos de las APIs; no están cubiertos por este prototipo de curso.
