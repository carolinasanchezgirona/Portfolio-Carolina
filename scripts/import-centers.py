"""Public social care registries. Standard library only, no raw files committed."""
import argparse, csv, io, json, re, unicodedata, urllib.request
from collections import Counter
from datetime import date
from pathlib import Path
from xml.etree import ElementTree as ET

SOURCES = {
    "cat": "https://analisi.transparenciacatalunya.cat/api/v3/views/ivft-vegh/export.csv?accessType=DOWNLOAD",
    "cyl": "https://datosabiertos.jcyl.es/web/jcyl/risp/es/sociedad-bienestar/centros_servic_sociales/1284208626450.csv",
    "gal": "https://abertos.xunta.gal/catalogo/saude-servicios-sociais/-/dataset/0299/centros-para-persoas-maiores/001/descarga-directa-ficheiro.kml",
    "ar0": "https://opendata.aragon.es/ckan/dataset/a51da258-20e9-460a-ac58-318e2ce7bdbc/resource/4325fdd0-4089-448c-9847-6cde7ffa6752/download/centros-de-dia-inscritosdiscapacidad.csv",
    "ar1": "https://opendata.aragon.es/ckan/dataset/a51da258-20e9-460a-ac58-318e2ce7bdbc/resource/a0efdd19-f3f1-4c9d-811b-52dd5e45a48c/download/centros-de-dia-inscritos.csv",
    "ar2": "https://opendata.aragon.es/ckan/dataset/a51da258-20e9-460a-ac58-318e2ce7bdbc/resource/12950aaa-0104-40d8-ba25-6f40c2d895ff/download/residencias-inscritosdiscapacidad.csv",
    "ar3": "https://opendata.aragon.es/ckan/dataset/a51da258-20e9-460a-ac58-318e2ce7bdbc/resource/21c5ea29-755f-4f51-9a02-d082e59cede7/download/residencias-mayores.csv"
}
OUT = Path(__file__).resolve().parents[1] / 'public' / 'centros'
PROVINCES = dict(zip("08 17 25 43 05 09 24 34 37 40 42 47 49".split(),
                     "Barcelona Girona Lleida Tarragona Ávila Burgos León Palencia Salamanca Segovia Soria Valladolid Zamora".split()))
MINIMUM = dict(cat=2700, cyl=1250, gal=550, ar=310)
rows = {}
rejected = Counter()

def clean(s):
    return ' '.join((s or '').split()).strip(' ,;')

def fold(s):
    return ''.join(c for c in unicodedata.normalize("NFD",clean(s).lower()) if not unicodedata.combining(c))

def read(k):
    if args.input:
        return (args.input/(k+('.kml' if k=='gal' else '.csv'))).read_bytes()
    with urllib.request.urlopen(SOURCES[k],timeout=90) as r:
        if not r.url.startswith('https://'):
            raise ValueError('HTTPS required')
        data=r.read(15_000_001)
        if len(data)>15_000_000:
            raise ValueError('Unexpected source size')
        return data

def csv_rows(k,fields,first):
    data = read(k).decode('cp1252' if k=='cyl' else 'utf-8-sig')
    table=csv.reader(io.StringIO(data),delimiter=',' if k=='cat' else ';',strict=k!='cyl')
    header=next(table)
    if len(header)!=fields or header[0]!=first:
        raise ValueError(f'Unexpected schema {k}')
    for row in table:
        if not row: continue
        if len(row)!=fields: raise ValueError(f'Column count {k}')
        yield [clean(x) for x in row]

# Each record represents ONE registered service. Never combine places across services.
# No directors, tax IDs, emails, protected shelters or coordinates of supported homes.
def emit(code,num,name,kind,profile,province,town,county,address,phone,owner,cap,lat='',lon=''):
    name,town,county,address=map(clean,[name,town,county,address])
    if not re.fullmatch('[A-Z0-9]{1,14}',num) or not name or not town or not province or not address:
        rejected[code+' incomplete']+=1
        return
    if any(re.search('[<>�]|^null$',v,re.I) for v in [name,town,county,address]):
        rejected[code+' malformed']+=1
        return
    if kind=='home':
        address=''
        lat=lon=''
        phone=''
    tel=re.sub(r'[ .()-]','',phone)
    if not re.fullmatch('[89][0-9]{8}',tel): tel=''
    size=int(cap) if cap.isdecimal() and 0<int(cap)<3000 else None
    try:
        x,y=float(lat.replace(',','.')),float(lon.replace(',','.'))
        if not (39<x<44 and -10<y<4): raise ValueError()
        geo=[round(x,6),round(y,6)]
    except ValueError:
        geo=[]
    key=code+'-'+num.lower()
    entry=[num,name,kind,profile,province,town,county,address,tel,owner,size,*geo]
    if key in rows and rows[key]!=entry: raise ValueError('Conflicting IDs: '+key)
    rows[key]=entry

def catalonia():
    for r in csv_rows('cat',14,'Registre'):
        typ=fold(r[2])
        if 'gent gran' in typ: profile='older'
        elif 'discapacitat intel' in typ: profile='intellectual'
        elif 'discapacitat fisica' in typ: profile='physical'
        elif 'malaltia mental' in typ: profile='mental'
        else: continue
        if 'centre de dia' in typ: kind='day'
        elif 'llar amb suport' in typ or 'habitatge tutelat' in typ: kind='home'
        elif 'llar residencia' in typ: kind='house'
        elif 'residencia assistida' in typ or 'centre residencial' in typ: kind='res'
        else: continue
        own={'Entitat privada d\'iniciativa social':'social',"Entitat privada d'iniciativa mercantil":'private',"Entitat d'iniciativa pública":'public'}.get(r[12],'')
        emit('cat',r[0],r[1],kind,profile,PROVINCES.get(r[8][:2]),r[6],r[9],r[5]+' · '+r[8],r[10],own,r[4])

