import assert from 'node:assert/strict';
import test from 'node:test';
import { crc32, createZipArchive } from './zipBuilder.ts';

test('crc32 matches standard IEEE 802.3 test vector', () => {
  const bytes = new TextEncoder().encode('123456789');
  assert.equal(crc32(bytes), 0xcbf43926);
});

test('createZipArchive writes valid local headers, UTF-8 names, central directory, and EOCD', () => {
  const enc = new TextEncoder();
  const zip = createZipArchive(
    [
      { name: 'project.json', data: enc.encode('{"title":"ParaPane"}') },
      { name: 'assets/说明.txt', data: enc.encode('4D Wallpaper') },
    ],
    new Date('2026-12-11T12:00:00Z')
  );

  const view = new DataView(zip.buffer);
  // First local header signature PK\x03\x04
  assert.equal(view.getUint32(0, true), 0x04034b50);
  // UTF-8 flag bit 11 (0x0800)
  assert.equal(view.getUint16(6, true), 0x0800);

  // EOCD at end of archive (last 22 bytes)
  const eocdOffset = zip.length - 22;
  assert.equal(view.getUint32(eocdOffset, true), 0x06054b50);
  assert.equal(view.getUint16(eocdOffset + 8, true), 2);
  assert.equal(view.getUint16(eocdOffset + 10, true), 2);

  // Central directory starts at recorded offset with PK\x01\x02
  const cdOffset = view.getUint32(eocdOffset + 16, true);
  assert.equal(view.getUint32(cdOffset, true), 0x02014b50);
});
