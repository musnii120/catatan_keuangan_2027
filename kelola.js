(()=>{
const WAJIB=["Tunai","Rokok","Makan & jajan","Jajan keponakan","Gaji & tunjangan","Bengkok"];
const AWAL_KAT={"Harian Pribadi":["Makan & jajan","Rokok","BBM","Pulsa & internet","Perawatan diri"],"Keluarga":["Sumbangan belanja","Keperluan rumah","Jajan keponakan","Usaha tani","Perbaikan rumah"],"Sosial & Ibadah":["Sedekah","Iuran sosial & pengajian","Kondangan & hadiah"],"Acara Tahunan":["Hari raya","Maulid & Saparan","Merti dusun"],"Keinginan":["Belanja pribadi","Hiburan & langganan","Liburan"],"Berkala":["Pajak","Servis","Kesehatan","Pendidikan & buku","Admin & biaya"]};
const A0=[...ACC],M0=[...SUB.Masuk];
const el=(t,c="",a={})=>Object.assign(document.createElement(t),{textContent:c},a);
const box=el("section");box.innerHTML=`<details><summary><b>Kelola rekening & kategori</b></summary>
<select id="jenis"><option>Rekening</option><option>Subkategori pengeluaran</option><option>Kategori pengeluaran</option><option>Kategori pemasukan</option></select>
<div id="daftar"></div><input id="baru" placeholder="Nama baru"><select id="induk"></select><input id="kunci" placeholder="Kata kunci input cepat (opsional)"><button class="p" id="tambah">Tambah</button><small id="ket"></small></details>`;
$("exp").closest("section").before(box);
function sinkron(){db.acc??=[...A0];db.kat??={Keluar:structuredClone(AWAL_KAT),Masuk:[...M0]};
for(const a of new Set(db.tx.flatMap(x=>[x.acc,x.to]).filter(a=>a&&!db.acc.includes(a)))){const s=db.tx.reduce((t,x)=>t+(x.type==="Pindah"?(x.to===a?x.n:0)-(x.acc===a?x.n:0):x.acc===a?TYPE[x.type]*x.n:0),db.awal[a]||0);if(s)db.acc.push(a)}
const ubah=ACC.join()!==db.acc.join();ACC.splice(0,ACC.length,...db.acc);SUB.Masuk.splice(0,SUB.Masuk.length,...db.kat.Masuk);SUB.Keluar.splice(0,SUB.Keluar.length,...Object.values(db.kat.Keluar).flat());
if(ubah){for(const id of["acc","to"]){const v=$(id).value;opt($(id),ACC);$(id).value=ACC.includes(v)?v:ACC[0]}isiAwal()}}
const formLama=form;
form=()=>{const v=$("sub").value;formLama();if($("type").value==="Keluar"){$("sub").replaceChildren(new Option("Pilih subkategori",""),...Object.entries(db.kat.Keluar).map(([k,a])=>{const g=el("optgroup","",{label:k});g.append(...a.map(s=>new Option(s,s)));return g}));$("sub").value=SUB.Keluar.includes(v)?v:""}};
$("type").onchange=$("sub").onchange=()=>form();
const parseLama=parse;
parse=(t,k,h)=>{const p=parseLama(t,k,h);const a=t.toLowerCase().split(/\s+/);const cocok=ACC.find(n=>a.includes(n.toLowerCase().replace(/\s/g,"")));if(cocok)p.acc=cocok;if(!ACC.includes(p.acc))p.acc=ACC[0];if(SUB[p.type]&&!SUB[p.type].includes(p.sub))p.sub="";return p};
const jenis=()=>$("jenis").value;
const isi=()=>({Rekening:db.acc,"Subkategori pengeluaran":SUB.Keluar,"Kategori pengeluaran":Object.keys(db.kat.Keluar),"Kategori pemasukan":db.kat.Masuk})[jenis()];
const ada=n=>[...db.acc,...db.kat.Masuk,...SUB.Keluar,...Object.keys(db.kat.Keluar),"Cicilan"].some(x=>x.toLowerCase()===n.toLowerCase());
function selesai(pesan){store();sinkron();$("ket").textContent=pesan;draw();form()}
function ganti(lama,baru){const j=jenis(),sw=a=>a.map(x=>x===lama?baru:x);
if(j==="Rekening"){db.acc=sw(db.acc);db.tx.forEach(x=>{if(x.acc===lama)x.acc=baru;if(x.to===lama)x.to=baru});(db.tujuan||[]).forEach(g=>{if(g.akun===lama)g.akun=baru});for(const p of[db.rencanaTabung,db.awalTabung])for(const y in p||{})if(p[y][lama]){p[y][baru]=p[y][lama];delete p[y][lama]}for(const p of[db.jenis,db.naik])if(p&&lama in p){p[baru]=p[lama];delete p[lama]}if(lama in db.awal){db.awal[baru]=db.awal[lama];delete db.awal[lama]}return}
if(j==="Kategori pengeluaran"){db.kat.Keluar=Object.fromEntries(Object.entries(db.kat.Keluar).map(([k,v])=>[k===lama?baru:k,v]));return}
if(j==="Kategori pemasukan")db.kat.Masuk=sw(db.kat.Masuk);else for(const k in db.kat.Keluar)db.kat.Keluar[k]=sw(db.kat.Keluar[k]);
db.tx.forEach(x=>{if(x.sub===lama)x.sub=baru});
for(const p of[db.plan,db.awalPlan])for(const y in p||{})if(p[y][lama]){p[y][baru]=p[y][lama];delete p[y][lama]}
for(const k in db.kata)if(db.kata[k]===lama)db.kata[k]=baru}
function hapus(n){const j=jenis();
if(j==="Rekening"){const s=db.tx.reduce((t,x)=>t+(x.type==="Pindah"?(x.to===n?x.n:0)-(x.acc===n?x.n:0):x.acc===n?TYPE[x.type]*x.n:0),db.awal[n]||0);if(s){$("ket").textContent="Saldo belum nol. Pindahkan dulu.";return}}
if(j==="Kategori pengeluaran"&&db.kat.Keluar[n].length){$("ket").textContent="Hapus dulu semua subkategorinya.";return}
if(!confirm("Hapus "+n+"? Riwayat lama tetap ada."))return;
if(j==="Rekening")db.acc=db.acc.filter(x=>x!==n);else if(j==="Kategori pengeluaran")delete db.kat.Keluar[n];else if(j==="Kategori pemasukan")db.kat.Masuk=db.kat.Masuk.filter(x=>x!==n);else for(const k in db.kat.Keluar)db.kat.Keluar[k]=db.kat.Keluar[k].filter(x=>x!==n);
selesai("Dihapus.")}
function daftar(){const j=jenis(),v=$("induk").value;$("induk").hidden=j!=="Subkategori pengeluaran";$("kunci").hidden=!/Subkategori|pemasukan/.test(j);
opt($("induk"),Object.keys(db.kat.Keluar));if(v in db.kat.Keluar)$("induk").value=v;
$("daftar").replaceChildren(...isi().map(n=>{const r=el("div","",{className:"r"}),g=el("span");r.append(el("span",n));
if(!WAJIB.includes(n)){const u=el("button","Ubah nama",{className:"s"}),h=el("button","Hapus",{className:"s"});
u.onclick=()=>{const b=(prompt("Nama baru untuk "+n,n)||"").trim();if(!b||b===n)return;if(ada(b)&&b.toLowerCase()!==n.toLowerCase()){$("ket").textContent="Nama sudah dipakai.";return}ganti(n,b);selesai("Nama diubah.")};
h.onclick=()=>hapus(n);g.append(u,h)}else g.append(el("small","bawaan"));r.append(g);return r}))}
$("jenis").onchange=()=>{$("ket").textContent="";daftar()};
$("tambah").onclick=()=>{const n=$("baru").value.trim(),j=jenis(),k=$("kunci").value.trim().toLowerCase().split(/\s+/)[0];
if(!n||ada(n)){$("ket").textContent=n?"Nama sudah dipakai.":"Isi nama.";return}
if(j==="Rekening")db.acc.push(n);else if(j==="Kategori pengeluaran")db.kat.Keluar[n]=[];else if(j==="Kategori pemasukan")db.kat.Masuk.push(n);else if($("induk").value)db.kat.Keluar[$("induk").value].push(n);else return;
if(k&&!$("kunci").hidden)db.kata[k]=n;$("baru").value=$("kunci").value="";selesai("Ditambahkan.")};
const lama=draw;draw=()=>{sinkron();lama();daftar()};sinkron();form();draw();
})();
