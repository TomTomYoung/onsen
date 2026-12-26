'use strict';
const outfits = [
  'e7aa36',
  'ee6354',
  '72ad52',
  'b194e7',
  '516bbc',
  'bd4167',
  'efa578',
  'bba3d6',
  'eee2ce',
  '8bac40',
  '938ab5',
  '864255',
  'c5c0e1',
  'f47b8a',
  'ffe6bd',
  '7268bd',
  'e4c7a9',
  '5b9bc1',
  'eaba86',
  'b45855',
  '537caf',
  'b76ca0',
  'e69b48',
  'ac5784',
  '528cc0',
  '4c52a2',
  'f27e68',
  '997090',
  'f7f0b1',
  'af4a39',
];
const hairs = [
  '343367',
  '8e3925',
  '67302c',
  '282440',
  '804335',
  '6b3865',
  'c2773c',
  '353045',
  '703939',
  '996342',
  '343150',
  '853346',
  '373270',
  '693432',
  'ae4828',
  '3a304c',
  'b09262',
  '275061',
  '3c2938',
  '7c4531',
  '383163',
  '704031',
  '713850',
  '867487',
  '844029',
  '373045',
  'a24a31',
  '908295',
  '374839',
  '6d382e',
];
function paint(color, by) {
  const c = parseInt(color, 16);
  return (
    '#' +
    [16, 8, 0]
      .map((n) =>
        Math.max(0, Math.min(255, ((c >> n) & 255) + by))
          .toString(16)
          .padStart(2, '0'),
      )
      .join('')
  );
}
const outline = '#221c33';
// DotEditor rows: 0 = protagonist, 1..30 = resident id + 1.
// Each row group is front, right, back, left. Each direction has four steps.
function drawActor(ctx, id, side = 0, frame = 0) {
  if (!art.walk) return drawClassicActor(ctx, id, side, frame);
  const sx = frame * 22;
  const sy = ((id + 1) * 4 + side) * 28;
  ctx.drawImage(art.walk, sx, sy, 22, 28, 0, 0, 22, 28);
}

