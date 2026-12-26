// Click the visible title choice after a reload or a legacy save import.
const assert = require('node:assert/strict');
exports.resumeSave = async function resumeSave(page) {
  const title = page.locator('#restart');
  await title.waitFor({state: 'visible'});
  const choices = title.locator('button');
  assert.match(await choices.first().innerText(), /つづきから/);
  assert.match(await choices.last().innerText(), /最初から/);
  await choices.first().click();
  await title.waitFor({state:'hidden'});
};
