// Derlemeden sonra çalışır: oyunun dosya listesini dist/dosyalar.json'a yazar. sw.js internetsiz oyun için bu listeyi indirir, listede olmayan eski dosyaları siler.
import fs from 'fs';
const dist = new URL('../dist/', import.meta.url);
const walk = (dir) => fs.readdirSync(new URL(dir, dist), { withFileTypes: true }).flatMap((f) => (f.isDirectory() ? walk(`${dir}${f.name}/`) : [`/${dir}${f.name}`]));
const js = walk('_expo/static/js/').filter((f) => f.endsWith('.js'));
const page = fs.readFileSync(new URL('index.html', dist), 'utf8');
if (js.length !== 1 || !page.includes(js[0])) throw new Error(`Beklenen tek betik: ${js}`);
const files = [...js, ...walk('assets/')];
fs.writeFileSync(new URL('dosyalar.json', dist), JSON.stringify({ js: js[0], files }));
console.log(`dosyalar.json: ${files.length} dosya`);