// Keep the original palette-based figures for supporting roles and ?sprites=classic.
function drawClassicActor(ctx, id, side, frame) {
  const hero = id === -1,
    base = hero ? '3187c7' : outfits[id],
    hair = hero ? '42394c' : hairs[id];
  const colors = {
    o: outline,
    h: paint(hair, 0),
    s: paint(hair, -24),
    l: paint(hair, 58),
    w: '#fff6de',
    e: '#40253d',
    f: '#ffce90',
    t: '#db845e',
    p: '#ffa182',
    a: paint(base, 0),
    b: paint(base, -52),
    c: paint(base, 52),
    d: '#353657',
    j: '#52577c',
    k: '#814137',
    r: '#d93e3b',
    y: '#ffc745',
    v: '#fff889',
  };
  const rect = (x, y, w, h, c) => {
    ctx.fillStyle = colors[c];
    ctx.fillRect(x, y, w, h);
  };
  const lines = (x, y, rows) =>
    rows.forEach((l, j) =>
      [...l].forEach((c, i) => {
        if (colors[c]) rect(x + i, j + y, 1, 1, c);
      }),
    );
  if (side === 3) {
    ctx.translate(22, 0);
    ctx.scale(-1, 1);
  }
  const view = side === 1 || side === 3,
    back = side === 2,
    bob = frame % 2;
  ctx.translate(0, -bob);
  if (!hero && [3, 4, 6, 8, 10, 12, 15, 16, 21, 22, 28, 29].includes(id)) {
    rect(4, 8, 14, 14, 'o');
    rect(5, 8, 12, 13, 's');
    rect(5, 13, 1, 5, 'h');
  }
  if (!hero && [1, 7, 19, 20, 24, 26].includes(id)) {
    lines(view ? 0 : 3, 0, [
      '..ooo..',
      '.ohlho.',
      'ohlhhso',
      'ohhhso.',
      'ohsso..',
      'ohso...',
      'oso....',
      '.o.....',
    ]);
  }
  for (let i = 0; i < 2; i++) {
    const d = (frame === 1 ? 1 : frame === 3 ? -1 : 0) * (i ? 1 : -1),
      x = view ? 9 + d * 3 : 6 + i * 6;
    lines(x, 22 + (view ? 0 : d), ['odddo', 'ojddo', 'ojddo', 'okkoo', 'ooooo']);
    if (view) rect(x + 3, 25, 3, 2, 'o');
  }
  // A profile needs its own torso: the front-facing stamp already includes two hands.
  if (view) {
    lines(6, 14, [
      '...oooo...',
      '.ooacccoo.',
      'ocaawaaaao',
      'oaaaaaaabo',
      'oaaaabaabo',
      'oaaaabbabo',
      'oaaaabbabo',
      hero ? 'okkkkkkkko' : 'oacaaaabbo',
      hero ? 'odjjddjddo' : 'oaaaaaabbo',
      hero ? '.oooooooo.' : 'owwwwwwwbo',
      hero ? '..........' : '.oooooooo.',
    ]);
  } else lines(
    4,
    14,
    hero
      ? [
          '....oooooo....',
          '..oorrwrrroo..',
          '.occcrrrraaao.',
          'ocacwwywaaabo.',
          'oaaawwwwaabbo.',
          'otobwwwwbbofo.',
          'ofooykkkootto.',
          '.oodjjddjdoo..',
          '..ojjdddddjo..',
          '..oooo.oooo...',
        ]
      : [
          '....oooooo....',
          '..oocffyaaoo..',
          '.occawwwaaabo.',
          'ocaaawaaaaabo.',
          'oaaabayaaabbo.',
          'otobbbbbbboto.',
          'ofoaccaaaboto.',
          '.oocacaaabboo.',
          '..ocaaababbo..',
          '.owwwwwwwwbbo.',
          '.oooooooooooo.',
        ],
  );
  if (back || view) {
    rect(8, 16, 6, 5, 'a');
    rect(8, 20, 6, 2, 'b');
    if (hero)
      lines(view ? 4 : 6, 15, [
        '.oooooooo.',
        'oykkkkkkko',
        'okyyyyyyko',
        'okykkkkkko',
        'okkkvvkkko',
        'okkkkkkkko',
        '.oooooooo.',
      ]);
    if (view)
      lines(10 + (frame === 1 ? 1 : frame === 3 ? -1 : 0), 16, [
        '.oo.',
        'ocao',
        'oaao',
        'obbo',
        'otfo',
        'offo',
        '.oo.',
      ]);
  }
  const front = hero
    ? [
        '.....o..o.......',
        '...oohoolooo....',
        '..ohhlhhhhhoo.o.',
        '.oshlhhllhhhho..',
        'oohhhhlhhhhhhho.',
        '.ohshhhhhhshsho.',
        'ohssshhhshsssho.',
        '.oshsohsffsohso.',
        '.osfffsfffffso..',
        '.otfoowffoowto..',
        'oftfowfffowfffo.',
        '.otfeffffeffto..',
        '..offffftfffo...',
        '...otffffffo....',
        '....ootttoo.....',
      ]
    : [
        '.....oooooo.....',
        '...oohhllhhoo...',
        '..ohhlllhhhhho..',
        '.ohhlhhhhhhlhho.',
        '.ohlhhhhhhhhhho.',
        'ohhhshhhshhshhso',
        'ohhshohsftshhhso',
        'ohhsffotfftohhso',
        'ohsfoowffoowfhso',
        'oshtowfffowffhso',
        'oshtoefffeoffhso',
        'oshtppfffppfthso',
        'oshotfffptftohso',
        '.oosotfffftooho.',
        '...ooooooo.ooo..',
      ];
  const profile = [
    '.....oooooo.....',
    '...oohhllhhoo...',
    '..ohhllhhhhhho..',
    '.ohhlhhhhhhllho.',
    'ohhhhhhhhhhhhho.',
    'ohhhshshhhhshhso',
    'ohshshhhhhshsso.',
    'oshsshhsotffso..',
    'oshhssstofoowfo.',
    '.oshhsofffofffo.',
    '.oshssofffefffo.',
    '..osssotffppfto.',
    '..oosstfffffto..',
    '....ootffffto...',
    '......oooooo....',
  ];
  if (back) {
    lines(3, 1, front.slice(0, 5));
    lines(3, 6, [
      'ohhhhhhlhhhhhsho',
      'ohhhhhhhhshhhhso',
      'ohhshhhhhhhshhso',
      'ohhshhhhhhhshhso',
      'oshhhhshhhshhsso',
      'oshhshhhhhshshso',
      '.osshshhshshsso.',
      '.oossosososssoo.',
      '...oooooooooo...',
    ]);
  } else lines(3, 1, view ? profile : front);
  if (!hero && !view && !back && id === 10) {
    rect(6, 9, 10, 1, 'd');
    rect(7, 12, 3, 1, 'd');
    rect(12, 12, 3, 1, 'd');
  }
  if (!hero && !view && !back && [1, 2, 4, 6, 8, 9, 14, 19, 21, 27].includes(id))
    lines(6, 4, ['..llhhshhh.', '.lhhhshhhho', 'hhssoffshhs', 'hsofffffoss']);
}
const monsters = [
  [
    '............o..o........',
    '...........okooko.......',
    '..........okykkko..oo...',
    '..ooooo..okkkkkkoooyko..',
    '.okyyykookyykkkkkykko...',
    'okkkkykkkyyyyykkkkyko...',
    'okooookkykkyyyyyyykko...',
    'okkkyykkkkkoowyywooko...',
    '.okkyyykkoooowkwooofo...',
    '..ooookkkoowwofoowwfo...',
    '.....okkkyfffooofffo....',
    '....okkkkyfffrprffo.....',
    '....okoookkyypppoo......',
    '....oo..oooooprpo.......',
    '.............ooo........',
  ],
  [
    '.....ooooooooooo....',
    '....ohhllllhhhsho...',
    '...ohhhhhhhhhhsso...',
    '...ossssssssssso....',
    '...ofttttttttfo.....',
    '..otfooooffooofo....',
    '...otoowofowoofo....',
    '...offfffotfffo.....',
    '....otfooowfto......',
    '..oooofffffoohoo....',
    '.olhhooyyyohhllho...',
    'olhhhooyoyohhhhhho..',
    'offtohoyyyohhoftfo..',
    'ottohhooooohhhttoo..',
    '.oohhoddoddohhoo....',
    '..oooossossoooo.....',
    '.....ossoosso.......',
    '....oooo.oooo.......',
  ],
  [
    '.........oooooo.........',
    '.......owddddddwo.......',
    '......owfggggggfdo......',
    '.....owfgoggggogfdo.....',
    '.....owgooyggyoogdo.....',
    '.....odgooyggyoogdo.....',
    '.....odggoogg ooggdo.....',
    '..oooohgfgfoofgfghoooo..',
    '.oddddohhhhhhhhhhoddddo.',
    'owwdddddddddddddddddddwo',
    'oddyydhhyydhhyydhhyydddo',
    '.ohhhhhhhhhhhhhhhhhhhho.',
    '..oooohhfffgffghhhoooo..',
    '......oooooooooooo......',
  ],
];
function makeTexture(scene, name, fn, w = 22, h = 28) {
  if (scene.textures.exists(name)) return;
  // These textures are immutable. Register once without reading back local file pixels.
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  fn(canvas.getContext('2d'));
  scene.textures.addImage(name, canvas);
}
function actorKey(scene, id, side = 0, frame = 0) {
  const name = 'c' + id + '_' + side + '_' + frame;
  makeTexture(scene, name, (c) => drawActor(c, id, side, frame));
  return name;
}
function enemyKey(scene, i) {
  const name = 'foe' + i,
    p = {
      o: outline,
      k: '#98432a',
      w: '#fff7d3',
      f: '#ffca88',
      g: '#25dbb0',
      d: '#62c1ef',
      y: '#ffc52c',
      h: '#542580',
      l: '#a35edb',
      s: '#251b4a',
      p: '#ffa0af',
      r: '#d13a59',
    };
  makeTexture(
    scene,
    name,
    (c) =>
      monsters[i].forEach((row, y) =>
        [...row].forEach((v, x) => {
          if (p[v]) {
            c.fillStyle = p[v];
            c.fillRect(x, y, 1, 1);
          }
        }),
      ),
    25,
    19,
  );
  return name;
}
// Two original paved stairs linking the upper courtyard and bathhouse forecourt.
function steps(g, x) {
  const rect = (dx, y, w, h, col) => g.fillStyle(col).fillRect(x + dx, y, w, h);
  rect(-22, 623, 44, 315, 0x674349);
  rect(-18, 623, 36, 316, 0xb88568);
  for (let i = 0; i < 32; i++) {
    rect(-17, 623 + i * 10, 34, 8, 0xe4b17b);
    rect(-17, 623 + i * 10, 34, 2, 0xffe0a3);
    for (const edge of [-21, 17]) {
      rect(edge, 621 + i * 10, 4, 10, 0x865149);
      rect(edge, 619 + i * 10, 2, 10, 0xffcb79);
      if (i % 4 === 0) {
        rect(edge - 2, 617 + i * 10, 8, 11, 0x6b3e3d);
        rect(edge - 1, 617 + i * 10, 6, 7, 0xd08d5c);
        rect(edge - 1, 616 + i * 10, 6, 3, 0xffeab3);
      }
    }
  }
}
