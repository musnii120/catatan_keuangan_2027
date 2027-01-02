(()=>{
const el=(t,c="",a={})=>Object.assign(document.createElement(t),{textContent:c},a);
const sek=h=>{const s=el("section");s.innerHTML=h;document.body.append(s);return s},di=i=>$(i).closest("section");
const btn=(t,f,k="s")=>{const b=el("button",t,{className:k});b.onclick=f;return b};
const baris=(a,b,sm,w)=>{const r=el("div","",{className:"r"}),s=el("span",a),v=el("b",b);if(sm)s.append(el("small",sm));if(w)v.style.color=w;r.append(s,v);return r};
const jml=a=>a.reduce((t,x)=>t+x.n,0);
const css=el("style",":root{color-scheme:dark}body{background:#0e1d19;color:#e6f2ee}section,input,select,button{background:#172b25;border-color:#2d473f}button.p{background:#5fd0b3;color:#06251e}small{color:#9bb5ad}.r{border-color:#2d473f}table{color:#e6f2ee}");document.head.append(css);
const awal=sek("<h2>Saldo awal</h2>");awal.append($("awal").parentElement);
const jr=sek(`<h2>Jenis rekening</h2><div id="jr"></div>`),kk=sek(`<h2>Kata kunci input cepat</h2><div id="kk"></div><input id="kw" placeholder="Kata, misalnya gorengan"><select id="ks"></select><button class="p" id="kb">Simpan kata</button>`);
const ls=sek(`<h2>Jasa</h2><div id="ld"></div><details><summary>Tambah pelanggan</summary><input id="pn" placeholder="Nama pelanggan"><select id="pm"><option value="listrik">Listrik: +2.500, bulatkan ribuan</option><option value="masjid">Listrik masjid: bulatkan saja</option><option value="lain">Titip belanja / lainnya: isi sendiri</option></select><button class="p" id="pb2">Simpan pelanggan</button></details>`);
const rl=sek(`<h2>Rencana dan realisasi</h2><div id="rr" style="overflow-x:auto"></div><h2>Utang-piutang periode ini</h2><div id="ru"></div><h2>Evaluasi bulan ini</h2><textarea id="ev" rows="3" style="width:100%" placeholder="Catatan dan rencana bulan depan"></textarea><button id="ub">Ubah anggaran</button>`);
const hapus=sek(`<h2>Data</h2><button id="hs">Hapus semua transaksi</button>`);
const tabung=di("tg"),lap=di("li"),hariS=document.body.firstElementChild;
const HAL={Beranda:[hariS,di("saldo"),di("pb"),di("sr")],Catat:[di("q"),di("save"),di("list")],Utang:[ls,di("udaftar")],Laporan:[lap,rl],Pengaturan:[di("rencana"),di("tbr"),awal,di("daftar"),jr,kk,di("exp"),hapus]};
const semuaSek=()=>[hariS,...document.querySelectorAll("section")].filter(Boolean);
const nav=el("nav","",{style:"position:fixed;left:0;right:0;bottom:0;display:flex;background:#0e1d19"});
let kini="Beranda";
function buka(n){kini=n;semuaSek().forEach(s=>s.hidden=!HAL[n].includes(s));[...nav.children].forEach(b=>b.className=b.textContent===n?"p":"");window.scrollTo(0,0)}
for(const n of[$("lihat").previousElementSibling,$("lihat"),$("tabel")])if(n)n.hidden=true;
const data=di("exp");data.append($("hs"));data.querySelector("h2").textContent="Cadangan & hapus data";
HAL.Pengaturan=[di("rencana"),di("tbr"),awal,di("daftar"),jr,kk,data];
for(const s of HAL.Pengaturan){const h=s.querySelector("h2");if(h&&s.firstElementChild===h){const d=el("details"),sm=el("summary");sm.append(el("b",h.textContent));h.remove();d.append(sm,...s.children);s.append(d)}document.body.append(s)}
Object.keys(HAL).forEach(n=>{const b=btn(n,()=>buka(n),"");b.style.cssText="font-size:12px;padding:12px 0;margin:0";nav.append(b)});document.body.append(nav);
$("ub").onclick=()=>buka("Pengaturan");
const LABEL={"Terima utang":"Saya meminjam","Bayar utang":"Saya bayar utang","Beri piutang":"Saya nalangi / meminjami","Terima piutang":"Saya dibayar"};
[...$("type").options||[]].forEach(o=>{if(LABEL[o.value])o.textContent=LABEL[o.value]});
$("udaftar").addEventListener("click",()=>{if(/^(Bayar utang|Terima piutang)$/.test($("type").value)&&$("person").value){buka("Catat")}});
$("list").addEventListener("click",e=>{if(e.target.textContent==="Ubah")$("judul").scrollIntoView()});
const jenis=a=>(db.jenis??={})[a]||(a==="Jago"?"Simpanan":"Transaksi");
const delta=(x,a)=>x.type==="Pindah"?(x.to===a?x.n:0)-(x.acc===a?x.n:0):x.acc===a?TYPE[x.type]*x.n:0;
const saldo=a=>db.tx.reduce((t,x)=>t+delta(x,a),db.awal[a]||0);
let rinci=false;
function rekening(){const total=j=>ACC.filter(a=>jenis(a)===j).reduce((t,a)=>t+saldo(a),0),out=[baris("Saldo transaksi",rp(total("Transaksi")))];
if(rinci)for(const j of["Transaksi","Simpanan","Investasi"]){out.push(baris(j,rp(total(j))));ACC.filter(a=>jenis(a)===j).forEach(a=>{const g=(db.tujuan||[]).find(x=>x.akun===a);out.push(baris("· "+a,rp(saldo(a)),g?g.nama+": "+Math.round(saldo(a)/g.target*100)+"% dari "+rp(g.target):""))})}
out.push(btn(rinci?"Tutup rincian":"Lihat rincian",()=>{rinci=!rinci;rekening()}));$("saldo").replaceChildren(...out);
$("jr").replaceChildren(...ACC.map(a=>{const l=el("label",a),s=el("select");opt(s,["Transaksi","Simpanan","Investasi"]);s.value=jenis(a);s.onchange=()=>{db.jenis[a]=s.value;store();draw()};l.append(s);return l}))}
function kata(){$("kk").replaceChildren(...Object.entries(db.kata).map(([k,v])=>{const r=baris(k,v);r.append(btn("Hapus",()=>{delete db.kata[k];store();draw()}));return r}));const v=$("ks").value;opt($("ks"),SUB.Keluar);if(v)$("ks").value=v}
$("kb").onclick=()=>{const k=$("kw").value.trim().toLowerCase().split(/\s+/)[0];if(!k)return;db.kata[k]=$("ks").value;$("kw").value="";store();draw()};
const bulat=(t,m)=>Math.ceil((t+(m?0:2500))/1000)*1000;
let nomor=Date.now();const catat=o=>{const x={id:++nomor,sub:"",to:"",kep:0,person:"",note:"",d:today(),...o};if(x.n>0)db.tx.push(x)};
function listrik(){const out=[],akun=(judul)=>{const l=el("label",judul),s=el("select");opt(s,ACC);l.append(s);return[l,s]};
const dibayar=g=>jml(db.tx.filter(x=>(x.cid===g.id&&x.type==="Terima piutang")||(x.lid===g.id&&x.type==="Masuk"&&x.note==="Jasa listrik")));
const tag=db.tagihan??=[];let tertahan=0;
for(const p of db.pel??=[]){const d=el("details"),buat=tag.filter(g=>g.pel===p.id),terbuka=buat.filter(g=>g.tagih>dibayar(g));
const sisa=terbuka.reduce((t,g)=>t+g.tagih-dibayar(g),0),telat=terbuka.some(g=>(new Date(today())-new Date(g.d))/864e5>30);
d.append(el("summary",p.nama+" · "+(sisa?"belum bayar "+rp(sisa)+(telat?" (lebih dari 1 bulan)":""):buat.some(g=>g.d.slice(0,7)===today().slice(0,7))?"lunas":"belum ditalangi")));
for(const g of terbuka){const[l,s]=akun("Diterima ke"),i=el("input","",{className:"rp",inputMode:"numeric",value:titik(String(g.tagih-dibayar(g)))});tertahan+=Math.max(0,g.modal-jml(db.tx.filter(x=>x.cid===g.id&&x.type==="Terima piutang")));
d.append(baris("Tagihan "+g.d,rp(g.tagih)),i,l,btn("Terima bayaran",()=>{let n=Math.min(num(i.value),g.tagih-dibayar(g));if(!n)return;const pokok=Math.min(n,g.modal-jml(db.tx.filter(x=>x.cid===g.id&&x.type==="Terima piutang")));
catat({type:"Terima piutang",n:pokok,acc:s.value,person:p.nama,cid:g.id});catat({type:"Masuk",sub:"Lain-lain",n:n-pokok,acc:s.value,note:"Jasa listrik",lid:g.id});store();draw()},"p"),
...(()=>{const titip=daftarOrang().filter(o=>o.jenis==="utang"&&o.n>0);if(!titip.length)return[];const q=el("select");titip.forEach(o=>q.append(new Option(o.nama+" (sisa "+rp(o.n)+")",o.nama)));const c=titip.find(o=>o.nama.toLowerCase().includes(p.nama.toLowerCase()));if(c)q.value=c.nama;
return[q,btn("Bayar dari titipan",()=>{const o=titip.find(y=>y.nama===q.value),n=Math.min(o.n,g.tagih-dibayar(g));if(!confirm("Potong "+rp(n)+" dari "+o.nama+"?"))return;const pokok=Math.min(n,g.modal-jml(db.tx.filter(x=>x.cid===g.id&&x.type==="Terima piutang")));
catat({type:"Terima piutang",n:pokok,acc:s.value,person:p.nama,cid:g.id});catat({type:"Masuk",sub:"Lain-lain",n:n-pokok,acc:s.value,note:"Jasa listrik",lid:g.id});catat({type:"Bayar utang",n,acc:s.value,person:o.nama,lid:g.id,note:"Potong titipan"});store();draw()})]})(),
btn("Tidak akan kembali",()=>{const m=g.modal-jml(db.tx.filter(x=>x.cid===g.id&&x.type==="Terima piutang"));if(!confirm("Hapus piutang "+rp(m)+" menjadi pengeluaran?"))return;catat({type:"Terima piutang",n:m,acc:s.value,person:p.nama,cid:g.id});catat({type:"Keluar",sub:"Admin & biaya",n:m,acc:s.value,note:"Piutang hangus",lid:g.id});g.tagih=dibayar(g);store();draw()}))}
const[l,s]=akun("Bayar dari"),f=h=>el("input","",{className:"rp",inputMode:"numeric",placeholder:h}),t=f("Tagihan / harga barang"),u=f("Ditagih (otomatis, bisa diubah)"),ad=f("Admin (jika ada)"),cb=f("Cashback (jika ada)");
t.oninput=()=>{if(!p.bebas)u.value=num(t.value)?titik(String(bulat(num(t.value),p.masjid))):""};
const tp=f("Uang titipan di muka");d.append(tp,btn("Simpan titipan",()=>{catat({type:"Terima utang",n:num(tp.value),acc:s.value,person:"Titipan "+p.nama});store();draw()}),t,u,ad,cb,l,btn("Talangi",()=>{const T=num(t.value),U=num(u.value);if(!T||!U)return;const id="L"+(++nomor),modal=Math.min(T,U);tag.push({id,pel:p.id,d:today(),modal,tagih:U});
catat({type:"Beri piutang",n:modal,acc:s.value,person:p.nama,cid:id});catat({type:"Keluar",sub:"Sedekah",n:T-modal,acc:s.value,note:"Kurang tagih listrik",lid:id});catat({type:"Keluar",sub:"Admin & biaya",n:num(ad.value),acc:s.value,lid:id});catat({type:"Masuk",sub:"Lain-lain",n:num(cb.value),acc:s.value,note:"Cashback",lid:id});store();draw()},"p"),
btn("Hapus pelanggan",()=>{if(sisa){alert("Masih ada tagihan belum lunas.");return}if(confirm("Hapus "+p.nama+"?")){db.pel=db.pel.filter(x=>x!==p);store();draw()}}));out.push(d)}
const ym=today().slice(0,7);out.unshift(baris("Modal tertahan",rp(tertahan)),baris("Hasil jasa bulan ini",rp(jml(db.tx.filter(x=>x.note==="Jasa listrik"&&x.d.startsWith(ym))))));$("ld").replaceChildren(...out)}
$("pb2").onclick=()=>{const n=$("pn").value.trim();if(!n||(db.pel??=[]).some(p=>p.nama.toLowerCase()===n.toLowerCase()))return;db.pel.push({id:Date.now(),nama:n,masjid:$("pm").value==="masjid",bebas:$("pm").value==="lain"});$("pn").value="";store();draw()};
function periode(){const j=$("lp").value,t=$("lt").value||today();return{j,awalan:j==="Harian"?t:t.slice(0,j==="Bulanan"?7:4),y:t.slice(0,4),m:+t.slice(5,7)-1}}
function laporan(){const{j,awalan,y,m}=periode(),tx=db.tx.filter(x=>x.d.startsWith(awalan)),grupJajan=["Makan & jajan","Jajan keponakan"],JJ="Jajan (termasuk keponakan)";
const nilai=src=>p=>{const a=db[src]?.[y]?.[p];return!a?0:j==="Tahunan"?a.reduce((s,v)=>s+v,0):a[m]};
const awalP=nilai("awalPlan"),akhirP=nilai("plan");
const real=p=>jml(tx.filter(x=>p==="Cicilan"?x.type==="Bayar utang"&&!x.lid&&!String(x.cid).startsWith("L")||String(x.cid).startsWith("c")&&x.type==="Keluar":p===JJ?x.type==="Keluar"&&grupJajan.includes(x.sub):SUB.Masuk.includes(p)?x.type==="Masuk"&&x.sub===p:x.type==="Keluar"&&!String(x.cid).startsWith("c")&&x.sub===p));
const tabel=el("table","",{style:"width:100%;font-size:12px;text-align:right"}),tr=c=>{const r=el("tr");c.forEach((v,i)=>r.append(el("td",v,{style:i?"":"text-align:left"})));tabel.append(r)};
const pos=[...new Set([...SUB.Masuk,JJ,...SUB.Keluar.filter(s=>!grupJajan.includes(s)),"Cicilan"])];
if(j!=="Harian"){for(const[judul,daftar]of[["Pendapatan",SUB.Masuk],["Belanja",pos.filter(p=>!SUB.Masuk.includes(p))]]){tr([judul,"Awal","Akhir","Nyata"]);const tot=[0,0,0];for(const p of daftar){const v=[awalP(p),akhirP(p),real(p)];v.forEach((n,i)=>tot[i]+=n);if(v.some(Boolean))tr([p,...v.map(n=>n.toLocaleString("id-ID"))])}tr(["Total",...tot.map(n=>n.toLocaleString("id-ID"))])}}
if(j!=="Harian"&&(db.tujuan||[]).length){tr(["Tabungan","Awal","Akhir","Nyata"]);const tot=[0,0,0];for(const g of db.tujuan){const n=src=>{const a=db[src]?.[y]?.[g.akun];return!a?0:j==="Tahunan"?a.reduce((s,v)=>s+v,0):a[m]},v=[n("awalTabung"),n("rencanaTabung"),jml(tx.filter(x=>x.type==="Pindah").map(x=>({n:delta(x,g.akun)})))];v.forEach((n,i)=>tot[i]+=n);tr([g.nama,...v.map(n=>n.toLocaleString("id-ID"))])}tr(["Total",...tot.map(n=>n.toLocaleString("id-ID"))])}
$("rr").replaceChildren(j==="Harian"?el("small","Pilih Bulanan atau Tahunan."):tabel);
const lalu=db.tx.filter(x=>x.d<awalan),out=[];
for(const[nama,tambah,kurang,jenisLama]of[["Utang","Terima utang","Bayar utang","utang"],["Piutang","Beri piutang","Terima piutang","piutang"]]){const a=jml(lalu.filter(x=>x.type===tambah))-jml(lalu.filter(x=>x.type===kurang)),lama=jml((db.lama||[]).filter(l=>l.jenis===jenisLama)),cic=jenisLama==="utang"?(db.cicilan||[]).reduce((s,c)=>s+c.pokok-Math.round(c.pokok/c.tenor)*c.sudah-(db.tx.some(x=>x.cid===c.id&&x.type==="Terima utang")?c.pokok:0),0):0;
const plus=jml(tx.filter(x=>x.type===tambah)),min=jml(tx.filter(x=>x.type===kurang)),mula=a+lama+cic;out.push(baris(nama+" awal",rp(mula)),baris("Bertambah",rp(plus)),baris("Dibayar",rp(min)),baris(nama+" akhir",rp(mula+plus-min)))}
$("ru").replaceChildren(...out);$("ev").value=db.evaluasi?.[awalan.slice(0,7)]||""}
$("ev").onchange=()=>{const{awalan}=periode();(db.evaluasi??={})[awalan.slice(0,7)]=$("ev").value;store()};
$("lp").addEventListener("change",()=>laporan());$("lt").addEventListener("change",()=>laporan());
$("hs").onclick=()=>{if(confirm("Hapus SEMUA transaksi? Pengaturan tetap.")&&confirm("Yakin? Tidak bisa dibatalkan. Sudah ekspor?")){db.tx=[];db.tagihan=[];db.naik={};store();draw()}};
const chip=el("div","",{id:"nm"});$("person").after(chip);
function nama(){const t=$("type").value,j=/Terima utang|Bayar utang/.test(t)?"utang":/piutang/.test(t)?"piutang":"";chip.replaceChildren(...(j?daftarOrang().filter(o=>o.jenis===j&&(o.n>0||/^(Terima utang|Beri piutang)$/.test(t))).map(o=>btn(o.nama+" "+rp(o.n),()=>{$("person").value=o.nama})):[]))}
$("type").addEventListener("change",nama);$("udaftar").addEventListener("click",nama);
const d0=draw;draw=()=>{d0();rekening();kata();listrik();laporan();nama()};draw();buka(kini);
})();
