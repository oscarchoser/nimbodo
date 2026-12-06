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
