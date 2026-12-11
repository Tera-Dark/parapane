import assert from 'node:assert/strict';
import test from 'node:test';
import { mountParaPaneAgentBridge, type ParaPaneAgentBridge } from './agentBridge.ts';
import { createBlankCardProject } from './projectSerializer.ts';

test('mountParaPaneAgentBridge mounts on global window and cleans up only its own instance', () => {
  const originalWindow = (globalThis as { window?: unknown }).window;
  const mockWindow: { __PARAPANE__?: ParaPaneAgentBridge } = {};
  (globalThis as { window?: unknown }).window = mockWindow;

  try {
    const bridgeA: ParaPaneAgentBridge = {
      version: '1.0.0',
      getState: () => createBlankCardProject('zh'),
      setLayerImage: () => {},
      setCopy: () => {},
      setCraft: () => {},
      setCustomSvg: () => {},
      applySplitPlanMeta: () => {},
      loadProjectJson: () => ({ ok: true }),
    };
    const bridgeB: ParaPaneAgentBridge = { ...bridgeA };

    const unmountA = mountParaPaneAgentBridge(bridgeA);
    assert.equal(mockWindow.__PARAPANE__, bridgeA);

    const unmountB = mountParaPaneAgentBridge(bridgeB);
    assert.equal(mockWindow.__PARAPANE__, bridgeB);

    // Calling stale unmountA must not erase bridgeB
    unmountA();
    assert.equal(mockWindow.__PARAPANE__, bridgeB);

    unmountB();
    assert.equal(mockWindow.__PARAPANE__, undefined);
  } finally {
    if (originalWindow === undefined) {
      delete (globalThis as { window?: unknown }).window;
    } else {
      (globalThis as { window?: unknown }).window = originalWindow;
    }
  }
});
