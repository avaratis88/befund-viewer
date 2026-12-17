const fs=require('fs');
const DATEN=require(__dirname+'/daten.js');
const {PERSON,BEFUNDE,LABOR,DIAGNOSEN}=DATEN;
const css=fs.readFileSync(__dirname+'/app.css','utf8');
const KUM=require(__dirname+'/kumulativ.js');const DIA=require(__dirname+'/diagnosen.js');
const esc=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const liste=a=>"<ul class='punkte'>"+a.map(x=>"<li>"+esc(x)+"</li>").join("")+"</ul>";
const BEREICHE=[...new Set(BEFUNDE.map(b=>b.bereich))].sort();
const JAHRE=[...new Set(BEFUNDE.map(b=>b.datum.slice(0,4)))].sort().reverse();
const sortiert=[...BEFUNDE].sort((a,b)=>b.datum.localeCompare(a.datum));
function mailText(b){
  const L=[];
  if(b.familie===true){ if(b.hinweisPerson) L.push(b.hinweisPerson); }
  else L.push("Patientin: "+PERSON.name+", geb. "+PERSON.geboren);
  L.push("Befund: "+b.titel,"Datum: "+b.datumText,"Fachgebiet/Einrichtung: "+b.fachgebiet,"","Ergebnis: "+b.ergebnis);
  if(b.fachdetails&&b.fachdetails.length){L.push("","Angaben aus dem Originalbefund:");b.fachdetails.forEach(x=>L.push("- "+x));}
  if(b.werte){L.push("",b.werte.titel+":");b.werte.zeilen.forEach(z=>L.push("- "+z[0]+": "+z[1]+(z[2]&&z[2]!=="–"?" (Ref. "+z[2]+")":"")+(z[3]===true?" erhöht":z[3]?" (im Original markiert)":"")));}
  if(b.quellen&&b.quellen.length){L.push("","Quelle:");b.quellen.forEach(x=>L.push("- "+x));}
  L.push("","Hinweis: Zusammenfassung aus dem Originaldokument; maßgeblich ist das Original. Das Original kann ich bei Bedarf nachreichen.");
  return L.join("\n");
}
const MAXBODY=1800;
function mailLink(b,text){
  let body=text;
  if(body.length>MAXBODY){const k=body.slice(0,MAXBODY);body=k.slice(0,k.lastIndexOf("\n"))+"\n\n[Text gekürzt, weil E-Mail-Links nur begrenzt lang sein dürfen. Vollständiger Text: auf der Befund-Seite \"Text kopieren\" tippen und hier einfügen.]";}
  const enc=t=>encodeURIComponent(t).replace(/%0A/g,"%0D%0A");
  return "mailto:?subject="+enc("Befund: "+b.titel+" ("+b.datumText+")")+"&body="+enc(body);
}
function mailBlock(b){
  const t=mailText(b);
  return "<div class='karte mailbox'><h3>An Arzt oder Ärztin schicken</h3><div class='mailknoepfe'><a class='knopf mail' href='"+esc(mailLink(b,t))+"'>✉ Per E-Mail senden</a><button type='button' class='kopie' hidden>Text kopieren</button></div><textarea class='mailtext' hidden readonly>"+esc(t)+"</textarea><p class='klein'>Öffnet Ihr Mailprogramm mit fertigem Text. Die Adresse der Praxis tragen Sie dort selbst ein und prüfen den Text vor dem Senden. Achtung: Normale E-Mail ist nicht verschlüsselt. Wenn sich das Mailprogramm nicht öffnet: „Text kopieren“ und in eine neue E-Mail einfügen.</p><p class='kopiert klein' aria-live='polite'></p></div>";
}
function detail(b){
  let h="<details class='bef' id='"+b.id+"' data-bereich='"+esc(b.bereich)+"' data-jahr='"+b.datum.slice(0,4)+"' data-kw='"+esc(b.stichworte||"")+"'><summary><span class='zeile'><span class='d'>"+esc(b.datumText)+"</span><span class='t'><b>"+(b.familie===true?"<span class='etikett'>Familie</span> ":"")+esc(b.titel)+"</b><span class='datum'><span class='ber'>"+esc(b.bereich)+"</span> "+esc(b.fachgebiet)+"</span></span><span class='kw'>"+esc(b.stichworte||"")+"</span><span class='auf' aria-hidden='true'></span></span></summary><div class='inhalt'><div class='karte kopf'>"+(b.familie===true?"<span class='etikett'>Familie</span>":"")+"<h2>"+esc(b.titel)+"</h2><div class='datum'>"+esc(b.fachgebiet)+" · "+esc(b.datumText)+"</div>"+
    (b.hinweisPerson?"<div class='hinweis' style='margin-top:.8rem'>"+esc(b.hinweisPerson)+"</div>":"")+
    "<h3>Das Ergebnis</h3><div class='ergebnis'>"+esc(b.ergebnis)+"</div></div>";
  if(b.einfach) h+="<div class='karte nurlaie'><h3>Was bedeutet das?</h3>"+liste(b.einfach)+"</div>";
  if(b.abschnitte) b.abschnitte.forEach(a=>h+="<div class='karte'><h3>"+esc(a.titel)+"</h3>"+liste(a.punkte)+"</div>");
  if(b.werte){const w=b.werte;h+="<div class='karte'><h3>"+esc(w.titel)+"</h3><table><tr><th>Wert</th><th>Ergebnis</th><th>Norm</th></tr>"+
    w.zeilen.map(z=>"<tr"+(z[3]?" class='auff'":"")+"><td>"+esc(z[0])+"</td><td>"+esc(z[1])+(z[3]===true?" ▲":z[3]?" "+esc(z[3]):"")+"</td><td>"+esc(z[2])+"</td></tr>").join("")+"</table><p>"+esc(w.hinweis)+"</p></div>";}
  if(b.vorsorge){const v=b.vorsorge;h+="<div class='karte'><h3>Empfohlene Vorsorge</h3><p>"+esc(v.einleitung)+"</p>"+liste(v.punkte)+"<p>"+esc(v.dauer)+"</p><div class='hinweis'>"+esc(v.besprechen)+"</div></div>";}
  if(Array.isArray(b.familie)) h+="<div class='karte'><h3>Angaben zur Familie</h3>"+liste(b.familie)+"</div>";
  if(b.vorgeschichte) h+="<div class='karte'><h3>Vorgeschichte (laut Brief)</h3>"+liste(b.vorgeschichte)+"</div>";
  if(b.begriffe) h+="<div class='karte nurlaie'><h3>Begriffe einfach erklärt</h3><dl>"+b.begriffe.map(([t,d])=>"<dt>"+esc(t)+"</dt><dd>"+esc(d)+"</dd>").join("")+"</dl></div>";
  h+="<div class='karte'><h3>Woher stammen die Angaben?</h3>"+liste(b.quellen||[]);
  h+="</div>";
  if(b.fachdetails) h+="<div class='karte nurprofi'><h3>Originalangaben (Fachsprache)</h3><div class='fach'>"+liste(b.fachdetails)+"</div></div>";
  h+=mailBlock(b);
  return h+"<p><button type='button' class='zu' hidden>&uarr; Befund schließen</button></p></div></details>";
}
const uebersicht="<div class='kopfzeile' aria-hidden='true'><span>Datum</span><span>Befund</span><span>Stichworte</span></div><div id='liste'>"+sortiert.map(detail).join("\n")+"</div><p id='keine' class='hinweis' hidden>Keine Treffer. Bitte ein anderes Wort versuchen.</p>";
const extraCss=`
[hidden]{display:none!important}
.unsichtbar{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)}
.mr{position:absolute;opacity:0;pointer-events:none}
.modus{display:flex;gap:.4rem;margin:.4rem 0 .2rem}
.modus label{flex:1;text-align:center;padding:.7rem .5rem;border:2px solid var(--accent);border-radius:.6rem;font-weight:700;color:var(--accent);background:#fff;cursor:pointer;min-height:3rem}
#m-laie:checked~.modus .ml,#m-profi:checked~.modus .mp{background:var(--accent);color:#fff}
#m-laie:focus-visible~.modus .ml,#m-profi:focus-visible~.modus .mp{outline:4px solid #f2b705}
#m-laie:checked~#liste .nurprofi,#m-profi:checked~#liste .nurlaie,#m-laie:checked~#inhalt .nurprofi,#m-profi:checked~#inhalt .nurlaie,#m-laie:checked~.modushinweis .nurprofi,#m-profi:checked~.modushinweis .nurlaie{display:none}
#m-profi:checked~#inhalt .fach{color:var(--ink);font-size:1rem}
#m-profi:checked~#liste .fach{color:var(--ink);font-size:1rem}
.suche{position:relative;top:0;z-index:5;background:var(--bg);padding:.6rem 0;margin:0 -.2rem}
.suche form{display:flex;gap:.4rem}
.suche input{flex:1;min-width:0;font:inherit;font-size:1.1rem;padding:.7rem .9rem;border:3px solid var(--accent);border-radius:.7rem;background:#fff;color:var(--ink);-webkit-appearance:none;appearance:none}
.suche input:focus{outline:4px solid #f2b705}

.filter{display:flex;flex-wrap:wrap;gap:.3rem .6rem;align-items:center;margin-top:.5rem}.filter label{font-weight:700;font-size:.95rem}.filter select{font:inherit;font-size:1rem;min-height:2.8rem;padding:.3rem .5rem;border:2px solid var(--accent);border-radius:.6rem;background:#fff;color:var(--ink);flex:1;min-width:8rem}
.ber{display:inline-block;background:#e3eef6;color:var(--accent);border-radius:.4rem;padding:0 .4rem;font-size:.8rem;font-weight:700;margin-right:.3rem}
#treffer{color:var(--muted);margin:.3rem 0 0;font-size:.95rem;min-height:1.2em}
.kopfzeile,.zeile{display:grid;grid-template-columns:7.5rem minmax(0,1fr) minmax(0,.8fr) 1.6rem;gap:.6rem;align-items:start}
.kopfzeile{background:#eef3f7;border:2px solid var(--line);border-radius:.8rem .8rem 0 0;padding:.5rem .7rem;font-weight:700;font-size:.9rem}
.kopfzeile span:last-child{grid-column:3/5}
#liste{border:2px solid var(--line);border-top:0;border-radius:0 0 .8rem .8rem;background:var(--card);margin-bottom:1.5rem}
details.bef{border-top:1px solid var(--line)}
details.bef:first-child{border-top:0}
details.bef>summary{scroll-margin-top:7rem;display:block;list-style:none;cursor:pointer;padding:.8rem .7rem;-webkit-tap-highlight-color:rgba(31,95,139,.2)}
details.bef>summary::-webkit-details-marker{display:none}
details.bef>summary::marker{content:""}
details.bef>summary:hover{background:#f2f7fb}
details.bef>summary:focus-visible{outline:4px solid #f2b705;outline-offset:-4px}
details.bef[open]>summary{background:#e3eef6;border-bottom:2px solid var(--accent)}
.zeile .d{color:var(--muted);font-size:.9rem;white-space:nowrap}
.zeile .t b{display:block;color:var(--accent);font-size:1.05rem}
.zeile .t .datum{display:block;color:var(--muted);font-size:.9rem}
.zeile .kw{font-size:.85rem;color:var(--muted)}
.zeile .auf::before{content:"▸";display:block;color:var(--accent);font-size:1.3rem;line-height:1;transition:transform .15s}
details.bef[open] .zeile .auf::before{transform:rotate(90deg)}
.inhalt{padding:1rem .7rem .3rem;background:var(--bg)}
mark{background:#ffe066;color:inherit}
@media(max-width:600px){.kopfzeile{display:none}#liste{border-top:2px solid var(--line);border-radius:.8rem}.zeile{grid-template-columns:minmax(0,1fr) 1.4rem;gap:.1rem .5rem}.zeile .d,.zeile .t,.zeile .kw{grid-column:1}.zeile .auf{grid-column:2;grid-row:1/4;align-self:center}}
button.zu{font-size:.95rem}
.mailknoepfe{display:flex;flex-wrap:wrap;gap:.5rem;margin:.3rem 0 .5rem}
a.knopf{display:inline-flex;align-items:center;min-height:3rem;padding:.6rem 1rem;border:2px solid var(--accent);border-radius:.6rem;background:var(--accent);color:#fff;text-decoration:none;font-weight:700}
a.knopf:focus-visible{outline:4px solid #f2b705;outline-offset:2px}
.klein{font-size:.9rem;color:var(--muted);margin:.3rem 0}
@media print{.mailbox{display:none!important}}
.kopf h2{margin-bottom:.2rem}
td,th{word-break:normal;overflow-wrap:anywhere}
@media(max-width:600px){html{font-size:19px}main{padding:.6rem}.karte{padding:.8rem}.inhalt{padding:.8rem .4rem .2rem}}
mark.such.aktiv{background:#ff9f1a;outline:2px solid #c25e00}
#tnav{position:fixed;left:0;right:0;bottom:0;z-index:20;display:flex;gap:.5rem;align-items:center;justify-content:space-between;padding:.5rem .7rem calc(.5rem + env(safe-area-inset-bottom));background:#1f5f8b;color:#fff;box-shadow:0 -2px 8px rgba(0,0,0,.2)}
#tnav[hidden]{display:none}
#tnav button{font:inherit;font-size:1rem;padding:.55rem .8rem;border:0;border-radius:.6rem;background:#fff;color:#1f5f8b;font-weight:600}
#tnav span{font-size:.95rem;text-align:center;flex:1}
mark.such{background:#ffe94d;color:inherit;padding:0 .05em;border-radius:.15em}
@media print{mark.such{background:none}#tnav{display:none!important}.suche,.werkzeuge,.modus,button.zu,.auf{display:none!important}details.bef{page-break-inside:auto}}`;
const html=`<!DOCTYPE html>
<html lang="de">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex, nofollow">
<title>Meine Befunde</title>
<style>${css}${extraCss}${KUM.css}${DIA.css}</style>
</head>
<body id="start">
<header><h1>Meine Befunde</h1><p>${esc(PERSON.name)}, geboren am ${esc(PERSON.geboren)}</p></header>
<main>
<input type="radio" name="modus" id="m-laie" class="mr" checked><input type="radio" name="modus" id="m-profi" class="mr">
<div class="modus" role="group" aria-label="Darstellung"><label for="m-laie" class="ml">Einfach erklärt</label><label for="m-profi" class="mp">Professionell</label></div>
<div class="suche" id="suchbereich" hidden><form id="suchform" role="search" action="#"><label for="q" class="unsichtbar">Suchen</label><input id="q" name="q" type="search" placeholder="Suchen, z. B. Schrittmacher" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" enterkeyhint="search"><button type="submit">Suchen</button></form><div id="tnav" hidden><button type="button" id="t-vor" aria-label="Voriger Treffer">◀ Voriger</button><span id="t-zahl" aria-live="polite"></span><button type="button" id="t-nach" aria-label="Nächster Treffer">Nächster ▶</button></div><div class="filter"><label for="f-ber">Bereich</label><select id="f-ber"><option value="">Alle Bereiche</option>${BEREICHE.map(x=>'<option>'+esc(x)+'</option>').join('')}</select><label for="f-jahr">Jahr</label><select id="f-jahr"><option value="">Alle Jahre</option>${JAHRE.map(x=>'<option>'+x+'</option>').join('')}</select></div><p id="treffer" aria-live="polite"></p></div>
<p>Tippen Sie auf eine Zeile, um den Befund zu öffnen. Nochmal tippen schließt ihn. Der neueste steht oben.</p>
${DIAGNOSEN.length?DIA.app(DIAGNOSEN):''}
${LABOR.length?KUM.app(LABOR):''}
${uebersicht}
</main>
<script>
(function(){
  var q=document.getElementById('q'),form=document.getElementById('suchform'),info=document.getElementById('treffer'),keine=document.getElementById('keine');
  var befs=[].slice.call(document.querySelectorAll('details.bef'));
  var fber=document.getElementById('f-ber'),fjahr=document.getElementById('f-jahr');
  [fber,fjahr].forEach(function(x){x.addEventListener('change',function(){filtern();});x.addEventListener('input',function(){filtern();});});
  document.getElementById('suchbereich').hidden=false;
  function norm(t){return (t||'').toLowerCase().replace(/ä/g,'ae').replace(/ö/g,'oe').replace(/ü/g,'ue').replace(/ß/g,'ss');}
  var texte=befs.map(function(d){return ' '+norm(d.textContent+' '+d.getAttribute('data-kw')).replace(/[^a-z0-9]+/g,' ')+' ';});
  function passt(t,x){x=x.replace(/[^a-z0-9]+/g,' ').trim();if(!x)return true;return x.length<=3?t.indexOf(' '+x)>=0:t.indexOf(x)>=0;}
  var UML={'ä':'ae','ö':'oe','ü':'ue','ß':'ss'};
  function wz(c){return (c>='a'&&c<='z')||(c>='0'&&c<='9');}
  function entmarken(){[].slice.call(document.querySelectorAll('mark.such')).forEach(function(m){var p=m.parentNode;p.replaceChild(document.createTextNode(m.textContent),m);p.normalize();});}
  function markieren(w){
    entmarken();if(!w.length)return;
    var wurzel=document.querySelector('main')||document.body,knoten=[];
    var it=document.createTreeWalker(wurzel,4,null,false),k;
    while((k=it.nextNode())){var e=k.parentNode;if(!e||/^(TEXTAREA|SCRIPT|STYLE|OPTION|SELECT|INPUT)$/.test(e.tagName)||e.closest('form,.suche'))continue;if(k.nodeValue.trim())knoten.push(k);}
    knoten.forEach(function(t){
      var o=t.nodeValue,n='',map=[];
      for(var i=0;i<o.length;i++){var c=o.charAt(i).toLowerCase();c=UML[c]||c;for(var j=0;j<c.length;j++){n+=c.charAt(j);map.push(i);}}
      var r=[];
      w.forEach(function(x){var a=0,f;while((f=n.indexOf(x,a))>=0){a=f+1;if(x.length<=3&&f>0&&wz(n.charAt(f-1)))continue;r.push([map[f],map[f+x.length-1]+1]);}});
      if(!r.length)return;
      r.sort(function(a,b){return a[0]-b[0];});
      var z=[];r.forEach(function(x){var l=z[z.length-1];if(l&&x[0]<=l[1])l[1]=Math.max(l[1],x[1]);else z.push(x.slice());});
      var frag=document.createDocumentFragment(),pos=0;
      z.forEach(function(x){if(x[0]>pos)frag.appendChild(document.createTextNode(o.slice(pos,x[0])));var m=document.createElement('mark');m.className='such';m.textContent=o.slice(x[0],x[1]);frag.appendChild(m);pos=x[1];});
      if(pos<o.length)frag.appendChild(document.createTextNode(o.slice(pos)));
      t.parentNode.replaceChild(frag,t);
    });
  }
  var treffer=[],tpos=-1,tnav=document.getElementById('tnav'),tzahl=document.getElementById('t-zahl'),sprungTimer=null;
  function sichtbar(m){return m.getClientRects().length>0;}
  function anzeigen(m){var e=m.parentNode;while(e&&e!==document.body){if(e.tagName==='DETAILS'&&!e.open)e.open=true;e=e.parentNode;}}
  function springe(r){
    if(!treffer.length)return;
    for(var v=0;v<treffer.length;v++){
      tpos=(tpos+r+treffer.length)%treffer.length;var m=treffer[tpos];
      if(m.closest('details.bef[hidden]'))continue;
      anzeigen(m);if(!sichtbar(m))continue;
      treffer.forEach(function(x){x.classList.remove('aktiv');});m.classList.add('aktiv');
      try{m.scrollIntoView({block:'center'});}catch(e){m.scrollIntoView();}
      tzahl.textContent='Treffer '+(tpos+1)+' von '+treffer.length;return;
    }
  }
  function trefferNeu(w){
    treffer=[].slice.call(document.querySelectorAll('mark.such')).filter(function(m){return !m.closest('details.bef[hidden]');});
    tpos=-1;tnav.hidden=!treffer.length;tzahl.textContent=treffer.length?treffer.length+' Treffer':'';
  }
  document.getElementById('t-nach').addEventListener('click',function(){springe(1);});
  document.getElementById('t-vor').addEventListener('click',function(){springe(-1);});
  var letzte=null;
  function filtern(){
    var v=q.value+'|'+fber.value+'|'+fjahr.value;if(v===letzte)return;letzte=v;v=q.value;
    var fb=fber.value,fj=fjahr.value;
    var w=norm(v).replace(/[^a-z0-9]+/g,' ').split(' ').filter(Boolean),n=0,einer=null;
    befs.forEach(function(d,i){var ok=(!fb||d.getAttribute('data-bereich')===fb)&&(!fj||d.getAttribute('data-jahr')===fj)&&w.every(function(x){return passt(texte[i],x);});d.hidden=!ok;if(ok){n++;einer=d;}});
    keine.hidden=n>0;
    info.textContent=(w.length||fb||fj)?(n===1?'1 Befund passt':n+' von '+befs.length+' Befunden passen'):'';
    if((w.length||fb||fj)&&n===1)einer.open=true;
    markieren(w);trefferNeu(w);
    clearTimeout(sprungTimer);if(treffer.length)sprungTimer=setTimeout(function(){if(tpos<0)springe(1);},1200);
  }
  ['input','keyup','search','change','compositionend','paste','cut'].forEach(function(e){q.addEventListener(e,function(){setTimeout(filtern,0);});});
  form.addEventListener('submit',function(e){e.preventDefault();letzte=null;filtern();q.blur();clearTimeout(sprungTimer);tpos=-1;springe(1);});
  setInterval(function(){if(document.activeElement===q)filtern();},400);
  befs.forEach(function(d){
    var s=d.querySelector('summary'),zu=d.querySelector('button.zu');
    var kb=d.querySelector('button.kopie'),ta=d.querySelector('textarea.mailtext'),ok=d.querySelector('p.kopiert');
    if(kb){kb.hidden=false;kb.addEventListener('click',function(){
      function fertig(){ok.textContent='Text kopiert. Jetzt in eine neue E-Mail einfügen.';}
      function alt(){ta.hidden=false;ta.style.cssText='width:100%;height:12rem;font:inherit;font-size:.9rem';ta.focus();ta.select();try{ta.setSelectionRange(0,ta.value.length);}catch(e){}var r=false;try{r=document.execCommand('copy');}catch(e){}ok.textContent=r?'Text kopiert. Jetzt in eine neue E-Mail einfügen.':'Bitte den markierten Text kopieren.';}
      try{navigator.clipboard.writeText(ta.value).then(fertig,alt);}catch(e){alt();}
    });}
    zu.hidden=false;zu.addEventListener('click',function(){d.open=false;try{s.scrollIntoView({block:'nearest'});}catch(e){s.scrollIntoView();}});
  });
  window.addEventListener('beforeprint',function(){befs.forEach(function(d){d.open=true;});});
  var h=(location.hash||'').slice(1);if(h){var z=document.getElementById(h);if(z&&z.tagName==='DETAILS')z.open=true;}
})();
</script>
<footer>Diese Seite fasst Arztbriefe in einfacher Sprache zusammen. Sie ersetzt kein Gespräch mit Ihren Ärztinnen und Ärzten. Maßgeblich ist immer das Original-Dokument im Ordner. Stand: 17.12.2026.</footer>
</body>
</html>`;
fs.writeFileSync(DATEN.DIR+'Meine-Befunde.html',html);
const art=html.replace('<button type="button" id="b-druck">Drucken</button>','').replace('<title>Meine Befunde</title>','<title>Meine Befunde</title>\n<meta name="claude:search" content="Eine persönliche Befund-Mappe in großer Schrift mit Suchfeld und tabellarischer Übersicht. Man sucht nach Stichworten oder tippt eine Zeile an und liest Ergebnis, Erklärung in einfacher Sprache und Fachbegriffe. Ähnlich einem digitalen Arztordner.">');
fs.mkdirSync(DATEN.DIR+'artifact',{recursive:true});
fs.writeFileSync(DATEN.DIR+'artifact/index.html',art);
console.log(BEFUNDE.length, html.length, /https?:\/\//.test(html.replace(/claude\.ai/g,'')) ? 'EXTERNAL REF?' : 'no external refs');
// Kopie der Daten als .txt (zum Einfügen per Text in die Befund-Seite)
fs.copyFileSync(DATEN.DIR+'Meine-Befunde-Daten.json',DATEN.DIR+'Meine-Befunde-Daten.txt');
