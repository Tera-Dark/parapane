import test from 'node:test';
import assert from 'node:assert/strict';
import { resolveAspectSpec, type SavedCardRecord, type VaultAssetRecord } from '../types/card';
import { createBlankCardProject, serializeProject } from './projectSerializer';
import {
  estimateDataUrlBytes,
  filterSavedCards,
  filterVaultAssets,
  formatBytes,
  loadAutoDraftRecord,
  parseWorkspaceBackup,
  saveAutoDraftRecord,
  serializeWorkspaceBackup,
  WORKSPACE_BACKUP_SCHEMA,
} from './resourceStore';

function makeSavedCard(id: string, name: string, updatedAt: string, tag = 'ED.01'): SavedCardRecord {
  const project = createBlankCardProject('zh');
  project.copy.title = name;
  project.copy.tag = tag;
  return {
    id,
    name,
    createdAt: updatedAt,
    updatedAt,
    thumbnailUrl: null,
    project: serializeProject(project, new Date(updatedAt)),
  };
}

function makeAsset(
  id: string,
  name: string,
  category: VaultAssetRecord['category'],
  createdAt: string
): VaultAssetRecord {
  return {
    id,
    name,
    category,
    mimeType: category === 'svg' ? 'image/svg+xml' : 'image/png',
    dataUrl: 'data:image/png;base64,iVBORw0KGgo=',
    sizeBytes: 2048,
    createdAt,
  };
}

test('resolveAspectSpec resolves presets and clamps custom millimeter card dimensions accurately', () => {
  const preset = resolveAspectSpec({ aspectRatio: '64:100' });
  assert.equal(preset.mmLabel, '64 × 100 mm');
  assert.equal(preset.viewBoxW, 320);
  assert.equal(preset.viewBoxH, 500);

  const customSquare = resolveAspectSpec({
    aspectRatio: 'custom',
    customWidthMm: 80,
    customHeightMm: 100,
  });
  assert.equal(customSquare.mmLabel, '80 × 100 mm');
  assert.equal(customSquare.widthRatio, 80);
  assert.equal(customSquare.heightRatio, 100);
  assert.equal(Math.round((customSquare.viewBoxW / customSquare.viewBoxH) * 100), 80);

  const clamped = resolveAspectSpec({
    aspectRatio: 'custom',
    customWidthMm: 10,
    customHeightMm: 999,
  });
  assert.equal(clamped.widthRatio, 40);
  assert.equal(clamped.heightRatio, 180);
});

test('filterSavedCards sorts by updatedAt descending and searches across name, title, and tag', () => {
  const cards = [
    makeSavedCard('c1', '大肥鱼', '2026-12-01T10:00:00.000Z', 'WHALE-01'),
    makeSavedCard('c2', '浮光樱落', '2026-12-05T10:00:00.000Z', 'SAKURA-02'),
    makeSavedCard('c3', '星轨天文', '2026-12-03T10:00:00.000Z', 'ASTRO-03'),
  ];

  const all = filterSavedCards(cards, '');
  assert.deepEqual(
    all.map((c) => c.id),
    ['c2', 'c3', 'c1']
  );

  const byTag = filterSavedCards(cards, 'astro');
  assert.deepEqual(
    byTag.map((c) => c.id),
    ['c3']
  );
});

test('filterVaultAssets filters by layer category and query string', () => {
  const assets = [
    makeAsset('a1', 'whale-tail.png', 'l2', '2026-12-01T00:00:00Z'),
    makeAsset('a2', 'hero-cutout.png', 'l3', '2026-12-02T00:00:00Z'),
    makeAsset('a3', 'tarot-frame.svg', 'svg', '2026-12-03T00:00:00Z'),
  ];

  assert.equal(filterVaultAssets(assets, 'all', '').length, 3);
  assert.deepEqual(
    filterVaultAssets(assets, 'svg', '').map((a) => a.id),
    ['a3']
  );
  assert.deepEqual(
    filterVaultAssets(assets, 'all', 'whale').map((a) => a.id),
    ['a1']
  );
});

test('serializeWorkspaceBackup and parseWorkspaceBackup round-trip full workspace and accept single card JSON', () => {
  const cards = [makeSavedCard('c1', 'Card One', '2026-12-10T00:00:00.000Z')];
  const assets = [makeAsset('a1', 'sparkle.png', 'l4', '2026-12-10T00:00:00.000Z')];
  const backup = serializeWorkspaceBackup(cards, assets, new Date('2026-12-10T00:00:00.000Z'));
  assert.equal(backup.schema, WORKSPACE_BACKUP_SCHEMA);

  const parsed = parseWorkspaceBackup(JSON.stringify(backup));
  assert.equal(parsed.ok, true);
  if (parsed.ok) {
    assert.equal(parsed.cards.length, 1);
    assert.equal(parsed.assets.length, 1);
    assert.equal(parsed.cards[0].name, 'Card One');
    assert.equal(parsed.assets[0].name, 'sparkle.png');
  }

  // Also seamlessly imports a single .parapane.json project file into the library
  const singleProjectJson = JSON.stringify(cards[0].project);
  const parsedSingle = parseWorkspaceBackup(singleProjectJson);
  assert.equal(parsedSingle.ok, true);
  if (parsedSingle.ok) {
    assert.equal(parsedSingle.cards.length, 1);
    assert.equal(parsedSingle.assets.length, 0);
  }

  assert.equal(parseWorkspaceBackup('{bad').ok, false);
  assert.equal(parseWorkspaceBackup(JSON.stringify({ schema: 'unknown.v9' })).ok, false);
});

test('formatBytes and estimateDataUrlBytes format asset storage sizes accurately', () => {
  assert.equal(formatBytes(0), '0 B');
  assert.equal(formatBytes(512), '512 B');
  assert.equal(formatBytes(2048), '2.0 KB');
  assert.equal(formatBytes(1024 * 1024 * 1.5), '1.50 MB');
  assert.ok(estimateDataUrlBytes('data:image/png;base64,AAAAAAAA') === 6);
});

test('saveAutoDraftRecord and loadAutoDraftRecord round-trip full project state', async () => {
  const blank = createBlankCardProject('en');
  blank.copy.title = 'Draft Persist Test';
  blank.layers.l3.sourceUrl = 'data:image/png;base64,TEST';
  const file = serializeProject(blank);
  await saveAutoDraftRecord(file);
  const loaded = await loadAutoDraftRecord();
  assert.ok(loaded);
  assert.equal(loaded?.copy.title, 'Draft Persist Test');
  assert.equal(loaded?.layers.l3.sourceUrl, 'data:image/png;base64,TEST');
});
