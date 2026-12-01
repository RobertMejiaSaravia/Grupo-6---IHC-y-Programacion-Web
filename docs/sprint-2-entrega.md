# Sprint 2 — guía de evidencias y validación

Esta guía mapea la rúbrica recibida a lo implementado y distingue las evidencias reales que el equipo debe adjuntar después del despliegue. No constituye evidencia ficticia de una reunión, Trello o colaboración.

## 1. Proceso ágil (1.5 pts)

Completar Sprint Planning con la fecha real, participantes, Sprint Goal, velocity, User Stories, Work Items, Story Points comprometidos, acuerdo/reunión y URL pública del tablero Trello.

Sprint Goal propuesto: transformar los mockups de StudyTime en una aplicación web funcional, con persistencia local, integración REST, agente IA y despliegue Netlify.

| Work Item propuesto | US | SP sugeridos | Implementación en este ZIP |
|---|---|---:|---|
| Autenticación y persistencia | US01 | 3 | Implementado |
| Explorar, crear y gestionar grupos | US02–04 | 5 | Implementado |
| Sesiones, calendario, tareas y materiales | US05–08 | 8 | Implementado |
| REST Open Library y agente Study | US09–10 | 5 | Implementado; conexión real por verificar |
| Build, pruebas y documentación | US11 | 3 | Implementado; despliegue real pendiente |

Total de estimación propuesta: 24 SP; no representa una velocity real. Registrar los puntos reales de cada historia en Trello y adjuntar su captura. Adjuntar también Team Collaboration Insights con commits y PR reales de los integrantes de la rama del equipo.

## 2. Implementación (2.5 pts)

La evidencia técnica está en js/, netlify/functions/, tests/, README.md y docs/agente-ia.md. Se implementaron DOM/eventos, validación HTML y reglas de negocio, datos iniciales, localStorage, API REST con errores controlados y un modelo generativo a través de una función Netlify con herramientas y confirmaciones.

**Development Evidence:** sugerencia de cuatro commits representativos, no commits ya realizados ni evidencia de participación individual:
1. feat(auth): implementar registro, sesión y persistencia
2. feat(groups): conectar grupos, membresías, sesiones y tareas
3. feat(agent): agregar Open Library y Gemini function calling
4. chore(deploy): configurar Netlify, pruebas y documentación

El equipo debe crear commits reales en su repositorio, con su autoría y participación real; adjuntar 3–5 hashes/enlaces y descripción de cambio.

### Verificación realizada

| Prueba | Resultado |
|---|---|
| npm test: datos iniciales y persistencia, nueva cuenta, duplicados | Aprobado |
| npm test: cupos, solicitudes, transferencia, permisos de participante | Aprobado |
| npm test: sesiones, tareas, archivo y eliminación de registros relacionados | Aprobado |
| npm test: materiales, perfil, búsqueda y notificaciones | Aprobado |
| npm test: agente, herramientas limitadas, confirmaciones y rol | Aprobado |
| npm test: endpoints Gemini/Open Library con fetch simulado, manejo de errores | Aprobado |
| npm run build | Aprobado |
| 20 HTML: rutas locales de recursos y módulos | Aprobado, cero rutas locales rotas |
| HTTP local Landing Page y JS | 200 |
| HTTP chat sin clave | 503 con error descriptivo (esperado) |
| HTTP books consulta inválida | 400 con error descriptivo (esperado) |
| Prueba visual de navegador | Pendiente: navegador disponible no pudo acceder al servidor local |
| Gemini con credencial real y llamada Open Library en producción | Pendiente: probar tras configurar y desplegar |

### Guion de aceptación para la exposición

