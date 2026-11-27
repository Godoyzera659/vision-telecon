'use strict';

const $ = (selector, parent = document) => parent.querySelector(selector);
const $$ = (selector, parent = document) => [...parent.querySelectorAll(selector)];
const config = window.VISION_CONFIG;
const catalog = window.VISION_CATALOG;
const categories = {
  eletrica: 'Elétrica', logica: 'Lógica e cabeamento', fibra: 'Fibra óptica',
  cftv: 'CFTV', civil: 'Infraestrutura civil', manutencao: 'Manutenção'
};

const menu = $('.menu');
const nav = $('#nav');
function setMenu(open) {
  nav.classList.toggle('open', open);
  menu.setAttribute('aria-expanded', String(open));
  menu.setAttribute('aria-label', open ? 'Fechar menu' : 'Abrir menu');
}
menu.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
nav.addEventListener('click', event => {
  if (event.target.closest('a')) setMenu(false);
});
document.addEventListener('click', event => {
  if (!event.target.closest('.header') && nav.classList.contains('open')) setMenu(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && nav.classList.contains('open')) {
    setMenu(false);
    menu.focus();
  }
});
matchMedia('(max-width: 760px)').addEventListener('change', () => setMenu(false));

const gallery = $('#gallery');
const more = $('#more');
const dialog = $('#lightbox');
const form = $('#quote-form');
const error = $('#form-error');
const batchSize = 9;
let filtered = catalog;
let current = 0;
let reference = null;

function thumbnail(item) {
  return item.src.replace('assets/', 'assets/thumbs/');
}

function addPhotos() {
  const start = gallery.childElementCount;
  const fragment = document.createDocumentFragment();
  filtered.slice(start, start + batchSize).forEach((item, index) => {
    const button = document.createElement('button');
    button.className = 'gallery-card';
    button.type = 'button';
    button.dataset.index = start + index;
    button.setAttribute('aria-label', 'Ampliar foto: ' + item.title);

    const image = document.createElement('img');
    image.loading = 'lazy';
    image.decoding = 'async';
    image.src = thumbnail(item);
    image.alt = '';
    const text = document.createElement('span');
    text.className = 'gallery-text';
    const category = document.createElement('small');
    category.textContent = categories[item.category] + ' · ' + item.origin;
    const title = document.createElement('strong');
    title.textContent = item.title;
    text.append(category, title);

    const expand = document.createElement('span');
    expand.className = 'expand';
    expand.textContent = '+';
    expand.setAttribute('aria-hidden', 'true');
    button.append(image, text, expand);
    fragment.append(button);
  });
  gallery.append(fragment);
  $('#result').textContent = gallery.childElementCount + ' de ' + filtered.length + ' registros';
  more.hidden = gallery.childElementCount >= filtered.length;
}

function setFilter(value) {
  filtered = value === 'todos' ? catalog : catalog.filter(item => item.category === value);
  $$('[data-filter]').forEach(button => {
    button.setAttribute('aria-pressed', String(button.dataset.filter === value));
  });
  gallery.replaceChildren();
  addPhotos();
}

function displayPhoto(index) {
  current = (index + filtered.length) % filtered.length;
  const item = filtered[current];
  const image = $('#large-photo');
  image.src = item.src;
  image.alt = item.title;
  $('#photo-count').textContent = (current + 1) + ' / ' + filtered.length;
  $('#photo-caption').textContent = item.title + ' · Acervo ' + item.origin;
  $('#prev-photo').disabled = $('#next-photo').disabled = filtered.length < 2;
}

gallery.addEventListener('click', event => {
  const card = event.target.closest('.gallery-card');
  if (!card) return;
  displayPhoto(Number(card.dataset.index));
  dialog.showModal();
  $('#close-photo').focus();
});
$$('[data-filter]').forEach(button => button.addEventListener('click', () => setFilter(button.dataset.filter)));
$$('[data-service]').forEach(link => link.addEventListener('click', () => setFilter(link.dataset.service)));
more.addEventListener('click', () => {
  const firstNew = gallery.childElementCount;
  addPhotos();
  gallery.children[firstNew]?.focus({ preventScroll: true });
  gallery.children[firstNew]?.scrollIntoView?.({ block: 'nearest' });
});
addPhotos();
$('#close-photo').addEventListener('click', () => dialog.close());
$('#prev-photo').addEventListener('click', () => displayPhoto(current - 1));
$('#next-photo').addEventListener('click', () => displayPhoto(current + 1));
dialog.addEventListener('click', event => {
  if (event.target !== dialog) return;
  const box = dialog.getBoundingClientRect();
  if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom) dialog.close();
});
dialog.addEventListener('keydown', event => {
  if (!['ArrowRight', 'ArrowLeft'].includes(event.key)) return;
  event.preventDefault();
  displayPhoto(current + (event.key === 'ArrowRight' ? 1 : -1));
});

