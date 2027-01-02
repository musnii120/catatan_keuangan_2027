(()=>{
const el=(t,c="",a={})=>Object.assign(document.createElement(t),{textContent:c},a);
const box=el("section");box.innerHTML=`<h2>Utang & Piutang</h2><div id="ringkas"></div>
<details><summary>Tambah cicilan</summary><input id="cn" placeholder="Nama pemberi pinjaman"><input id="cp" class="rp" inputmode="numeric" placeholder="Pokok pinjaman (yang dipinjam)"><input id="ca" class="rp" inputmode="numeric" placeholder="Angsuran per bulan"><input id="ct" class="rp" inputmode="numeric" placeholder="Tenor (berapa kali)"><input id="cs" class="rp" inputmode="numeric" placeholder="Sudah dibayar berapa kali (0 jika baru)"><label><input id="cu" type="checkbox" style="width:auto"> Uangnya baru diterima (tambah ke saldo)</label><button class="p" id="csimpan">Simpan cicilan</button></details>
<details><summary>Utang/piutang lama (saldo tidak berubah)</summary><select id="lj"><option value="utang">Saya berutang</option><option value="piutang">Orang berutang ke saya</option></select><input id="ln" placeholder="Nama"><input id="lv" class="rp" inputmode="numeric" placeholder="Sisa jumlah"><button class="p" id="lsimpan">Simpan</button></details>
<label>Akun untuk bayar cicilan<select id="cakun"></select></label><small id="uk"></small><div id="udaftar"></div>`;
$("exp").closest("section").before(box);
const bagian=c=>Math.round(c.pokok/c.tenor);
function info(c){const b=db.tx.filter(x=>x.cid===c.id&&x.type==="Bayar utang");const sisa=Math.max(0,c.pokok-Math.min(c.pokok,bagian(c)*c.sudah)-b.reduce((t,x)=>t+x.n,0));return{sisa,kali:c.sudah+b.length,bulanIni:b.some(x=>x.d.startsWith(today().slice(0,7)))}}
function bayar(c){const i=info(c),akun=$("cakun").value,pokok=i.kali+1>=c.tenor?i.sisa:Math.min(i.sisa,bagian(c)),bunga=Math.max(0,c.angsur-bagian(c));
if(!confirm("Bayar angsuran "+c.nama+" "+rp(pokok+bunga)+" dari "+akun+"?"))return;
const x={id:Date.now(),type:"Bayar utang",n:pokok,sub:"",acc:akun,to:"",kep:0,person:c.nama,d:today(),note:"Angsuran ke-"+(i.kali+1),cid:c.id};db.tx.push(x);
if(bunga)db.tx.push({...x,id:x.id+1,type:"Keluar",sub:"Admin & biaya",n:bunga,person:"",note:"Bunga "+c.nama});store();draw()}
function orang(){const m={};const tambah=(jenis,nama,n,d)=>{const k=jenis+"|"+nama.trim().toLowerCase();const o=m[k]??={jenis,nama:nama.trim(),n:0,d};o.n+=n;if(d&&(!o.d||d<o.d))o.d=d};
(db.lama||[]).forEach(l=>tambah(l.jenis,l.nama,l.n,l.d));
db.tx.filter(x=>!x.cid&&x.person).forEach(x=>{const t={"Terima utang":["utang",1],"Bayar utang":["utang",-1],"Beri piutang":["piutang",1],"Terima piutang":["piutang",-1]}[x.type];if(t)tambah(t[0],x.person,t[1]*x.n,x.d)});return Object.values(m)}
function gambar(){const c=db.cicilan||[],o=orang(),out=[];
const row=(a,b,sm,tombol)=>{const r=el("div","",{className:"r"}),s=el("span",a);if(sm)s.append(el("small",sm));r.append(s,el("b",b));if(tombol)r.append(tombol);out.push(r)};
const utang=c.reduce((t,x)=>t+info(x).sisa,0)+o.filter(x=>x.jenis==="utang").reduce((t,x)=>t+x.n,0),piutang=o.filter(x=>x.jenis==="piutang").reduce((t,x)=>t+x.n,0);
$("ringkas").textContent="Utang "+rp(utang)+" · Piutang "+rp(piutang);
c.filter(x=>info(x).sisa).forEach(x=>{const i=info(x),b=el("button","Bayar",{className:"s"});b.onclick=()=>bayar(x);row("Cicilan "+x.nama,rp(i.sisa),i.kali+"/"+x.tenor+" dibayar · sisa bayar "+rp(Math.max(0,x.tenor-i.kali)*x.angsur)+(i.bulanIni?"":" · belum dibayar bulan ini"),b)});
o.filter(x=>x.n).forEach(x=>{const u=x.jenis==="utang",b=el("button",u?"Bayar":"Terima",{className:"s"});
b.onclick=()=>{reset();$("type").value=u?"Bayar utang":"Terima piutang";form();$("person").value=x.nama;$("n").value=titik(String(x.n));$("judul").scrollIntoView()};
const lama=x.d&&(new Date(today())-new Date(x.d))/864e5>30;row((u?"Utang ke ":"Piutang ")+x.nama,rp(x.n),(x.d?"sejak "+x.d:"")+(lama&&!u?" · sudah lebih dari 1 bulan":""),b);if(!u){const h=el("button","Hangus",{className:"s"});h.onclick=()=>{if(!confirm("Jadikan "+rp(x.n)+" sebagai pengeluaran?"))return;const t={id:Date.now(),type:"Terima piutang",n:x.n,sub:"",acc:$("cakun").value,to:"",kep:0,person:x.nama,d:today(),note:"Piutang hangus"};db.tx.push(t,{...t,id:t.id+1,type:"Keluar",sub:"Admin & biaya",person:""});store();draw()};out.at(-1).append(h)}});
const lunas=[...c.filter(x=>!info(x).sisa).map(x=>"Cicilan "+x.nama),...o.filter(x=>!x.n).map(x=>x.nama)];if(lunas.length)out.push(el("small","Lunas: "+lunas.join(", ")));
const kel=el("details");kel.append(el("summary","Hapus utang lama atau cicilan"));
const hapus=(a,teks,f)=>{const r=el("div","",{className:"r"}),b=el("button","Hapus",{className:"s"});b.onclick=()=>{if(confirm("Hapus "+teks+"?")){f();store();draw()}};r.append(el("span",teks),b);a.append(r)};
(db.lama||[]).forEach(l=>hapus(kel,(l.jenis==="utang"?"Utang lama ":"Piutang lama ")+l.nama+" "+rp(l.n),()=>db.lama=db.lama.filter(y=>y!==l)));
c.forEach(k=>hapus(kel,"Cicilan "+k.nama,()=>{db.cicilan=db.cicilan.filter(y=>y!==k);db.tx=db.tx.filter(x=>!(x.cid===k.id&&x.type==="Terima utang"))}));out.push(kel);
$("udaftar").replaceChildren(...out)}
$("csimpan").onclick=()=>{const c={id:"c"+Date.now(),nama:$("cn").value.trim(),pokok:num($("cp").value),angsur:num($("ca").value),tenor:num($("ct").value),sudah:num($("cs").value)};
if(!c.nama||!c.pokok||!c.tenor||c.angsur<bagian(c)||c.sudah>=c.tenor){$("uk").textContent="Cek isian: angsuran tidak boleh lebih kecil dari pokok dibagi tenor.";return}
(db.cicilan??=[]).push(c);if($("cu").checked)db.tx.push({id:Date.now(),type:"Terima utang",n:c.pokok,sub:"",acc:$("cakun").value,to:"",kep:0,person:c.nama,d:today(),note:"Pinjaman",cid:c.id});
["cn","cp","ca","ct","cs"].forEach(i=>$(i).value="");$("cu").checked=false;$("uk").textContent="Cicilan tersimpan.";store();draw()};
$("lsimpan").onclick=()=>{const l={jenis:$("lj").value,nama:$("ln").value.trim(),n:num($("lv").value),d:today()};if(!l.nama||!l.n){$("uk").textContent="Isi nama dan jumlah.";return}(db.lama??=[]).push(l);$("ln").value=$("lv").value="";$("uk").textContent="Tersimpan.";store();draw()};
globalThis.daftarOrang=orang;const d0=draw;draw=()=>{d0();const v=$("cakun").value;opt($("cakun"),ACC);$("cakun").value=ACC.includes(v)?v:ACC[0];gambar()};draw();
})();
