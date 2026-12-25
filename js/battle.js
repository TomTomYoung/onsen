'use strict';
let fight = null;
function battle(index) {
  if (Mio.active() || !S.mio.fused) return;
  save();
  const f = foes[index];
  fight = {
    index,
    f,
    hp: f.hp,
    turn: 1,
    rescued: false,
    giantHP: 48,
    pending: null,
    fullSize: S.mio.joined && (Mio.grown() || S.time >= 1860),
  };
  drawBattle(
    f.name +
      'が現れた！　' +
      (index === 3 ? '大王の大技は強烈だ。予告が出たら防御しよう。' : '追い払って団地の平和を取り戻そう。'),
  );
}
function drawBattle(msg, damage = 0, pickIndex = 0) {
  const { index, f, hp, turn } = fight;
  const ally = residents[S.buddy],
    ready = turn % 3 === 0;
  const party = fight.fullSize
    ? '<div class="panel m-ally">巨人　HP ' +
      fight.giantHP +
      ' / 48' +
      meter(fight.giantHP, 48, fight.giantHP < 13) +
      '<small>' +
      (fight.giantHP ? '攻撃先　' + (turn % 2 ? '管理人' : '巨人') : '戦闘不能') +
      '</small></div>'
    : '<div class="panel m-ally">肩の巨人<small>' +
      (fight.rescued ? 'この戦闘で救援済み' : '一度だけ致命傷を防ぐ') +
      '</small></div>';
  const scene =
    '<div class="fight"><div class="enemy ' +
    (damage ? 'impact' : '') +
    '" style="background-image:var(--enemies);background-position:' +
    (index % 2 ? 'right' : 'left') +
    ' ' +
    (index < 2 ? 'top' : 'bottom') +
    '"></div><div class="panel foe">' +
    f.name +
    '　' +
    hp +
    ' / ' +
    f.hp +
    meter(hp, f.hp, true) +
    '</div>' +
    (damage ? '<div class="hit">' + damage + '</div>' : '') +
    party +
    '<section class="cmd"><div class="bstat">管理人 Lv.' +
    level() +
    '　HP ' +
    S.hp +
    ' / ' +
    maxHP() +
    meter(S.hp, maxHP(), S.hp <= 18) +
    '<b>気合 ' +
    S.mp +
    ' / 6</b>' +
    (ally ? face(ally.id, 35) + ally.first + ' <small>' + job(ally.id)[1] + '</small>' : '') +
    '</div>' +
    '<div class="log">' +
    msg +
    '<br>' +
    (ready
      ? '<b>次は「' +
        f.move +
        '」！　' +
        (fight.fullSize && fight.giantHP && turn % 2 === 0
          ? '巨人が狙われている。'
          : '防御で受け流せば反撃できる。') +
        '</b>'
      : '<span class="label">第' + turn + 'ターン　／　通常攻撃と防御で気合がたまる。</span>') +
    '</div>@options</section></div>';
  if (fight.pending != null) {
    const options = [
      ['たたかう<small>右腕で攻撃</small>', () => resolveTurn(fight.pending, 'strike')],
      ['防御<small>巨人の被害を軽減</small>', () => resolveTurn(fight.pending, 'guard')],
      ['かばう<small>管理人の前に立つ</small>', () => resolveTurn(fight.pending, 'cover')],
    ];
    return panel(
      scene,
      options,
      () => {
        fight.pending = null;
        drawBattle('管理人の行動を選び直そう。');
      },
      'battle m-party',
      3,
    );
  }
  const acts = [
    ['たたかう', '気合 ＋1'],
    ['全力パンチ', '気合 −3'],
    ['ぼうぎょ', '気合 ＋2'],
    ['牛乳を飲む', 'HP ＋30　残' + S.drinks],
    ['にげる', '戦闘を離脱'],
  ];
  const order = [4, 3, 0, 1, 2];
  const opts = order.map((i) => {
    const [a, b] = acts[i];
    return [
      a + '<small>' + b + '</small>',
      () => turnAction(i),
      (i === 1 && S.mp < 3) || (i === 3 && (!S.drinks || S.hp >= maxHP())) ? 'off' : '',
    ];
  });
  const choice = order.indexOf(pickIndex);
  panel(scene, opts, () => pick(0), 'battle', 5, opts[choice][2] ? 2 : choice);
}
function turnAction(i) {
  if (!fight) return;
  if (i === 4) {
    fight = null;
    save();
    closePanel();
    return;
  }
  if (fight.fullSize && fight.giantHP > 0) {
    fight.pending = i;
    return drawBattle(
      '巨人の手番　／　管理人は「' +
        ['たたかう', '全力パンチ', 'ぼうぎょ', '牛乳を飲む'][i] +
        '」。巨人の行動は？',
    );
  }
  resolveTurn(i, null);
}
function resolveTurn(i, action) {
  fight.pending = null;
  const { index, f, turn } = fight,
    charged = turn % 3 === 0,
    skill = residents[S.buddy]?.skill;
  if ((i === 1 && S.mp < 3) || (i === 3 && (!S.drinks || S.hp >= maxHP()))) return;
  let damage = 0,
    extra = '';
  const base = 10 + level() * 2;
  if (i === 0) {
    damage = base;
    S.mp++;
  }
  if (i === 1) {
    damage = base * 2 + 4;
    S.mp -= 3;
  }
  if (i === 2) {
    S.mp += 2;
    if (charged && (!action || (turn % 2 && action !== 'cover'))) {
      damage = base + 5;
      extra = '反撃！　';
    }
  }
  if (i === 3) {
    S.drinks--;
    S.hp = Math.min(maxHP(), S.hp + 30);
    extra = '牛乳で回復。';
  }
  if (skill === 1) damage += 8;
  if (skill === 3) S.mp += 2;
  S.mp = Math.min(S.mp, 6);
  if (action === 'strike') {
    damage += 12;
    extra += '巨人の右腕！　';
  }
  fight.hp -= damage;
  if (fight.hp <= 0) return victory(index);
  let taken = charged ? f.power * 2 + 4 : f.power;
  if (action && (turn % 2 === 0 || action === 'cover')) {
    if (action === 'guard') taken = Math.floor(taken / 4);
    fight.giantHP = Math.max(0, fight.giantHP - taken);
    extra += (action === 'cover' ? '巨人がかばった！' : '') + '巨人に' + taken + '。';
    taken = 0;
  }
  if (i === 2) taken = charged ? 0 : Math.floor(taken / 4);
  if (skill === 2) taken = Math.max(0, taken - 5);
  if (!fight.fullSize && S.mio.joined && !fight.rescued && S.hp <= taken) {
    fight.rescued = true;
    extra += '肩の巨人が右手で受け止めた！';
    taken = 0;
  }
  S.hp -= taken;
  if (S.hp <= 0) {
    fight = null;
    S.hp = maxHP();
    S.mp = 6;
    S.x = 727;
    S.y = 610;
    S.area = 0;
    refresh();
    return dialog(
      '気がつくと噴水の前だった',
      '住人に助けられた。HPと気合は全快。大技の予告が出たら「ぼうぎょ」で反撃しよう。',
      [
        ['もう一度挑む', () => go(index === 3 ? gates[5] : places[index])],
        ['戻る', closePanel],
      ],
    );
  }
  if (skill === 0) S.hp = Math.min(maxHP(), S.hp + 5);
  fight.turn++;
  drawBattle(
    extra +
      (damage ? '敵に' + damage + 'ダメージ。' : '') +
      (taken
        ? (charged ? f.move + '！　' : '') + 'あなたは' + taken + 'ダメージ受けた。'
        : action && (!(turn % 2) || action === 'cover')
          ? ''
          : '相手の攻撃を防いだ！'),
    damage,
    i === 2 ? 0 : i,
  );
}
function victory(index) {
  const f = foes[index],
    first = !S.wins[index],
    oldLevel = level(),
    buddy = S.buddy;
  const list = finishTarget(f.key),
    bond = buddy != null && !S.bonds[buddy];
  S.coins += 60;
  S.wins[index]++;
  fight = null;
  if (buddy != null) S.bonds[buddy]++;
  if (level() > oldLevel || index === 3) {
    S.hp = maxHP();
    S.mp = 6;
  }
  refresh();
  const opts = [];
  if (index === 3)
    opts.push([
      'ひなた湯へ',
      () => {
        closePanel();
        moveArea(6);
      },
      'primary',
    ]);
  if (list.length) opts.push([list[0].first + 'に報告する', () => follow(list[0].id), 'primary']);
  if (bond) opts.push([residents[buddy].first + 'と二人で過ごす', () => date(buddy)]);
  opts.push(['戻る', closePanel]);
  const msg =
    (first ? f.clue : '無事に追い払った。') +
    '<br><b>＋60円' +
    (first ? '　' + f.loot + 'を取り戻した！' : '') +
    (level() > oldLevel ? '　Lv.' + level() + ' に上がった！' : '') +
    '</b>' +
    (list.length ? '<br>報告できる相手　' + list.map((r) => r.first).join('、') : '') +
    (bond ? '<br>住人帳から' + residents[buddy].first + 'と二人で過ごせるようになった。' : '') +
    (index !== 3 && allKeys() && !S.wins[3] ? '<br>道具がそろった。南のひなた湯へ向かおう。' : '');
  dialog(index === 3 ? '第一話　ひなた湯、営業再開！' : f.name + 'に勝った！', msg, opts);
}