1. Abrir Landing Page desde la URL pública y pulsar Probar demo.
2. Dashboard → Explorar. Buscar Algoritmos y filtrar modalidad.
3. Crear grupo nuevo con datos válidos; mostrar que la primera sesión y el grupo aparecen en calendario/mis grupos.
4. Intentar hora final anterior a la inicial; comprobar mensaje de validación.
5. Cerrar sesión y entrar como Jorge, solicitar ingreso al grupo creado.
6. Volver a Alex, gestionar el grupo y aceptar. Verificar notificación a Jorge al cambiar de cuenta.
7. Crear una actividad y material. Resolverla y comprobar el Dashboard.
8. En Materiales, buscar un tema mediante Open Library y guardar un enlace.
9. Abrir el asistente y consultar sesiones; realizar una propuesta de actividad, cancelar y volver a intentarlo confirmando; comprobar que cambia la lista solo al confirmar.
10. Probar una cuenta recién registrada: Dashboard vacío, navegación hacia Explorar.
11. Recargar página y confirmar persistencia de los cambios. Verificar móvil con el inspector.
12. Probar un error de conexión o quitar temporalmente la clave solo en ambiente local; mostrar modo local sin ocultar el fallo.

## 3. Despliegue en Cloud (2 pts)

El paquete está configurado para un solo proyecto Netlify que sirve los dos productos desde el mismo dominio. Completar datos reales al publicar; no se inventan enlaces.

| Producto | Repositorio Git | Tecnología | Servicio | URL pública |
|---|---|---|---|---|
| Landing Page | Completar con repo real | HTML/CSS/JS | Netlify | dominio publicado + / |
| Web Application | Completar con repo real | HTML/CSS/JS y Netlify Functions | Netlify | dominio publicado + /pages/auth/login.html |

Adjuntar capturas de ambos productos en la web y del deploy exitoso. Consultar README.md para los pasos.

## 4. Evaluación heurística de Nielsen (2 pts)

Pre-evaluación de implementación por revisión de código y del contenido. El estado visual se debe comprobar en escritorio y móvil antes de declarar cumplimiento definitivo. Tomar capturas antes (ZIP original) y después (sitio desplegado) por cada corrección que se reporte.

| Heurística | Observación del original | Corrección implementada | Verificación |
|---|---|---|---|
| 1. Visibilidad del estado del sistema | Controles y estados estáticos | Toast, errores de formulario, estados, indicadores de espera del agente | Probar navegación y errores |
| 2. Correspondencia con el mundo real | Grupos y fechas fijas | Datos en español, fechas reales, flujo de solicitud y roles académicos | Probar sesión y fecha |
| 3. Control y libertad | Acciones de cancelación estaban maquetadas | Cancelación de solicitudes, dialogs cancelables, archivo y confirmación de borrado | Confirmar/cancelar |
| 4. Consistencia y estándares | Vistas independientes con botones sin eventos | Botones/enlaces semánticos, tokens y CSS compartidos, navegación móvil | Comparar vistas |
| 5. Prevención de errores | Formulario con opciones fijas | Fecha, horario, contraseña, capacidad, roles, duplicados, confirmación de IA | Ejecutar casos inválidos |
| 6. Reconocer antes que recordar | Datos de ejemplo podían no corresponder al usuario | Listado dinámico, filtros y sugerencias del asistente | Buscar/filtros |
| 7. Flexibilidad y eficiencia | No existían atajos funcionales | Acceso demo, filtros, accesos rápidos del agente y entrada por voz opcional | Probar demo y accesos |
| 8. Diseño estético y minimalista | Gráficos y tarjetas de ejemplo sin utilidad real | Tarjetas con datos reales, estados vacíos, CSS compartido y diseño responsivo | Verificar a 390 px y escritorio |
| 9. Reconocer y recuperarse de errores | No había errores reales | Mensajes claros, validaciones, timeout y fallback identificado de IA | Probar API sin clave y formulario |
| 10. Ayuda y documentación | Sin instrucciones de despliegue y uso completas | README, notas de alcance, guía del agente y pasos de prueba | Revisar documentación |

No adjuntar capturas simuladas como evidencia de aplicación publicada. Crear la tabla final con el criterio cumple/no cumple verificado y las capturas reales respectivas.
