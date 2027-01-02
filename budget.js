(()=>{
const H={Rokok:["Rokok"],"Jajan (termasuk keponakan)":["Makan & jajan","Jajan keponakan"]};
const semua=()=>{const h=Object.values(H).flat();return[...new Set([...Object.keys(H),...SUB.Keluar,"Cicilan",...SUB.Masuk,...Object.keys(db.plan?.[$("th").value]||{}),...db.tx.map(x=>x.sub).filter(Boolean)])].filter(s=>!h.includes(s))};
const el=(t,c="",a={})=>Object.assign(document.createElement(t),{textContent:c},a);
const hari=el("section");document.body.prepend(hari);
const box=el("section");box.innerHTML=`<h2>Rencana anggaran</h2><input id="th" type="number" value="2027"><select id="mulai"></select>
<small>Ketuk pos untuk mengisi atau mengubah.</small><div id="rencana"></div><small id="info"></small><button id="kunciawal">Kunci sebagai anggaran awal</button>
<h2>Realisasi</h2><select id="lihat"><option>Bulanan</option><option>Tahunan</option></select><div id="tabel" style="overflow-x:auto"></div>`;
$("exp").closest("section").before(box);

$("mulai").replaceChildren(...Array.from({length:12},(_,i)=>new Option(new Date(2027,i).toLocaleString("id-ID",{month:"long"}),i)));
const hariBulan=(y,m)=>new Date(y,+m+1,0).getDate();
const plan=(y,src="plan")=>((db[src]??={})[y]??={});
const cocok=(x,pos)=>pos==="Cicilan"?x.type==="Bayar utang"&&!x.lid||!!x.cid&&x.type==="Keluar":x.cid?false:H[pos]?x.type==="Keluar"&&H[pos].includes(x.sub):x.sub===pos;
const pakaiJumlah=(pos,awalan)=>db.tx.filter(x=>cocok(x,pos)&&x.d.startsWith(awalan)).reduce((t,x)=>t+x.n,0);
let buka="";
$("mulai").value=String(+today().slice(0,4)<2027?0:+today().slice(5,7)-1);
function simpan(pos,teks,satu){const y=$("th").value,m0=+$("mulai").value,v=num(teks),kini=today().slice(0,7);
if(teks===""){$("info").textContent="Isi jumlahnya (0 untuk mengosongkan).";return}
const a=plan(y)[pos]??=Array(12).fill(0);let n=0;
for(let m=m0;m<(satu?m0+1:12);m++){if(y+"-"+String(m+1).padStart(2,"0")<kini)continue;a[m]=H[pos]?v*hariBulan(y,m):v;n++}
store();buka="";draw();$("info").textContent=n?pos+" tersimpan untuk "+n+" bulan.":"Bulan yang sudah lewat dikunci."}
function rencana(){const y=$("th").value,m=+$("mulai").value,isi=pos=>db.plan?.[y]?.[pos]?.[m]||0,out=[];
const judul=t=>out.push(el("h2",t));
const baris=pos=>{const v=isi(pos),harian=v/hariBulan(y,m),b=el("button","",{className:"r"});
b.append(el("span",pos),el("b",H[pos]?rp(Math.round(harian))+"/hari":rp(v)));b.onclick=()=>{buka=buka===pos?"":pos;draw()};out.push(b);
if(buka!==pos)return;const i=el("input","",{className:"rp",inputMode:"numeric",placeholder:H[pos]?"Jatah per hari":"Jumlah per bulan",value:v?titik(String(Math.round(H[pos]?harian:v))):""});
const c=el("input","",{type:"checkbox",style:"width:auto"}),l=el("label","");l.append(c," Hanya bulan ini (tanpa centang: sampai Desember)");
const s=el("button","Simpan",{className:"p"});s.onclick=()=>simpan(pos,i.value,c.checked);out.push(i,l,s)};
judul("Pemasukan");SUB.Masuk.forEach(baris);
judul("Pengeluaran");out.push(el("small","Jatah harian"));Object.keys(H).forEach(baris);
const h=Object.values(H).flat();for(const[k,a]of Object.entries(db.kat.Keluar)){const s=a.filter(x=>!h.includes(x));if(s.length){out.push(el("small",k));s.forEach(baris)}}
out.push(el("small","Utang"));baris("Cicilan");
const masuk=SUB.Masuk.reduce((t,p)=>t+isi(p),0),keluar=[...Object.keys(H),...SUB.Keluar.filter(x=>!h.includes(x)),"Cicilan"].reduce((t,p)=>t+isi(p),0);
for(const[a,v]of(()=>{const t=(db.tujuan||[]).map(g=>[g.nama,db.rencanaTabung?.[y]?.[g.akun]?.[m]||0]),tab=t.reduce((s,x)=>s+x[1],0);judul("Tabungan");out.push(el("small","Diubah di menu Tabungan"));t.forEach(([n,v])=>{const r=el("div","",{className:"r"});r.append(el("span",n),el("b",rp(v)));out.push(r)});return[["Total pemasukan",masuk],["Total pengeluaran",keluar],["Total tabungan",tab],["Belum dialokasikan",masuk-keluar-tab]]})()){const r=el("div","",{className:"r"}),n=el("b",rp(v));if(v<0)n.style.color="#b3362b";r.append(el("span",a),n);out.push(r)}
$("rencana").replaceChildren(...out)}
$("kunciawal").onclick=()=>{const y=$("th").value;if(db.awalPlan?.[y]){$("info").textContent="Anggaran awal "+y+" sudah dikunci.";return}
if(confirm("Kunci angka saat ini sebagai anggaran awal "+y+"?")){(db.awalPlan??={})[y]=structuredClone(plan(y));(db.awalTabung??={})[y]=structuredClone(db.rencanaTabung?.[y]||{});store();draw()}};
$("th").onchange=$("mulai").onchange=$("lihat").onchange=()=>draw();
function harian(){const t=today(),y=t.slice(0,4),m=+t.slice(5,7)-1,d=+t.slice(8);
hari.replaceChildren(el("h2","Sisa jatah hari ini"),...Object.keys(H).map(pos=>{const total=db.plan?.[y]?.[pos]?.[m]||0,r=el("div","",{className:"r"});
const rate=total/hariBulan(y,m);
const terpakai=db.tx.filter(x=>cocok(x,pos)&&x.d.startsWith(t.slice(0,7))&&x.d<=t).reduce((s,x)=>s+x.n,0);
const sisa=Math.round(rate*d-terpakai);
const b=el("b",total?rp(sisa):"belum diatur");if(total&&sisa<0)b.style.color="#b3362b";
const s=el("span",pos);if(total)s.append(el("small",sisa<0?"Perlu "+Math.ceil(-sisa/rate)+" hari tanpa belanja ini untuk pulih":"Jatah "+rp(Math.round(rate))+" per hari"));
r.append(s,b);return r}))}
function tabel(){const y=$("th").value,th=$("lihat").value==="Tahunan",m=+$("mulai").value,bln=String(m+1).padStart(2,"0");
const jum=a=>a?(th?a.reduce((s,v)=>s+v,0):a[m]):0;
const baris=semua().map(pos=>{const akhir=jum(db.plan?.[y]?.[pos]),awal=jum(db.awalPlan?.[y]?.[pos]),real=pakaiJumlah(pos,th?y:y+"-"+bln);return{pos,awal,akhir,real}}).filter(b=>b.awal||b.akhir||b.real);
const t=el("table","",{style:"width:100%;font-size:13px;text-align:right"});
const tr=c=>{const r=el("tr");c.forEach((v,i)=>r.append(el("td",v,{style:i?"":"text-align:left"})));t.append(r)};
tr(["Pos",...(th?["Awal","Akhir"]:["Anggaran"]),"Realisasi","Selisih"]);
baris.forEach(b=>{const masuk=SUB.Masuk.includes(b.pos);tr([b.pos,...(th?[rp(b.awal),rp(b.akhir)]:[rp(b.akhir)]),rp(b.real),rp(masuk?b.real-b.akhir:b.akhir-b.real)])});
$("tabel").replaceChildren(el("small",th?"Tahun "+y:"Bulan "+bln+"/"+y+""),t)}
const lama=draw;draw=()=>{lama();harian();rencana();tabel()};draw();
})();
