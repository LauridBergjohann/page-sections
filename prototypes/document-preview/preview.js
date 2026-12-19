import { Fan } from './fan.js';

const $ = (id) => document.getElementById(id);
const form = document.querySelector('form');
const motion = matchMedia('(prefers-reduced-motion: reduce)');
const defaults = {
  variant: 'auto',
  mode: 'scroll',
  state: 'live',
  linked: true,
  width: null,
  count: 5,
  spread: 100,
  angle: 10,
  pivot: 0,
  shadow: 100,
  scale: 104,
  duration: 500,
  initial: 15,
  open: 80,
  initialScale: 96,
  lift: 4
};
const presets = {
  magazin: { ...defaults },
  anleitung: { ...defaults, mode: 'enter', count: 3, width: 320 }
};
const pages = (prefix, count = 30) =>
  Array.from({ length: count }, (_, i) => ({ file: prefix + (i + 1) }));
const fans = {
  magazin: new Fan(document.querySelector('#magazin .fan'), pages('raster'), {
    ...presets.magazin
  }),
  studie: new Fan(document.querySelector('#studie .fan'), pages('studie', 4), {
    ...defaults,
    linked: false,
    count: 4
  }),
  projekt: new Fan(
    document.querySelector('#projekt .fan'),
    [
      { file: 'karte1', height: 720 },
      { file: 'pavillon', width: 960, height: 640 }
    ],
    { ...defaults, linked: false, count: 2 }
  ),
  anleitung: new Fan(
    document.querySelector('#anleitung .fan'),
    pages('l01-'),
    { ...presets.anleitung },
    $('scroller')
  )
};
let active = 'magazin';
const controls = {};
const stopped = () => motion.matches || $('still').checked;
function field(id, label, element) {
  const wrapper = document.createElement('label');
  wrapper.htmlFor = id;
  wrapper.append(label, element);
  element.id = id;
  controls[id] = element;
  return wrapper;
}
function choices(id, label, options) {
  const input = document.createElement('select');
  for (const [key, value] of Object.entries(options)) input.add(new Option(value, key));
  $('options').append(field(id, label, input));
}
function slider(id, label, min, max, unit, step = 1, group = 'sliders') {
  const input = document.createElement('input');
  Object.assign(input, { type: 'range', min, max, step });
  const output = document.createElement('span');
  output.className = 'value';
  input.dataset.unit = unit;
  const row = field(id, label, input);
  row.insertBefore(output, input);
  $(group).append(row);
}
slider('width', 'Breite', 200, 850, ' px', 1, 'options');
choices('variant', 'Variante', {
  auto: 'auto',
  compact: 'compact',
  standard: 'standard',
  wide: 'wide'
});
choices('count', 'Seiten', { 1: 1, 2: 2, 3: 3, 5: 5, 7: 7, 30: 30 });
choices('mode', 'Bewegung', { scroll: 'scroll', enter: 'enter', none: 'none' });
choices('state', 'Zustand', {
  live: 'Interaktiv',
  initial: 'Initial',
  open: 'Geöffnet',
  hover: 'Hover/Fokus'
});
controls.linked = $('linked');
slider('spread', 'Fächerbreite', 55, 145, ' %');
slider('angle', 'Außenwinkel', 0, 17, '°');
slider('pivot', 'Drehpunkt unter Mitte', 0, 150, ' %');
slider('shadow', 'Schattenstärke', 0, 160, ' %');
slider('scale', 'Hover-Skalierung', 100, 110, ' %');
slider('duration', 'Eintrittsdauer', 150, 1200, ' ms', 25);
slider('initial', 'Öffnung am Anfang', 0, 40, ' %', 1, 'fine');
slider('open', 'Öffnung in Ruhe', 50, 100, ' %', 1, 'fine');
slider('initialScale', 'Skalierung am Anfang', 90, 100, ' %', 1, 'fine');
slider('lift', 'Anhebung bei Hover', 0, 8, ' px', 1, 'fine');