function setReference(item) {
  reference = item;
  $('#photo-interest').hidden = !item;
  const thumb = $('#reference-thumb');
  if (item) thumb.src = thumbnail(item);
  else thumb.removeAttribute('src');
  $('#reference-title').textContent = item?.title || '';
}

$('#quote-photo').addEventListener('click', () => {
  setReference(filtered[current]);
  dialog.close();
  $('#name').focus({ preventScroll: true });
});
$('#remove-reference').addEventListener('click', () => {
  setReference(null);
  $('#name').focus({ preventScroll: true });
});
$$('.compare input').forEach(input => input.addEventListener('input', () => {
  input.closest('.compare').style.setProperty('--split', input.value + '%');
}));

$$('[data-segment]').forEach(button => button.addEventListener('click', () => {
  $('#segment').value = button.dataset.segment;
  location.hash = 'quote-form';
  $('#name').focus({ preventScroll: true });
}));
$$('[data-quote]').forEach(link => link.addEventListener('click', () => {
  const input = $$('input[name=service]').find(input => input.value === link.dataset.quote);
  if (input) input.checked = true;
}));
$$('[data-contact]').forEach(link => {
  const contact = config.contacts[link.dataset.contact];
  if (contact) link.href = 'https://wa.me/' + contact.number;
});
const whatsappDialog = $('#whatsapp-dialog');
function chooseContact(message = '') {
  for (const link of $$('[data-recipient]', whatsappDialog)) {
    const contact = config.contacts[link.dataset.recipient];
    const url = new URL('https://wa.me/' + contact.number);
    if (message) url.searchParams.set('text', message);
    link.href = url.href;
    $('strong', link).textContent = contact.name;
  }
  $('#whatsapp-note').textContent = message
    ? 'Escolha o contato para revisar seu orçamento no WhatsApp.'
    : 'Escolha quem vai atender você no WhatsApp.';
  whatsappDialog.showModal();
}
$('#whatsapp-shortcut').addEventListener('click', event => {
  if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || typeof whatsappDialog.showModal !== 'function') return;
  event.preventDefault();
  chooseContact();
});
$('#whatsapp-close').addEventListener('click', () => whatsappDialog.close());
whatsappDialog.addEventListener('click', event => {
  if (event.target.closest('[data-recipient]')) whatsappDialog.close();
  else if (event.target === whatsappDialog) {
    const box = whatsappDialog.getBoundingClientRect();
    if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom) whatsappDialog.close();
  }
});
form.addEventListener('input', () => { error.textContent = ''; });
form.addEventListener('reset', () => {
  setReference(null);
  error.textContent = '';
});
form.addEventListener('submit', event => {
  event.preventDefault();
  const data = new FormData(form);
  const services = data.getAll('service');
  if (!services.length) {
    error.textContent = 'Selecione ao menos um serviço.';
    $('input[name=service]').focus();
    return;
  }
  const name = data.get('name').trim();
  const city = data.get('city').trim();
  if (!name || !city) {
    error.textContent = 'Informe nome e cidade.';
    $(name ? '#city' : '#name').focus();
    return;
  }
  error.textContent = '';
  const lines = [
    'Olá, Vision Telecom! Gostaria de solicitar um orçamento.', '',
    'Nome / empresa: ' + name, 'Cidade: ' + city,
    'Tipo de cliente: ' + data.get('segment'), 'Serviços: ' + services.join(', '),
    'Detalhes: ' + (data.get('description').trim() || 'A combinar')
  ];
  if (reference) {
    const code = reference.src.split('/').pop().replace('.webp', '');
    lines.push('Referência do portfólio: ' + reference.title + ' (Acervo ' + reference.origin + ' / ' + code + ')');
  }
  if (form.dataset.campaign) lines.push('Campanha de interesse: ' + form.dataset.campaign);
  lines.push('', 'Enviado pelo site Vision Telecom.');
  chooseContact(lines.join('\n'));
});
if (typeof whatsappDialog.showModal === 'function') form.hidden = false;
$('#year').textContent = new Date().getFullYear();
