# Nimbodo
Aplicación de estudio PWA gratuita, reconstrucción independiente.

## Especificación
- Manual GACE v3.0 y plantilla 25: recepción A–G exclusivamente en conversación 08; validación jurídica, conciliación de IDs, deduplicación, PNG con plantilla 24 exacta y revisión visual.
- GitHub público solo para materiales generales; errores personales, evolución y resultados privados. Canal privado pendiente.
- HTML/CSS/JS, IndexedDB, sesiones acotadas con guardado o descarte, repaso 1/3/7/15/30 días naturales, tarjetas y errores con fundamento y mnemotecnia, test configurable y examen oficial diferenciado, biblioteca bloque/unidad, conversor fonético, progreso sencillo.
- Actualización automática sin importaciones; versiones de app y catálogo separadas; PNG independientes; consulta libre sin alterar progreso.
- No migrar progreso antiguo. Recuperar materiales verificables.

## Fases y aceptación
1. Publicación y actualización verificadas.
2. Catálogo y almacenamiento.
3. Estudio y errores.
4. Test, exámenes y biblioteca.
5. Progreso, conversor y validación integral.
Cada fase exige código, pruebas, despliegue público y funcionamiento verificados. No confundir commit con entrega.


## Refuerzos desde las sesiones (0.6.3)
El catálogo admite una lista opcional `reinforcement` con registros `{id, cardId}`. IDs estables, referencias a tarjetas existentes y revisión global incrementada cuando cambia el catálogo. Las recomendaciones se incorporan a Mis errores mediante la sincronización normal, sin duplicar registros ni reactivar errores superados por una recomendación repetida. Las incidencias, recuperaciones, fechas y estado individual permanecen en IndexedDB. No publicar estos campos en el catálogo. Una recomendación nueva no acredita un fallo. El protocolo A–G y la conciliación en 08 siguen vigentes. No se requiere importación manual. Se mantiene la funcionalidad de simulacros y quedan fuera de alcance los microsupuestos e históricos.


## Evolución 0.6.4–0.6.5
Se descarta el conversor fonético interactivo por decisión del usuario; Recursos contiene únicamente la tabla de equivalencias del manual. Progreso muestra cobertura de tarjetas disponibles, nivel 5, repasos vencidos, errores por estado y bloque y últimos cinco test ordinarios con puntuación neta normalizada. Las estadísticas se calculan localmente, no estiman dominio de todo el temario ni probabilidad de aprobar y no incluyen todavía simulacros. Se mantienen los datos IndexedDB y el catálogo existente.


## 0.6.7 — presentación y archivo de tarjetas
Catálogo 14: 35 tarjetas tienen `answerList` y opcionalmente `answerNote` para mostrar enumeraciones sin sustituir el texto `back`. Mantener IDs y aumentar revisión al modificar presentación. El archivo reversible se guarda en `study.archivedCards` localmente, excluye tarjetas de nuevas sesiones y pendientes de la sesión actual y del repaso de errores, conserva historial y permite restauración desde la biblioteca. No publicar preferencias individuales. Se actualiza el service worker para incluir los módulos vigentes.


## 0.6.8 — navegación y apariencia
Visor de infografías a pantalla completa mediante diálogo, zoom y cierre; navegación contextual; restauración de ruta, filtros y desplazamiento en sessionStorage; tema claro/oscuro/sistema en localStorage; acentos de sección; filtros de bloque/unidad en biblioteca y selección de repaso. Sin cambios en IndexedDB, catálogo ni lógica de evaluación. Pruebas de estado en tests/view-state.test.mjs.

## 0.6.9 — visor visual
Anterior/siguiente dentro del diálogo a pantalla completa, según filtros activos, con límites y contador. Se eliminan botones de zoom de ambas vistas; se permite zoom táctil del navegador cuando está disponible. Sin cambios académicos.

## 0.6.11 — disponibilidad académica de tarjetas (08A/08B)
Campo opcional de cada tarjeta en `materials/manifest.json`: `trainingStatus: "pending"` excluye de las sesiones de tarjetas (diario, nuevas, libre, refuerzo y repaso de errores), y `trainingStatus: "taught"` permite el repaso conforme al calendario y filtros habituales. Campo ausente = disponible por compatibilidad, no certifica que la materia haya sido impartida. No confundir con `referenceStatus`, prioridad ni archivo local. La biblioteca conserva la tarjeta y señala las pendientes. El progreso mostrado se limita a tarjetas disponibles; los datos históricos se mantienen. Si se sincroniza una suspensión durante una sesión, se retiran solo las apariciones futuras; las valoraciones ya hechas se conservan. Los errores personales no se eliminan. La habilitación respeta el archivo local y las exclusiones diarias. 08B decide qué IDs bloquear/habilitar con evidencia académica, conserva ID y contenido y aumenta revisión del registro y catálogo; no añade otra tarjeta ni modifica código. No publicar datos privados. El cambio no afecta al banco de preguntas ni al motor de simulacros. Pruebas: `tests/training-status.test.mjs`.
