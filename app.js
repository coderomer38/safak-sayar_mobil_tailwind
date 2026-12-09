'use strict';
const $ = s => document.querySelector(s);
const KEY = 'safak-sayar-v2';
const SURELER = ['6 ay', '12 ay', '21 gün (bedelli)', 'Özel (gün)'];
const AYLAR = ['Ocak','Şubat','Mart','Nisan','Mayıs','Haziran','Temmuz','Ağustos','Eylül','Ekim','Kasım','Aralık'];
const GUNLER = ['Pazartesi','Salı','Çarşamba','Perşembe','Cuma','Cumartesi','Pazar'];
const VARSAYILAN = { start: null, sure: '6 ay', ozel: 180, yol: 2, yol_kullanilan: 0, izin: [], ceza: [] };

const izinHakki = sure => sure === '12 ay' ? 24 : sure === '6 ay' ? 6 : 0;

const T = (ad,bg,panel,field,ink,muted,line,track,accent,accent2,img=null,mod='cover',dim=.4,dimc='#000000',pa=110) =>
  ({ad,bg,panel,field,ink,muted,line,track,accent,accent2,img,mod,dim,dimc,pa});
const TEMALAR = {
  safak: T('Gün doğumu','#14172A','#1C2040','#171A33','#F1EEE9','#9A9DB8','#2D3358','#2F3560','#E8643C','#F4B13D'),
  acik: T('Açık','#F6F4F1','#FFFFFF','#FAF9F7','#1D2030','#6B6F85','#E4E1DC','#DCD8D2','#E8643C','#F4B13D'),
  kamuflaj: T('Asker - Kamuflaj','#161B10','#1F2716','#182011','#F2EFD8','#B7BC9A','#38452A','#3A4A2B','#A3BE4F','#E6D89B','temalar/kamuflaj.jpg','tile',.55,'#0B0F08',150),
  anime_kirmizi: T('Anime - Kırmızı düğün','#1A0508','#2A0A0F','#220810','#FBEFEA','#C79A9C','#4A1519','#4A1A1F','#E0485A','#F2B8A8','temalar/anime_kirmizi.jpg','cover',.30,'#000000',120),
  anime_anahtar: T('Anime - Anahtar kılıç','#0F1626','#18223A','#131B2E','#F2F6FF','#9FB0CC','#2B3A5C','#2C3A5A','#7FB2FF','#CFE2FF','temalar/anime_anahtar.jpg','cover',.62,'#0F1626',140),
  anime_itachi: T('Anime - Itachi','#0A0A0E','#14121C','#0F0E16','#F0EEF5','#9B97AE','#2A2738','#2B2838','#D7263D','#8E86C4','temalar/anime_itachi.jpg','cover',.15,'#000000',120),
  futbol_bjk: T('Futbol - Siyah beyaz','#0C0C0C','#161616','#101010','#FFFFFF','#A9A9A9','#2E2E2E','#333333','#F2F2F2','#9C9C9C','temalar/futbol_siyah_beyaz.jpg','cover',.42,'#000000',120),
  futbol_gs1: T('Futbol - Sarı kırmızı 1','#1A0A0C','#2A1013','#210C0F','#FFF6E8','#D2A98A','#4A2024','#4C2226','#D8232A','#FDB913','temalar/futbol_gs1.jpg','cover',.42,'#000000',120),
  futbol_gs2: T('Futbol - Sarı kırmızı 2','#1A0A0C','#2A1013','#210C0F','#FFF6E8','#D2A98A','#4A2024','#4C2226','#D8232A','#FDB913','temalar/futbol_gs2.jpg','cover',.50,'#000000',120),
};

/* ---------- renk yardımcıları ---------- */
const hexRgb = h => [1,3,5].map(i => parseInt(h.substr(i,2),16));
const toHex = (r,g,b) => '#' + [r,g,b].map(x => Math.round(Math.max(0,Math.min(255,x))).toString(16).padStart(2,'0')).join('');
const clamp01 = x => Math.max(0, Math.min(1, x));
function hsv2rgb(h,s,v){ const i=Math.floor(h*6), f=h*6-i, p=v*(1-s), q=v*(1-f*s), t=v*(1-(1-f)*s);
  return [[v,t,p],[q,v,p],[p,v,t],[p,q,v],[t,p,v],[v,p,q]][i%6].map(x=>x*255); }
