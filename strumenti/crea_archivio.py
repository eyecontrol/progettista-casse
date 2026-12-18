import csv,json,re,glob,math,collections,os
B='/tmp/src/boxdex/data/drivers'
CAR=set('alpine american_bass ascendant_audio audiobahn audiomobile audiopipe audison audio_system bassface blaupunkt boss_audio brax caliber carpower clarion dd_audio dls ds18 earthquake earthquake_sound eclipse fusion gladen ground_zero helix hertz hifonics image_dynamics jl_audio kenwood kicker lanzar mag_audio massive_audio mtx nakamichi orion phoenix_gold pioneer powerbass rockford_fosgate skar_audio soundstream stereo_integrity xtant dc_audio re_audio sound_storm mach5_audio fi_audio b2_audio crites_speakers audiopipe digital_designs sundown sony autotek boston_acoustics stx steg excursion zapco cobalt raveland axton macrom emphaser crunch rainbow match bravox hertz_audio mtx_audio mach_5_audio orion_audio tc_sounds bomber redcatt match brax b2_audio'.split())
PRO=set('18s bc beyma bms celestion community das eminence electro_voice faital fane gauss lavoce martin_audio mc_cauley precision_devices rcf radian peavey ciare oberton sica selenium turbosound void_acoustic powersoft sono_concept pd prv_audio cerwin_vega altec tad vitavox tvm phl_audio master_audio jb_systems dap_audio hh_electronics hartke carvin david_eden ardan jbl fonestar sphynx great_plains_audio university paudio sound_storm_pro b_c faitalpro omnesaudio 18_sound faital_pro b_c das_audio p_audio mc_kenzie mccauley ae_speakers warehouse_sound university_sound tc_sounds'.split())
HT=set('klipsch polk_audio jamo magnat infinity rythmik_audio hsu_research reckhorn cerwin_vega dibeisi mivoc wharfedale kef yamaha dali bose eltax tannoy nht'.split())
FOCAL_CASA=re.compile(r'^(audiom|\d+v|\d+w|\d+c|\d+k|5v|6v|7v|8v|tc|tb|w\d)',re.I)
ALIAS={'18sound':'18_sound','eighteen_sound':'18_sound','eighteensound':'18_sound','faitalpro':'faital_pro','faital':'faital_pro','b_c_speakers':'b_c','bc':'b_c','bc_speakers':'b_c','jbl_professional':'jbl','tectonic_elements':'tectonic','davis_acoustics':'davis','hertz':'hertz_audio','bliesma':'bliesma','grs':'grs','etoN':'eton','sure_electronics_wondom':'sure_electronics','omnes_audio':'omnesaudio','radian_audio':'radian','sb_acoustic':'sb_acoustics','tymphany':'peerless','purifi_audio':'purifi','css_audio':'css','aura_sound':'aurasound','cube_audio':'cube','peerless_vifa':'peerless'}
def slug(b):
    s=re.sub(r'[^a-z0-9]+','_',b.lower().replace('&','_')).strip('_')
    return ALIAS.get(s,s)
def nk(b,m): return slug(b)+'|'+re.sub(r'[^a-z0-9]','',m.lower())
out={}
def tipo_cone(b,m,fs,sd,qts,inch):
    ml=m.lower()
    if re.search(r'passiv|\bpr\b|-pr\b|radiator',ml): return None
    if re.search(r'tweet|ribbon|\bamt\b|dome',ml) or (fs and fs>=450) or (sd and sd<=13 and (not fs or fs>250)) or (inch and inch<=1.5): return 'tweeter'
    if b.lower()=='scan-speak':
        mm=re.match(r'^\s*\d+\s*([A-Z])',m) or re.match(r'^([A-Z])',m)
        if mm and mm.group(1) in 'DR': return 'tweeter'
        if mm and mm.group(1)=='M': return 'mid'
        if mm and mm.group(1)=='F': return 'full'
    if re.search(r'full ?range|\bfr\b|^fr|-fr|^fe\d|^ff\d|alpair|^ch\d|widebanda',ml) or b.lower()=='markaudio': return 'full'
    if re.search(r'sub|\bsw\b|^sw|\dsw|-sw|rss|ultimax',ml): return 'sub'
    if (inch and ((inch>=12 and fs and fs<=35) or (inch>=10 and fs and fs<=28))) or (not inch and sd and ((sd>=480 and fs and fs<=35) or (sd>=320 and fs and fs<=28))): return 'sub'
    if re.search(r'\bmid|\bmr\b|^mr|^\d+m\b|^\d+mu',ml): return 'mid'
    if fs and fs>=100 and sd and sd<=140 and (qts is None or qts>0.45): return 'mid'
    if fs and fs>=130 and sd and sd<=90: return 'mid'
    return 'woofer'
def ambiti(b,m,t,inch):
    s=slug(b); a=[]
    if s in CAR: a.append('auto')
    if s=='focal':
        a.append('casa' if FOCAL_CASA.match(m) else 'auto')
    if s in PRO or s in ('bc','b_c'): a.append('pro')
    if s in HT: a+=['casa','ht']
    if not a: a.append('casa')
    if 'casa' in a and 'ht' not in a and t=='sub': a.append('ht')
    return sorted(set(a))
