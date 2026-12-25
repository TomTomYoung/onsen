'use strict';
// The office has its own street entrance on the ground floor of building 2.
// Both the story field and the daily-life field use the same doors and floor.
const Office = (() => {
  const area = 7,
    door = { x: 880, y: 318 },
    street = { x: door.x, y: 345 },
    exit = { x: 480, y: 490 },
    inside = { x: exit.x, y: 442 },
    phone = { x: 480, y: 254 },
    start = { x: phone.x, y: 351 };
  const pass = (x, y) =>
    x >= 160 && x <= 800 && y >= 337 && y <= 482 &&
    (y >= 349 || (x > 297 && x < 626)) &&
    (y < 464 || (x > 409 && x < 551));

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
      text('管理人室', 24, 9.5, 8, '#fff6be');
    });
    return a;
  }
  const left = door.x - 48, top = door.y - 100;

  const onDoor = (x, y) => Math.abs(x - door.x) < 48 && y >= top && y <= door.y + 10;
  // The player can tap the marker or its caption, as well as the object itself.
  function onLabel(id, x, y) {
    if (id === 'phone') return Math.abs(x - phone.x) < 44 && y >= phone.y - 132 && y <= phone.y - 36;
    if (id === 'exit') return x >= exit.x - 110 && x <= exit.x + 208 && y >= exit.y - 60 && y <= exit.y + 44;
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
    c.translate(128, 32);
    c.scale(1.375, 1.2);
    c.drawImage(art.atelier, 512, 0, 512, 400, 0, 0, 512, 400);
    // Patch the wall and desk behind the receiver with matching strips.
    for (let x = 224; x <= 292; x += 4) {
      c.drawImage(art.atelier, 732, 119, 4, 42, x, 119, 4, 42);
      c.drawImage(art.atelier, 734, 161, 4, 31, x, 161, 4, 31);
    }
    c.translate(256, 164);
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
    c.fillRect(128, 502, 704, 34);
    c.fillStyle = '#ad643a';
    c.fillRect(128, 503, 704, 5);
    c.fillStyle = '#ffca7c';
    c.fillRect(130, 503, 700, 2);
    c.drawImage(art.rooms, 513, 542, 218, 88, 371, 448, 218, 88);
    room = a;
    return a;
  }
  return { area, door, street, exit, inside, phone, start, pass, front, left, top, onDoor, onLabel, build };
})();
