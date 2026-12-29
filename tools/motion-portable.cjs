// Package the same viewer and the game's local sprite sheets for offline use.
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const root = path.join(__dirname, '..');
const read = name => fs.readFileSync(path.join(root, name));
const out = path.resolve(process.argv[2] || 'Onsen-Motions.html');
if (out === path.join(root,'motion.html') || out === path.join(root,'index.html')) throw Error('Choose a separate output file');
const WeaponAttacks = require('../js/weapon-attacks.js');
const MotionClips=require('../js/motion-clips.js');
const art = {};
for (const name of ['akD','battleCast','battleReady','partyAttacks', ...WeaponAttacks.map(clip=>clip.sheet),...MotionClips.assets,'baths','battleFoes','ridgeFoes','dryPool']) {
  art[name] = 'data:image/webp;base64,' + read('assets/' + name + '.webp').toString('base64');
}
const html = read('motion.html').toString('utf8')
  .replace(/<link rel="stylesheet" href="([\w./-]+\.css)(?:\?v=\w+)?">/g,
    (_, file) => '<style>\n' + read(file) + '\n</style>')
  .replace(/<script src="([\w./-]+\.js)(?:\?v=\w+)?"><\/script>/g, (_, file) =>
    '<script>\n' + read(file).toString('utf8').replace(/<\/script/gi, '<\\/script') + '\n</script>')
  .replace('</head>', () => '<script>window.ON_ART=' + JSON.stringify(art) + '</script>\n</head>')
  .replace('href="./"', 'href="https://tomtomyoung.github.io/onsen/"');
if (/<script src=|<link rel="stylesheet"/.test(html)) throw Error('Missing offline dependency');
fs.writeFileSync(out, html);
console.log('Wrote', out, fs.statSync(out).size, 'bytes');