ESPL=set()

# Link diretti: scheda (PDF o pagina tecnica del modello), pagina del produttore, negozio europeo in euro
from urllib.parse import urlparse
NEGOZI_EU=('soundimports.eu','monacor-webshop.com','rumoh.eu','thomann.')
def negozioEU(u): return bool(u) and any(x in urlparse(u).netloc for x in NEGOZI_EU)
def link_db(u):
    if not u: return None,None
    m=re.match(r'https?://products\.peerless-audio\.com/api/driver/(\d+)',u)
    if m: return 'https://products.peerless-audio.com/pdf/'+m.group(1),None
    if '/api/' in u: return None,None
    return (u,None) if u.lower().split('?')[0].endswith('.pdf') else (None,u)
def add(rec,key,esplicito=False):
    if key in out:
        o=out[key]
        for i,v in enumerate(rec):
            if (o[i] in (None,0,'')) and v not in (None,0,''): o[i]=v
        if esplicito and key not in ESPL: o[2]=rec[2]; ESPL.add(key)
        if rec[20]: o[20]='|'.join(sorted(set(o[20].split('|'))|set(rec[20].split('|'))))
    else:
        out[key]=rec
        if esplicito: ESPL.add(key)
def subowoof(fs,inch,m):
    if re.search(r'sub|\bsw\b|^sw|\dsw',m.lower()): return 'sub'
    return 'sub' if (fs and inch and ((inch>=12 and fs<=35) or (inch>=10 and fs<=28))) else 'woofer'
# 0) driver-base (pagine dei produttori, CC BY 4.0) e OpenISD (MIT): tipologia dichiarata
DB=json.load(open('/tmp/src/driver-base/web/drivers.json'))['drivers']
KIND={'hf_compression':'tweeter','tweeter':'tweeter','fullrange':'full','coax':'coax','guitar_bass':'woofer'}
for e in DB:
    k=e.get('driver_kind')
    if k in ('passive','shaker'): continue
    b=e['manufacturer']; m=e['model']; inch=(e.get('nominal_size_mm') or 0)/25.4 or None
    t=KIND.get(k) or subowoof(e.get('fs_hz'),inch,m)
    spl=e.get('sensitivity_db_1w_1m') or e.get('sensitivity_db_2_83v_1m')
    amb=ambiti(b,m,t,inch).split('|') if isinstance(ambiti(b,m,t,inch),str) else ambiti(b,m,t,inch)
    if k=='guitar_bass': amb=['strumenti']
    url,pag=link_db((e.get('source_urls') or [None])[0])
    rec=[b,m,t,e.get('impedance_nominal_ohm'),e.get('fs_hz'),e.get('qts'),e.get('qes'),e.get('vas_liters'),e.get('sd_cm2'),e.get('xmax_mm'),e.get('re_ohm'),e.get('le_mh'),spl,e.get('overall_diameter_mm'),e.get('mounting_diameter_mm'),e.get('depth_mm'),None,None,None,e.get('nominal_size_mm'),'|'.join(sorted(set(amb))),e.get('power_aes_watts') or e.get('power_long_term_watts'),url,pag,None]
    add(rec,nk(b,m),True)
TIPO_OI={'full-range':'full','coaxial':'coax','midrange':'mid','subwoofer':'sub','tweeter':'tweeter','amt':'tweeter'}
for f in glob.glob('/tmp/src/openisd/packages/ui/public/drivers/*/*.json'):
    x=json.load(open(f))
    if 'brand' not in x: continue
    tl=x.get('driver_type',{}).get('value') or []
    if 'passive-radiator' in tl: continue
    b=x['brand']['value']; m=str(x['model']['value']); w=x.get('specs',{}).get('woofer',{})
    g=lambda k,f=1: (w[k]['value']*f if k in w and isinstance(w[k].get('value'),(int,float)) else None)
    inch=(x.get('nominal_size_cm',{}).get('value') or 0)/2.54 or None
    t=None
    for tt in tl:
        if tt in TIPO_OI: t=TIPO_OI[tt]; break
    if not t: t=subowoof(g('Fs_hz'),inch,m) if 'subwoofer' in tl else ('woofer')
    ds=x.get('data_sources',{}).get('value') or {}
    if not isinstance(ds,dict): ds={}
    ok=lambda v: v if isinstance(v,str) and v.startswith('http') else None
    url=ok(ds.get('manufacturer_datasheet')) or ok(ds.get('distributor_datasheet'))
    if url and '/api/' in url: url=None
    pag=ok(ds.get('manufacturer_product_page'))
    if pag and '/api/' in pag: pag=None
    acq=next((u for u in (ok(ds.get('distributor_product_page')),pag) if negozioEU(u)),None)
    rec=[b,m,t,g('Znom_ohm'),g('Fs_hz'),g('Qts'),g('Qes'),g('Vas_m3',1000),g('Sd_m2',1e4),g('Xmax_m',1000),g('Re_ohm'),g('Le_H',1000),g('SPL_dB'),g('Outer_m',1000),None,g('Depth_m',1000),None,None,None,round(inch*25.4) if inch else None,'|'.join(ambiti(b,m,t,inch)),g('Pe_W'),url,pag,acq]
    add(rec,nk(b,m),True)
