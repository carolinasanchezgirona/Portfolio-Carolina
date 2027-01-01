"""Generate a Madrid review candidate outside public/. Never apply deletions automatically."""
import csv, io, json, re, sys, unicodedata
from math import dist
from tempfile import TemporaryDirectory
from zipfile import ZipFile
from datetime import date
from pathlib import Path
from urllib.request import urlopen
from urllib.parse import urlparse

CSV = 'https://datos.comunidad.madrid/catalogo/dataset/b8cdb7f7-3185-4938-800a-fefda72333f5/resource/0d815439-396e-4975-983e-5bb421f617a0/download/atencion_social_registro_centros.csv'
JSON = 'https://datos.comunidad.madrid/catalogo/dataset/b8cdb7f7-3185-4938-800a-fefda72333f5/resource/fb98d116-eb79-4100-8cd4-d5ce2e2c439b/download/atencion_social_registro_centros.json'
PROFILES = {'Personas mayores':'older','Personas con discapacidad intelectual':'intellectual',
            'Personas con discapacidad física':'physical','Personas con enfermedad mental crónica':'mental'}
OWNERS = {'PÚBLICA':'public','PRIVADA SIN ÁNIMO DE LUCRO':'social','PRIVADA CON ÁNIMO DE LUCRO':'private'}
RES = {'RESIDENCIAS DE PERSONAS MAYORES DEPENDIENTES','RESIDENCIAS DE PERSONAS MAYORES MIXTA',
       'RESIDENCIAS DE PERSONAS MAYORES AUTONOMAS','OTRAS RESIDENCIAS'}
FIELDS = 'numero_registro sector tipo subtipo denominacion plazas_autorizadas_numero municipio_nombre direccion_via_tipo direccion_via_nombre direccion_portal direccion_codigo_postal contacto_telefono entidad_naturaleza municipio_codigo direccion_via_codigo direccion_coor_x direccion_coor_y'.split()

def read(url):
    with urlopen(url,timeout=60) as res:
        loc=urlparse(res.url)
        if loc.scheme!='https' or loc.hostname!='datos.comunidad.madrid' or res.status!=200:
            raise ValueError('Origen inesperado')
        raw=res.read(10000001)
        if len(raw)>10000000: raise ValueError('Tamaño inesperado')
        return raw.decode('utf-8-sig')

def indexed(rows):
    by_id={}
    for row in rows:
        rec=[' '.join(str(row[k] if row[k] is not None else '').split()) for k in FIELDS]
        key=rec[0]
        if not re.fullmatch('C[0-9]+',key) or key in by_id: raise ValueError('Identificador inesperado o repetido')
        by_id[key]=rec
    return by_id

def kind(r):
    if r[1] not in PROFILES: return
    if r[2]=='CENTROS DE DÍA' and r[3]=='CENTROS DE DÍA: OTROS': return 'day'
    if r[2]=='CENTROS RESIDENCIALES' and r[3] in RES: return 'res'

def norm(s):
    return ''.join(c for c in unicodedata.normalize('NFD',s.lower()) if c.isalnum())

def location(r):
    return (norm(r[6]),norm(r[8]),norm(r[9]))

POSTAL = 'https://idem.comunidad.madrid/recursos_cat_geo/Catalogo/recursos/Direcciones/Aproximaciones_Postales_CM.zip'

def download_postal():
    with urlopen(POSTAL,timeout=120) as res:
        loc=urlparse(res.url)
        if loc.scheme!='https' or loc.hostname!='idem.comunidad.madrid' or res.status!=200:
            raise ValueError('Origen del callejero inesperado')
        raw=res.read(80000001)
        if len(raw)>80000000: raise ValueError('Tamaño de callejero inesperado')
        return io.BytesIO(raw)

def portal_key(r):
    return r[13],r[13]+r[14],r[9].upper()

def postal_points(archive, wanted):
    # Manual preparation only. Requires Python GDAL bindings (Debian python3-gdal).
    from osgeo import ogr, osr
    ogr.UseExceptions()
    with TemporaryDirectory() as tmp, ZipFile(archive) as src:
        # The official DBF and SHP use different filename case. Read only these four files.
        for ext in ('shp','shx','prj','dbf'):
            entry,=[f for f in src.infolist() if f.filename.lower()=='gdie_g_app.'+ext]
            if entry.file_size>125000000: raise ValueError('Fichero postal demasiado grande')
            Path(tmp,'portal.'+ext).write_bytes(src.read(entry))
        dataset=ogr.Open(str(Path(tmp,'portal.shp')),0)
        layer=dataset.GetLayer(0)
        crs=layer.GetSpatialRef()
        if not crs or crs.GetAuthorityCode(None)!='25830' or not 500000<layer.GetFeatureCount()<1500000:
            raise ValueError('Revisar proyección o cobertura postal')
        wgs=osr.SpatialReference()
        wgs.ImportFromEPSG(4326)
        wgs.SetAxisMappingStrategy(osr.OAMS_TRADITIONAL_GIS_ORDER)
        transform=osr.CoordinateTransformation(crs,wgs)
        candidates={}
        roads={k[1] for k in wanted}
        for feature in layer:
            road=feature.GetField('CDVIAL')
            if road not in roads: continue
            number=(feature.GetField('NUMERO') or '').lstrip('0')
            key=(feature.GetField('CDMUNICIPI'),road,number+(feature.GetField('CALIF') or ''))
            if key not in wanted: continue
            geom=feature.GetGeometryRef()
            if geom is None or geom.GetGeometryType()!=ogr.wkbPoint: continue
            candidates.setdefault(key,set()).add((geom.GetX(),geom.GetY()))
        return candidates,transform

