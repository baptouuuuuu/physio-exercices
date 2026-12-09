// Construit exercises.json, catalogue.json et PROGRESS.md à partir de templates/*.json.
// Usage : node scripts/build.mjs
import { readdir, readFile, writeFile, access } from 'node:fs/promises';

const root = new URL('../', import.meta.url);
const exists = path => access(new URL(path, root)).then(() => true, () => false);
const files = (await readdir(new URL('templates/', root))).filter(f => /^\d{3}-.+\.json$/.test(f)).sort();

const rows = [];
const ids = new Set();
for (const file of files) {
  const t = JSON.parse(await readFile(new URL(`templates/${file}`, root), 'utf8'));
  const expected = `${String(t.number).padStart(3, '0')}-${t.id}.json`;
  if (!/^[a-z0-9][a-z0-9-]*$/.test(t.id) || file !== expected) throw new Error(`${file} : nom de fichier ou id invalide (attendu ${expected}).`);
  if (ids.has(t.id)) throw new Error(`${file} : id en double.`);
  ids.add(t.id);
  const frames = t.images?.flat?.frames;
  const expectedFrames = [1, 2, 3].map(n => `images/flat/${t.id}-0${n}.webp`);
  if (!Array.isArray(frames) || JSON.stringify(frames) !== JSON.stringify(expectedFrames)) {
    throw new Error(`${file} : images.flat.frames doit contenir les trois fichiers ${expectedFrames.join(', ')}.`);
  }
  if (t.images.flat.main !== frames[0]) throw new Error(`${file} : images.flat.main doit référencer la première image.`);
  const image = (await Promise.all(frames.map(exists))).every(Boolean);
  const text = Boolean(t.name_en?.trim() && t.primary_muscles?.length && t.instructions_en?.length && t.instructions_en.every(s => s.trim()));
  rows.push({ t, image, text });
}

const published = rows.filter(r => r.image && r.text).map(({ t }) => {
  const { number, prompt, equipment, ...entry } = t;
  return { ...entry, ...(equipment ? { equipment } : {}) };
});
await writeFile(new URL('exercises.json', root), JSON.stringify({
  name: 'Physio Exercices', schema_version: 3, count: published.length, exercises: published
}, null, 2) + '\n');

await writeFile(new URL('catalogue.json', root), JSON.stringify(rows.map(({ t, image, text }) => ({
  ...t, image_created: image, text_complete: text, published: image && text
})), null, 2) + '\n');

const total = rows.length;
const count = key => rows.filter(r => r[key]).length;
const complete = published.length;
const percent = n => total ? Math.round((n / total) * 100) : 0;
const bar = n => '█'.repeat(total ? Math.round((n / total) * 20) : 0).padEnd(20, '░');
const mark = ok => ok ? '✅' : '⬜';
const lines = [
  '# Avancement', '',
  '> Fichier généré par `node scripts/build.mjs`. Ne pas le modifier à la main.', '',
  '| Étape | Avancement | |', '|---|---|---|',
  `| Images créées | ${count('image')}/${total} (${percent(count('image'))} %) | \`${bar(count('image'))}\` |`,
  `| Fiches rédigées | ${count('text')}/${total} (${percent(count('text'))} %) | \`${bar(count('text'))}\` |`,
  `| Publiés dans \`exercises.json\` | ${complete}/${total} (${percent(complete)} %) | \`${bar(complete)}\` |`, '',
  '| N° | Exercice | Image | Fiche | Publié |', '|---:|---|:---:|:---:|:---:|',
  ...rows.map(({ t, image, text }) => `| ${t.number} | [${t.name_fr}](templates/${String(t.number).padStart(3, '0')}-${t.id}.json) | ${mark(image)} | ${mark(text)} | ${mark(image && text)} |`)
];
await writeFile(new URL('PROGRESS.md', root), lines.join('\n') + '\n');
console.log(`Images ${count('image')}/${total} · fiches ${count('text')}/${total} · publiés ${complete}/${total}`);
