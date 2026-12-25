const assert = require('node:assert/strict');

// Run after a full playthrough in the test's temporary browser profile.
module.exports = async function checkReset(page, key, title) {
  const save = () => page.evaluate(key => JSON.parse(localStorage.getItem(key)), key);
  const button = name => page.getByRole('button', {name, exact:true});
  const before = await save();
  const otherKey = key === 'meridian.glass-sea.v1' ? 'meridian.the-last-light.v1' : 'meridian.glass-sea.v1';
  await page.evaluate(key => localStorage.setItem(key, 'other save'), otherKey);

  for (const menu of ['settings','map']) {
    await page.locator(`[data-do="${menu}"]`).tap();
    const reset = button('Reset progress');
    assert(await reset.evaluate(el => el.getBoundingClientRect().bottom <=
      document.querySelector('#content').getBoundingClientRect().bottom + 1), menu+' requires scrolling to find reset');
    const start = await reset.boundingBox();
    await reset.tap();
    const confirm = await button('Reset and restart').boundingBox();
    assert(start.y + start.height <= confirm.y, 'A double tap on reset could also confirm it');
    assert.equal(await page.locator('#sheetTitle').textContent(), 'Reset progress?');
    assert.equal(await page.locator('#content strong').textContent(), title);
    assert(await button('Keep my progress').evaluate(el => el === document.activeElement));
    assert.deepEqual(await save(), before);
    if (menu === 'settings') {
      await button('Keep my progress').tap();
      assert.deepEqual(await save(), before);
    }
  }

  await button('Reset and restart').tap();
  await page.waitForSelector('#opening:not([hidden])');
  await page.reload();
  await page.locator('[data-do=skip]').tap();
  const after = await save();
  assert.deepEqual(after.solved ?? after.done, []);
  for (const field of ['found','used','seen']) assert.deepEqual(after[field], []);
  for (const field of ['drafts','hints','plans']) if (field in before) assert.deepEqual(after[field], {});
  assert.equal(after.motion, before.motion);
  assert.equal(after.labels, before.labels);
  assert.equal(await page.evaluate(key => localStorage.getItem(key), otherKey), 'other save');
};
