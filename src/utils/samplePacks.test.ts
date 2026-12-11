import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';

const ROOT_DIR = process.cwd();
const PHOTO_25D_DIR = path.join(ROOT_DIR, 'public', 'photo-25d');
const SAMPLE_PACKS_SRC = fs.readFileSync(path.join(ROOT_DIR, 'src', 'utils', 'samplePacks.ts'), 'utf8');

const EXPECTED_PHOTO_25D_SLUGS = [
  'snow-fireworks-25d',
  'twilight-glance-25d',
  'blinds-afternoon-25d',
  'cosplay-rooftop-25d',
] as const;

test('public/photo-25d contains only the 4 approved photo-2.5D sets and zero private pergola assets', () => {
  assert.ok(fs.existsSync(PHOTO_25D_DIR), 'public/photo-25d directory should exist');
  const entries = fs.readdirSync(PHOTO_25D_DIR).sort();
  assert.deepEqual(entries, [...EXPECTED_PHOTO_25D_SLUGS].sort());

  for (const slug of EXPECTED_PHOTO_25D_SLUGS) {
    assert.ok(!slug.includes('pergola'));
    const packDir = path.join(PHOTO_25D_DIR, slug);
    const files = fs.readdirSync(packDir).sort();
    assert.deepEqual(files, ['l1.webp', 'l2.webp', 'l3.webp', 'l4.webp']);
    for (const file of files) {
      assert.ok(fs.statSync(path.join(packDir, file)).size > 1024, `${slug}/${file} should be non-empty`);
    }
  }
});

test('samplePacks registers all 4 photo-2.5D packs with BASE_URL resolution and zero private references', () => {
  for (const slug of EXPECTED_PHOTO_25D_SLUGS) {
    assert.ok(SAMPLE_PACKS_SRC.includes(`id: '${slug}'`), `Missing sample pack ${slug}`);
    assert.ok(SAMPLE_PACKS_SRC.includes(`'${slug}'`), `Missing preset dispatch for ${slug}`);
  }
  assert.ok(SAMPLE_PACKS_SRC.includes('PUBLIC_PHOTO_25D_PACKS'));
  assert.ok(SAMPLE_PACKS_SRC.includes('STUDIO_SAMPLE_PACKS'));
  assert.ok(SAMPLE_PACKS_SRC.includes('BASE_URL'));
  assert.ok(SAMPLE_PACKS_SRC.includes('recommendedPureMode: true'));
  assert.equal(/pergola/i.test(SAMPLE_PACKS_SRC), false, 'samplePacks.ts must never reference pergola');
  assert.equal(/local-library/i.test(SAMPLE_PACKS_SRC), false, 'samplePacks.ts must never reference local-library');
});
