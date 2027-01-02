(()=>{
const el=(t,c="",a={})=>Object.assign(document.createElement(t),{textContent:c},a);
const sek=h=>{const s=el("section");s.innerHTML=h;document.body.append(s)};
sek(`<h2>Tabungan</h2><small>Ketuk tujuan untuk mengubah. Tahun mengikuti Rencana anggaran.</small><div id="tbr"></div><small id="tbi"></small>`);
sek(`<h2>Tabungan: rencana dan setoran</h2><div id="tbl"></div>`);
const baris=(a,b,sm)=>{const r=el("div","",{className:"r"}),s=el("span",a);if(sm)s.append(el("small",sm));r.append(s,el("b",b));return r};
const jml=a=>a.reduce((s,v)=>s+v,0);
const setor=(a,awalan)=>jml(db.tx.filter(x=>x.type==="Pindah"&&x.d.startsWith(awalan)).map(x=>x.to===a?x.n:x.acc===a?-x.n:0));
const rencanaY=(src,y,a)=>db[src]?.[y]?.[a]||Array(12).fill(0);
let buka="",pesan="";
const BARU="+ Buat rekening baru";
function anggaran(){const y=$("th").value,g=db.tujuan??=[],kini=today().slice(0,7),out=[];
for(const y2 in db.awalPlan||{})(db.awalTabung??={})[y2]??=structuredClone(db.rencanaTabung?.[y2]||{});
for(const src of[db.plan,db.awalPlan])for(const th in src||{})for(const k in src[th])if(/tabung/i.test(k)&&!SUB.Keluar.includes(k))delete src[th][k];
const m0=+today().slice(0,4)<+y?0:+today().slice(5,7)-1;
const selesai=t=>{pesan=t;store();draw()};
function formulir(t){const f=el("div"),isian=(label,node)=>{const l=el("label",label);l.append(node);f.append(l);return node};
const angka=(label,v)=>isian(label,el("input","",{className:"rp",inputMode:"numeric",value:v?titik(String(v)):""}));
const nama=isian("Nama tujuan",el("input","",{value:t?.nama||"",placeholder:"Dana darurat"}));let rek,jenis;
if(!t){rek=isian("Disimpan di rekening",el("select"));opt(rek,[BARU,...ACC.filter(a=>a!=="Tunai"&&!g.some(x=>x.akun===a))]);jenis=isian("Jenis (untuk rekening baru)",el("select"));opt(jenis,["Simpanan","Investasi"])}
const target=angka("Target total",t?.target),bln=isian("Setoran berlaku mulai",el("select"));
for(let i=m0;i<12;i++)bln.append(new Option(new Date(2027,i).toLocaleString("id-ID",{month:"long"})+" "+y,i));
const setoran=angka("Setoran per bulan",t?rencanaY("rencanaTabung",y,t.akun)[m0]:0);
const satu=el("input","",{type:"checkbox",style:"width:auto"}),l=el("label","");l.append(satu," Hanya bulan itu");f.append(l);
f.append(el("button","Simpan",{className:"p",onclick:()=>{const n=nama.value.trim(),T=num(target.value);if(!n||!T){alert("Isi nama dan target.");return}
let akun=t?.akun;if(!t){akun=rek.value;if(akun===BARU){if([...ACC,...g.map(x=>x.nama)].some(a=>a.toLowerCase()===n.toLowerCase())){alert("Nama sudah dipakai. Pilih rekeningnya atau ganti nama.");return}akun=n;db.acc.push(n);(db.jenis??={})[n]=jenis.value}g.push({nama:n,akun,target:T})}else Object.assign(t,{nama:n,target:T});
if(setoran.value!==""&&bln.value!==""){const a=((db.rencanaTabung??={})[y]??={})[akun]??=Array(12).fill(0),m=+bln.value;for(let k=m;k<(satu.checked?m+1:12);k++)if(y+"-"+String(k+1).padStart(2,"0")>=kini)a[k]=num(setoran.value)}
buka="";selesai(n+" tersimpan.")}}));
if(t){f.append(el("button","Perbarui nilai saat ini",{onclick:()=>{const s=db.tx.reduce((s,x)=>s+(x.type==="Pindah"?(x.to===t.akun?x.n:0)-(x.acc===t.akun?x.n:0):x.acc===t.akun?TYPE[x.type]*x.n:0),db.awal[t.akun]||0),v=prompt("Nilai "+t.akun+" sekarang (angka)",s);if(v===null||!/\d/.test(v))return;const beda=num(v)-s;db.awal[t.akun]=(db.awal[t.akun]||0)+beda;(db.naik??={})[t.akun]=(db.naik[t.akun]||0)+beda;store();isiAwal();selesai("Nilai diperbarui.")}}),
el("button","Hapus tujuan",{onclick:()=>{if(!confirm("Hapus tujuan "+t.nama+"? Rekening dan saldonya tetap ada."))return;db.tujuan=g.filter(x=>x!==t);for(const s of[db.rencanaTabung,db.awalTabung])for(const th in s||{})delete s[th][t.akun];buka="";selesai("Tujuan dihapus.")}}))}
return f}
for(const t of g){out.push(el("button",t.nama+" · "+rp(rencanaY("rencanaTabung",y,t.akun)[m0])+"/bulan ("+t.akun+")",{onclick:()=>{buka=buka===t.akun?"":t.akun;pesan="";draw()}}));if(buka===t.akun)out.push(formulir(t))}
out.push(el("button",buka==="baru"?"Batal":"+ Tambah tujuan",{className:"p",onclick:()=>{buka=buka==="baru"?"":"baru";pesan="";draw()}}));if(buka==="baru")out.push(formulir());
const pl=Object.entries(db.plan?.[y]||{}),masuk=jml(pl.filter(([k])=>SUB.Masuk.includes(k)).map(([,a])=>a[m0])),belanja=jml(pl.filter(([k])=>!SUB.Masuk.includes(k)).map(([,a])=>a[m0])),tab=jml(g.map(t=>rencanaY("rencanaTabung",y,t.akun)[m0]));
out.push(el("h2","Ringkasan "+new Date(2027,m0).toLocaleString("id-ID",{month:"long"})),baris("Pendapatan",rp(masuk)),baris("Belanja",rp(belanja)),baris("Tabungan",rp(tab)),baris("Belum dialokasikan",rp(masuk-belanja-tab)));
$("tbr").replaceChildren(...out);$("tbi").textContent=pesan}
function laporan(){const j=$("lp").value,t=$("lt").value||today(),awalan=j==="Harian"?t:t.slice(0,j==="Bulanan"?7:4),y=t.slice(0,4),m=+t.slice(5,7)-1,nilai=(src,a)=>j==="Tahunan"?jml(rencanaY(src,y,a)):rencanaY(src,y,a)[m];
$("tbl").replaceChildren(...(db.tujuan||[]).map(g=>baris(g.nama,rp(setor(g.akun,awalan)),j==="Harian"?"setoran bersih":"rencana awal "+rp(nilai("awalTabung",g.akun))+" · akhir "+rp(nilai("rencanaTabung",g.akun)))))}
const d0=draw;draw=()=>{d0();anggaran();laporan()};
for(const i of["lp","lt","th"])$(i)?.addEventListener("change",()=>{anggaran();if($("lp"))laporan()});
})();
