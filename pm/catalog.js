const $ = selector => document.querySelector(selector);
const packages = JSON.parse($('#packages').textContent);
const recipes = new Map();
for (const line of $('#recipes').textContent.split('\n')) {
  const [name, kind, url, deps, needs] = line.split('\t');
  if (name) recipes.set(name, {kind, url, deps, needs});
}
const platformNames = {darwin:'macOS', windows:'Windows', linux:'Linux', unix:'Unix', r2js:'r2js'};
const plugins = $('#plugins');
const programs = $('#programs');
const featured = Object.keys(stars).filter(name => stars[name] === 5);
const icons = new Map(images.filter(path => /^img\/[^/]+$/.test(path))
  .map(path => [path.slice(4, path.lastIndexOf('.')), path]));
const aliases = {r2angr: 'angr', 'r2angr-io': 'angr', r2iaito: 'iaito', r2zword: 'zword', r2yara: 'yara'};
// The r2pm search output has no category field.
const categories = {
  Decompilers: /decompil|pseudocode/i,
  Debugging: /debug|frida|tracing|gdb|lldb|instrumentation/i,
  Interfaces: /\b(gui|ui|tui|ide|qt)\b|frontend|user interface|visualiz/i,
  Languages: /r2pipe|bindings?|language plugin|scripting/i,
  Architectures: /disassembl|assembler|arch plugin|processor|cpu/i,
  Analysis: /analy|yara|signature|symbol|pattern|emulat|parser|detection|\bai\b/i,
  Extensions: /plugin|extension/i,
  Tools: /./
};
const search = $('input[type=search]');
const sort = $('select');
const dialog = $('dialog');
let group = 'All';
let timer;

async function copy(button) {
  const code = button.querySelector('code');
  try {
    await navigator.clipboard.writeText(code.textContent);
    const status = $('[role=status]');
    (dialog.open ? dialog : document.body).append(status);
    status.textContent = 'Copied ' + code.textContent;
    clearTimeout(timer);
    timer = setTimeout(() => status.textContent = '', 2000);
  } catch {
    window.prompt('Copy the install command', code.textContent);
  }
}

function details(pkg) {
  const panel = $('dialog div');
  const card = pkg.card.cloneNode(true);
  card.querySelector('h2').textContent = pkg.name;
  card.querySelector('.copy').onclick = event => copy(event.currentTarget);
  panel.replaceChildren(card);
  const info = document.createElement('dl');
  for (const [label, value] of [
    ['Platforms', pkg.systems || 'Unspecified'],
    ['Project', pkg.url],
    ['Dependencies', pkg.deps],
    ['Required tools', pkg.needs],
    ['Binary install', pkg.binary && 'Available']
  ]) {
    if (!value) continue;
    const term = document.createElement('dt');
    const item = document.createElement('dd');
    term.textContent = label;
    if (label === 'Project') {
      const link = document.createElement('a');
      link.href = value;
      link.textContent = value;
      item.append(link);
    } else item.textContent = value;
    info.append(term, item);
  }
  panel.append(info);
  const recipe = document.createElement('a');
  recipe.href = 'https://github.com/radareorg/radare2-pm/blob/master/db/' + encodeURIComponent(pkg.name);
  recipe.textContent = 'Package recipe ↗';
  panel.append(recipe);
  for (const path of images.filter(path => path.startsWith('img/' + pkg.name + '_screenshots/')).sort()) {
    const link = document.createElement('a');
    link.href = path;
    const img = new Image();
    img.src = path;
    img.alt = pkg.name + ' screenshot';
    link.append(img);
    panel.append(link);
  }
  dialog.showModal();
}
$('#close').onclick = () => dialog.close();
dialog.onclick = event => { if (event.target === dialog) dialog.close(); };

