(()=>{
const el=(t,c="",a={})=>Object.assign(document.createElement(t),{textContent:c},a);
const sek=h=>{const s=el("section");s.innerHTML=h;document.body.append(s)};
sek(`<h2>Anggaran tabungan</h2><small>Bulan dan tahun mengikuti Rencana anggaran. Tujuan diisi di Tambah tujuan.</small><div id="tbr"></div><small id="tbi"></small>`);
sek(`<h2>Tabungan: rencana dan setoran</h2><div id="tbl"></div>`);
const baris=(a,b,sm)=>{const r=el("div","",{className:"r"}),s=el("span",a);if(sm)s.append(el("small",sm));r.append(s,el("b",b));return r};
const jml=a=>a.reduce((s,v)=>s+v,0);
const setor=(a,awalan)=>jml(db.tx.filter(x=>x.type==="Pindah"&&x.d.startsWith(awalan)).map(x=>x.to===a?x.n:x.acc===a?-x.n:0));
const rencanaY=(src,y,a)=>db[src]?.[y]?.[a]||Array(12).fill(0);
function anggaran(){const y=$("th").value,m=+$("mulai").value,g=db.tujuan||[],out=[];
for(const y2 in db.awalPlan||{})(db.awalTabung??={})[y2]??=structuredClone(db.rencanaTabung?.[y2]||{});
for(const t of g){const i=el("input","",{className:"rp",inputMode:"numeric",value:titik(String(rencanaY("rencanaTabung",y,t.akun)[m]||""))}),c=el("input","",{type:"checkbox",style:"width:auto"}),l=el("label",""),b=el("button","Simpan",{className:"s"});l.append(c," Hanya bulan ini");
b.onclick=()=>{if(i.value==="")return;const a=((db.rencanaTabung??={})[y]??={})[t.akun]??=Array(12).fill(0);let n=0;for(let k=m;k<(c.checked?m+1:12);k++){if(y+"-"+String(k+1).padStart(2,"0")<today().slice(0,7))continue;a[k]=num(i.value);n++}store();draw();$("tbi").textContent=n?"Tersimpan untuk "+n+" bulan.":"Bulan yang sudah lewat dikunci."};
out.push(el("div",t.nama+" ("+t.akun+")"),i,l,b)}
if(!g.length)out.push(el("small","Belum ada tujuan."));
const p=Object.entries(db.plan?.[y]||{}),masuk=jml(p.filter(([k])=>SUB.Masuk.includes(k)).map(([,a])=>a[m])),belanja=jml(p.filter(([k])=>!SUB.Masuk.includes(k)).map(([,a])=>a[m])),tab=jml(g.map(t=>rencanaY("rencanaTabung",y,t.akun)[m]));
out.push(baris("Pendapatan",rp(masuk)),baris("Belanja",rp(belanja)),baris("Tabungan",rp(tab)),baris("Belum dialokasikan",rp(masuk-belanja-tab)));
const lama=[...new Set([...SUB.Keluar,...Object.keys(db.plan?.[y]||{})])].filter(s=>/tabung/i.test(s));
if(lama.length&&g.length){const s=el("select");g.forEach(t=>s.append(new Option(t.nama,t.akun)));const b=el("button","Pindahkan angka \""+lama.join(", ")+"\" ke tujuan ini");
b.onclick=()=>{if(!confirm("Pindahkan anggaran dan hapus subkategori "+lama.join(", ")+"?"))return;for(const[src,dst]of[["plan","rencanaTabung"],["awalPlan","awalTabung"]])for(const th in db[src]||{})for(const sub of lama){const v=db[src][th][sub];if(!v)continue;const a=((db[dst]??={})[th]??={});a[s.value]=v.map((n,k)=>n+(a[s.value]?.[k]||0));delete db[src][th][sub]}
for(const k in db.kat.Keluar)db.kat.Keluar[k]=db.kat.Keluar[k].filter(x=>!lama.includes(x));store();draw()};out.push(s,b)}
$("tbr").replaceChildren(...out)}
function laporan(){const j=$("lp").value,t=$("lt").value||today(),awalan=j==="Harian"?t:t.slice(0,j==="Bulanan"?7:4),y=t.slice(0,4),m=+t.slice(5,7)-1,nilai=(src,a)=>j==="Tahunan"?jml(rencanaY(src,y,a)):rencanaY(src,y,a)[m];
$("tbl").replaceChildren(...(db.tujuan||[]).map(g=>baris(g.nama,rp(setor(g.akun,awalan)),j==="Harian"?"setoran bersih":"rencana awal "+rp(nilai("awalTabung",g.akun))+" · akhir "+rp(nilai("rencanaTabung",g.akun)))))}
const d0=draw;draw=()=>{d0();anggaran();laporan()};
for(const i of["lp","lt","mulai","th"])$(i)?.addEventListener("change",()=>{anggaran();if($("lp"))laporan()});
})();
