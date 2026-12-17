// Erzeugt viewer/index.html: leere Befund-Seite OHNE Gesundheitsdaten (zum öffentlichen Hosten).
// Die Inhalte stehen nur in Meine-Befunde-Daten.json (nie ins Repo).
// Aufruf nach build.js: node build-viewer.js
const fs=require('fs');
const DATEN=require(__dirname+'/daten.js');
const DIR=DATEN.DIR;
const D=DATEN;
const daten=D;
// (1) Viewer: Render-Code aus build.js + Modulen, CSS und Bedien-Skript aus der fertigen Handy-Datei
const b=fs.readFileSync(DIR+'build.js','utf8');
const renderCode=b.slice(b.indexOf('const esc='),b.indexOf('const extraCss='));
const mod=f=>"(function(){var exports={};"+fs.readFileSync(DIR+f,'utf8')+"\nreturn exports;})()";
const fertig=fs.readFileSync(DIR+'Meine-Befunde.html','utf8');
const css=fertig.split('<style>')[1].split('</style>')[0];
let bedien=fertig.split('<script>')[1].split('</script>')[0].trim();
if(!bedien.startsWith('(function(){')||!bedien.endsWith('})();')) throw new Error('Bedien-Skript unerwartet');
bedien='function startBedienung(){'+bedien.slice('(function(){'.length,-'})();'.length)+'}';
const core="function erzeugeSeite(PERSON,BEFUNDE,LABOR,DIAGNOSEN){\nconst KUM="+mod('kumulativ.js')+";\nconst DIA="+mod('diagnosen.js')+";\n"+renderCode+
 "\nreturn {BEREICHE:BEREICHE,JAHRE:JAHRE,html:(DIAGNOSEN.length?DIA.app(DIAGNOSEN):'')+(LABOR.length?KUM.app(LABOR):'')+uebersicht};}";
