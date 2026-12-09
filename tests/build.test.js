import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, mkdir, copyFile, writeFile, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { execFileSync } from 'node:child_process';

test('build tracks pending and published entries without publishing incomplete templates', async () => {
  const dir = await mkdtemp(join(tmpdir(), 'physio-build-'));
  try {
    await mkdir(join(dir, 'scripts'));
    await mkdir(join(dir, 'templates'));
    await mkdir(join(dir, 'images', 'flat'), { recursive: true });
    await copyFile(new URL('../scripts/build.mjs', import.meta.url), join(dir, 'scripts/build.mjs'));
    const template = number => {
      const frames = [1, 2, 3].map(n => `images/flat/test-${number}-0${n}.webp`);
      return {
        id: `test-${number}`, number, name_fr: `Exercice ${number}`, name_en: 'Exercise',
        category: 'strength', body_part: 'shoulders', equipment: '',
        primary_muscles: ['deltoid'], instructions_en: ['Move gently.'], instructions_fr: [],
        images: { flat: { main: frames[0], frames } }, prompt: 'Prompt'
      };
    };
    const incomplete = template(1);
    incomplete.instructions_en = [];
    for (const t of [incomplete, template(2), template(3)]) {
      await writeFile(join(dir, 'templates', `${String(t.number).padStart(3, '0')}-${t.id}.json`), JSON.stringify(t));
      const frames = t.number === 3 ? t.images.flat.frames.slice(0, 2) : t.images.flat.frames;
      for (const frame of frames) await writeFile(join(dir, frame), 'image');
    }
    execFileSync(process.execPath, [join(dir, 'scripts/build.mjs')]);
    const catalogue = JSON.parse(await readFile(join(dir, 'catalogue.json')));
    const published = JSON.parse(await readFile(join(dir, 'exercises.json')));
    assert.deepEqual(catalogue.map(e => [e.image_created, e.text_complete, e.published]), [
      [true, false, false], [true, true, true], [false, true, false]
    ]);
    assert.equal(published.count, 1);
    assert.equal(published.exercises[0].id, 'test-2');
    assert.equal(published.exercises[0].prompt, undefined);
    assert.deepEqual(published.exercises[0].images.flat.frames, [
      'images/flat/test-2-01.webp', 'images/flat/test-2-02.webp', 'images/flat/test-2-03.webp'
    ]);
    assert.equal(published.exercises[0].images.flat.main, 'images/flat/test-2-01.webp');
    assert.match(await readFile(join(dir, 'PROGRESS.md'), 'utf8'), /Images créées \| 2\/3/);
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
});