function readout() {
  const fan = fans[active];
  const s = fan.settings;
  const actual = fan.node.clientWidth;
  const progress = Math.round(100 * Number(getComputedStyle(fan.node).getPropertyValue('--entry')));
  const path = {
    timeline: 'CSS View Timeline',
    scroll: 'Scrollposition',
    enter: 'Sichtbarkeit',
    static: 'Statisch'
  }[fan.flow];
  $('metrics').textContent =
    actual + ' px · ' + fan.variant + ' · ' + fan.images.length + ' von ' + s.count;
  $('path').textContent = path + ' · Eintritt ' + progress + ' %';
  document.querySelector('progress').value = progress / 100;
  if (s.width === null) {
    controls.width.value = actual;
    controls.width.previousElementSibling.textContent = 'Auto';
  }
  const data = {
    preset: active,
    ...s,
    actualWidth: actual,
    activeVariant: fan.variant,
    selected: fan.images.map((img) => img.getAttribute('src').split('/').pop()),
    dark: $('dark').checked,
    systemReducedMotion: motion.matches
  };
  const json = JSON.stringify(data, null, 2);
  const area = form.querySelector('textarea');
  if (area.value !== json) area.value = json;
}
function refresh() {
  const s = fans[active].settings;
  if (!s.linked && s.state === 'hover') s.state = 'live';
  for (const [key, control] of Object.entries(controls)) {
    if (control.type === 'checkbox') control.checked = s[key];
    else if (s[key] !== null) control.value = s[key];
    if (control.type === 'range')
      control.previousElementSibling.textContent = control.value + control.dataset.unit;
  }
  controls.state.querySelector('[value=hover]').disabled = !s.linked;
  controls.state.disabled = controls.mode.disabled = stopped();
  controls.scale.disabled = controls.lift.disabled = !s.linked || stopped();
  controls.duration.disabled = stopped() || s.mode !== 'enter';
  $('replay').disabled = stopped() || s.mode !== 'enter' || s.state !== 'live';
  $('reduced').hidden = !motion.matches;
  $('copy').textContent = 'Werte kopieren';
  document.documentElement.classList.toggle('dark', $('dark').checked);
  document.documentElement.classList.toggle('still', stopped());
  const w = fans.magazin.settings.width;
  if (w === null) $('magazin').style.removeProperty('--preferred');
  else $('magazin').style.setProperty('--preferred', w + 'px');
  $('montage').style.setProperty('--panel-size', fans.anleitung.settings.width + 'px');
  document.querySelector('#anleitung strong').textContent = fans.anleitung.settings.linked
    ? 'Montageanleitung öffnen ↗'
    : 'Montageanleitung';
  for (const fan of Object.values(fans)) {
    fan.settings.still = stopped();
    fan.draw();
    fan.update();
  }
  readout();
}
function choose(id) {
  active = id;
  $('preset').value = id;
  refresh();
}
form.addEventListener('input', (event) => {
  const { id, type, value, checked } = event.target;
  if (id === 'preset') {
    choose(value);
    if (value === 'anleitung') showPanel(true);
    $(value === 'magazin' ? 'magazin' : 'montage').scrollIntoView({ block: 'start' });
    return;
  }
  if (controls[id])
    fans[active].settings[id] =
      type === 'checkbox' ? checked : type === 'range' || id === 'count' ? Number(value) : value;
  refresh();
});
$('reset').onclick = () => {
  Object.assign(fans[active].settings, presets[active]);
  refresh();
};
$('replay').onclick = () => {
  if (active === 'anleitung') showPanel(true);
  else fans[active].replay();
};
$('copy').onclick = async () => {
  const area = form.querySelector('textarea');
  try {
    await navigator.clipboard.writeText(area.value);
    $('copy').textContent = 'Kopiert';
  } catch {
    area.select();
    $('copy').textContent = 'Markiert – bitte kopieren';
  }
};
function showPanel(show) {
  $('panel').classList.toggle('closed', !show);
  $('panel').inert = !show;
  $('toggle').setAttribute('aria-expanded', String(show));
  $('toggle').textContent = show ? 'Panel ausblenden' : 'Panel einblenden';
  if (show) fans.anleitung.replay();
}
$('toggle').onclick = () => showPanel($('panel').classList.contains('closed'));
$('inner').onchange = () => {
  const scroller = $('scroller');
  scroller.classList.toggle('inner', $('inner').checked);
  if ($('inner').checked) scroller.tabIndex = 0;
  else scroller.removeAttribute('tabindex');
  scroller.scrollTop = 0;
  showPanel(true);
  refresh();
};
$('panelTools').hidden = false;
$('tune').hidden = false;
let meter;
$('tune').onclick = () => {
  const open = $('settings').hidden;
  const area = $('montage').getBoundingClientRect();
  const panel = area.top < innerHeight * 0.55 && area.bottom > 0;
  const subject = panel ? $('panel') : $('magazin');
  const before = subject.getBoundingClientRect();
  $('settings').hidden = !open;
  $('tune').setAttribute('aria-expanded', String(open));
  clearInterval(meter);
  if (open) {
    choose(panel ? 'anleitung' : 'magazin');
    $('settings').scrollTop = 0;
    meter = setInterval(readout, 120);
  }
  if (before.bottom > 0 && before.top < innerHeight) {
    const top = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop);
    scrollBy(0, subject.getBoundingClientRect().top - Math.max(top, before.top));
  }
  requestAnimationFrame(() => Object.values(fans).forEach((f) => f.update()));
};
motion.addEventListener('change', refresh);
refresh();
