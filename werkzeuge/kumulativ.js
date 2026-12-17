// Kumulativansicht der Laborwerte (Zeilen = Werte, Spalten = Datum). Ohne JavaScript lesbar.
// Daten: const LABOR in index.html (vor dem ANZEIGE-Kommentar).
const esc=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const GRUPPEN=[
 ["Blutzucker",["HbA1c (%)","HbA1c (mmol/mol)","Glucose nüchtern (mmol/l)","Glucose nüchtern (mg/dl)","Glucose (mg/dl, NaF)"]],
 ["Niere und Salze",["Kreatinin (µmol/l)","Kreatinin (mg/dl)","Kreatinin (Einheit nicht angegeben)","eGFR (ml/min/1,73 m²)","Harnstoff (mg/dl)","Harnsäure (mg/dl)","Natrium (mmol/l)","Kalium (mmol/l)","Calcium (mmol/l)"]],
 ["Leber",["GOT/ASAT (µmol/sl)","GOT/ASAT (U/l)","GPT/ALAT (µmol/sl)","GPT/ALAT (U/l)","GGT (µmol/sl)","GGT (U/l)","GGT (Einheit nicht angegeben)","AP (U/l)","AP (Einheit nicht angegeben)","LDH (U/l)","Bilirubin gesamt (mg/dl)"]],
 ["Blutbild",["Hämoglobin (mmol/l)","Hämoglobin (g/dl)","Hämatokrit (l/l)","Hämatokrit (%)","Erythrozyten (Tpt/l bzw. /pl)","Leukozyten (Gpt/l bzw. /nl)","Thrombozyten (Gpt/l bzw. /nl)","MCV (fl)","MCH (fmol)","MCH (pg)","MCHC (mmol/l)","MCHC (g/dl)","RDW-SD (fl)","Retikulozyten absolut (Gpt/l)","Retikulozyten relativ (%)","Hb-Gehalt Retikulozyten (fmol)"]],
 ["Eisen, Entzündung, Gerinnung",["Ferritin (µg/l)","CRP (mg/dl)","CRP (Einheit nicht angegeben)","Quick (%)"]],
 ["Urin",["Urin: Albumin (mg/l)","Urin: Kreatinin (mmol/l)","Urin: Albumin/Kreatinin (mg/mmol)","Urin-Sediment: Leukozyten (/µl)","Urin-Sediment: Erythrozyten (/µl)","Urin-Sediment: Bakterien"]],
 ["Blutfette",["Cholesterin gesamt (mmol/l)","Cholesterin gesamt (mg/dl)","LDL-Cholesterin (mmol/l)","HDL-Cholesterin (mmol/l)","LDL/HDL-Quotient","Triglyceride (mmol/l)","Triglyceride (mg/dl)"]],
 ["Schilddrüse",["TSH basal (µU/ml)"]]
];
const MARK={"true":"▲","*":"*","□":"□","°":"°"};
const LEGENDE="Zeichen aus dem Original: ▲ = mit + als erhöht markiert · * = fett gedruckt · □ = umrahmt. ° = im Brief ohne Einheit gedruckt (laut Brief SI-Einheiten). Unter jedem Wert steht der Referenzbereich des jeweiligen Labors. Gleiche Werte in verschiedenen Einheiten (z. B. Hämoglobin in mmol/l und g/dl) stehen in getrennten Zeilen und sind nicht umgerechnet. Keine eigene Bewertung.";
function daten(LABOR){
  const spalten=[...LABOR].sort((a,b)=>b.datum.localeCompare(a.datum));
  const alle=new Set();spalten.forEach(s=>s.werte.forEach(w=>alle.add(w[0])));
  const bekannt=new Set(GRUPPEN.flatMap(g=>g[1]));
  const rest=[...alle].filter(z=>!bekannt.has(z));
  const gruppen=GRUPPEN.map(([t,z])=>[t,z.filter(x=>alle.has(x))]).filter(g=>g[1].length);
  if(rest.length) gruppen.push(["Sonstiges",rest]);
  return {spalten,gruppen};
}
function zelle(s,zeile){
  const w=s.werte.find(x=>x[0]===zeile);
  if(!w) return "<td class='leer'>–</td>";
  const m=w[3]?(MARK[String(w[3])]||esc(w[3])):"";
  return "<td"+(w[3]&&w[3]!=="°"?" class='mk'":"")+"><span class='v'>"+esc(w[1])+(m?" <b>"+m+"</b>":"")+"</span>"+(w[2]?"<span class='r'>"+esc(w[2])+"</span>":"")+"</td>";
}
function tabelle(spalten,gruppen,link){
  let h="<table class='kum'><thead><tr><th class='p'>Wert (Einheit)</th>"+spalten.map(s=>"<th>"+(link?"<a href='"+link(s)+"'>":"")+esc(s.text)+(link?"</a>":"")+"</th>").join("")+"</tr></thead><tbody>";
  gruppen.forEach(([t,zeilen])=>{
    const sp=spalten.filter(s=>zeilen.some(z=>s.werte.some(w=>w[0]===z)));
    if(!sp.length) return;
    h+="<tr class='g'><th colspan='"+(spalten.length+1)+"'>"+esc(t)+"</th></tr>";
    zeilen.forEach(z=>{h+="<tr><th class='p'>"+esc(z)+"</th>"+spalten.map(s=>zelle(s,z)).join("")+"</tr>";});
  });
  return h+"</tbody></table>";
}
function quellen(spalten){
  return "<ul class='kq'>"+spalten.map(s=>"<li><b>"+esc(s.text)+"</b>: "+esc(s.labor)+"</li>").join("")+"</ul>";
}
// App/HTML: eine breite Tabelle, waagrecht scrollbar, erste Spalte fest
exports.app=function(LABOR){
  const {spalten,gruppen}=daten(LABOR);
  return "<details class='kumbox' id='laborverlauf'><summary><span class='zeile'><span class='d'>"+esc(spalten[spalten.length-1].datum.slice(0,4))+"–"+esc(spalten[0].datum.slice(0,4))+"</span><span class='t'><b>Laborwerte im Verlauf (Tabelle)</b><span class='datum'><span class='ber'>Labor</span> alle "+spalten.length+" Blutabnahmen auf einen Blick</span></span></span></summary><div class='inhalt'>"+
    "<p class='klein'>Zeilen = Werte, Spalten = Datum (neueste links). Zum Sehen weiterer Daten die Tabelle seitlich wischen.</p><div class='kumscroll'>"+tabelle(spalten,gruppen,null)+"</div><p class='klein'>"+esc(LEGENDE)+"</p><h3>Herkunft der Spalten</h3>"+quellen(spalten)+"</div></details>";
};
exports.css=`
details.kumbox{border:2px solid var(--accent,#1f5f8b);border-radius:.6rem;margin:.6rem 0 1rem;background:#fff}
details.kumbox>summary{list-style:none;cursor:pointer;padding:.6rem .7rem}
details.kumbox>summary::-webkit-details-marker{display:none}
details.kumbox .inhalt{padding:0 .6rem .8rem}
.kumscroll{overflow-x:auto;-webkit-overflow-scrolling:touch;max-width:100%;border:1px solid #ccd}
table.kum{border-collapse:collapse;font-size:.74rem;min-width:100%}
table.kum th,table.kum td{border:1px solid #d5d9e0;padding:.25rem .35rem;vertical-align:top;text-align:left;white-space:nowrap}
table.kum thead th{background:#eef3f8;position:sticky;top:0}
table.kum th.p{position:sticky;left:0;background:#f7f9fb;white-space:normal;min-width:7rem;max-width:8rem;font-weight:600;z-index:1}
table.kum tr.g th{background:#dde8f2;text-align:left;font-size:.85rem}
table.kum td .v{display:block;font-weight:600}
table.kum td .r{display:block;font-size:.72rem;color:#555}
table.kum td.mk{background:#fff4e0}
table.kum td.leer{color:#bbb;text-align:center}
ul.kq{font-size:.8rem;padding-left:1.1rem}
`;
// PDF: schmale Seiten, daher Spalten in Blöcken zu je n Daten
exports.pdf=function(LABOR,n){
  n=n||4;const {spalten,gruppen}=daten(LABOR);
  let h="<section id='laborverlauf' class='kumsec'><h2>Laborwerte im Verlauf</h2><p class='klein'>Zeilen = Werte, Spalten = Datum. Wegen der Seitenbreite in Abschnitten zu je "+n+" Blutabnahmen, neueste zuerst. Auf ein Datum tippen öffnet den Laborbefund.</p><p class='klein'>"+esc(LEGENDE)+"</p>";
  for(let i=0;i<spalten.length;i+=n){
    const sp=spalten.slice(i,i+n);
    const gr=gruppen.map(([t,z])=>[t,z.filter(x=>sp.some(s=>s.werte.some(w=>w[0]===x)))]).filter(g=>g[1].length);
    h+="<div class='kumblock'><div class='bt'>"+esc(sp[0].text)+" bis "+esc(sp[sp.length-1].text)+"</div>"+tabelle(sp,gr,s=>"#b-"+s.id)+"</div>";
  }
  return h+"<div class='box'><div class='bt'>Herkunft der Spalten</div>"+quellen(spalten)+"</div><p class='zurueck'><a href='#inhalt'>↑ Zurück zum Inhaltsverzeichnis</a></p></section>";
};
exports.pdfcss=`
.kumsec{page-break-before:always}
.kumblock{page-break-inside:avoid;margin:2mm 0 4mm}
table.kum{border-collapse:collapse;width:100%;font-size:6.6pt;table-layout:fixed}
table.kum th,table.kum td{border:.2mm solid #c9ced6;padding:.5mm .7mm;vertical-align:top;text-align:left;word-wrap:break-word}
table.kum thead th{background:#eef3f8;font-size:5.8pt;white-space:nowrap}
table.kum th.p{width:27%;background:#f7f9fb;font-weight:600}
table.kum tr.g th{background:#dde8f2}
table.kum td .v{display:block;font-weight:700}
table.kum td .r{display:block;font-size:5.6pt;color:#555}
table.kum td.mk{background:#fff4e0}
table.kum td.leer{color:#bbb;text-align:center}
ul.kq{font-size:7pt;padding-left:4mm}
`;
