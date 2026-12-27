(()=>{
const H={Rokok:["Rokok"],"Jajan (termasuk keponakan)":["Makan & jajan","Jajan keponakan"]};
const semua=()=>{const h=Object.values(H).flat();return[...new Set([...Object.keys(H),...SUB.Keluar,"Cicilan",...SUB.Masuk,...Object.keys(db.plan?.[$("th").value]||{}),...db.tx.map(x=>x.sub).filter(Boolean)])].filter(s=>!h.includes(s))};
const el=(t,c="",a={})=>Object.assign(document.createElement(t),{textContent:c},a);
const hari=el("section");document.body.prepend(hari);
const box=el("section");box.innerHTML=`<h2>Anggaran</h2><input id="th" type="number" value="2027"><select id="pos"></select>
<input id="jml" class="rp" inputmode="numeric"><select id="mulai"></select><label><input type="checkbox" id="satu" style="width:auto"> Hanya bulan itu</label>
<button class="p" id="pakai">Terapkan</button><button id="kunciawal">Kunci sebagai anggaran awal</button><small id="info"></small>
<select id="lihat"><option>Bulanan</option><option>Tahunan</option></select><div id="tabel" style="overflow-x:auto"></div>`;
$("exp").closest("section").before(box);

$("mulai").replaceChildren(...Array.from({length:12},(_,i)=>new Option("Mulai "+new Date(2027,i).toLocaleString("id-ID",{month:"long"}),i)));
const hariBulan=(y,m)=>new Date(y,+m+1,0).getDate();
const plan=(y,src="plan")=>((db[src]??={})[y]??={});
const cocok=(x,pos)=>pos==="Cicilan"?x.type==="Bayar utang":H[pos]?x.type==="Keluar"&&H[pos].includes(x.sub):x.sub===pos;
const pakaiJumlah=(pos,awalan)=>db.tx.filter(x=>cocok(x,pos)&&x.d.startsWith(awalan)).reduce((t,x)=>t+x.n,0);
function label(){$("jml").placeholder=H[$("pos").value]?"Jatah per HARI":"Anggaran per bulan"}
$("pos").onchange=label;label();
$("pakai").onclick=()=>{const y=$("th").value,pos=$("pos").value,m0=+$("mulai").value,v=num($("jml").value),kini=today().slice(0,7);
if($("jml").value===""){$("info").textContent="Isi jumlahnya (0 untuk mengosongkan).";return}
const a=plan(y)[pos]??=Array(12).fill(0);let n=0;
for(let m=m0;m<($("satu").checked?m0+1:12);m++){if(y+"-"+String(m+1).padStart(2,"0")<kini)continue;a[m]=H[pos]?v*hariBulan(y,m):v;n++}
store();$("info").textContent=n?"Diterapkan ke "+n+" bulan.":"Bulan yang sudah lewat dikunci.";$("jml").value="";draw()};
$("kunciawal").onclick=()=>{const y=$("th").value;if(db.awalPlan?.[y]){$("info").textContent="Anggaran awal "+y+" sudah dikunci.";return}
if(confirm("Kunci angka saat ini sebagai anggaran awal "+y+"?")){(db.awalPlan??={})[y]=structuredClone(plan(y));store();draw()}};
$("th").onchange=$("lihat").onchange=()=>draw();
function harian(){const t=today(),y=t.slice(0,4),m=+t.slice(5,7)-1,d=+t.slice(8);
hari.replaceChildren(el("h2","Sisa jatah hari ini"),...Object.keys(H).map(pos=>{const total=db.plan?.[y]?.[pos]?.[m]||0,r=el("div","",{className:"r"});
const rate=total/hariBulan(y,m);
const terpakai=db.tx.filter(x=>cocok(x,pos)&&x.d.startsWith(t.slice(0,7))&&x.d<=t).reduce((s,x)=>s+x.n,0);
const sisa=Math.round(rate*d-terpakai);
const b=el("b",total?rp(sisa):"belum diatur");if(total&&sisa<0)b.style.color="#b3362b";
const s=el("span",pos);if(total)s.append(el("small",sisa<0?"Perlu "+Math.ceil(-sisa/rate)+" hari tanpa belanja ini untuk pulih":"Jatah "+rp(Math.round(rate))+" per hari"));
r.append(s,b);return r}))}
function tabel(){const y=$("th").value,th=$("lihat").value==="Tahunan",bln=$("bulan").value.slice(5,7),m=+bln-1;
const jum=a=>a?(th?a.reduce((s,v)=>s+v,0):a[m]):0;
const baris=semua().map(pos=>{const akhir=jum(db.plan?.[y]?.[pos]),awal=jum(db.awalPlan?.[y]?.[pos]),real=pakaiJumlah(pos,th?y:y+"-"+bln);return{pos,awal,akhir,real}}).filter(b=>b.awal||b.akhir||b.real);
const t=el("table","",{style:"width:100%;font-size:13px;text-align:right"});
const tr=c=>{const r=el("tr");c.forEach((v,i)=>r.append(el("td",v,{style:i?"":"text-align:left"})));t.append(r)};
tr(["Pos",...(th?["Awal","Akhir"]:["Anggaran"]),"Realisasi","Selisih"]);
baris.forEach(b=>{const masuk=SUB.Masuk.includes(b.pos);tr([b.pos,...(th?[rp(b.awal),rp(b.akhir)]:[rp(b.akhir)]),rp(b.real),rp(masuk?b.real-b.akhir:b.akhir-b.real)])});
$("tabel").replaceChildren(el("small",th?"Tahun "+y:"Bulan "+bln+"/"+y+" (ikuti pilihan bulan di Riwayat)"),t)}
const lama=draw;draw=()=>{lama();const v=$("pos").value,a=semua();opt($("pos"),a);if(a.includes(v))$("pos").value=v;label();harian();tabel()};draw();
})();
