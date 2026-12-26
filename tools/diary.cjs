// Generate with the same planner and walking paths used in the game.
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const src = ['data', 'office', 'bathhouse', 'world', 'households', 'apartments', 'week', 'life']
  .map((name) => fs.readFileSync(path.join(__dirname, '../js/' + name + '.js'), 'utf8'))
  .join('\n');

function render() {
  const lines = [
    '# ひなた団地 住戸別生活時間割',
    '',
    '初日は月曜です。「住人帳」から顔を選び「週間予定」を開くと、曜日を切り替えられます。下の表では住戸から一週間の予定へ、約束からその曜日へ移動できます。',
    '',
    '出発は前の場所を離れる時刻です。到着は歩行経路から分単位で切り上げています。団地外の場合は通りの端を出る時刻を示します。待ち合わせでは二人がそろう時刻まで待つことができます。',
    '',
    '表は同行や個別イベントによる変更が入る前の通常週です。同行中の人は予定を休み、約束の相手は一人で作業します。',
    '',
    '| 住戸 | 名前 | 仕事場 | 約束 | 場所 |',
    '| --- | --- | --- | --- | --- |',
  ];
  const pages = [];
  let total = 0;
  for (const { id, name } of residents) {
    const h = households[id], studio = hobbies[h.craft];
    const rooms = flats[id].parts.map(
      (t) => ({ B: '寝室', L: '居間', K: '台所', W: '洗面・浴室', E: '玄関', D: studio })[t.type],
    );
    const title = address(id) + ' ' + name;
    const anchor = title.replaceAll(' ', '-');
    const shortcuts = [...weekdays].map((w) => '[' + w + '](#' + anchor + '-' + w + '曜)');
    pages.push('', '## ' + title, '', shortcuts.join('　'), '',
      '北側は左から' + rooms.slice(0, 3).join('、') + '。南側は' + rooms.slice(3).join('、') +
      '。' + studio + 'には' + h.object + 'があります。');
    for (let day = 0; day < 7; day++) {
      const start = day * 1440, w = weekdays[day] + '曜';
      const events = scheduleFor(id, start);
      pages.push('', '### ' + title + ' ' + w, '',
        '| 出発 | 到着 | 場所 | 行動 |', '| --- | --- | --- | --- |');
      for (const e of events) {
        let note = e.label;
        if (e.gate) note += '（' + fmt(e.next) + 'に' + e.gate + 'へ戻る）';
        if (e.meeting) {
          const startAt = fmt(meetingTime(e, start));
          note += '（合流 ' + startAt + '）';
          const link = '[' + w + ' ' + startAt + ' ' + e.label + '](#' + anchor + '-' + w + ')';
          lines.push('| [' + address(id) + '](#' + anchor + ') | ' +
            [name, studio, link, e.place].join(' | ') + ' |');
        }
        pages.push('| ' + [e.duration ? fmt(e.at) : '―', fmt(arrivalTime(e)),
          (e.gate ? '団地外・' : '') + e.place, note].join(' | ') + ' |');
        total++;
      }
      pages.push('', '[曜日を選ぶ](#' + anchor + ')　[住戸一覧に戻る](#ひなた団地-住戸別生活時間割)');
    }
  }
  lines.push('', '全' + residents.length + '人、7日間で' + total.toLocaleString('ja-JP') + '件。');
  return lines.concat(pages).join('\n') + '\n';
}
const md = vm.runInNewContext(src + '\n(' + render.toString() + ')()', {});
const target = path.join(__dirname, '../docs/life.md');
if (process.argv.includes('--check')) {
  if (fs.readFileSync(target, 'utf8') !== md) throw Error('Run node tools/diary.cjs to refresh docs/life.md');
} else fs.writeFileSync(target, md);
