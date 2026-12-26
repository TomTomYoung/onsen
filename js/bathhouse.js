'use strict';
// Field coordinates refer to the actor's feet. The lobby is always one screen.
// Each atlas is split horizontally into two complete, independent rooms.
const Bathhouse = (() => {
  const doors = [
    { id: 'blue', map: 'bath', label: '男湯', step: 'tap', x: 297, y: 190 },
    { id: 'red', map: 'women', label: '女湯', step: 'scream', x: 650, y: 190 },
  ];
  const menArea = 8, footbath = { x: 152, y: 327 };
  const arrival = (map) => map === 'hut' ? [620, 542] : [624, 551];
  const tap = (map) => map === 'hut' ? [610, 454] : [624, 245];
  const besideTap = (map) => map === 'hut' ? [610, 510] : [520, 235];
  const onCurtain = (door, x, y) => Math.abs(x - door.x) <= 59 && y >= 61 && y <= door.y + 15;
  const exitSign = (door, scroll) => ({ x: door.x + (door.y - scroll > 530 ? 254 : 152), y: Math.min(door.y, scroll + 506) });
  function onExit(door, x, y, scroll) {
    const sign = exitSign(door, scroll);
    return (Math.abs(x - sign.x) <= 50 && y >= sign.y - 65 && y <= sign.y + 18) ||
      (Math.abs(x - door.x) <= 86 && y >= door.y - 35);
  }
  function lobbyFloor(x, y, open = false) {
    if (y > 511 || x < 115 || x > 845) return false;
    if (open && x < 204 && y >= 274 && y < 373) return false;
    if (y < 225) return y >= 184 && doors.some((door) => Math.abs(x - door.x) <= 45);
    return y < 466 || Math.abs(x - 480) < 36;
  }
  const inPool = (x, y) => ((x - 610) / 241) ** 2 + ((y - 369) / 135) ** 2 <= 1;
  function floor(map, x, y) {
    if (map === 'hut') {
      if (x < 143 || x > 1104 || y < 269 || y > 596) return false;
      if (y < 303 && (x < 296 || x > 955)) return false;
      if (y >= 543 && Math.abs(x - 622) > 47) return false;
      return !inPool(x, y);
    }
    if (y < 230 || y > 609 || (y > 579 && Math.abs(x - 624) > 85)) return false;
    // The rows of wash stools and the decorative plants are on opposite sides.
    const side = map === 'women' ? 1248 - x : x;
    if (side < 218 - (y - 230) * 0.18 || side > 1146 + (y - 230) * 0.19) return false;
    if (y < 249 && side < 370) return false;
    if (Math.abs(x - 624) < 54 && y < 288) return false;
    return ((x - 622) / 284) ** 2 + ((y - 382) / 150) ** 2 > 1;
  }

  function lobby(c, open) {
    c.drawImage(art.bandai, 0, 0, 1254, 626, 0, 46, 960, 490);
    for (const d of doors) {
      c.fillStyle = '#351e21';
      c.fillRect(d.x - 43, 62, 86, 33);
      c.fillStyle = '#f7c574';
      c.fillRect(d.x - 41, 64, 82, 29);
      c.fillStyle = d.id === 'blue' ? '#20294b' : '#892b2a';
      c.fillRect(d.x - 39, 66, 78, 25);
      c.font = '20px Dot, sans-serif';
      c.textAlign = 'center';
      c.fillStyle = '#fff3cb';
      c.fillText(d.label, d.x, 86);
    }
    if (!open) return;
    // The communal footbath runs alongside the left bench, clear of both doors.
    c.save();
    c.translate(footbath.x, footbath.y);
    for (const [dx, dy, w, h, color] of [
      [-43, -45, 90, 85, '#3e2221'], [-41, -43, 86, 81, '#814229'],
      [-42, -44, 88, 72, '#ad5d2b'], [-42, -44, 88, 70, '#ecb35f'],
      [-41, -43, 86, 2, '#ffe7aa'], [-35, -37, 74, 56, '#5e3223'],
    ]) {
      c.fillStyle = color;
      c.fillRect(dx, dy, w, h);
    }
    c.drawImage(art.bandai, 548, 955, 151, 73, -32, -34, 68, 50);
    c.fillStyle = '#512621';
    for (let dx = -34; dx < 46; dx += 10) c.fillRect(dx, 29, 2, 9);
    c.restore();
  }
  function fillTub(c) {
    // Use the spring's reflections only inside the inner rim. Keep the rear spout.
    c.save();
    c.beginPath();
    c.ellipse(621, 377, 226, 104, 0, 0, 2 * Math.PI);
    c.clip();
    c.drawImage(art.bandai, 451, 900, 318, 146, 395, 273, 452, 208);
    c.restore();
    c.drawImage(art.bandai, 611, 860, 25, 59, 608, 254, 31, 74);
  }
  function build(map, open = false) {
    const canvas = document.createElement('canvas');
    canvas.width = map === 'bandai' ? 960 : 1248;
    canvas.height = map === 'bandai' ? 536 : 630;
    const c = canvas.getContext('2d');
    c.fillStyle = '#211b27';
    c.fillRect(0, 0, canvas.width, canvas.height);
    if (map === 'bandai') lobby(c, open);
    else {
      const src = map === 'hut' ? art.bandai : art.baths;
      c.drawImage(src, 0, map === 'bath' ? 0 : 628, 1254, 626, 0, 0, 1248, 630);
      if (open && map === 'bath') fillTub(c);
    }
    return canvas;
  }
  return { doors, menArea, footbath, arrival, tap, besideTap, onCurtain, exitSign, onExit, lobbyFloor, inPool, floor, build };
})();