def locate(items,rows,archive):
    eligible={item[0] for item in items if item[7]}
    private={portal_key(r) for key,r in rows.items() if key not in eligible}
    withheld={tuple(r[15:17]) for key,r in rows.items() if key not in eligible}
    points,transform=postal_points(archive,{portal_key(rows[k]) for k in eligible})
    count=0
    for item in items:
        if item[0] not in eligible: continue
        r=rows[item[0]]
        key=portal_key(r)
        xy=tuple(r[15:17])
        if key in private or xy in withheld or not all(v.isdecimal() for v in xy): continue
        if not re.fullmatch('[1-9][0-9]*[A-Z]?',key[2]): continue
        matches=points.get(key,set())
        if len(matches)!=1: continue
        pos=tuple(map(int,xy))
        # Integer registry coordinates must agree with the unique official portal.
        if not dist(pos,next(iter(matches)))<=1.5: continue
        lon,lat,_=transform.TransformPoint(*pos)
        if not (39.8<lat<41.2 and -4.7<lon<-3.0): raise ValueError('Fuera de Madrid')
        item.extend([round(lat,6),round(lon,6)])
        count+=1
    if count<750: raise ValueError('Revisar cobertura de coordenadas')
    print('Servicios con portal contrastado',count,file=sys.stderr)

def generate(csv_text,json_text,archive):
    rows=indexed(csv.DictReader(io.StringIO(csv_text),delimiter=';',strict=True))
    other=indexed(json.loads(json_text)['data'])
    if rows!=other: raise ValueError('Diferencias entre el CSV y el JSON')
    # Never disclose a street or phone shared with an excluded service.
    excluded=[r for r in rows.values() if not kind(r)]
    omit={location(r) for r in excluded}
    withheld={re.sub(r'[ .()-]','',r[11]) for r in excluded}
    result=[]
    for key,r in sorted(rows.items()):
        mode=kind(r)
        if not mode: continue
        name,capacity,town,via,street,door,cp,phone,owner=r[4:13]
        if not name or not town or not re.fullmatch('28[0-9]{3}',cp) or re.search('[<>@�]|[0-9]{6}',name+ ' '+town+' '+street+' '+door):
            raise ValueError('Datos no válidos: '+key)
        if re.search(r'PISO[S]? |TUTELAD|PROTEGID|VIVIENDA|ACOGIDA|REFUGIO|ALBERGUE|DOMICILIO|APARTAMENTO|VIOLENCIA|MALTRATO|CASA DE APOYO|MUJERES',name.upper()):
            raise ValueError('Revisar privacidad: '+key)
        if capacity and not (capacity.isdecimal() and 0<int(capacity)<3000): raise ValueError('Capacidad: '+key)
        address=' '.join([via,street,door,'·',cp])
        phone=re.sub(r'[ .()-]','',phone)
        if not re.fullmatch('[89][0-9]{8}',phone) or phone in withheld: phone=''
        if location(r) in omit or 'HOGAR ' in name.upper() or not street or not door:
            address=phone=''
            if len(norm(street))>4 and norm(street) in norm(name):
                print('Excluido por cautela',key,file=sys.stderr)
                continue
        result.append([key,name,mode,PROFILES[r[1]],'Madrid',town,'',address,phone,OWNERS[owner],int(capacity) if capacity else None])
    if len(result)<900: raise ValueError('Volumen bajo')
    locate(result,rows,archive)
    return result

if __name__=='__main__':
    items=generate(read(CSV),read(JSON),download_postal())
    path=Path(__file__).resolve().parents[1]/'public/centros/mad.json'
    old={r[0]:r for r in json.loads(path.read_text(encoding='utf-8'))['items']} if path.exists() else {}
    new={r[0]:r for r in items}
    for label,keys in [('Altas',new.keys()-old.keys()),('Cambios',{k for k in old.keys()&new.keys() if old[k]!=new[k]}),('Ausentes sin baja',old.keys()-new.keys())]:
        print(label,len(keys),*sorted(keys),file=sys.stderr)
    if new!=old:
        keep={**old,**new}
        print(json.dumps(dict(imported=date.today().isoformat(),items=[keep[k] for k in sorted(keep)]),ensure_ascii=False,separators=(',',':')))