def castile():
    for r in csv_rows('cyl',24,'Denominación'):
        if r[17] not in ('PERSONAS MAYORES','PERSONAS CON DISCAPACIDAD'): continue
        kind={'Vivienda':'home','Centro de día':'day','Residencia':'res'}.get(r[18])
        if not kind or 'Hogar (Unidad' in r[19]: continue
        typ=fold(r[19])
        profile='older' if r[17]=='PERSONAS MAYORES' else 'disability'
        if 'alzheimer' in typ: profile='memory'
        elif 'autismo' in typ: profile='autism'
        elif typ.endswith('por enfermedad mental'): profile='mental'
        elif 'desarrollo intelectual' in typ and 'mental' not in typ: profile='intellectual'
        elif typ.endswith('discapacidad fisica'): profile='physical'
        own=''
        if r[14].startswith('ADMINISTRACIÓN'): own='public'
        elif r[14] in ('ASOCIACIÓN','FEDERACIÓN-CONFEDERACIÓN'): own='social'
        elif r[14] in ('SOCIEDADES','PERSONA FÍSICA-EMPRESA INDIVIDUAL'): own='private'
        m=re.fullmatch('[^:]+: *([0-9]+)',r[20])
        emit('cyl',r[11],r[0],kind,profile,PROVINCES.get(r[3]),r[6].title(),'',r[2]+' · '+r[7],r[9],own,m[1] if m else '',r[21],r[22])

def aragon():
    for i in range(4):
        for r in csv_rows('ar'+str(i),17,'PROVINCIA'):
            if r[11] or not r[10].startswith('CENTROS DE DIA' if i<2 else 'RESIDENCIA'):continue
            own=fold(r[12])
            owner='public' if 'publica' in own else 'private' if 'mercantil' in own else 'social' if 'social' in own else ''
            emit('ar',r[3],r[2],'day' if i<2 else 'res','older' if i%2 else 'disability',r[0].title(),r[1].title(),'',r[5],r[16],owner,r[13])

def galicia():
    data=read('gal')
    if b'<!DOCTYPE' in data.upper(): raise ValueError('Unexpected XML')
    for row in ET.fromstring(data).iterfind('.//{*}Placemark'):
        d={v.get('name'):clean(v.findtext('{*}value')) for v in row.iterfind('.//{*}Data')}
        typ=row.findtext('{*}description')
        if typ in ['RESIDENCIA','MINIRESIDENCIA','GRAN CENTRO RESIDENCIAL','FOGAR RESIDENCIAL']:kind='res'
        elif typ in ['CENTRO DE DÍA','CENTRO DE DÍA, ALZHEIMER']:kind='day'
        elif typ in ['VIVENDA COMUNITARIA','APARTAMENTO TUTELADO']:kind='home'
        else:continue
        prov={'CORUÑA (A)':'A Coruña','LUGO':'Lugo','OURENSE':'Ourense','PONTEVEDRA':'Pontevedra'}.get(d['Provincia'])
        lon,lat,*_=row.findtext('.//{*}coordinates').split(',')
        own={'INICIATIVA PRIVADA CON ÁNIMO DE LUCRO':'private','INICIATIVA SOCIAL':'social','INICIATIVA PÚBLICA':'public'}.get(d['Iniciativa_entidade'],'')
        num=d['Web'].split('=')[-1]
        emit('gal',num,row.findtext('{*}name'),kind,'memory' if 'ALZHEIMER' in typ else 'older',prov,d['Concello'].title(),'',d['Enderezo']+' · '+d['CodigoPostal'],d['Telefono'],own,'',lat,lon)

if __name__=='__main__':
    parser=argparse.ArgumentParser()
    parser.add_argument('--input',type=Path,help='Local folder of original downloads')
    parser.add_argument('--write',action='store_true',help='Stage validated data locally')
    args=parser.parse_args()
    catalonia()
    castile()
    aragon()
    galicia()
    pending={}
    print('Excluded:',rejected)
    for code,minimum in MINIMUM.items():
        subset=[rows[k] for k in sorted(rows) if k.startswith(code+'-')]
        path=OUT/(code+'.json')
        previous=json.loads(path.read_text())['items'] if path.exists() else []
        old={r[0]:r for r in previous}
        new={r[0]:r for r in subset}
        removed=old.keys()-new.keys()
        changed=[k for k in new.keys()&old.keys() if new[k]!=old[k]]
        print(code,len(subset),Counter(r[2] for r in subset),'new',len(new.keys()-old.keys()),'changed',len(changed),'missing',len(removed))
        if len(subset)<minimum or (old and (len(removed)>len(old)*.03 or len(changed)>len(old)*.20 or len(new)>1.2*len(old))):
            raise ValueError('Unexpected volume change: '+code)
        if removed:
            print('Missing IDs for review:',sorted(removed))
        if previous!=subset:
            pending[path]=json.dumps(dict(imported=date.today().isoformat(),items=subset),ensure_ascii=False,separators=(',',':'))+'\n'
    if args.write:
        OUT.mkdir(exist_ok=True,parents=True)
        for path,body in pending.items():path.write_text(body,encoding='utf-8')
