"""Kullanım: python3 -I yenile.py <tarayıcı çıktısı dosyası> <YYYY-AA-GG>
Listeyi denetler; sorun varsa hiçbir dosyaya dokunmadan hata verir."""
import sys,json,re,html,csv,collections,os,datetime
K=['liste','tarih','firma','marka','urun','uygunsuzluk','parti','ilce','il','grup']
N={'S':'Sağlığı tehlikeye düşürebilecek','T1':'Taklit veya tağşiş 1','T2':'Taklit veya tağşiş 2'}
kok='/mnt/project-files/'; app=kok+'uygulama/'
def dur(m): print('HATA:',m); sys.exit(1)
gun=sys.argv[2]; datetime.date.fromisoformat(gun)
ham=json.load(open(sys.argv[1]))[0]['text']
t=json.JSONDecoder().raw_decode(ham[ham.index('"'):])[0]
R=[];beklenen={};cur=None
for l in t.split('\n'):
    if not l: continue
    m=re.fullmatch(r'=====(S|T1|T2) (\d+)',l)
    if m: cur=m[1]; beklenen[cur]=int(m[2]); continue
    c=[re.sub(r'\s+',' ',html.unescape(re.sub(r'\s*(</?br\s*/?>)+\s*',' ',x))).strip() for x in l.split('\t')]
    if len(c)!=9 or not re.fullmatch(r'\d{4}-\d\d-\d\d',c[0]) or c[0]>gun: dur('bozuk satır: '+l[:200])
    R.append([cur]+c)
say=collections.Counter(r[0] for r in R)
for k in N:
    if not beklenen.get(k) or say[k]!=beklenen[k]: dur(f'{k}: {say[k]} satır, sitede {beklenen.get(k)}')
# Ürünü, tespiti ve yeri hiç olmayan satır firma kaydı değil, nottur (ör. mahkeme kararı): aramaya alınmaz
NOT=[r for r in R if all(x in ('','-') for x in r[3:9])]
R=[r for r in R if r not in NOT]
eski=[[r[k] for k in K] for r in json.load(open(app+'kayitlar.json'))]
es=collections.Counter(r[0] for r in eski)
for k in N:
    if say[k]<es[k]*.6: dur(f'{k}: kayıt sayısı {es[k]} iken {say[k]} oldu, elle bak')
R.sort(key=lambda r:list(N).index(r[0])); R.sort(key=lambda r:r[1],reverse=True)
a,b=collections.Counter(map(tuple,R)),collections.Counter(map(tuple,eski))
yeni=list((a-b).elements()); giden=sum((b-a).values())
def yaz(p,f):
    with open(p+'.yeni','w',encoding='utf-8-sig' if p.endswith('csv') else 'utf-8',newline='') as h: f(h)
    os.replace(p+'.yeni',p)
yaz(app+'kayitlar.json',lambda h:h.write('[\n'+',\n'.join(json.dumps(dict(zip(K,r)),ensure_ascii=False) for r in R)+'\n]'))
yaz(app+'bilgi.json',lambda h:json.dump({'alinma':gun,'sonDuyuru':R[0][1]},h))
def c(h):
    w=csv.writer(h,delimiter=';'); w.writerow(['Liste','Duyuru tarihi','Firma','Marka','Ürün','Uygunsuzluk','Parti/Seri no','İlçe','İl','Ürün grubu']); w.writerows([N[r[0]]]+r[1:] for r in R)
yaz(kok+'veri/bakanlik-listesi-guncel.csv',c)
print(f'TAMAM toplam {len(R)} {dict(say)}, yeni {len(yeni)}, listeden çıkan {giden}')
for r in yeni[:15]: print('+',N[r[0]],'|',r[2],'|',r[3],'|',r[4])
for r in NOT: print('not, aramaya alınmadı:',N[r[0]],'|',r[1],'|',r[2])
