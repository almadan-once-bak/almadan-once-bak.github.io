const A=require('./arama.js');const D=A.hazirla(require('./kayitlar.json'));
const go=q=>{const c=A.ara(D,q);console.log(q.padEnd(38),c.tur.padEnd(8),String(c.n).padStart(3),c.turYok?'TÜRYOK':'',c.partiVar?'PARTİ':'','|',c.gruplar.slice(0,3).map(g=>g.firma.slice(0,28)+' ['+[...new Set(g.kayit.map(x=>x.r.marka))].slice(0,3).join('/')+'] +'+g.diger.length).join(' ; '))};
(process.argv.length>2?process.argv.slice(2):['İlayda Çiftliği','ilayda ciftligi','ILAYDA','ilyada','derviş baba kaşar','Aybey Süt Ürünleri Gıda Sanayi Ticaret Limited Şirketi','yıldız','yıldız sucuk','yıldız tereyağı','kocasinan','koca sinan','tatsan 139','tatsan','PEKALA','pek\'ala','guk süt','G.U.K.','tarım birlik','vakıfkebir tadında','tereyağı','zeytinyağı','ayvalık','sucuk','Koska','Pınar','pınar süt','Sütaş','Ülker','Torku','Eker','İçim','Tat','Dost','Birşah','Binvezir','Migros','a101','bim','Namlı','Cumhuriyet','Akdaş','Halil Ağa','oba','oba yoğurt','oba süt mamülleri','şimal et','hancıoğlu','fıstıksan','x','1','12345','Balparmak','Komili','Kristal','Doğuş çay','Çaykur','Banvit','Yudum','Beypiliç','sezgin çetin','dededen toruna','asdfgh','kanaat baharat','doytat kekik','köseoglu','tunas bal']).forEach(go);
// her kayıt kendi markasıyla ve firmasıyla bulunmalı
let kacan=[];for(const r of D){for(const q of [r.marka,r.firma]){if(q==='-')continue;const c=A.ara(D,q);if(!c.gruplar.some(g=>g.kayit.some(x=>x.r.i===r.i))||['benzer','kismi','yok'].includes(c.tur))kacan.push(c.tur+': '+q)}}
console.log('kaçan',kacan.length,[...new Set(kacan)].slice(0,40));
const gen={};for(const r of D){if(r.marka==='-')continue;if(A.ara(D,r.marka).tur==='genel')gen[r.marka]=1}console.log('genel sayılan markalar',Object.keys(gen));
// Harf hatası yeşile (yok) düşmemeli: her markanın ilk, orta ve son harfini değiştir, sil, yer değiştir
let yesil=[],n=0;for(const m of new Set(D.map(r=>A.norm(r.marka)).filter(Boolean))){if(A.ara(D,m).tur!=='marka')continue;for(const i of new Set([0,m.length>>1,m.length-1])){if(m[i]===' ')continue;for(const q of [m.slice(0,i)+(m[i]==='k'?'m':'k')+m.slice(i+1),m.slice(0,i)+m.slice(i+1),m.slice(0,i)+(m[i+1]||'')+m[i]+m.slice(i+2)]){if(q.length<3)continue;n++;const c=A.ara(D,q);if(c.tur==='yok'&&!c.yazim)yesil.push(m+'>'+q)}}}
console.log('harf hatası',n,'yeşile düşen',yesil.length,yesil.slice(0,20));
// Bilinen, listede olmayan markalar yeşil kalmalı
console.log('yanlış alarm',['Ülker','Sütaş','Torku','Eker','İçim','Dost','Balparmak','Komili','Çaykur','Banvit','Yudum','Migros','bim'].filter(q=>A.ara(D,q).tur!=='yok'));
// Aynen yazılan marka kırmızı (ya da çok genelse gri) olmalı, turuncuya düşmemeli
console.log('aynen yazılınca kırmızı olmayan marka',[...new Set(D.filter(r=>r.marka!=='-').map(r=>r.marka))].filter(m=>!['marka','genel'].includes(A.ara(D,m).tur)));
// Uzun bir adın parçası, kişi soyadı ya da ürün tanımındaki kelime kırmızı olmamalı
console.log('fazla kırmızı',['Bizim','Sultan','Namık','tablet','coffee','ızgara','fındık','Filiz','Pınar','Şahin'].filter(q=>A.ara(D,q).tur==='marka'));
