# StudyTime 3.0 — Diseño, navegación y verificación

## Cambios de esta versión

- Landing Page ilustrada, llamadas a la acción funcionales y explorador de cursos demo.
- Diseño responsive coherente con la identidad roja de StudyTime.
- Barra lateral centralizada en `js/core/shell.js`: once destinos, indicador activo, colapso guardado en sessionStorage, panel móvil con Escape y fondo de cierre, búsqueda en la parte superior y contadores vinculados a los datos.
- Portadas SVG originales generadas localmente para los cursos, recursos, progreso y agente; fotografías y avatares existentes.
- Nuevas rutas: Solicitudes, Biblioteca, Asistente Study, Actividades e Integrantes. Las pestañas del grupo son enlaces a pantallas funcionales.
- Biblioteca con portadas de Open Library (si existen), búsqueda, guardado en grupos activos, errores recuperables y prevención de materiales duplicados.
- Asistente integrado como pantalla y panel flotante; nuevo chat, sugerencias, voz opcional, acciones con confirmación; fallback local para consultas, plan, solicitud de ingreso y completar una tarea.
- Calendario: nueva sesión desde cualquier grupo activo, navegación mensual y apertura de sesiones. Actividades: creación desde Mis tareas para organizadores.
- No se borran ni reemplazan los datos locales de la versión anterior: se conserva la clave de almacenamiento.
- Las acciones sensibles están sujetas a roles y validaciones en los servicios (simulación local).

## Prueba funcional recomendada en navegador

| Pantalla / control | Acción de prueba | Resultado esperado |
|---|---|---|
| Landing | Probar demo y explorar por curso | Ingreso a Inicio o resultados filtrados |
| Menú | Contraer/expandir; elegir cada sección | Navegación y sección activa, sin rutas rotas |
| Menú móvil | Abrir, cerrar con fondo o Escape | Drawer accesible, sin desplazamiento de fondo |
| Explorar | Buscar, seleccionar modalidad, limpiar | Resultados coherentes, tarjetas con portadas |
| Crear grupo | Completar formulario; cambiar curso | Vista previa en vivo; grupo y sesión guardados |
| Mis grupos | Buscar; gestionar uno propio | Filtro y gestión por rol |
| Solicitudes | Ingresar como Jorge y volver como Alex | Enviar, aceptar/rechazar/cancelar según rol |
| Grupo | Navegar por las cinco pestañas | Contenido privado correspondiente |
| Calendario | Crear/proponer sesión y cambiar mes | Sesión en el calendario; detalle accesible |
| Sesiones | Confirmar asistencia, cronómetro, chat | Datos persistidos y tiempo actualizado |
| Mis tareas | Resolver; crear como organizador | Estado actualizado |
| Materiales | Buscar libros y guardar | Referencia visible en el grupo |
| Biblioteca | Buscar un tema y elegir grupo destino | Portadas si disponibles, recurso guardado |
| Asistente | Consultar tareas y pedir plan | Gemini si configurado; modo local si no |
| Agente | Solicitar un ID de grupo disponible | Confirmación explícita antes de guardar |
| Notificaciones | Marcar una o todas como leídas | Contador actualizado |
| Mi perfil | Editar nombre, guardar y recargar | Datos conservados en el navegador |
| Cerrar sesión | Pulsar Cerrar sesión | Landing; rutas privadas requieren sesión |

## Verificación automatizada ejecutada

- 20 pruebas Node, todas exitosas, incluidas 8 nuevas pruebas de interfaz, navegación, rutas, permisos y agente local.
- Validación de los 25 HTML, enlaces y recursos estáticos, SVG locales, comandos de acción generados y menú.
- Renderizado de las 20 pantallas privadas de contenido con DOM simulado.
- Pruebas de almacenamiento, servicios de negocio, API REST y Gemini con respuestas simuladas.
- Build reproducible con `npm run build`.
- 40 rutas HTTP de HTML, CSS, JavaScript y SVG devolvieron 200 en el servidor de desarrollo; validación de API devolvió 400 para una consulta insuficiente.

La ejecución de Node no sustituye la comprobación visual e interactiva en un navegador real. En el entorno usado no se encontraba el binario del navegador; falta comprobar el diseño en diferentes resoluciones y las llamadas reales a Gemini y Open Library. La publicación se completa conectando el repositorio a Netlify y configurando la clave privada `GEMINI_API_KEY`. La aplicación es un prototipo académico con datos locales; no existe sincronización de datos entre dispositivos ni una autenticación de producción.
