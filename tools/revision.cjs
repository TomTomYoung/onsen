// Stamp local script and style URLs so a cached file cannot be mixed into a new page.
const fs = require('node:fs');
const path = require('node:path');
const { createHash } = require('node:crypto');
const root = path.resolve(__dirname, '..');
for (const page of ['index.html', 'motion.html', 'scenario.html', 'scenario-editor.html', 'sprites.html']) {
  const file = path.join(root, page);
  const html = fs.readFileSync(file, 'utf8');
  const result = html.replace(/(src|href)="([\w./-]+\.(?:js|css))(?:\?v=[a-f0-9]+)?"/g, (_,attr,name)=>{
    const revision = createHash('sha256').update(fs.readFileSync(path.join(root, name))).digest('hex').slice(0,12);
    return attr + '="' + name + '?v=' + revision + '"';
  });
  if (html !== result) {
    if (process.argv.includes('--check')) throw new Error('Update asset URLs with node tools/revision.cjs');
    fs.writeFileSync(file, result);
  }
}
