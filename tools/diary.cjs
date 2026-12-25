// Regenerate the resident directory using the very same paths as the game.
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const src = ['data', 'office', 'world', 'households', 'apartments', 'life']
  .map((name) => fs.readFileSync(path.join(__dirname, '../js/' + name + '.js'), 'utf8'))
  .join('\n');
function render() {
  const lines = [
    '# ひなた団地 住戸別生活時間割',
    '',
    'ゲームでは「住戸」から部屋を選び、左上の「予定」でその人の一日を開けます。行を選ぶと到着時刻まで進みます。本人と別の場所で待ったときは、住人帳から会いに行けます。',
    '',
    '移動開始は前の場所を離れる時刻です。到着は実際の歩行経路から分単位で切り上げています。各自の一日は毎日繰り返され、同行中だけ主人公と一緒に行動します。',
    '',
    '| 住戸 | 名前 | 仕事場 | 午前の予定 | 午後の予定 | 夕食 |',
    '| --- | --- | --- | --- | --- | --- |',
  ];
  const pages = [];
  for (const r of residents) {
    const id = r.id,
      h = households[id],
      events = scheduleFor(id);
    const title = address(id) + ' ' + r.name;
    const anchor = title.replace(/[ 　]/g, '-');
    const rooms = flats[id].parts.map(
      (t) => ({ B: '寝室', L: '居間', K: '台所', W: '洗面・浴室', E: '玄関', D: hobbies[h.craft] })[t.type],
    );
    lines.push(
      '| [' +
        address(id) +
        '](#' +
        anchor +
        ') | ' +
        [r.name, hobbies[h.craft], h.amText, h.pmText, h.dish].join(' | ') +
        ' |',
    );
    pages.push(
      '',
      '## ' + title,
      '',
      '北側は左から' +
        rooms.slice(0, 3).join('、') +
        '。南側は' +
        rooms.slice(3).join('、') +
        '。' +
        hobbies[h.craft] +
        'には' +
        h.object +
        'があります。',
      '',
      '| 移動開始 | 到着 | 場所 | 行動 |',
      '| --- | --- | --- | --- |',
    );
    for (const e of events) {
      pages.push(
        '| ' +
          [e.duration ? fmt(e.at) : '―', fmt(Math.ceil(e.at + e.duration)), e.place, e.label].join(' | ') +
          ' |',
      );
    }
    pages.push('', '[住戸一覧に戻る](#ひなた団地-住戸別生活時間割)');
  }
  return lines.concat(pages).join('\n') + '\n';
}
const md = vm.runInNewContext(src + '\n(' + render.toString() + ')()', {});
fs.writeFileSync(path.join(__dirname, '../docs/life.md'), md);
