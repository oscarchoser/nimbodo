#!/usr/bin/env python3
"""08B: preflight de publicación de PNG. No escribe en GitHub."""
import argparse, hashlib, json, re
from pathlib import Path
from PIL import Image

def require(test, message):
    if not test:
        raise ValueError(message)

def git_sha(data):
    return hashlib.sha1(f'blob {len(data)}\0'.encode() + data).hexdigest()

def prepare(catalog, tree, records, directory, message):
    require(not tree.get('truncated'), 'Árbol incompleto')
    require(isinstance(catalog.get('revision'), int), 'Revisión inválida')
    existing = catalog['visuals']
    by_id = {v['id']: v for v in existing}
    by_path = {v['path']: v for v in existing}
    require(len(by_id)==len(by_path)==len(existing), 'IDs o rutas duplicados en catálogo')
    files = {v['path']: v['sha'] for v in tree['tree'] if v['type']=='blob'}
    hashes = {}
    for path, sha in files.items():
        if path.startswith('materials/visuals/'):
            hashes.setdefault(sha, set()).add(path)
    require(all(p in files for p in by_path), 'Hay fichas existentes sin archivo; resolver antes')
    seen_ids, seen_paths, seen_hashes = set(), set(), set()
    additions, uploads = [], []
    allowed = {'id','revision','title','block','unit','law','article','session','referenceStatus','path','sourceFilename','sourceInput','priority','validationNote'}
    for v in records:
        require(set(v)<=allowed, 'Campos ajenos a material general')
        id, path = v['id'], v['path']
        require(re.fullmatch(r'materials/visuals/[A-Za-z0-9._-]+\.png',path), 'Ruta PNG inválida')
        name = path.split('/')[-1]
        require(v['sourceFilename']==name, 'Nombre de origen distinto de ruta')
        require(v['block'] in ('I','II','III','IV') and v['referenceStatus'] in ('provisional','confirmed','verified'), 'Bloque o referencia inválidos')
        require(all(isinstance(v[k],str) and v[k].strip() for k in ('id','title','unit','law','article','session')), 'Metadatos incompletos')
        inp = v['sourceInput']
        require(set(inp)=={'bloque','titulo','norma','sesion','ficha','secciones'} and inp['bloque']==v['block'] and inp['titulo']==v['title'], 'Entrada G no coincide')
        require(inp['sesion'] in (v['session'],v['session']+' (provisional)'), 'Sesión G distinta')
        require(isinstance(inp['secciones'],list) and inp['secciones'], 'Entrada G sin secciones')
        for s in inp['secciones']:
            require(set(s)<={'tipo','titulo','filas','anchos'} and s['tipo'] in ('texto','tabla','pasos','memoriza','trampas'), 'Sección inválida')
        require(id not in seen_ids and path not in seen_paths, 'ID o ruta duplicados en lote')
        seen_ids.add(id); seen_paths.add(path)
        p = directory/name
        require(p.is_file() and not p.is_symlink(), 'PNG ausente o enlace simbólico: '+name)
        data = p.read_bytes()
        require(0<len(data)<=5*1024*1024 and data.startswith(b'\x89PNG\r\n\x1a\n'), 'PNG inválido o >5 MiB')
        with Image.open(p) as im:
            require(im.format=='PNG' and im.size==(1240,1754), 'Formato/dimensiones no corresponden a plantilla 24')
            im.verify()
        with Image.open(p) as im:
            im.load()
        sha = git_sha(data)
        require(sha not in seen_hashes, 'PNG idénticos dentro del lote')
        seen_hashes.add(sha)
        require(not (hashes.get(sha,set())-{path}), 'PNG idéntico ya existe bajo otra ruta')
        if id in by_id or path in by_path or path in files:
            require(by_id.get(id)==v and by_path.get(path)==v and files.get(path)==sha, 'Conflicto de ID/ruta/contenido; no sobrescribir: '+path)
            continue
        require(v['revision']==1, 'Las altas nuevas comienzan en revisión 1')
        additions.append(v)
        uploads.append({'path':path,'file':str(p.resolve()),'sha':sha,'sha256':hashlib.sha256(data).hexdigest(),'size':len(data)})
    result = dict(catalog)
    if additions:
        result.update(revision=catalog['revision']+1,message=message,visuals=existing+additions)
    return result, uploads

def main():
    ap=argparse.ArgumentParser(description=__doc__)
    for k in ('catalog','tree','records','directory','output','plan'):
        ap.add_argument('--'+k,required=True,type=Path)
    ap.add_argument('--message',required=True)
    a=ap.parse_args()
    require(a.output.resolve()!=a.catalog.resolve(), 'Salida no debe sobrescribir el catálogo base')
    m,p=prepare(*(json.loads(x.read_text()) for x in (a.catalog,a.tree,a.records)),a.directory,a.message)
    a.output.write_text(json.dumps(m,ensure_ascii=False,indent=2)+'\n')
    a.plan.write_text(json.dumps(p,ensure_ascii=False,indent=2)+'\n')
    print(f'{len(p)} altas; revisión {m["revision"]}; {len(m["visuals"])} fichas')
if __name__=='__main__':
    main()