let viewer=`<!DOCTYPE html>
<html lang="de">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex, nofollow">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-title" content="Befunde">
<meta name="apple-mobile-web-app-status-bar-style" content="default">
<meta name="theme-color" content="#1d5a3c">
<link rel="manifest" href="manifest.webmanifest">
<link rel="apple-touch-icon" href="icon-180.png">
<link rel="icon" href="icon-192.png">
<title>Meine Befunde</title>
<style>${css}
#laden{background:#fff;border:2px solid var(--accent,#1d5a3c);border-radius:.8rem;padding:1rem;margin:1rem 0}
#laden h2{margin-top:0}
#laden .knopf,#verwalten button{display:block;width:100%;text-align:center;padding:.9rem;font:inherit;font-weight:700;border-radius:.6rem;border:2px solid var(--accent,#1d5a3c);background:var(--accent,#1d5a3c);color:#fff;margin:.6rem 0;cursor:pointer}
#verwalten button{background:#fff;color:var(--accent,#1d5a3c)}
#laden textarea{width:100%;height:7rem;font:inherit;font-size:.85rem;box-sizing:border-box}
#laden .fehler{color:#a00;font-weight:700}
#dateiwahl{position:absolute;opacity:0;width:1px;height:1px}
#verwalten{margin:2rem 0 1rem;border-top:1px solid #ccc;padding-top:1rem}
${fs.readFileSync(__dirname+"/viewer-design.css","utf8")}
</style>
</head>
<body id="start">
<header><h1>Meine Befunde</h1><p id="person"></p></header>
<main>
<noscript><p class="hinweis">Diese Seite braucht JavaScript. Bitte in Safari oder Chrome öffnen (nicht in der Dateivorschau).</p></noscript>
<section id="laden" hidden>
<h2>Kurzanleitung</h2>
<p>Diese Seite enthält selbst keine Befunde. Die Befunde kommen aus Ihrer Befund-Datei (Meine-Befunde-Daten.json) und bleiben danach nur auf diesem Gerät gespeichert. Sie werden nicht ins Internet geschickt.</p>
<h2>1. Zum Home-Bildschirm hinzufügen</h2>
<p>In Safari unten auf „Teilen“ (Quadrat mit Pfeil) tippen, dann „Zum Home-Bildschirm“. Danach die Seite immer über das neue Symbol „Befunde“ öffnen.</p>
<h2>2. Befunde laden (einmalig)</h2>
<textarea id="einfuegen" placeholder="Kompletten Inhalt der Befund-Datei hier einfügen" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false"></textarea>
<button type="button" class="knopf" id="b-einfuegen">Übernehmen</button>
<label class="knopf" for="dateiwahl">Oder: Befund-Datei laden (.json)</label>
<input type="file" id="dateiwahl">
<p id="ladefehler" class="fehler" hidden></p>
<h2>3. Neue Befunde</h2>
<p>Wenn es eine neue Befund-Datei gibt: ganz unten auf „Neue Befund-Datei laden“ tippen und Schritt 2 wiederholen.</p>
</section>
<div id="app" hidden>
<p id="aktualhinweis" class="hinweis" hidden></p>
<input type="radio" name="modus" id="m-laie" class="mr" checked><input type="radio" name="modus" id="m-profi" class="mr">
<div class="modus" role="group" aria-label="Darstellung"><label for="m-laie" class="ml">Einfach erklärt</label><label for="m-profi" class="mp">Professionell</label></div><p class="modushinweis"><span class="nurlaie">Geöffnete Befunde zeigen Erklärungen in einfacher Sprache.</span><span class="nurprofi">Geöffnete Befunde zeigen die Originalangaben aus dem Arztbrief (Fachsprache).</span></p>
<div class="suche" id="suchbereich" hidden><form id="suchform" role="search" action="#"><label for="q" class="unsichtbar">Suchen</label><input id="q" name="q" type="search" placeholder="Suchen, z. B. Schrittmacher" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" enterkeyhint="search"><button type="submit">Suchen</button></form><div id="tnav" hidden><button type="button" id="t-vor" aria-label="Voriger Treffer">◀ Voriger</button><span id="t-zahl" aria-live="polite"></span><button type="button" id="t-nach" aria-label="Nächster Treffer">Nächster ▶</button></div><div class="filter"><label for="f-ber">Bereich</label><select id="f-ber"><option value="">Alle Bereiche</option></select><label for="f-jahr">Jahr</label><select id="f-jahr"><option value="">Alle Jahre</option></select></div><p id="treffer" aria-live="polite"></p></div>
<p>Tippen Sie auf eine Zeile, um den Befund zu öffnen. Nochmal tippen schließt ihn. Der neueste steht oben.</p>
<div id="inhalt"></div>
<div id="verwalten"><p class="klein" id="standinfo"></p><p class="klein">Seitenversion __VERSION__ · aktualisiert sich beim Öffnen automatisch.</p><button type="button" id="b-neu">Neue Befund-Datei laden</button><button type="button" id="b-loeschen">Befunde von diesem Gerät löschen</button></div>
</div>
</main>
<footer>Diese Seite fasst Arztbriefe in einfacher Sprache zusammen. Sie ersetzt kein Gespräch mit Ihren Ärztinnen und Ärzten. Maßgeblich ist immer das Original-Dokument im Ordner.</footer>
<script>
${core}
${bedien}
(function(){
  var KEY='meine-befunde-daten';
  var laden=document.getElementById('laden'),app=document.getElementById('app'),fehler=document.getElementById('ladefehler');
  function pruefen(t){
    var d;try{d=JSON.parse(String(t).replace(/^\\uFEFF/,'').trim());}catch(e){throw new Error('Die Datei ist keine gültige Befund-Datei.');}
    if(!d||d.format!=='meine-befunde'||!Array.isArray(d.BEFUNDE)) throw new Error('Die Datei ist keine Befund-Datei für diese Seite.');
    return d;
  }
  function zeigen(d){
    var s=erzeugeSeite(d.PERSON||{},d.BEFUNDE,d.LABOR||[],d.DIAGNOSEN||[]);
    var esc=function(x){return String(x).replace(/[&<>"]/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c];});};
    document.getElementById('f-ber').insertAdjacentHTML('beforeend',s.BEREICHE.map(function(x){return '<option>'+esc(x)+'</option>';}).join(''));
    document.getElementById('f-jahr').insertAdjacentHTML('beforeend',s.JAHRE.map(function(x){return '<option>'+esc(x)+'</option>';}).join(''));
    document.getElementById('inhalt').innerHTML=s.html;
    var p=d.PERSON||{};document.getElementById('person').textContent=(p.name||'')+(p.geboren?', geboren am '+p.geboren:'');
    document.getElementById('standinfo').textContent='Befunde gespeichert auf diesem Gerät'+(d.stand?' (Stand der Datei: '+d.stand+')':'')+'.';
    var hw=null;try{hw=sessionStorage.getItem('mb-hinweis');sessionStorage.removeItem('mb-hinweis');}catch(e){}
    if(hw){var hp=document.getElementById('aktualhinweis');hp.textContent=hw;hp.hidden=false;}
    laden.hidden=true;app.hidden=false;startBedienung();
  }
  function uebernehmen(t){
    fehler.hidden=true;var d;
    try{d=pruefen(t);}catch(e){fehler.textContent=e.message;fehler.hidden=false;return;}
    var alt=null;try{alt=JSON.parse(localStorage.getItem(KEY)||'null');}catch(e){}
    var hinweis=!alt?'Befunde geladen'+(d.stand?' (Stand '+d.stand+')':'')+'.':(alt.stand&&d.stand&&alt.stand===d.stand?'Hinweis: Diese Datei hat denselben Stand ('+d.stand+') wie die bisher gespeicherte. Sie wurde trotzdem übernommen.':'Befunde aktualisiert: Stand '+(alt.stand||'unbekannt')+' → '+(d.stand||'unbekannt')+'.');
    try{sessionStorage.setItem('mb-hinweis',hinweis);}catch(e){}
    var gespeichert=false;try{localStorage.setItem(KEY,JSON.stringify(d));gespeichert=localStorage.getItem(KEY)!==null;}catch(e){}
    if(gespeichert){location.reload();}else{zeigen(d);var si=document.getElementById('standinfo');si.textContent='Hinweis: Dieser Browser erlaubt kein Speichern. Die Datei muss beim nächsten Öffnen erneut geladen werden.';}
  }
  document.getElementById('dateiwahl').addEventListener('change',function(){
    var f=this.files&&this.files[0];if(!f)return;var r=new FileReader();
    r.onload=function(){uebernehmen(r.result);};r.onerror=function(){fehler.textContent='Die Datei konnte nicht gelesen werden.';fehler.hidden=false;};
    r.readAsText(f,'utf-8');this.value='';
  });
  document.getElementById('b-einfuegen').addEventListener('click',function(){uebernehmen(document.getElementById('einfuegen').value);});
  document.getElementById('b-neu').addEventListener('click',function(){app.hidden=true;laden.hidden=false;window.scrollTo(0,0);});
  document.getElementById('b-loeschen').addEventListener('click',function(){
    if(!window.confirm('Alle Befunde von diesem Gerät löschen? Die Befund-Datei selbst bleibt erhalten.'))return;
    try{localStorage.removeItem(KEY);}catch(e){}location.reload();
  });
  if('serviceWorker' in navigator){var sw=navigator.serviceWorker,hatte=!!sw.controller,neu=false;
    sw.addEventListener('controllerchange',function(){if(!hatte||neu)return;neu=true;location.reload();});
    sw.register('sw.js',{updateViaCache:'none'}).then(function(r){r.update();document.addEventListener('visibilitychange',function(){if(!document.hidden)r.update();});}).catch(function(){});}
  var roh=null;try{roh=localStorage.getItem(KEY);}catch(e){}
  if(roh){try{zeigen(pruefen(roh));return;}catch(e){}}
  laden.hidden=false;
})();
</script>
</body>
</html>`;
const VERSION=new Date().toISOString().slice(0,10).split('-').reverse().join('.')+'-'+require('crypto').createHash('sha1').update(viewer).digest('hex').slice(0,6);
viewer=viewer.replace('__VERSION__',VERSION);
fs.writeFileSync(DIR+'viewer/index.html',viewer);
// Service Worker: Network-first, Cache nur als Offline-Rückfall; enthält nie Befunddaten (die liegen nur im localStorage)
fs.writeFileSync(DIR+'viewer/sw.js',`const CACHE='bv-${VERSION}';
const FILES=['./','./index.html','./manifest.webmanifest','./icon-180.png','./icon-192.png','./icon-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting()));});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('bv-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));});
self.addEventListener('fetch',e=>{if(e.request.method!=='GET'||new URL(e.request.url).origin!==location.origin)return;
  e.respondWith(fetch(e.request,{cache:'no-store'}).then(r=>{if(r.ok){const k=r.clone();caches.open(CACHE).then(c=>c.put(e.request,k));}return r;}).catch(()=>caches.match(e.request,{ignoreSearch:true})));});
`);
console.log('Version',VERSION);
fs.writeFileSync(DIR+'viewer/manifest.webmanifest',JSON.stringify({name:"Meine Befunde",short_name:"Befunde",start_url:"./",scope:"./",display:"standalone",background_color:"#ffffff",theme_color:"#1d5a3c",lang:"de",icons:[{src:"icon-192.png",sizes:"192x192",type:"image/png"},{src:"icon-512.png",sizes:"512x512",type:"image/png"}]},null,1));
// Datenschutz-Prüfung: keine Personendaten im Viewer
const verboten=[D.PERSON.name,D.PERSON.geboren,...D.PERSON.name.split(' '),D.PERSON.geboren.slice(-4)];
const treffer=verboten.filter(w=>w&&viewer.includes(w));
const befTexte=D.BEFUNDE.flatMap(x=>[x.ergebnis,x.titel,...(x.quellen||[])]).map(t=>String(t).slice(0,25)).filter(t=>t.length>12&&viewer.includes(t));
console.log('viewer',viewer.length,'Bytes; Daten',JSON.stringify(daten).length,'Bytes; Personendaten im Viewer:',treffer.length||befTexte.length?treffer.concat(befTexte):'keine');
