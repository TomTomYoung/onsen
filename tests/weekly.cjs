// Pure simulation, no browser or external packages. Check the full week as
// continuous journeys (including doors), not just the daily destinations.
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const src = ['data', 'office', 'bathhouse', 'world', 'households', 'apartments', 'week', 'life', 'life-ui', 'field']
  .map((file) => fs.readFileSync(path.join(__dirname, '../js', file + '.js'), 'utf8')).join('\n');

function verify() {
  const week = 7 * 1440;
  assert.ok(ground(770, 535, 0) && !ground(770, 535, 0, true), 'legacy fountain edge');
  const stats = { days: 0, activities: 0, samples: 0, meetings: 0, trips: 0, transitions: 0 };
  const paths = new Set();
  const same = (a, b) => a.area === b.area && dist(a, b) < 0.001;
  function itinerary(id, start) {
    const rows = scheduleFor(id, start);
    const prior = scheduleFor(id, (start + week - 1440) % week).at(-1).dest;
    assert.equal(rows[0].at, 0);
    assert.equal(rows.at(-1).next, 1440);
    assert.equal(scheduleFor(id, start + week), rows);
    for (const [index, e] of rows.entries()) {
      const why = [id, weekday(start), fmt(e.at), e.label].join(' ');
      assert.equal(e.next, rows[index + 1]?.at ?? 1440, why);
      assert.ok(arrivalTime(e) < e.next, why);
      const before = rows[index - 1]?.dest ?? prior;
      let point = before, elapsed = 0;
      for (const { start: a, end: b, t, dt } of e.legs) {
        assert.equal(elapsed, t, why);
        elapsed += dt;
        if (point.area !== a.area) {
          const [exit, entry] = crossing(point.area, e.dest.area);
          assert.ok(same(point, exit) && same(a, entry), why);
          stats.transitions++;
        } else assert.ok(same(point, a), why);
        assert.equal(a.area, b.area, why);
        const count = Math.ceil(dist(a, b));
        for (let i = 0; i <= count; i++) {
          assert.ok(ground(a.x + (b.x - a.x) * i / count, a.y + (b.y - a.y) * i / count, a.area), why);
        }
        point = b;
      }
      assert.equal(elapsed, e.duration, why);
      assert.ok(same(point, e.dest), why);
      const current = lifeAt(id, start + arrivalTime(e));
      assert.equal(current.event, e, why);
      assert.equal(current.moving, false, why);
      if (e.gate) {
        assert.equal(current.area, null, why);
        assert.equal(current.away, true, why);
        assert.ok(same(lifeAt(id, start + e.next), e.dest), why);
        stats.trips++;
      } else {
        assert.ok(same(current, e.dest), why);
      }
      if (e.meeting) {
        const time = start + meetingTime(e, start);
        const a = lifeAt(id, time), b = lifeAt(e.partner, time);
        assert.ok(a.together && b.together && a.area === b.area, why);
        assert.ok(dist(a, b) >= 48 && dist(a, b) <= 120, why);
        assert.equal(b.event.partner, id, why);
        assert.equal(b.event.next, e.next, why);
        S.buddy = e.partner;
        assert.equal(lifeAt(e.partner, time).k, 'buddy', why);
        assert.equal(lifeAt(id, time).together, false, why);
        assert.ok(!lifeAt(id, time).label.includes(residents[e.partner].first), why);
        S.buddy = null;
        if (id < e.partner) stats.meetings++;
      }
      stats.activities++;
    }
    const midnightPos = lifeAt(id, start);
    assert.ok(same(midnightPos, prior), 'discontinuous at midnight ' + id);
    const signature = rows.map((e) => [e.at, e.place, e.label].join('/')).join('|');
    assert.ok(!paths.has(signature), 'duplicate day ' + id);
    paths.add(signature);
    stats.days++;
  }
  for (const r of residents) {
    let meetingCount = 0;
    const destinations = new Set();
    for (let date = 0; date < week; date += 1440) {
      itinerary(r.id, date);
      const rows = scheduleFor(r.id, date);
      meetingCount += rows.filter((e) => e.meeting).length;
      destinations.add(rows.map((e) => e.place).join('/'));
    }
    assert.ok(meetingCount && destinations.size >= 4, r.name);
  }
  assert.equal(stats.meetings, Object.keys(meetings).length);
  for (let t = 0; t < week; t++) {
    const seats = [];
    for (const { id } of residents) {
      const a = lifeAt(id, t);
      stats.samples++;
      if (a.away) continue;
      assert.ok(ground(a.x, a.y, a.area), 'floor ' + [id, t]);
      if (!a.moving) {
        const conflict = seats.some((b) =>
          a.area === b.area && Math.abs(a.x - b.x) < 48 && Math.abs(a.y - b.y) < 62);
        assert.ok(!conflict, 'shared seat ' + [id, t]);
        seats.push(a);
      }
    }
  }
  const fri = 4 * 1440, sat = fri + 1440;
  const at = nextReturn(29, fri + 1439);
  assert.ok(at > sat && lifeAt(29, at).area === flatArea(29));
  assert.equal(lifeAt(29, sat).moving, true);
  assert.equal(nextWake(29, fri + 1439), sat + 510);
  const sun = 6 * 1440;
  const before = scheduleFor(0, sun);
  S.mio.photo = true;
  const after = scheduleFor(0, sun);
  assert.ok(!before.some((e) => e.label.includes('家族写真')));
  const family = after.find((e) => e.label.includes('家族写真'));
  assert.equal(lifeAt(0, sun + arrivalTime(family)).k, 'living');
  assert.equal(scheduleFor(0, week), scheduleFor(0, 0));
  console.log(stats);
}
vm.runInNewContext(src + '\nconst S = { time: 0, buddy: null, mio: {} };\n(' + verify.toString() + ')()', { assert, console });
