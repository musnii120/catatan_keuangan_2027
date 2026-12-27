function parse(teks,kata,hariIni){
const K={rokok:"Rokok",udud:"Rokok",surya:"Rokok",jajan:"Makan & jajan",makan:"Makan & jajan",kopi:"Makan & jajan",bensin:"BBM",bbm:"BBM",pertalite:"BBM",pulsa:"Pulsa & internet",kuota:"Pulsa & internet",wifi:"Pulsa & internet",sabun:"Perawatan diri",cukur:"Perawatan diri",listrik:"Keperluan rumah",token:"Keperluan rumah",sedekah:"Sedekah",filter:"Sedekah",kondangan:"Kondangan & hadiah",pajak:"Pajak",servis:"Servis",obat:"Kesehatan",buku:"Pendidikan & buku",pupuk:"Usaha tani"};
const A={tunai:"Tunai",cash:"Tunai",bri:"BRI",jago:"Jago",spay:"ShopeePay",shopeepay:"ShopeePay",wonosobo:"Bank Wonosobo"};
const r={type:"Keluar",sub:"",n:0,kep:0,acc:"Tunai",d:hariIni,note:"",kunci:""},sisa=[];let kep=false;
for(const w of teks.toLowerCase().trim().split(/\s+/)){let m;
if(m=w.match(/^(\d+(?:[.,]\d+)*)(k|rb|ribu|jt|juta)?$/)){const v=m[2]?Math.round(parseFloat(m[1].replace(",","."))*(/j/.test(m[2])?1e6:1e3)):Number(m[1].replace(/[.,]/g,""));if(kep)r.kep=v;else r.n=v;kep=false}
else if(m=w.match(/^(\d{1,2})\/(\d{1,2})(?:\/(\d{4}))?$/)){const f=y=>y+"-"+m[2].padStart(2,"0")+"-"+m[1].padStart(2,"0");let y=+(m[3]||hariIni.slice(0,4));if(!m[3]&&f(y)>hariIni)y--;r.d=f(y)}
else if(w==="kemarin"){const t=new Date(hariIni+"T00:00:00Z");t.setUTCDate(t.getUTCDate()-1);r.d=t.toISOString().slice(0,10)}
else if(w==="ponakan"||w==="keponakan")kep=true;
else if(A[w])r.acc=A[w];
else sisa.push(w)}
r.kunci=sisa[0]||"";r.note=sisa.slice(1).join(" ");r.sub=kata[r.kunci]||K[r.kunci]||"";
const M={gaji:"Gaji & tunjangan",bengkok:"Bengkok"};if(M[r.kunci]){r.type="Masuk";r.sub=M[r.kunci]}
if(!r.sub)r.note=sisa.join(" ");
if(r.kep&&!r.n){r.n=r.kep;r.kep=0;r.sub="Jajan keponakan"}
return r}
if(typeof module!=="undefined")module.exports=parse;