# 1) boxdex
for f in glob.glob(B+'/*/*/*.json'):
    d=json.load(open(f)); b=d['brand'].strip(); m=str(d['model']).strip()
    inch=d.get('sizeInch')
    if d.get('type')=='compression':
        t='tweeter'; inch=None
    elif d.get('type')=='cone':
        t=tipo_cone(b,m,d.get('fsHz'),d.get('sdCm2'),d.get('qts'),inch)
        if not t: continue
    else: continue
    diam=round(inch*25.4) if inch else (round(d['exitInch']*25.4*2.5) if d.get('exitInch') else None)
    rec=[b,m,t,d.get('impedanceOhm'),d.get('fsHz'),d.get('qts'),d.get('qes'),d.get('vasL'),d.get('sdCm2'),d.get('xmaxMm'),d.get('reOhm'),None,d.get('sensitivityDb') or d.get('sensitivityHornDb'),None,None,d.get('depthMm'),None,None,None,diam,'|'.join(ambiti(b,m,t,inch)),d.get('peW')]
    u=str(d.get('datasheetUrl') or '')
    u=u if u.startswith('http') and 'petoindominique' not in u else None
    rec+= [None,None,u] if negozioEU(u) else [u,None,None]
    add(rec,nk(b,m))
# 2) jamescarruthers (dimensioni di montaggio)
def n(r,k):
    v=(r.get(k) or '').strip()
    try: x=float(v); return x if x>0 else None
    except: return None
for fn in ['jamescarruthers_speaker-drivers_HEAD_drivers.csv','partial.csv']:
    for r in csv.DictReader(open(fn,encoding='utf-8')):
        b,m=r['manufacturer'].strip(),r['model'].strip()
        if not b or not m: continue
        inch=n(r,'nominal_diameter_in') or ((n(r,'nominal_diameter_mm') or 0)/25.4 or None)
        t=tipo_cone(b,m,n(r,'fs_hz'),n(r,'sd_cm2'),n(r,'qts'),inch)
        if not t: continue
        if b in ('Jupiter Speakers','Beyma') and not n(r,'fs_hz') and not n(r,'sd_cm2'): t='tweeter'
        z=n(r,'impedance_ohm'); spl=n(r,'sensitivity_1w_1m_db')
        if not spl and n(r,'sensitivity_2v83_1m_db'): spl=n(r,'sensitivity_2v83_1m_db')-(10*math.log10(8/z) if z and z<8 else 0)
        spl=spl or n(r,'sensitivity_db')
        rec=[b,m,t,z,n(r,'fs_hz'),n(r,'qts'),n(r,'qes'),n(r,'vas_l'),n(r,'sd_cm2'),n(r,'xmax_mm'),n(r,'re_ohm'),n(r,'le_mh'),round(spl,1) if spl else None,n(r,'overall_diameter_mm') or n(r,'overall_width_mm'),n(r,'cutout_diameter_mm') or n(r,'cutout_dimension_1_mm'),n(r,'mounting_depth_mm') or n(r,'overall_depth_mm'),n(r,'mounting_hole_count'),n(r,'bolt_circle_diameter_mm'),n(r,'mounting_hole_diameter_mm'),n(r,'nominal_diameter_mm') or (round(inch*25.4) if inch else None),'|'.join(ambiti(b,m,t,inch)),n(r,'power_rms_w'),None,None,None]
        add(rec,nk(b,m))
# marche con grafie diverse: tengo la più frequente
cnt=collections.Counter(r[0] for r in out.values()); best={}
for b,k in cnt.items():
    sl=slug(b)
    if sl not in best or k>cnt[best[sl]]: best[sl]=b
for r in out.values(): r[0]=best[slug(r[0])]
rows=sorted(out.values(),key=lambda r:(r[0].lower(),r[1].lower()))
rows=[[ (round(x,3) if isinstance(x,float) else (0 if x is None else x)) for x in r] for r in rows]
c=collections.Counter(r[2] for r in rows); a=collections.Counter(x for r in rows for x in r[20].split('|'))
print(len(rows),c,a,len(set(r[0] for r in rows)))
js='/* Archivio altoparlanti. Fonti: driver-base (github.com/JonathanDCohen/driver-base, CC BY 4.0), OpenISD (openisd.app, MIT), Boxdex (github.com/blamas/boxdex, CC0), github.com/jamescarruthers/speaker-drivers. Tipologia e ambito stimati dal programma. */\nwindow.DRIVER_DB_CAMPI=["marca","modello","tipo","z","fs","qts","qes","vas","sd","xmax","re","le","spl","dout","cut","prof","nViti","cViti","dViti","diam","ambiti","watt","scheda","pagina","acquista"];\nwindow.DRIVER_DB='+json.dumps(rows,separators=(',',':'),ensure_ascii=False)+';\n'
open('/mnt/project-files/webapp/drivers.js','w').write(js); print(os.path.getsize('/mnt/project-files/webapp/drivers.js'))
