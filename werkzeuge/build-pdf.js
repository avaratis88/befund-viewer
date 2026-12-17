// Erzeugt Meine-Befunde.pdf (Handyformat) aus Meine-Befunde-Daten.json.
// Aufruf: node build-pdf.js  (braucht google-chrome)
const fs=require('fs'),{execFileSync}=require('child_process');
const DATEN=require(__dirname+'/daten.js');
const DIR=DATEN.DIR;
const {PERSON,BEFUNDE,LABOR,DIAGNOSEN}=DATEN;
const KUM=require(__dirname+'/kumulativ.js');const DIA=require(__dirname+'/diagnosen.js');
const esc=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const liste=a=>"<ul>"+a.map(x=>"<li>"+esc(x)+"</li>").join("")+"</ul>";
const sortiert=[...BEFUNDE].sort((a,b)=>b.datum.localeCompare(a.datum));
const box=(t,inner,cls='')=>"<div class='box "+cls+"'><div class='bt'>"+esc(t)+"</div>"+inner+"</div>";
function befund(b,i){
  let h="<section class='bef' id='b-"+b.id+"'><div class='nr'>Befund "+(i+1)+" von "+sortiert.length+" · "+esc(b.bereich)+"</div>"+
   (b.familie===true?"<span class='etikett'>Familie</span>":"")+"<h2>"+esc(b.titel)+"</h2><div class='meta'>"+esc(b.fachgebiet)+" · "+esc(b.datumText)+"</div>";
  if(b.hinweisPerson) h+="<div class='hinweis'>"+esc(b.hinweisPerson)+"</div>";
  h+="<div class='ergebnis'><div class='bt'>Das Ergebnis</div>"+esc(b.ergebnis)+"</div>";
  if(b.einfach) h+=box("Einfach erklärt: Was bedeutet das?",liste(b.einfach));
  if(b.abschnitte) b.abschnitte.forEach(a=>h+=box(a.titel,liste(a.punkte)));
  if(b.werte){const w=b.werte;h+=box(w.titel,"<table><tr><th>Wert</th><th>Ergebnis</th><th>Norm</th></tr>"+
    w.zeilen.map(z=>"<tr"+(z[3]?" class='auff'":"")+"><td>"+esc(z[0])+"</td><td>"+esc(z[1])+(z[3]===true?" ▲":z[3]?" "+esc(z[3]):"")+"</td><td>"+esc(z[2])+"</td></tr>").join("")+"</table>"+(w.hinweis?"<p class='klein'>"+esc(w.hinweis)+"</p>":""));}
  if(b.vorsorge){const v=b.vorsorge;h+=box("Empfohlene Vorsorge","<p>"+esc(v.einleitung)+"</p>"+liste(v.punkte)+"<p>"+esc(v.dauer)+"</p><div class='hinweis'>"+esc(v.besprechen)+"</div>");}
  if(Array.isArray(b.familie)) h+=box("Angaben zur Familie",liste(b.familie));
  if(b.vorgeschichte) h+=box("Vorgeschichte (laut Brief)",liste(b.vorgeschichte));
  if(b.begriffe) h+=box("Begriffe einfach erklärt","<dl>"+b.begriffe.map(([t,d])=>"<dt>"+esc(t)+"</dt><dd>"+esc(d)+"</dd>").join("")+"</dl>");
  if(b.fachdetails) h+=box("Für Ärztinnen und Ärzte: Originalangaben (Fachsprache)",liste(b.fachdetails),'fach');
  if(b.quellen&&b.quellen.length) h+=box("Woher stammen die Angaben?",liste(b.quellen),'quelle');
  if(b.stichworte) h+="<p class='klein'>Stichworte: "+esc(b.stichworte)+"</p>";
  return h+"<p class='zurueck'><a href='#inhalt'>↑ Zurück zum Inhaltsverzeichnis</a></p></section>";
}
const inhalt="<section id='inhalt'><h2 class='toch'>Inhaltsverzeichnis</h2><p class='klein'>Neuester Befund oben. Auf einen Eintrag tippen, um zum Befund zu springen.</p>"+(DIAGNOSEN.length?"<p class='toclab'><a href='#diagnosen'>→ Diagnosen auf einen Blick</a></p>":"")+(LABOR.length?"<p class='toclab'><a href='#laborverlauf'>→ Laborwerte im Verlauf (Tabelle aller Blutabnahmen)</a></p>":"")+"<ol class='toc'>"+
  sortiert.map((b,i)=>"<li><a href='#b-"+b.id+"'><span class='td'>"+esc(b.datumText)+" · "+esc(b.bereich)+"</span><span class='tt'>"+(b.familie===true?"[Familie] ":"")+esc(b.titel)+"</span></a></li>").join("")+"</ol></section>";
