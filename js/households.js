'use strict';
// Household IDs match the resident roster and existing save slots.
const households = GameStory.settings.books.map(({home},id)=>({...home,id}));
const hobbies = [
  '裁縫室',
  '書斎',
  '音楽室',
  'アトリエ',
  '温室',
  '星見部屋',
  '修理工房',
  'お菓子工房',
  '手芸室',
  '写真室',
  '運動室',
  '和室',
];
const roomNames = {
  bed: '寝室',
  table: '居間',
  stove: '台所',
  sink: '台所',
  laundry: '洗面所',
  tub: '浴室',
  entry: '玄関',
};
const isFlat = (a) => a >= 10 && a < 40;
const blockFor = (a) => (isFlat(a) ? residents[a - 10].block : a === Bathhouse.menArea ? 6 : a);
const address = (id) => residents[id].block + '号棟 ' + residents[id].room + '号室';
const flatArea = (id) => id + 10;
const pad = (n) => String(n).padStart(2, '0');
const fmt = (t) => pad(Math.floor(t / 60) % 24) + ':' + pad(Math.floor(t) % 60);
const minutes = (hhmm) => Math.floor(hhmm / 100) * 60 + (hhmm % 100);
const midnight = (t) => Math.floor(t / 1440) * 1440;

// Dialogue at the workbench. The same personal objects can be examined after she leaves.
const workLines = households.map(home=>home.workLine);