for (const pkg of packages) {
  const {name, desc} = pkg;
  Object.assign(pkg, recipes.get(name));
  pkg.text = (name + ' ' + desc).toLowerCase();
  pkg.group = Object.keys(categories).find(key => categories[key].test(pkg.text));
  if (name === 'dq') pkg.group = 'Decompilers';
  pkg.systems = (pkg.platforms || []).map(os => platformNames[os] || os).join(', ');
  pkg.rank = featured.includes(name) ? featured.indexOf(name) : featured.length;
  const card = pkg.card = $('#card').content.firstElementChild.cloneNode(true);
  card.dataset.group = pkg.group;
  // Prefer package-specific artwork, then the parent project's logo.
  const icon = icons.get(name) || icons.get(aliases[name] || name.split('-')[0]);
  card.querySelector('use').setAttribute('href', '#' + pkg.group);
  if (icon) {
    const img = new Image();
    img.alt = '';
    img.loading = 'lazy';
    img.src = icon;
    const holder = card.querySelector('.icon');
    const fallback = holder.firstElementChild;
    img.onerror = () => holder.replaceChildren(fallback);
    holder.replaceChildren(img);
  }
  const rating = stars[name];
  if (Number.isInteger(rating) && rating >= 1 && rating <= 5) {
    card.querySelector('.stars').textContent = '★'.repeat(rating);
  }
  card.querySelector('.open').textContent = name;
  card.querySelector('.open').onclick = () => details(pkg);
  card.querySelector('small').textContent = pkg.group;
  card.querySelector('p').textContent = desc;
  card.querySelector('.kind').textContent = pkg.kind || 'Package';
  const systems = card.querySelector('.platforms');
  systems.title = pkg.systems;
  systems.setAttribute('aria-label', pkg.systems);
  systems.setAttribute('role', 'img');
  for (const os of pkg.platforms || []) {
    if (!Object.hasOwn(platformNames, os)) {
      systems.append(os);
      continue;
    }
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('viewBox', '0 0 24 24');
    const use = document.createElementNS(svg.namespaceURI, 'use');
    use.setAttribute('href', '#' + os);
    svg.append(use);
    systems.append(svg);
    if (os === 'unix' || os === 'r2js') systems.append(platformNames[os]);
  }
  card.querySelector('code').textContent = 'r2pm -i ' + name;
  const button = card.querySelector('.copy');
  button.setAttribute('aria-label', 'Copy install command for ' + name);
  button.onclick = () => copy(button);
}

function render() {
  const query = search.value.toLowerCase().trim().split(/\s+/);
  const types = [];
  if (plugins.checked) types.push('Plugin');
  if (programs.checked) types.push('Program');
  const matches = packages.filter(pkg => (group === 'All' || pkg.group === group)
    && (!types.length || types.includes(pkg.kind))
    && query.every(word => pkg.text.includes(word)));
  matches.sort((a, b) => {
    const az = a.name.localeCompare(b.name);
    if (!sort.selectedIndex) return a.rank - b.rank || (stars[b.name] || 0) - (stars[a.name] || 0) || az;
    return sort.selectedIndex === 1 ? az : -az;
  });
  const cards = matches.map(pkg => pkg.card);
  if (!types.length && !sort.selectedIndex && group === 'All' && !search.value.trim() && matches[0]?.rank < featured.length) {
    const split = matches.findIndex(pkg => pkg.rank === featured.length);
    const heading = document.createElement('h3');
    heading.textContent = 'Featured';
    if (split > 0) {
      const more = document.createElement('h3');
      more.textContent = 'More packages';
      cards.splice(split, 0, more);
    }
    cards.unshift(heading);
  }
  $('#grid').replaceChildren(...cards);
  $('output').textContent = matches.length + (matches.length === 1 ? ' package' : ' packages');
  $('#empty').hidden = !!matches.length;
  for (const button of $('#filters').children)
    button.setAttribute('aria-pressed', button.textContent === group);
}

for (const category of ['All', ...Object.keys(categories)]) {
  const button = document.createElement('button');
  button.textContent = category;
  button.onclick = () => { group = category; render(); };
  $('#filters').append(button);
}
search.oninput = sort.onchange = plugins.onchange = programs.onchange = render;
$('#empty button').onclick = () => {
  search.value = '';
  group = 'All';
  plugins.checked = programs.checked = false;
  render();
};
document.onkeydown = event => {
  if (event.key === '/' && !dialog.open && event.target !== search) {
    event.preventDefault();
    search.focus();
  }
};
render();
