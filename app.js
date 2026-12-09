const bodyLabels = {
  shoulders: 'Épaules', back: 'Dos et cou', lower_arms: 'Avant-bras et mains',
  upper_arms: 'Bras', core: 'Tronc', upper_legs: 'Hanches et jambes',
  lower_legs: 'Chevilles et pieds', chest: 'Pectoraux', full_body: 'Corps entier'
};
const typeLabels = { strength: 'Renforcement', stretching: 'Étirement', mobility: 'Mobilité' };
const equipmentLabels = { band: 'Élastique', dumbbell: 'Haltère', none: 'Sans matériel', unknown: 'À renseigner' };
const $ = id => document.getElementById(id);
const normalize = value => String(value ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const label = (labels, value) => labels[value] || value?.replaceAll('_', ' ') || 'À renseigner';
const equipment = e => e.equipment || (e.published ? 'none' : 'unknown');
const version = new URL(import.meta.url).searchParams.get('v') || Date.now();
const imageUrl = src => {
  const url = new URL(src, document.baseURI);
  url.searchParams.set('v', version);
  return url.href;
};
let exercises = [];
let lastTrigger;

function chips(container, name, values, labels) {
  for (const value of values) {
    const wrapper = document.createElement('label');
    const input = document.createElement('input');
    input.type = 'checkbox';
    input.name = name;
    input.value = value;
    const text = document.createElement('span');
    text.textContent = label(labels, value);
    wrapper.append(input, text);
    container.append(wrapper);
  }
}

function selected(name) {
  return [...document.querySelectorAll(`input[name="${name}"]:checked`)].map(input => input.value);
}

function textElement(tag, text, className) {
  const element = document.createElement(tag);
  element.textContent = text;
  if (className) element.className = className;
  return element;
}

function imageFrames(exercise) {
  const frames = exercise.images?.flat?.frames;
  return frames?.length ? frames : [exercise.images?.flat?.main].filter(Boolean);
}

function render() {
  const query = normalize($('search').value.trim());
  const bodies = selected('body');
  const types = selected('type');
  const filtered = exercises.filter(e =>
    (!query || normalize([e.name_fr, e.name_en, ...(e.primary_muscles || [])].join(' ')).includes(query)) &&
    (!bodies.length || bodies.includes(e.body_part)) &&
    (!types.length || types.includes(e.category)) &&
    (!$('equipment').value || equipment(e) === $('equipment').value) &&
    (!$('image-status').value || e.image_created === ($('image-status').value === 'yes')) &&
    (!$('publication-status').value || e.published === ($('publication-status').value === 'published'))
  );
  filtered.sort($('sort').value === 'name'
    ? (a, b) => a.name_fr.localeCompare(b.name_fr, 'fr')
    : (a, b) => a.number - b.number);
  $('result-count').textContent = filtered.length;
  $('results-line').textContent = `${filtered.length} fiche${filtered.length === 1 ? '' : 's'} à découvrir`;
  $('empty').hidden = filtered.length !== 0;
  $('cards').replaceChildren(...filtered.map(card));
}

function card(e) {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'card';
  button.addEventListener('click', () => openDetail(e, button));
  const visual = document.createElement('div');
  visual.className = 'card-visual';
  const frames = imageFrames(e);
  if (e.image_created && frames.length) {
    const animation = document.createElement('div');
    animation.className = 'card-animation';
    const track = document.createElement('div');
    track.className = `card-frame-track${frames.length > 1 ? ' is-animated' : ''}`;
    for (const src of frames) {
      const image = document.createElement('img');
      image.src = imageUrl(src);
      image.alt = '';
      image.loading = 'lazy';
      image.setAttribute('aria-hidden', 'true');
      track.append(image);
    }
    animation.append(track);
    visual.append(animation);
  } else {
    visual.append(textElement('span', '✳', 'placeholder-icon'), textElement('span', 'Image à créer', 'placeholder-label'));
  }
  const content = document.createElement('div');
  content.className = 'card-content';
  content.append(
    textElement('span', `N° ${String(e.number).padStart(2, '0')} · ${label(bodyLabels, e.body_part)}`, 'card-meta'),
    textElement('h3', e.name_fr),
    textElement('span', `${label(typeLabels, e.category)} · ${label(equipmentLabels, equipment(e))}`, 'card-subtitle'),
    textElement('span', e.published ? '● Publié' : '◌ Fiche en cours', e.published ? 'badge published' : 'badge')
  );
  button.append(visual, content);
  return button;
}

function openDetail(e, trigger) {
  lastTrigger = trigger;
  $('detail-number').textContent = `FICHE ${String(e.number).padStart(2, '0')} · ${e.published ? 'PUBLIÉE' : 'EN COURS'}`;
  $('detail-title').textContent = e.name_fr;
  const content = $('detail-content');
  content.replaceChildren();
  const frames = imageFrames(e);
  if (e.image_created && frames.length) {
    const gallery = document.createElement('div');
    gallery.className = 'detail-gallery';
    frames.forEach((src, index) => {
      const figure = document.createElement('figure');
      const image = document.createElement('img');
      image.src = imageUrl(src);
      image.alt = `Phase ${index + 1} : ${e.name_fr}`;
      image.className = 'detail-image';
      image.loading = 'lazy';
      figure.append(image, textElement('figcaption', `Phase ${index + 1}`));
      gallery.append(figure);
    });
    content.append(gallery);
  }
  content.append(textElement('p', `${label(bodyLabels, e.body_part)} · ${label(typeLabels, e.category)} · ${label(equipmentLabels, equipment(e))}`, 'detail-meta'));
  const instructions = e.instructions_fr?.length ? e.instructions_fr : e.instructions_en;
  content.append(textElement('h3', 'Instructions'));
  if (instructions?.length) {
    const list = document.createElement('ol');
    for (const step of instructions) list.append(textElement('li', step));
    content.append(list);
  } else content.append(textElement('p', 'Instructions à rédiger.', 'muted-text'));
  content.append(textElement('h3', 'Image'));
  content.append(textElement('p', e.image_created ? 'Images créées.' : 'Images à créer.', 'muted-text'));
  if (e.prompt) {
    content.append(textElement('h3', 'Prompt de création'));
    content.append(textElement('p', e.prompt, 'prompt'));
  }
  $('detail').showModal();
  $('close').focus();
}

async function init() {
  try {
    const response = await fetch('catalogue.json', { cache: 'no-store' });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const data = await response.json();
    if (!Array.isArray(data)) throw new Error('format de catalogue invalide');
    exercises = data;
    $('total').textContent = data.length;
    $('images-count').textContent = `${data.filter(e => e.image_created).length} / ${data.length}`;
    $('published-count').textContent = `${data.filter(e => e.published).length} / ${data.length}`;
    chips($('body-filters'), 'body', [...new Set(data.map(e => e.body_part))].filter(Boolean), bodyLabels);
    chips($('type-filters'), 'type', [...new Set(data.map(e => e.category))].filter(Boolean), typeLabels);
    for (const value of [...new Set(data.map(equipment))].sort()) {
      const option = document.createElement('option');
      option.value = value;
      option.textContent = label(equipmentLabels, value);
      $('equipment').append(option);
    }
    render();
  } catch (error) {
    $('results-line').textContent = '';
    $('error').textContent = `Impossible de charger le catalogue (${error.message}). Utilisez un serveur HTTP et vérifiez que catalogue.json est disponible.`;
    $('error').hidden = false;
  }
}

document.querySelector('.filters').addEventListener('input', render);
$('reset').addEventListener('click', () => {
  $('search').value = '';
  document.querySelectorAll('.filters input[type="checkbox"]').forEach(input => { input.checked = false; });
  document.querySelectorAll('.filters select').forEach(select => { select.selectedIndex = 0; });
  render();
});
$('close').addEventListener('click', () => $('detail').close());
$('detail').addEventListener('close', () => lastTrigger?.focus());
init();
