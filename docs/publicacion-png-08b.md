# Publicación de fichas PNG · 08B
Manual GACE v3.2, anexo A, apartado G. Procedimiento técnico de 08A; 08B ejecuta y valida las publicaciones de contenido. No requiere que el alumno opere GitHub, copie base64 ni importe archivos. Repositorio `oscarchoser/nimbodo`, rama `main`.

## Entrada y privacidad
1. Recibir el A–G y los PNG originales revisados, o el ZIP correspondiente. Materializar los adjuntos en el entorno de ejecución (Library: localizar el nombre exacto, comprobar ID/versión y tamaño; descargar mediante el procedimiento de Library). Extraer solo los PNG previstos y rechazar rutas externas, enlaces o nombres inesperados. Si faltan los binarios, usar la entrada G exacta y plantilla 24 oficial, revisar cada imagen y registrar que es regeneración; no inventar texto ni reescribir los IDs. No confundir un archivo WEBP con PNG ni subir enlaces sandbox.
2. Conciliar cada ficha con la revisión actual del catálogo por ID, sesión, título, unidad, nombre, ruta y contenido. Usar la referencia de G (provisional si corresponde), sin inventar un ID maestro. Una ficha ya existente con la misma identidad y bytes es un no-op. Un ID, ruta o hash en conflicto detiene el lote; no crear sufijos (1), no sobrescribir ni borrar. Una revisión editorial explícita sigue un flujo separado con autorización y aumento de revisión del registro y catálogo.
3. Preparar un JSON local que sea una lista de registros visuales con `id, revision, title, block, unit, law, article, session, referenceStatus, path, sourceFilename, sourceInput`; `sourceInput` es el JSON exacto de G. Para altas, revision 1. Ruta plana `materials/visuals/<nombre-original>.png`. Solo metadatos generales, no el informe A–G completo; no publicar D, E, evidencias individuales F, resultados, fechas de recuperación, historial, nombres ni credenciales. Revisar visualmente todas las imágenes y validar la procedencia; la detección automática de campos no sustituye la revisión de texto ni de píxeles.

## Preparación verificable
Mediante las herramientas GitHub conectadas, obtener HEAD de main, su commit Git y el SHA de su árbol; obtener el árbol recursivo completo y el catálogo `materials/manifest.json` fijados a ese HEAD. Si cambia HEAD, volver a conciliar. Guardar solo estos JSON localmente. Obtener `scripts/prepare-visuals.py` de este repositorio y ejecutarlo con Python 3 y Pillow:

```bash
python prepare-visuals.py --catalog catalog.json --tree tree.json \
  --records fichas.json --directory pngs --output manifest-next.json \
  --plan plan.json --message 'Descripción de la publicación de fichas'
```

El plan incluye ruta, archivo local absoluto, tamaño, SHA Git y SHA-256. Comprueba PNG auténtico, dimensiones 1240 × 1754, archivo decodificable, ruta válida, existencia de las fichas anteriores, identidad única y ausencia de colisiones por bytes. Mantiene todos los demás apartados, agrega solo las nuevas fichas e incrementa la revisión global una sola vez. Si plan vacío, no publicar. Límite operativo 5 MiB por PNG; si se supera, consultar 08A.

## Transferencia binaria y commit atómico
No usar las operaciones de creación/actualización de archivos de texto (UTF-8) para PNG: escribir la cadena base64 como texto dejaría un archivo corrupto. Usar la API Git Data mediante herramientas del conector GitHub: `create_blob` con `encoding: "base64"`. El contenido se toma de bytes locales mediante ejecución de código; nunca pegar ni reconstruir base64 en el chat. Las operaciones pueden estar expuestas con prefijo de conector; descubrir sus esquemas exactos antes de invocar.

Ejemplo de puente en el entorno de herramientas de ChatGPT donde se pueden componer llamadas JavaScript y ejecución de comandos (adaptar rutas a las verificadas localmente):
```js
const repo = "oscarchoser/nimbodo";
const plan = JSON.parse((await tools.exec_command({cmd:"cat plan.json"})).output);
const entries = [];
for (const p of plan) {
  const quote = s => "'" + s.replaceAll("'", "'\\''") + "'";
  const segments = [];
  // Trozos en múltiplos de 3 bytes, sin truncar ni insertar saltos.
  for (let offset=0; offset<p.size; offset+=12000) {
    const n=Math.min(12000,p.size-offset);
    const r=await tools.exec_command({
      cmd:"python3 -c "+quote("import sys,base64; f=open(sys.argv[1],'rb'); f.seek(int(sys.argv[2])); print(base64.b64encode(f.read(int(sys.argv[3]))).decode())")+" "+quote(p.file)+" "+offset+" "+n,
      max_output_tokens:20000
    });
    const b=r.output.trim();
    if(r.exit_code!==0 || b.length!==4*Math.ceil(n/3) || !/^[A-Za-z0-9+/]+={0,2}$/.test(b)) throw Error("Base64 incompleto: "+p.path);
    segments.push(b);
  }
  const r=await tools.mcp__codex_apps__github_create_blob({
    repository_full_name:repo, encoding:"base64", content:segments.join("")
  });
  const sha=r.structuredContent?.sha;
  if(r.isError || sha!==p.sha) throw Error("SHA incorrecto: "+p.path);
  entries.push({path:p.path,mode:"100644",type:"blob",sha});
}
// Conservar entries en memoria de trabajo, sin enviarlas al alumno.
```

Si no se dispone de entorno de ejecución, materialización o herramienta binaria, declarar el bloqueo con los nombres de las fichas. No pedir al alumno que opere GitHub. Si un blob falla, no mover main. Los blobs aislados no publican nada.

4. Crear el blob UTF-8 del `manifest-next.json` (leer el texto completo sin truncarlo, dividir la lectura si hace falta). Comprobar SHA Git contra `git hash-object manifest-next.json` o su equivalente; comprobar que únicamente ha cambiado revisión, mensaje y altas visuales. Añadir a entries la ruta `materials/manifest.json` y su SHA.
5. Crear un único árbol con `create_tree`, `base_tree_sha` = árbol del HEAD comprobado, incluyendo PNG y manifest; crear un commit con `create_commit`, parent_sha = HEAD comprobado, tree_sha = árbol nuevo. No escribir archivo por archivo en main. Actualizar main con `update_ref`, `expected_sha` = HEAD comprobado, `force:false`. Si HEAD cambió, no forzar: leer y conciliar otra vez. Así no se publican referencias a archivos inexistentes ni se pierden cambios concurrentes.
6. Verificar el HEAD resultante, el árbol (rutas, hashes y número de fichas), el catálogo remoto (IDs y revisión) y el estado de GitHub Pages. La app solo acepta `materials/visuals/*.png` y consume el catálogo por su revisión. Comprobar URLs reales de los PNG en el sitio desplegado, que responden, son PNG y corresponden al lote; comprobar biblioteca visual con bloque/unidad, miniatura y apertura de ficha. En caso de fallo de Pages distinguir commit de publicación, no duplicar el lote. El progreso personal reside en IndexedDB; no tocarlo.
7. Comunicar a 08B/00: revisión, commit, número de nuevas fichas, omisiones por duplicado, rutas, hashes verificados y estado real de despliegue. El alumno no realiza ninguna acción técnica; la sincronización de Nimbodo es automática.

## Pruebas
`python tests/prepare-visuals.test.py` (Pillow). Altas e idempotencia, conflicto de ruta y bytes, duplicados, rechazo de campos ajenos, PNG inválido y árbol incompleto. El control de publicación no depende de la versión de la interfaz de la app.
