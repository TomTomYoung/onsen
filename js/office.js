'use strict';
// The office has its own street entrance on the ground floor of building 2.
// Both the story field and the daily-life field use the same doors and floor.
const Office = (() => {
  const area = 7,
    door = { x: 880, y: 318 },
    street = { x: door.x, y: 345 },
    exit = { x: 480, y: 448 },
    inside = { x: exit.x, y: 400 },
    phone = { x: 480, y: 249 },
    start = { x: phone.x, y: 337 };

  // office.webp is a complete 512 × 342 room. Coordinates refer to the feet.
  const roomX = 224, roomY = 112;
  const minX = roomX + 24, maxX = roomX + 488;
  // The desk projects into the room, leaving a passage on either side.
  const minY = x => x > 388 && x < 564 ? 306 : 250;
  const maxY = x => Math.abs(x - exit.x) < 22 ? 452 : 430;
  const pass = (x, y) => x >= minX && x <= maxX && y >= minY(x) && y <= maxY(x);
  // A save from the wider room can fall outside a wall. Only clamp where necessary.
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
    FieldArt.prop(c, 11, 48, 104, 96, 104, -1);
    FieldArt.plate(c, 48, 1, '管理室', '#265244', 15, 74);
    return a;
  }
  const left = door.x - 48, top = door.y - 100;

  const onDoor = (x, y) => Math.abs(x - door.x) < 48 && y >= top && y <= door.y + 10;
  // The player can tap the marker or caption as well as the prop.
  function onLabel(id, x, y) {
    if (id === 'phone') return Math.abs(x - phone.x) < 44 && y >= phone.y - 110 && y <= phone.y - 36;
    if (id === 'exit') return x >= exit.x - 44 && x <= exit.x + 146 && y >= exit.y - 50 && y <= exit.y + 26;
    return false;
  }
  let room;
  function build() {
    if (room) return room;
    room = canvas(960, 536);
    const c = room.getContext('2d');
    const shade = c.createRadialGradient(480, 280, 110, 480, 280, 510);
    shade.addColorStop(0, '#352f42');
    shade.addColorStop(1, '#121324');
    c.fillStyle = shade;
    c.fillRect(0, 0, room.width, room.height);
    c.shadowColor = '#080417aa';
    c.shadowBlur = 18;
    c.shadowOffsetY = 6;
    c.drawImage(art.office, roomX, roomY);
    return room;
  }
  return { area, door, street, exit, inside, phone, start, pass, fitToFloor, front, left, top, onDoor, onLabel, build };
})();
