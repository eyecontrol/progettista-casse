import csv,json,re,glob,math,collections,os
B='/tmp/src/boxdex/data/drivers'
CAR=set('alpine american_bass ascendant_audio audiobahn audiomobile audiopipe audison audio_system bassface blaupunkt boss_audio brax caliber carpower clarion dd_audio dls ds18 earthquake earthquake_sound eclipse fusion gladen ground_zero helix hertz hifonics image_dynamics jl_audio kenwood kicker lanzar mag_audio massive_audio mtx nakamichi orion phoenix_gold pioneer powerbass rockford_fosgate skar_audio soundstream stereo_integrity xtant dc_audio re_audio sound_storm mach5_audio fi_audio b2_audio crites_speakers audiopipe digital_designs sundown sony autotek boston_acoustics stx steg excursion zapco cobalt raveland axton macrom emphaser crunch rainbow match bravox hertz_audio mtx_audio mach_5_audio orion_audio tc_sounds'.split())
PRO=set('18s bc beyma bms celestion community das eminence electro_voice faital fane gauss lavoce martin_audio mc_cauley precision_devices rcf radian peavey ciare oberton sica selenium turbosound void_acoustic powersoft sono_concept pd prv_audio cerwin_vega altec tad vitavox tvm phl_audio master_audio jb_systems dap_audio hh_electronics hartke carvin david_eden ardan jbl fonestar sphynx great_plains_audio university paudio sound_storm_pro b_c faitalpro omnesaudio 18_sound faital_pro das_audio p_audio mc_kenzie mccauley ae_speakers warehouse_sound university_sound tc_sounds'.split())
HT=set('klipsch polk_audio jamo magnat infinity rythmik_audio hsu_research reckhorn cerwin_vega dibeisi mivoc wharfedale kef yamaha dali bose eltax tannoy nht'.split())
FOCAL_CASA=re.compile(r'^(audiom|\d+v|\d+w|\d+c|\d+k|5v|6v|7v|8v|tc|tb|w\d)',re.I)
def slug(b): return re.sub(r'[^a-z0-9]+','_',b.lower().replace('&','')).strip('_')
def nk(b,m): return re.sub(r'[^a-z0-9]','',(b+m).lower())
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
def add(rec,key):
    if key in out:
        o=out[key]
        for i,v in enumerate(rec):
            if (o[i] in (None,0,'')) and v not in (None,0,''): o[i]=v
    else: out[key]=rec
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
    rec=[b,m,t,d.get('impedanceOhm'),d.get('fsHz'),d.get('qts'),d.get('qes'),d.get('vasL'),d.get('sdCm2'),d.get('xmaxMm'),d.get('reOhm'),None,d.get('sensitivityDb') or d.get('sensitivityHornDb'),None,None,d.get('depthMm'),None,None,None,diam,'|'.join(ambiti(b,m,t,inch)),d.get('peW'),d.get('datasheetUrl') if str(d.get('datasheetUrl','')).startswith('http') else None]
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
        rec=[b,m,t,z,n(r,'fs_hz'),n(r,'qts'),n(r,'qes'),n(r,'vas_l'),n(r,'sd_cm2'),n(r,'xmax_mm'),n(r,'re_ohm'),n(r,'le_mh'),round(spl,1) if spl else None,n(r,'overall_diameter_mm') or n(r,'overall_width_mm'),n(r,'cutout_diameter_mm') or n(r,'cutout_dimension_1_mm'),n(r,'mounting_depth_mm') or n(r,'overall_depth_mm'),n(r,'mounting_hole_count'),n(r,'bolt_circle_diameter_mm'),n(r,'mounting_hole_diameter_mm'),n(r,'nominal_diameter_mm') or (round(inch*25.4) if inch else None),'|'.join(ambiti(b,m,t,inch)),n(r,'power_rms_w'),None]
        add(rec,nk(b,m))
# marche con grafie diverse: tengo la più frequente
cnt=collections.Counter(r[0] for r in out.values()); best={}
for b,k in cnt.items():
    sl=slug(b)
    if sl not in best or k>cnt[best[sl]]: best[sl]=b
for r in out.values(): r[0]=best[slug(r[0])]
rows=sorted(out.values(),key=lambda r:(r[0].lower(),r[1].lower()))
for r in out.values():
    if r[22] and r[22].startswith('https://www.petoindominique.fr/php/mysql_listehp3.php?marque='): r[22]='P:'+r[22].split('marque=')[1]
rows=[[ (round(x,3) if isinstance(x,float) else (0 if x is None else x)) for x in r] for r in rows]
c=collections.Counter(r[2] for r in rows); a=collections.Counter(x for r in rows for x in r[20].split('|'))
print(len(rows),c,a,len(set(r[0] for r in rows)))
js='/* Archivio altoparlanti. Fonti: Boxdex (github.com/blamas/boxdex, CC0) e github.com/jamescarruthers/speaker-drivers. Tipologia e ambito stimati dal programma. */\nwindow.DRIVER_DB_CAMPI=["marca","modello","tipo","z","fs","qts","qes","vas","sd","xmax","re","le","spl","dout","cut","prof","nViti","cViti","dViti","diam","ambiti","watt","scheda"];\nwindow.DRIVER_DB='+json.dumps(rows,separators=(',',':'),ensure_ascii=False)+';\n'
open('/mnt/project-files/webapp/drivers.js','w').write(js); print(os.path.getsize('/mnt/project-files/webapp/drivers.js'))
