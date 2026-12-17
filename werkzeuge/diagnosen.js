// Diagnosen-Übersicht aus const DIAGNOSEN (index.html). Nur Angaben aus den Originalen.
const esc=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const HINWEIS="Zusammengestellt aus den Arztbriefen dieser Sammlung, ohne eigene Bewertung. Widersprüche zwischen Briefen sind so wiedergegeben, wie sie im Original stehen. „Zeitpunkt“ ist das Datum der Erkrankung oder Behandlung, soweit ein Brief es nennt; „Erwähnt in Brief“ nennt die Briefe, in denen sie vorkommt. Maßgeblich sind die Originale.";
function feld(p,i,k){return Array.isArray(p)?p[i]:p[k];}
function liste(D){return D.map(g=>"<h3>"+esc(g.gruppe)+"</h3><ul class='dg'>"+g.punkte.map(p=>"<li><span class='dt'>"+esc(feld(p,0,'diagnose'))+"</span><span class='dm'><b>Zeitpunkt:</b> "+esc(feld(p,1,'zeitpunkt')||"Datum nicht belegt")+"</span><span class='dm'><b>Erwähnt in Brief:</b> "+esc(feld(p,2,'erwaehntIn'))+"</span></li>").join("")+"</ul>").join("");}
exports.app=function(D){
  return "<details class='kumbox' id='diagnosen'><summary><span class='zeile'><span class='d'>Übersicht</span><span class='t'><b>Diagnosen auf einen Blick</b><span class='datum'><span class='ber'>Übersicht</span> Erkrankungen mit Zeitpunkt und Brief</span></span></span></summary><div class='inhalt'><p class='klein'>"+esc(HINWEIS)+"</p>"+liste(D)+"</div></details>";
};
exports.css=`
ul.dg{padding-left:1.1rem;margin:.2rem 0 .8rem}
ul.dg li{margin:.35rem 0}
ul.dg .dt{display:block}
ul.dg .dm{display:block;font-size:.8em;color:#555}
`;
exports.pdf=function(D){
  return "<section id='diagnosen' class='kumsec'><h2>Diagnosen auf einen Blick</h2><p class='klein'>"+esc(HINWEIS)+"</p>"+liste(D)+"<p class='zurueck'><a href='#inhalt'>↑ Zurück zum Inhaltsverzeichnis</a></p></section>";
};
exports.pdfcss=`
#diagnosen h3{font-size:9pt;margin:3mm 0 1mm;color:#1f5f8b}
ul.dg{padding-left:4mm;margin:0 0 2mm;font-size:8.5pt}
ul.dg li{margin:1mm 0;page-break-inside:avoid}
ul.dg .dt{display:block}
ul.dg .dm{display:block;font-size:7pt;color:#555}
`;