const css=`
@page{size:90mm 165mm;margin:6mm 5.5mm 7mm}
*{box-sizing:border-box}
html{font-size:10.5pt}
body{margin:0;font-family:"DejaVu Sans","Helvetica",Arial,sans-serif;color:#1d1d1b;line-height:1.42;-webkit-print-color-adjust:exact;print-color-adjust:exact}
a{color:#1f5f8b;text-decoration:none}
.deck{height:150mm;display:flex;flex-direction:column;justify-content:center;text-align:center;page-break-after:always}
.deck h1{font-size:22pt;color:#1f5f8b;margin:0 0 4mm}
.deck .p{font-size:12pt;font-weight:700}
.deck .h{margin-top:10mm;font-size:9pt;color:#55534e;text-align:left;background:#fff6dc;border-left:3mm solid #d9a400;padding:3mm}
.toch{font-size:14pt;color:#1f5f8b;margin:0 0 1mm}
ol.toc{list-style:none;padding:0;margin:2mm 0 0}
ol.toc li{border-bottom:.3mm solid #dcd8cf;padding:1.8mm 0;break-inside:avoid}
ol.toc a{display:block}
.td{display:block;font-size:8.5pt;color:#55534e}
.tt{display:block;font-weight:700;font-size:10.5pt}
section.bef{page-break-before:always}
#inhalt{page-break-before:always}
.nr{font-size:8.5pt;color:#55534e}
h2{font-size:13.5pt;color:#1f5f8b;margin:.5mm 0 .5mm;line-height:1.25}
.meta{color:#55534e;font-size:9pt;margin-bottom:2.5mm}
.etikett{display:inline-block;background:#6b4a8b;color:#fff;border-radius:1mm;padding:0 2mm;font-size:8.5pt}
.ergebnis{background:#e9f3ea;border-left:2.2mm solid #2e6b3a;padding:2mm 2.5mm;border-radius:1mm;margin-bottom:2.5mm}
.hinweis{background:#fff6dc;border-left:2.2mm solid #d9a400;padding:2mm 2.5mm;border-radius:1mm;margin:2mm 0}
.bt{font-weight:700;font-size:10.5pt;margin-bottom:1mm;color:#1d1d1b}
.box{border:.35mm solid #dcd8cf;border-radius:1.5mm;padding:2mm 2.5mm;margin-bottom:2.5mm}
.box.fach{background:#f3f5f8}
.box.fach li{font-size:9.5pt}
.box.quelle{font-size:9pt}
ul{margin:0;padding-left:4.5mm}
li{margin-bottom:1mm}
p{margin:1mm 0}
dt{font-weight:700;margin-top:1.2mm}
dd{margin:0}
table{width:100%;border-collapse:collapse;font-size:9pt}
th,td{text-align:left;padding:.8mm .6mm;border-bottom:.25mm solid #dcd8cf;vertical-align:top;overflow-wrap:anywhere}
tr{break-inside:avoid}
tr.auff td{background:#fdecea;font-weight:700}
.klein{font-size:8.5pt;color:#55534e}
.zurueck{margin-top:3mm;font-size:9.5pt}`;
const html=`<!DOCTYPE html><html lang="de"><head><meta charset="utf-8"><title>Meine Befunde – ${esc(PERSON.name)}</title><style>${css}${KUM.pdfcss}${DIA.pdfcss}</style></head><body>
<div class="deck"><h1>Meine Befunde</h1><div class="p">${esc(PERSON.name)}</div><div>geboren am ${esc(PERSON.geboren)}</div><div class="klein" style="margin-top:3mm">${sortiert.length} Befunde · Stand ${new Date().toLocaleDateString('de-DE',{timeZone:'Europe/Berlin'})}</div>
<div class="h">Diese Datei fasst Arztbriefe in einfacher Sprache zusammen. Sie ersetzt kein Gespräch mit Ihren Ärztinnen und Ärzten. Maßgeblich ist immer das Original-Dokument im Ordner.<br><br>Tipp: Auf der nächsten Seite auf einen Befund tippen. Mit der Lupe (Suchen) finden Sie Wörter wie „Schrittmacher“.</div></div>
${inhalt}
${DIAGNOSEN.length?DIA.pdf(DIAGNOSEN):''}
${LABOR.length?KUM.pdf(LABOR,4):''}
${sortiert.map(befund).join("\n")}
</body></html>`;
fs.writeFileSync('/tmp/pdf/befunde-druck.html',html);
execFileSync('google-chrome',['--headless','--no-sandbox','--disable-gpu','--no-pdf-header-footer','--generate-pdf-document-outline','--print-to-pdf='+DIR+'Meine-Befunde.pdf','file:///tmp/pdf/befunde-druck.html'],{stdio:'inherit'});
console.log('PDF erzeugt:',DIR+'Meine-Befunde.pdf');
