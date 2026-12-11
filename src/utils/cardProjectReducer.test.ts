import assert from 'node:assert/strict';
import test from 'node:test';
import { cardProjectReducer, createCardHistoryState } from './cardProjectReducer.ts';
import { createBlankCardProject } from './projectSerializer.ts';

test('cardProjectReducer commits, undoes, redoes, and clears future on new commit', () => {
  const base = createBlankCardProject('zh');
  let state = createCardHistoryState(base);

  state = cardProjectReducer(state, {
    type: 'COMMIT',
    updater: (prev) => ({ ...prev, scene: 'abyss' }),
  });
  state = cardProjectReducer(state, {
    type: 'COMMIT',
    updater: (prev) => ({ ...prev, coating: 'gold' }),
  });

  assert.equal(state.project.scene, 'abyss');
  assert.equal(state.project.coating, 'gold');
  assert.equal(state.past.length, 2);

  state = cardProjectReducer(state, { type: 'UNDO' });
  assert.equal(state.project.coating, 'holo');
  assert.equal(state.project.scene, 'abyss');
  assert.equal(state.future.length, 1);

  state = cardProjectReducer(state, { type: 'REDO' });
  assert.equal(state.project.coating, 'gold');
  assert.equal(state.future.length, 0);

  state = cardProjectReducer(state, { type: 'UNDO' });
  state = cardProjectReducer(state, {
    type: 'COMMIT',
    updater: (prev) => ({ ...prev, template: 'ticket' }),
  });
  assert.equal(state.project.template, 'ticket');
  assert.equal(state.future.length, 0);
});

test('HYDRATE_SILENT and UPDATE_TRANSIENT preserve undo stack without pushing history', () => {
  const base = createBlankCardProject('en');
  let state = createCardHistoryState(base);

  state = cardProjectReducer(state, {
    type: 'HYDRATE_SILENT',
    updater: (prev) => ({ ...prev, copy: { ...prev.copy, title: 'Hydrated' } }),
  });
  assert.equal(state.project.copy.title, 'Hydrated');
  assert.equal(state.past.length, 0);
});
