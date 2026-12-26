'use strict';
// The office has its own street entrance on the ground floor of building 2.
// Both the story field and the daily-life field use the same doors and floor.
const Office = (() => {
  const area = 7,
    door = { x: 880, y: 318 },
    street = { x: door.x, y: 345 },
    exit = { x: 480, y: 460 },
    inside = { x: exit.x, y: 412 },
    phone = { x: 480, y: 254 },
    start = { x: phone.x, y: 351 };
  // Use the study at its native width. Keep the field and walking sprites at 1:1.
  const roomX = 224, roomY = 92, width = 512, height = 350;
  const sceneCrop = [roomX, roomY, width, height - 10];
  const minX = roomX + 24, maxX = roomX + width - 24;
  const minY = x => x > 350 && x < 586 ? 315 : 325;
  const maxY = x => Math.abs(x - exit.x) < 50 ? 452 : 413;
  const pass = (x, y) => x >= minX && x <= maxX && y >= minY(x) && y <= maxY(x);
  // Saves from the wider room may now be outside a wall or in the doorway.
  function fitToFloor(p) {
    p.x = Math.max(minX, Math.min(maxX, p.x));
    p.y = Math.max(minY(p.x), Math.min(maxY(p.x), p.y));
  }

  function canvas(w, h) {
    const a = document.createElement('canvas');
    a.width = w;
    a.height = h;
    return a;
  }
  // Paint only the office bay. The original common entry, stairs and apartments stay usable.
  function front() {
    const a = canvas(96, 104);
    const c = a.getContext('2d');
    c.scale(2, 2);
    MioArt.paint(c, ({ rect: r, text }) => {
      const ink = '#29263e';
      r(6, 7, 36, 34, ink);
      r(7, 9, 34, 31, '#e2c5a0');
      r(9, 10, 30, 30, '#57495a');
      for (const x of [10, 24]) {
        r(x, 11, 13, 28, '#95b5ac');
        r(x + 1, 12, 11, 18, ink);
        r(x + 2, 13, 9, 16, '#45627a');
        r(x + 2, 15, 9, 11, '#a1dbde');
        for (let i = 0; i < 6; i++) r(x + i + 3, 21 - i, 2, 2, '#e8fbf2');
        r(x + 2, 32, 9, 6, '#597e84');
        r(x + 6, 12, 1, 18, '#483e50');
        r(x + 1, 21, 11, 1, '#483e50');
      }
      r(21, 25, 5, 5, ink);
      r(22, 26, 3, 2, '#ffcb5c');
      for (let j = 0; j < 3; j++) {
        r(5 - j * 2, 40 + j * 4, 38 + j * 4, 4, ink);
        r(6 - j * 2, 40 + j * 4, 36 + j * 4, 3, '#c39582');
        r(6 - j * 2, 40 + j * 4, 36 + j * 4, 2, '#fff1ce');
      }
      r(0, 0, 48, 13, ink);
      r(1, 1, 46, 11, '#f7e0a5');
      r(2, 2, 44, 9, '#206259');
      text('管理室', 24, 9.5, 8, '#fff6be');
    });
    return a;
  }
  const left = door.x - 48, top = door.y - 100;

  const onDoor = (x, y) => Math.abs(x - door.x) < 48 && y >= top && y <= door.y + 10;
  // The player can tap the marker or its caption, as well as the object itself.
  function onLabel(id, x, y) {
    if (id === 'phone') return Math.abs(x - phone.x) < 44 && y >= phone.y - 132 && y <= phone.y - 36;
    if (id === 'exit') return x >= exit.x - 84 && x <= exit.x + 204 && y >= exit.y - 60 && y <= exit.y + 36;
    return false;
  }
  let room;
  function build() {
    if (room) return room;
    const a = canvas(960, 536),
      c = a.getContext('2d');
    c.imageSmoothingEnabled = false;
    c.fillStyle = '#1c1b30';
    c.fillRect(0, 0, a.width, a.height);
    // Use the study's window and bookshelves with the phone from the foyer.
    c.save();
    c.translate(roomX, roomY);
    c.scale(width / 512, height / 400);
    c.drawImage(art.atelier, 512, 0, 512, 400, 0, 0, 512, 400);
    // Extend the lamplight and tabletop across the original typewriter.
    c.drawImage(art.atelier, 736, 116, 78, 7, 224, 121, 78, 35);
    c.drawImage(art.atelier, 812, 156, 3, 36, 224, 156, 78, 36);
    c.translate(256, 170);
    c.scale(0.56, 0.64);
    c.beginPath();
    const outline = [[-28, -10], [-24, -16], [-21, -16], [-19, -21], [-8, -23],
      [15, -23], [22, -21], [29, -15], [29, -6], [25, -2], [25, 23], [-15, 23],
      [-15, 32], [-26, 43], [-33, 39], [-27, 32], [-27, 20], [-33, 13]];
    for (const [x, y] of outline) c.lineTo(x, y);
    c.closePath();
    c.clip();
    c.drawImage(art.foyers, -130, -116);
    c.restore();
    c.fillStyle = '#462633';
    c.fillRect(roomX, 435, width, 29);
    c.fillStyle = '#ad643a';
    c.fillRect(roomX, 436, width, 4);
    c.fillStyle = '#ffca7c';
    c.fillRect(roomX + 2, 436, width - 4, 2);
    c.drawImage(art.rooms, 513, 542, 218, 88, 400, 396, 160, 68);
    room = a;
    return a;
  }
  return { area, door, street, exit, inside, phone, start, pass, fitToFloor, sceneCrop, front, left, top, onDoor, onLabel, build };
})();
