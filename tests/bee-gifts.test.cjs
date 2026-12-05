const {test} = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const source = fs.readFileSync(path.join(__dirname, '..', 'model.js'), 'utf8');

function classroom() {
  let saved;
  const garden = vm.runInNewContext(source + ';Garden', {
    localStorage: {getItem: () => saved}
  });
  function reload(state) {
    saved = JSON.stringify(state);
    return garden.load();
  }
  return {garden, reload};
}

test('every first gift stays on after every possible second purchase and reload', () => {
  const {garden, reload} = classroom();
  for (const first of garden.gifts) {
    for (const second of garden.gifts) {
      if (first.id === second.id) continue;
      const state = garden.fresh();
      garden.addStudent(state, 'Test bee', 'Tiny', 'one');
      const bee = state.students[0];
      bee.points = first.cost + second.cost;
      assert.ok(garden.purchase(bee, first.id));
      assert.ok(garden.purchase(bee, second.id));
      const restored = reload(state).students[0];
      assert.ok(garden.isWorn(restored, first.id), first.id + ' followed by ' + second.id);
      assert.ok(garden.isWorn(restored, second.id));
      assert.equal(restored.points, 0);
      assert.deepEqual([...restored.gifts], [first.id, second.id]);
    }
  }
});

test('older purchases reappear, and only an explicit take-off hides an owned gift', () => {
  const {garden, reload} = classroom();
  const state = garden.fresh();
  state.students.push({id:'one', name:'Test bee', size:'Big', points:8, gifts:['bow','scarf'], wearing:'scarf'});
  const migrated = reload(state);
  const bee = migrated.students[0];
  assert.ok(garden.isWorn(bee, 'bow'));
  assert.ok(garden.isWorn(bee, 'scarf'));
  assert.ok(garden.setWorn(bee, 'scarf', false));
  assert.ok(garden.purchase(bee, 'crown'));
  const restored = reload(migrated).students[0];
  assert.ok(garden.isWorn(restored, 'bow'));
  assert.ok(garden.isWorn(restored, 'crown'));
  assert.equal(garden.isWorn(restored, 'scarf'), false);
  assert.ok(garden.setWorn(restored, 'scarf', true));
  assert.ok(garden.isWorn(restored, 'scarf'));
  assert.equal(restored.points, 0);
});
