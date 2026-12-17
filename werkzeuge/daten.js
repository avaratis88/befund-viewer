// Lädt die Inhalte aus Meine-Befunde-Daten.json (einzige Datenquelle).
// Ordner per Umgebungsvariable BEFUNDE_DIR, sonst der Ordner dieses Skripts.
const fs=require('fs'),path=require('path');
const DIR=(process.env.BEFUNDE_DIR||__dirname).replace(/\/?$/,'/');
const D=JSON.parse(fs.readFileSync(DIR+'Meine-Befunde-Daten.json','utf8'));
if(D.format!=='meine-befunde') throw new Error('Keine Befund-Datei');
D.LABOR=D.LABOR||[];D.DIAGNOSEN=D.DIAGNOSEN||[];
D.BEFUNDE.forEach(b=>{if(!b.bereich)b.bereich="Sonstiges";});
module.exports={DIR,...D};
