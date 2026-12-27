(()=>{
const el=(t,c="",a={})=>Object.assign(document.createElement(t),{textContent:c},a);
const sek=h=>{const s=el("section");s.innerHTML=h;document.body.append(s);return s},di=i=>$(i).closest("section");
const bulanan=sek(`<h2>Pos bulan ini</h2><div id="pb"></div>`),saran=sek(`<h2>Saran</h2><div id="sr"></div>`);
const tab=sek(`<h2>Tabungan & investasi</h2><div id="tg"></div><details><summary>Tambah tujuan</summary><small>Buat dulu rekeningnya di Kelola (misalnya "Jago Darurat"). Setor lewat Catat, jenis Pindah.</small><input id="gn" placeholder="Nama tujuan"><select id="ga"></select><input id="gt" class="rp" inputmode="numeric" placeholder="Target"><button class="p" id="gs">Simpan tujuan</button></details>`);
const lap=sek(`<h2>Laporan</h2><select id="lp"><option>Harian</option><option selected>Bulanan</option><option>Tahunan</option></select><input id="lt" type="date"><div id="li"></div>`);
const real=el("section");for(const n of[$("lihat").previousElementSibling,$("lihat"),$("tabel")])if(n)real.append(n);document.body.append(real);
const HAL={Beranda:[di("pb")===bulanan?bulanan:bulanan,saran,di("saldo")],Catat:[di("q"),di("save"),di("list")],Rencana:[di("rencana")],Dompet:[tab,di("udaftar"),di("daftar"),di("exp")],Laporan:[lap,real]};
const hari=document.body.firstElementChild;if(hari)HAL.Beranda.unshift(hari);
const nav=el("nav","",{style:"position:fixed;left:0;right:0;bottom:0;display:flex;background:#fff;border-top:1px solid #c9dad4"});
let kini="Beranda";
function buka(n){kini=n;for(const[k,a]of Object.entries(HAL))a.forEach(s=>s.hidden=k!==n);[...nav.children].forEach(b=>b.className=b.textContent===n?"p":"")}
Object.keys(HAL).forEach(n=>{const b=el("button",n,{style:"font-size:13px;padding:12px 2px;margin:0"});b.onclick=()=>{buka(n);window.scrollTo(0,0)};nav.append(b)});
document.body.append(nav);document.body.style.paddingBottom="70px";
const baris=(a,b,sm,warna)=>{const r=el("div","",{className:"r"}),s=el("span",a),v=el("b",b);if(sm)s.append(el("small",sm));if(warna)v.style.color=warna;r.append(s,v);return r};
const delta=(x,a)=>x.type==="Pindah"?(x.to===a?x.n:0)-(x.acc===a?x.n:0):x.acc===a?TYPE[x.type]*x.n:0;
const saldo=(a,sampai="9999")=>db.tx.filter(x=>x.d<sampai).reduce((t,x)=>t+delta(x,a),db.awal[a]||0);
const jumlah=a=>a.reduce((t,x)=>t+x.n,0),geser=n=>{const t=new Date(today()+"T00:00:00Z");t.setUTCDate(t.getUTCDate()-n);return t.toISOString().slice(0,10)};
function beranda(){const y=today().slice(0,4),m=+today().slice(5,7)-1,bl=today().slice(0,7),hr=["Rokok","Jajan (termasuk keponakan)"],peringatan=[];
const pos=Object.entries(db.plan?.[y]||{}).filter(([p,a])=>a[m]&&!hr.includes(p)&&!SUB.Masuk.includes(p)).map(([p,a])=>{const pakai=jumlah(db.tx.filter(x=>x.d.startsWith(bl)&&(p==="Cicilan"?x.type==="Bayar utang"||x.cid&&x.type==="Keluar":!x.cid&&x.sub===p)));return{p,a:a[m],pakai,r:pakai/a[m]}}).sort((a,b)=>b.r-a.r);
$("pb").replaceChildren(...(pos.length?pos.map(x=>baris(x.p,rp(x.a-x.pakai),"terpakai "+rp(x.pakai)+" dari "+rp(x.a),x.r>1?"#b3362b":x.r>=.8?"#a86b00":"")):[el("small","Belum ada anggaran untuk bulan ini.")]));
pos.filter(x=>x.r>=.8&&x.p!=="Cicilan").slice(0,3).forEach(x=>peringatan.push(x.p+(x.r>1?" sudah melewati anggaran. Tahan dulu atau geser dari pos lain.":" sudah "+Math.round(x.r*100)+"% terpakai.")));
const kel=db.tx.filter(x=>x.type==="Keluar"),m1=jumlah(kel.filter(x=>x.d>geser(7)&&x.d<=today())),m2=jumlah(kel.filter(x=>x.d>geser(14)&&x.d<=geser(7)));
if(m2)peringatan.push("Belanja 7 hari terakhir "+rp(m1)+", "+(m1>m2?"naik":"turun")+" dari "+rp(m2)+".");
const per={};kel.filter(x=>x.d.startsWith(bl)).forEach(x=>per[x.sub]=(per[x.sub]||0)+x.n);const top=Object.entries(per).sort((a,b)=>b[1]-a[1])[0];if(top)peringatan.push("Terbesar bulan ini: "+top[0]+" "+rp(top[1])+".");
if(!db.last||db.last<geser(7))peringatan.push("Sudah waktunya ekspor cadangan data.");
$("sr").replaceChildren(...(peringatan.length?peringatan:["Belum ada catatan yang perlu diperhatikan."]).map(t=>el("div",t,{className:"r"})))}
function tabungan(){const g=db.tujuan||[],akun=g.map(x=>x.akun);
$("tg").replaceChildren(...g.map(x=>{const s=saldo(x.akun),r=baris(x.nama,rp(s),x.akun+" · "+Math.round(s/x.target*100)+"% dari "+rp(x.target)+(db.naik?.[x.akun]?" · perubahan nilai "+rp(db.naik[x.akun]):""));
const u=el("button","Nilai",{className:"s"}),h=el("button","Hapus",{className:"s"});
u.onclick=()=>{const v=prompt("Nilai "+x.akun+" sekarang (angka)",s);if(v===null||!/\d/.test(v))return;const beda=num(v)-s;db.awal[x.akun]=(db.awal[x.akun]||0)+beda;(db.naik??={})[x.akun]=(db.naik[x.akun]||0)+beda;store();isiAwal();draw()};
h.onclick=()=>{if(confirm("Hapus tujuan "+x.nama+"? Saldo rekeningnya tetap.")){db.tujuan=g.filter(y=>y!==x);store();draw()}};r.append(u,h);return r}));
const tabung=akun.reduce((t,a)=>t+saldo(a),0),siap=ACC.filter(a=>!akun.includes(a)).reduce((t,a)=>t+saldo(a),0);
$("saldo").replaceChildren(...ACC.filter(a=>!akun.includes(a)).map(a=>baris(a,rp(saldo(a)))),baris("Saldo siap pakai",rp(siap)),baris("Tabungan & investasi",rp(tabung)),baris("Total kekayaan",rp(siap+tabung),"belum dikurangi utang"));
const v=$("ga").value;opt($("ga"),ACC.filter(a=>a!=="Tunai"&&!akun.includes(a)));if(v)$("ga").value=v}
$("gs").onclick=()=>{const g={nama:$("gn").value.trim(),akun:$("ga").value,target:num($("gt").value)};if(!g.nama||!g.akun||!g.target){alert("Lengkapi nama, rekening, dan target.");return}(db.tujuan??=[]).push(g);$("gn").value=$("gt").value="";store();draw()};
function laporan(){const j=$("lp").value,t=$("lt").value||today(),awalan=j==="Harian"?t:t.slice(0,j==="Bulanan"?7:4),tx=db.tx.filter(x=>x.d.startsWith(awalan));
const semua=[...new Set([...ACC,...db.tx.map(x=>x.acc)])],awal=semua.reduce((s,a)=>s+saldo(a,awalan),0),masuk=jumlah(tx.filter(x=>x.type==="Masuk")),keluar=jumlah(tx.filter(x=>x.type==="Keluar")),utang=tx.filter(x=>/utang/.test(x.type)).reduce((s,x)=>s+TYPE[x.type]*x.n,0);
const out=[baris("Saldo awal",rp(awal)),baris("Pendapatan",rp(masuk)),baris("Belanja",rp(keluar)),baris("Utang-piutang (bersih)",rp(utang)),baris("Saldo akhir",rp(awal+masuk-keluar+utang))];
for(const[jenis,judul]of[["Masuk","Rincian pendapatan"],["Keluar","Rincian belanja"]]){out.push(el("h2",judul));const grup=jenis==="Masuk"?{Pendapatan:SUB.Masuk}:db.kat.Keluar,sisa=tx.filter(x=>x.type===jenis);
const semuaSub=Object.values(grup).flat();
for(const[k,a]of[...Object.entries(grup),["Sudah dihapus",[...new Set(sisa.map(x=>x.sub).filter(s=>!semuaSub.includes(s)))]]]){const isi=a.map(s=>[s,jumlah(sisa.filter(x=>x.sub===s))]).filter(x=>x[1]);if(!isi.length)continue;const d=el("details"),total=isi.reduce((s,x)=>s+x[1],0);d.append(el("summary",k+" · "+rp(total)),...isi.map(x=>baris(x[0],rp(x[1]))));out.push(d)}}
if(j!=="Harian"){out.push(el("h2",j==="Bulanan"?"Belanja per hari":"Belanja per bulan"));const p={};tx.filter(x=>x.type==="Keluar").forEach(x=>{const k=x.d.slice(0,j==="Bulanan"?10:7);p[k]=(p[k]||0)+x.n});Object.keys(p).sort().forEach(k=>out.push(baris(k,rp(p[k]))))}
$("li").replaceChildren(...out)}
$("lp").onchange=$("lt").onchange=laporan;$("lt").value=today();
$("udaftar").addEventListener("click",()=>{if(/^(Bayar utang|Terima piutang)$/.test($("type").value)&&$("person").value){buka("Catat");$("judul").scrollIntoView()}});
const d0=draw;draw=()=>{d0();beranda();tabungan();laporan()};draw();buka(kini);
})();