function rgb2hsv(r,g,b){ r/=255;g/=255;b/=255; const mx=Math.max(r,g,b), d=mx-Math.min(r,g,b); let h=0;
  if(d){ h = mx===r ? ((g-b)/d)%6 : mx===g ? (b-r)/d+2 : (r-g)/d+4; h=((h/6)+1)%1; }
  return [h, mx?d/mx:0, mx]; }
const hsvHex = (h,s,v) => toHex(...hsv2rgb(h,clamp01(s),clamp01(v)));
const onColor = z => { const [r,g,b]=hexRgb(z); return (.299*r+.587*g+.114*b)/255 > .6 ? '#14172A' : '#FFFFFF'; };
const parlat = (c,min=.7) => { const [h,s,v]=rgb2hsv(...hexRgb(c)); return hsvHex(h,s,Math.max(v,min)); };

function temaOlustur(r){
  const acc=r.accent, h=rgb2hsv(...hexRgb(acc))[0], k=r.k ?? 1;
  const mix = toHex(...hexRgb(acc).map(a => a+(255-a)*.55));
  const L=r.l ?? .4, L90=r.l90 ?? .6, Ld=.05;
  let dim = Math.max((L-.28)/(L-Ld+1e-6), (L90-.55)/(L90-Ld+1e-6));
  dim = Math.max(.15, Math.min(.8, dim));
  return T(r.ad, hsvHex(h,.55*k,.08), hsvHex(h,.45*k,.13), hsvHex(h,.45*k,.10), '#F4F1EE',
    hsvHex(h,.12*k,.74), hsvHex(h,.35*k,.26), hsvHex(h,.35*k,.28), acc, mix, r.img, r.mod||'cover', dim, hsvHex(h,.5*k,.06), 130);
}
function analiz(im){
  const c=document.createElement('canvas'); c.width=c.height=96;
  const x=c.getContext('2d',{willReadFrequently:true}); x.drawImage(im,0,0,96,96);
  const d=x.getImageData(0,0,96,96).data, gri=[], kova=Array.from({length:24},()=>[0,0,0]);
  for(let i=0;i<d.length;i+=4){
    const [h,s,v]=rgb2hsv(d[i],d[i+1],d[i+2]);
    gri.push(.299*d[i]+.587*d[i+1]+.114*d[i+2]);
    if(s>.176 && v>.275){ const w=s*v, b=kova[Math.min(23,Math.floor(h*24))]; b[0]+=w; b[1]+=h*w; b[2]+=s*w; }
  }
  gri.sort((a,b)=>a-b);
  const L=gri.reduce((a,b)=>a+b,0)/gri.length/255, L90=gri[Math.floor(gri.length*.9)]/255;
  const en=kova.reduce((a,b)=>b[0]>a[0]?b:a);
  if(en[0] < gri.length*.04) return ['#EDEDED',0,L,L90];
  return [hsvHex(en[1]/en[0], Math.max(.55,Math.min(.95,en[2]/en[0]*1.1)), .92), 1, L, L90];
}

/* ---------- veri ---------- */
const kopya = o => JSON.parse(JSON.stringify(o));
function normalize(v){
  v = v && typeof v === 'object' ? v : {};
  if(!v.kisiler){
    if(v.start || (v.izin||[]).length || (v.ceza||[]).length){
      const k = Object.assign(kopya(VARSAYILAN), {ad:'Ben', tema:'safak'});
      for(const x in VARSAYILAN) if(x in v) k[x]=v[x];
      v = {kisiler:{k1:k}, aktif:'k1'};
    } else v = {kisiler:{}, aktif:null};
  }
  for(const k of Object.values(v.kisiler)){
    for(const a in VARSAYILAN) if(!(a in k)) k[a]=kopya(VARSAYILAN[a]);
    k.tema = k.tema || 'safak';
  }
  v.ozel_temalar = v.ozel_temalar || {};
  if(!(v.aktif in v.kisiler)) v.aktif = Object.keys(v.kisiler)[0] || null;
  return v;
}
let db;
try { db = normalize(JSON.parse(localStorage.getItem(KEY))); } catch { db = normalize(null); }
function kaydet(){
  try { localStorage.setItem(KEY, JSON.stringify(db)); }
  catch { alert('Kayıt yapılamadı: depolama dolu olabilir. Büyük görselleri silmeyi dene.'); }
}
const uid = () => Math.random().toString(36).slice(2,8);
function kisiEkle(ad){
  const id = 'k' + uid();
  const tema = db.aktif ? db.kisiler[db.aktif].tema : 'safak';
  db.kisiler[id] = Object.assign(kopya(VARSAYILAN), {ad, tema});
  db.aktif = id; kaydet();
}
if(!Object.keys(db.kisiler).length) kisiEkle((prompt('Adın nedir?') || '').trim() || 'Ben');
const P = () => db.kisiler[db.aktif];

/* ---------- hesap ---------- */
const parse = s => { const [y,m,d]=s.split('-').map(Number); return new Date(y,m-1,d); };
const iso = d => `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
const gunEkle = (d,n) => new Date(d.getFullYear(), d.getMonth(), d.getDate()+n);
const fark = (a,b) => Math.round((a-b)/864e5);
function ayEkle(d,n){
  const y=d.getFullYear()+Math.floor((d.getMonth()+n)/12), m=((d.getMonth()+n)%12+12)%12;
  return new Date(y, m, Math.min(d.getDate(), new Date(y,m+1,0).getDate()));
}
const tarihYaz = d => `${d.getDate()} ${AYLAR[d.getMonth()]} ${d.getFullYear()}`;
const topla = a => a.reduce((x,y)=>x+y,0);

function hesapla(d){
  if(!d.start) return null;
  const s=parse(d.start), sure=d.sure;
  const temel = sure==='6 ay' ? ayEkle(s,6) : sure==='12 ay' ? ayEkle(s,12)
    : sure.startsWith('21') ? gunEkle(s,21) : gunEkle(s, Math.max(1, +d.ozel||1));
  const hak = izinHakki(sure);
  const kullanilan_izin = topla(d.izin);
  const fazla_izin = Math.max(0, kullanilan_izin - hak);
  const ceza = topla(d.ceza.map(c=>c.d)) + fazla_izin;
  const kalan_izin = Math.max(0, hak - kullanilan_izin);
  const kalan_yol = Math.max(0, d.yol - d.yol_kullanilan);
  const dusen = kalan_izin + kalan_yol;
  const bitis = gunEkle(temel, ceza - dusen);
  const brut = fark(temel,s), toplam = Math.max(1, fark(bitis,s));
  const n = new Date(), bugun = new Date(n.getFullYear(), n.getMonth(), n.getDate());
  const basladi = bugun >= s, bitti = bugun > bitis;
  const gecen = !basladi ? 0 : Math.min(toplam, fark(bugun,s)+1);
  const yuzde = bitti ? 100 : gecen/toplam*100;
  return {temel,brut,ceza,fazla_izin,dusen,kalan_izin,kalan_yol,bitis,toplam,gecen,yuzde,
    atarsa: bitti?0:toplam-gecen, safak: bitti?0:Math.max(0,fark(bitis,bugun)),
    basladi,bitti,baslamaya:fark(s,bugun)};
}

/* ---------- tema ---------- */
function temaAl(key){
  const oz = db.ozel_temalar[key];
  if(oz){ try { return temaOlustur(oz); } catch {} }
  return TEMALAR[key] || TEMALAR.safak;
}
function temaUygula(){
  const t = temaAl(P().tema), r = document.documentElement.style;
  const map = {bg:t.bg,panel:t.panel,field:t.field,ink:t.ink,muted:t.muted,line:t.line,track:t.track,accent:t.accent,accent2:t.accent2,onaccent:onColor(t.accent)};
  for(const k in map) r.setProperty('--'+k, map[k]);
  r.setProperty('--pa', t.img ? Math.round(t.pa/255*100)+'%' : '100%');
  const bg = $('#bgimg');
  bg.style.backgroundImage = t.img ? `url("${t.img}")` : 'none';
  bg.style.backgroundSize = t.mod==='tile' ? 'auto' : 'cover';
  bg.style.backgroundPosition = 'center';
  bg.style.backgroundRepeat = t.mod==='tile' ? 'repeat' : 'no-repeat';
  $('#dim').style.background = t.img ? `color-mix(in srgb, ${t.dimc} ${Math.round(t.dim*100)}%, transparent)` : 'transparent';
  document.querySelector('meta[name=theme-color]').content = t.bg;
  return t;
}

/* ---------- çizim ---------- */
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function cizim(){
  const p = P(), h = hesapla(p), el = $('#t-sayac');
  const baslik = `<p class="text-center text-lg font-bold text-accent2">${esc(p.ad)}</p>`;
  if(!h){ el.innerHTML = baslik + `<p class="py-24 text-center text-lg">Başlamak için “Bilgiler” sekmesinden sevk başlangıç tarihini seç.</p>`; return; }
  const pct = h.yuzde, a = Math.PI - Math.PI*pct/100;
  const sx = 150 + 120*Math.cos(a), sy = 150 - 120*Math.sin(a);
  const yaz = pct.toFixed(1).replace('.', ',');
  const alt = h.bitti
    ? `<p class="mt-6 text-center text-2xl font-bold text-accent2">Terhis oldun, hayırlı olsun!</p>`
    : `<p class="mt-2 text-center text-7xl font-bold leading-none">${h.safak}</p>
       <p class="mt-2 text-center text-sm text-muted">${h.basladi ? `şafak  (atarsa ${h.atarsa})` : `şafak  (başlamaya ${h.baslamaya} gün var)`}</p>`;
  const kutu = [['Biten gün',h.gecen],['Atarsa (kalan gün)',h.atarsa],['Kalan hafta',Math.floor(h.atarsa/7)]]
    .map(([ad,v]) => `<div class="rounded-xl border border-line bg-field p-2 text-center"><div class="text-xl font-bold">${v}</div><div class="text-[11px] text-muted">${ad}</div></div>`).join('');
  const sat = [[`Temel süre bitişi (${h.brut} gün)`, tarihYaz(h.temel)],
    [`Cezalar${h.fazla_izin ? ` + fazla izin (${h.fazla_izin}g)` : ''}`, `+${h.ceza} gün`],
    [`Kullanılmayan izin (${h.kalan_izin} izin + ${h.kalan_yol} yol)`, `-${h.dusen} gün`],
    ['Toplam (izinler düşünce)', `${h.toplam} gün`]]
    .map(([x,y]) => `<div class="flex justify-between gap-3 text-sm"><span class="text-muted">${x}</span><b class="whitespace-nowrap">${y}</b></div>`).join('');
  el.innerHTML = `${baslik}
    <p class="mt-3 text-center text-sm text-muted">Terhis tarihin</p>
    <p class="text-center text-3xl font-bold">${tarihYaz(h.bitis)}</p>
    <p class="text-center text-muted">${GUNLER[(h.bitis.getDay()+6)%7]}</p>
    <div class="relative mx-auto mt-4 max-w-sm">
      <svg viewBox="0 0 300 175" class="w-full" role="img" aria-label="İlerleme yüzde ${yaz}">
        <defs><linearGradient id="g" x1="0" x2="1"><stop offset="0" stop-color="var(--accent)"/><stop offset="1" stop-color="var(--accent2)"/></linearGradient></defs>
        <path d="M30 150A120 120 0 0 1 270 150" fill="none" stroke="var(--track)" stroke-width="16" stroke-linecap="round"/>
        ${pct>0 ? `<path d="M30 150A120 120 0 0 1 270 150" fill="none" stroke="url(#g)" stroke-width="16" stroke-linecap="round" pathLength="100" stroke-dasharray="${pct} 100"/>` : ''}
        <circle cx="${sx.toFixed(1)}" cy="${sy.toFixed(1)}" r="11" fill="var(--accent2)" stroke="var(--panel)" stroke-width="3"/>
        <line x1="10" y1="165" x2="290" y2="165" stroke="var(--line)" stroke-width="2"/>
      </svg>
      <p class="absolute inset-x-0 top-[52%] text-center text-4xl font-bold">%${yaz}</p>
    </div>
    ${alt}
    <div class="mt-5 h-2.5 overflow-hidden rounded-full bg-track"><div class="h-full rounded-full bg-accent" style="width:${pct}%"></div></div>
    <div class="mt-5 grid grid-cols-3 gap-2">${kutu}</div>
    <div class="mt-5 space-y-2">${sat}</div>`;
}

/* ---------- arayüz ---------- */
function listeler(){
  const p = P(), kull = topla(p.izin), hak = izinHakki(p.sure);
  $('#izin-bas').textContent = `İzinler  (kullanılan ${kull} / ${hak}, kalan ${Math.max(0,hak-kull)})`;
  const li = (txt,t,i) => `<li class="flex items-center justify-between rounded-lg border border-line bg-field px-3 py-1.5 text-sm"><span>${txt}</span><button data-sil="${t}" data-i="${i}" class="px-2 text-muted" aria-label="Sil">✕</button></li>`;
  $('#izin-liste').innerHTML = p.izin.map((g,i) => li(`${g} gün izin`,'izin',i)).join('');
  $('#ceza-liste').innerHTML = p.ceza.map((c,i) => li(`+${c.d} gün ${esc(c.n)}`,'ceza',i)).join('');
}
function alanlar(){
  const p = P();
  $('#start').value = p.start || '';
  $('#sure').value = p.sure;
  $('#ozel').value = p.ozel;
  $('#ozel').classList.toggle('hidden', p.sure !== 'Özel (gün)');
  document.querySelectorAll('[name=yol]').forEach(r => r.checked = +r.value === p.yol);
  $('#yolk').max = p.yol; $('#yolk').value = p.yol_kullanilan;
}
function secenekler(){
  $('#kisi').innerHTML = Object.entries(db.kisiler).map(([id,k]) => `<option value="${id}">${esc(k.ad)}</option>`).join('');
  $('#kisi').value = db.aktif;
  const ozel = Object.entries(db.ozel_temalar).map(([k,r]) => [k,'★ '+r.ad]);
  $('#tema').innerHTML = [...Object.entries(TEMALAR).map(([k,v])=>[k,v.ad]), ...ozel]
    .map(([k,ad]) => `<option value="${k}">${esc(ad)}</option>`).join('');
  $('#tema').value = P().tema;
  const oz = P().tema in db.ozel_temalar;
  $('#renk-kap').classList.toggle('hidden', !oz); $('#t-sil').classList.toggle('hidden', !oz);
  if(oz) $('#renk').value = db.ozel_temalar[P().tema].accent;
}
function hepsi(){ temaUygula(); secenekler(); alanlar(); listeler(); cizim(); }
function degisti(){ kaydet(); listeler(); cizim(); }

$('#sure').innerHTML = SURELER.map(s => `<option>${s}</option>`).join('');
$('#kisi').onchange = e => { db.aktif = e.target.value; kaydet(); hepsi(); };
$('#tema').onchange = e => { P().tema = e.target.value; kaydet(); hepsi(); };
$('#start').onchange = e => { P().start = e.target.value || null; degisti(); };
$('#sure').onchange = e => { P().sure = e.target.value; alanlar(); degisti(); };
$('#ozel').oninput = e => { P().ozel = Math.max(1, +e.target.value || 1); degisti(); };
document.querySelectorAll('[name=yol]').forEach(r => r.onchange = () => {
  P().yol = +r.value; P().yol_kullanilan = Math.min(P().yol_kullanilan, P().yol); alanlar(); degisti(); });
$('#yolk').oninput = e => { P().yol_kullanilan = Math.max(0, Math.min(+e.target.value||0, P().yol)); degisti(); };

$('#izin-ekle').onclick = () => {
  const n = parseInt($('#izin-n').value, 10); if(!(n > 0)) return $('#izin-n').focus();
  P().izin.push(n); $('#izin-n').value = ''; degisti();
};
$('#ceza-ekle').onclick = () => {
  const n = parseInt($('#ceza-n').value, 10); if(!(n > 0)) return $('#ceza-n').focus();
  P().ceza.push({d:n, n:$('#ceza-not').value.trim()}); $('#ceza-n').value = $('#ceza-not').value = ''; degisti();
};
document.addEventListener('click', e => {
  const b = e.target.closest('[data-sil]'); if(!b) return;
  P()[b.dataset.sil].splice(+b.dataset.i, 1); degisti();
});

$('#k-yeni').onclick = () => { const a = (prompt('Adı:') || '').trim(); if(a){ kisiEkle(a); hepsi(); } };
$('#k-ad').onclick = () => { const a = (prompt('Yeni ad:', P().ad) || '').trim(); if(a){ P().ad = a; kaydet(); hepsi(); } };
$('#k-sil').onclick = () => {
  if(Object.keys(db.kisiler).length < 2) return alert('Son kişiyi silemezsin.');
  if(!confirm(`${P().ad} ve tüm bilgileri silinsin mi?`)) return;
  delete db.kisiler[db.aktif]; db.aktif = Object.keys(db.kisiler)[0]; kaydet(); hepsi();
};

$('#g-ekle').onclick = () => $('#dosya').click();
$('#dosya').onchange = e => {
  const f = e.target.files[0]; e.target.value = ''; if(!f) return;
  const ad = (prompt('Tema adı:', f.name.replace(/\.[^.]+$/, '').slice(0,30)) || '').trim().slice(0,30); if(!ad) return;
  const doseme = confirm('Küçük desen olarak döşensin mi? (kamuflaj gibi)\nHayır dersen görsel tüm ekranı kaplar.');
  const im = new Image();
  im.onload = () => {
    const w = Math.min(1200, im.width), c = document.createElement('canvas');
    c.width = w; c.height = Math.max(1, Math.round(im.height*w/im.width));
    c.getContext('2d').drawImage(im, 0, 0, c.width, c.height);
    const [accent,k,l,l90] = analiz(c), id = 'o_' + uid();
    db.ozel_temalar[id] = {ad, img:c.toDataURL('image/jpeg',.8), mod:doseme?'tile':'cover', accent, k, l, l90};
    P().tema = id; kaydet(); hepsi();
  };
  im.onerror = () => alert('Görsel okunamadı.');
  im.src = URL.createObjectURL(f);
};
$('#renk').onchange = e => { const r = db.ozel_temalar[P().tema]; if(r){ r.accent = parlat(e.target.value); r.k = 1; kaydet(); hepsi(); } };
$('#t-sil').onclick = () => {
  const id = P().tema, r = db.ozel_temalar[id];
  if(!r || !confirm(`'${r.ad}' teması silinsin mi?`)) return;
  delete db.ozel_temalar[id];
  Object.values(db.kisiler).forEach(k => { if(k.tema === id) k.tema = 'safak'; });
  kaydet(); hepsi();
};

$('#disari').onclick = () => {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([JSON.stringify(db, null, 2)], {type:'application/json'}));
  a.download = 'veri.json'; a.click();
};
$('#iceri').onclick = () => $('#iceri-dosya').click();
$('#iceri-dosya').onchange = async e => {
  const f = e.target.files[0]; e.target.value = ''; if(!f) return;
  try {
    const v = normalize(JSON.parse(await f.text()));
    if(!Object.keys(v.kisiler).length) throw 0;
    if(!confirm('Bu cihazdaki mevcut bilgilerin yerine geçsin mi?')) return;
    db = v; kaydet(); hepsi();
  } catch { alert('Geçerli bir veri.json dosyası değil.'); }
};

/* ---------- sekmeler ---------- */
function sekme(id){
  document.querySelectorAll('.tab').forEach(s => s.classList.toggle('hidden', s.id !== id));
  document.querySelectorAll('.nav').forEach(b => {
    const on = b.dataset.tab === id; b.classList.toggle('text-accent', on); b.classList.toggle('text-muted', !on);
  });
  scrollTo(0, 0);
}
document.querySelectorAll('.nav').forEach(b => b.onclick = () => sekme(b.dataset.tab));
sekme('t-sayac'); hepsi();
setInterval(cizim, 60000);
document.addEventListener('visibilitychange', () => { if(!document.hidden) cizim(); });

if('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
