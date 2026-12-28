// make.v inlines the calendar, day sprites, and talk notes before this script.
(function () {
  'use strict';

  var CONFIG = {
    year: 2026,
    month: 12,
    days: 24,
    doorWidth: 18,      // interior width, in characters
    doorHeight: 9,      // interior lines, first one holds the day number
    snowFlakes: 0,      // 0 = size the snow with the viewport
    bypassLocks: false,  // false = only open a door from December onward
    snow: true,         // falling asterisks, off automatically for reduced motion
    storageKey: 'r2advent-2026'
  };

  var SPRITE_AREA = CONFIG.doorHeight - 1;
  var bubbleLines = toLines(BUBBLE_TEMPLATE);

  /* ------------------------------------------------------------ helpers -- */

  function toLines(text) {
    if (typeof text !== 'string' || text === '') return [];
    return text.replace(/\r\n?/g, '\n').replace(/\s+$/, '').split('\n');
  }

  function dayKey(day) {
    return day < 10 ? '0' + day : String(day);
  }

  function spriteFor(day) {
    var raw = SPRITES[dayKey(day)];
    return raw && raw.trim() ? toLines(raw) : null;
  }

  function talkFor(day) {
    return (TALKS[dayKey(day)] || '').trim();
  }

  function gridColumns(button) {
    return Number(window.getComputedStyle(button.parentElement).getPropertyValue('--cols'));
  }

  function fitsInline(art) {
    if (!art.length || art.length > SPRITE_AREA) return false;
    for (var i = 0; i < art.length; i++) {
      if (art[i].length > CONFIG.doorWidth) return false;
    }
    return true;
  }

  /* ------------------------------------------------------------- ascii --- */

  function frame(rows) {
    var width = CONFIG.doorWidth;
    var border = '_'.repeat(width);
    var body = rows.map(function (row) {
      return '|' + row.slice(0, width).padEnd(width) + '|';
    });
    return [' ' + border].concat(body, '|' + border + '|').join('\n');
  }

  function doorRows(day, opened) {
    var rows = Array(CONFIG.doorHeight).fill('');
    rows[0] = ' ' + day;
    if (!opened || SPRITE_AREA < 1) return rows;

    var art = spriteFor(day);
    if (!art || !fitsInline(art)) {
      art = [art ? '< bigger window >' : '* no gift yet *'];
    }

    var artWidth = 0;
    for (var line of art) artWidth = Math.max(artWidth, line.length);
    var top = 1 + Math.floor((SPRITE_AREA - art.length) / 2);
    var left = ' '.repeat(Math.max(0, Math.floor((CONFIG.doorWidth - artWidth) / 2)));
    for (var i = 0; i < art.length; i++) {
      rows[top + i] = left + art[i];
    }
    return rows;
  }

  /* ------------------------------------------------------------- state --- */

  var state = new Set();
  var buttons = new Map();
  var statusEl = null;
  var statusTimer = null;

  function loadState() {
    try {
      var raw = window.localStorage.getItem(CONFIG.storageKey);
      if (!raw) return;
      var days = JSON.parse(raw);
      if (!Array.isArray(days)) return;
      days.forEach(function (day) {
        day = Number(day);
        if (day >= 1 && day <= CONFIG.days) state.add(day);
      });
    } catch (err) {
      /* file:// or disabled storage: just start empty */
    }
  }

  function saveState() {
    try {
      window.localStorage.setItem(CONFIG.storageKey, JSON.stringify(Array.from(state)));
    } catch (err) {
      /* ignore */
    }
  }

  function isUnlocked(day) {
    if (CONFIG.bypassLocks) return true;
    return Date.now() >= new Date(CONFIG.year, CONFIG.month - 1, day).getTime();
  }

  /* -------------------------------------------------------------- ui ----- */

  function defaultStatus() {
    var open = state.size;
    var text = '<b>' + open + '</b> / ' + CONFIG.days + ' doors open';
    if (open === CONFIG.days) text += ' &middot; that is the whole calendar, enjoy!';
    return text;
  }

  function setStatus(html) {
    if (statusEl) statusEl.innerHTML = html;
  }

  function updateStatus() {
    if (statusTimer) {
      clearTimeout(statusTimer);
      statusTimer = null;
    }
    setStatus(defaultStatus());
  }

  function flash(html) {
    setStatus(html);
    if (statusTimer) clearTimeout(statusTimer);
    statusTimer = setTimeout(updateStatus, 2600);
  }

  function wobble(el) {
    el.classList.remove('is-wobble');
    void el.offsetWidth; /* restart the animation */
    el.classList.add('is-wobble');
    el.addEventListener('animationend', function handler() {
      el.classList.remove('is-wobble');
      el.removeEventListener('animationend', handler);
    });
  }

  function paint(day) {
    var button = buttons.get(day);
    if (!button) return;

    var opened = state.has(day);
    var unlocked = isUnlocked(day);

    button.classList.toggle('is-open', opened);
    button.classList.toggle('is-locked', !opened && !unlocked);
    button.setAttribute('aria-expanded', String(talkFor(day) ? button === talkDoor : opened));
    button.querySelector('.door-art').textContent = frame(doorRows(day, opened));

    var label = 'Day ' + day;
    if (opened) label += ', opened';
    else if (!unlocked) label += ', locked until December ' + day;
    button.setAttribute('aria-label', label);
  }

  function onDoorClick(event) {
    var button = event.currentTarget;
    var day = Number(button.dataset.day);
    var opened = state.has(day);

    if (!opened) {
      if (!isUnlocked(day)) {
        wobble(button);
        flash('day ' + day + ' opens on december ' + day + ', ' + CONFIG.year);
        return;
      }
      state.add(day);
      saveState();
      paint(day);
      updateStatus();
    }

    var notes = talkFor(day);
    if (button === talkDoor) {
      closeTalk();
    } else if (notes) {
      openTalk(button, day, notes);
    } else {
      closeTalk();
      var art = opened && spriteFor(day);
      if (art && !fitsInline(art)) openModal(day, art);
    }
  }

  function build() {
    var grid = document.getElementById('grid');
    if (!grid) return;

    var fragment = document.createDocumentFragment();
    for (var day = 1; day <= CONFIG.days; day++) {
      var button = document.createElement('button');
      button.type = 'button';
      button.className = 'door';
      button.dataset.day = String(day);
      if (talkFor(day)) button.setAttribute('aria-controls', 'talk');

      var art = document.createElement('pre');
      art.className = 'door-art';
      button.appendChild(art);

      button.addEventListener('click', onDoorClick);
      button.addEventListener('mouseenter', shineOnHover);
      buttons.set(day, button);
      fragment.appendChild(button);
    }
    grid.appendChild(fragment);

    for (var painted = 1; painted <= CONFIG.days; painted++) paint(painted);
    updateStatus();
  }

  /* --------------------------------------------------------- talk bubble -- */

  var talk = null;
  var talkDoor = null;

  function appendTalkText(host, text) {
    var tokens = /<a href="(https?:\/\/[^"\s]+)">([^<]+)<\/a>|\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)|\*\*([^*\n]+)\*\*|(https?:\/\/[^\s<>]+)/gi;
    var offset = 0;
    for (var match of text.matchAll(tokens)) {
      host.append(text.slice(offset, match.index));
      var href = match[1] || match[4] || match[6];
      var node = document.createElement(href ? 'a' : 'strong');
      node.textContent = match[2] || match[3] || match[5] || match[6];
      if (href) node.href = href;
      host.append(node);
      offset = match.index + match[0].length;
    }
    host.append(text.slice(offset));
  }

  function openTalk(button, day, notes) {
    closeTalk();
    var paragraphs = notes.split(/\n(?:[ \t]*\n)+/);
    var heading = paragraphs[0].match(/^(?:<b>(.*?)<\/b>|\*\*(.*?)\*\*)\s+by\s+(.+)$/i);
    var fields = { title: document.createElement('strong'), description: document.createElement('div') };
    fields.title.id = 'talk-title';
    fields.title.textContent = heading ? heading[1] || heading[2] : 'Day ' + day;
    fields.description.className = 'talk-description';

    if (heading) {
      fields.author = document.createElement('span');
      appendTalkText(fields.author, heading[3]);
      paragraphs.shift();
    }

    for (var paragraph of paragraphs) {
      var video = paragraph.match(/^(?:Video:\s*(https?:\/\/\S+)|\[Watch Video\]\((https?:\/\/[^\s)]+)\))$/i);
      if (video && !fields.video) {
        fields.video = document.createElement('a');
        fields.video.className = 'talk-video';
        fields.video.href = video[1] || video[2];
        fields.video.textContent = 'Watch Video >';
      } else {
        var p = document.createElement('p');
        appendTalkText(p, paragraph);
        fields.description.append(p);
      }
    }

    var art = spriteFor(day);
    if (art && !fitsInline(art)) {
      var pre = document.createElement('pre');
      pre.textContent = art.join('\n');
      fields.description.append(pre);
    }

    var body = talk.querySelector('.talk-body');
    body.replaceChildren();
    for (var line of bubbleLines.slice(1, -1)) {
      var row = document.createElement('div');
      var parts = line.trim().slice(1, -1).trim().split(/\{(\w+)\}/);
      for (var i = 0; i < parts.length; i++) {
        row.append(i % 2 ? fields[parts[i]] || '' : parts[i]);
      }
      body.append(row);
    }

    talkDoor = button;
    button.setAttribute('aria-expanded', 'true');
    talk.hidden = false;
    placeTalk();
  }

  function placeTalk() {
    if (!talkDoor) return;

    var columns = gridColumns(talkDoor);
    var day = Number(talkDoor.dataset.day);
    var last = buttons.get(Math.min(CONFIG.days, Math.ceil(day / columns) * columns));
    if (last.nextElementSibling !== talk) last.after(talk);

    var doorRect = talkDoor.getBoundingClientRect();
    if (!doorRect.width) return;
    var talkRect = talk.getBoundingClientRect();
    var cellWidth = doorRect.width / (CONFIG.doorWidth + 2);
    var top = bubbleLines[0];
    var bottomLine = bubbleLines[bubbleLines.length - 1];
    var startInset = Math.max(0, top.search(/\S/) - bottomLine.search(/\S/));
    var endInset = Math.max(0, bottomLine.trimEnd().length - top.trimEnd().length);
    var pointer = top.trim().match(/[^_]+/)[0];
    var width = Math.max(startInset + pointer.length + endInset, Math.floor((talkRect.width + 0.01) / cellWidth));
    talk.style.setProperty('--talk-trailing-space', Math.max(0, talkRect.width - width * cellWidth) + 'px');
    var center = doorRect.left + doorRect.width / 2 - talkRect.left;
    var ruleEnd = width - endInset;
    var left = Math.min(ruleEnd - pointer.length, Math.max(startInset, Math.floor(center / cellWidth)));
    talk.querySelector('.talk-top').textContent = ' '.repeat(startInset) + '_'.repeat(left - startInset)
      + pointer + '_'.repeat(ruleEnd - left - pointer.length) + ' '.repeat(endInset);

    var bottom = bottomLine.trim();
    talk.querySelector('.talk-bottom').textContent = bottom[0] + bottom[1].repeat(width - 2) + bottom[bottom.length - 1];
  }

  function closeTalk() {
    if (!talkDoor) return;
    if (talk.contains(document.activeElement)) talkDoor.focus();
    talkDoor.setAttribute('aria-expanded', 'false');
    talk.hidden = true;
    talkDoor = null;
  }

  /* --------------------------------------------------------- big window -- */

  var modal = null;
  var modalDoor = null;

  function ensureModal() {
    if (modal) return modal;

    modal = document.createElement('div');
    modal.className = 'modal';
    modal.setAttribute('aria-labelledby', 'sprite-title');
    modal.setAttribute('role', 'dialog');
    modal.setAttribute('aria-modal', 'true');
    modal.innerHTML =
      '<div class="modal-frame">' +
        '<div class="modal-bar">' +
          '<span class="modal-title" id="sprite-title"></span>' +
          '<button type="button" class="modal-close" aria-label="Close">[x] close</button>' +
        '</div>' +
        '<pre class="modal-art"></pre>' +
      '</div>';

    modal.addEventListener('click', function (event) {
      if (event.target === modal) closeModal();
    });
    modal.querySelector('.modal-close').addEventListener('click', closeModal);
    document.body.appendChild(modal);
    return modal;
  }

  function openModal(day, art) {
    var dialog = ensureModal();
    modalDoor = buttons.get(day);
    dialog.querySelector('.modal-title').textContent = 'sprites/' + dayKey(day) + '.txt';
    dialog.querySelector('.modal-art').textContent = art.join('\n');
    dialog.classList.add('is-open');
    dialog.querySelector('.modal-close').focus();
  }

  function closeModal() {
    if (!modalDoor) return;
    modal.classList.remove('is-open');
    modalDoor.focus();
    modalDoor = null;
  }

  function resetDoors() {
    closeModal();
    closeTalk();
    state.clear();
    saveState();
    for (var day of buttons.keys()) paint(day);
    updateStatus();
  }

  /* ------------------------------------------------------------- banner -- */

  function paintBanner() {
    var el = document.getElementById('banner');
    if (!el) return;

    if (!CALENDAR_ART) {
      el.remove();
      return;
    }

    var out = [];
    var lines = toLines(CALENDAR_ART);
    for (var i = 0; i < lines.length; i++) {
      out.push(lines[i]);
      if (/^'---/.test(lines[i])) break; /* only the title box, not the grid */
    }
    var wide = el.querySelector('.banner-wide');
    wide.textContent = out.join('\n');
    shineText(wide, true);

    var compact = el.querySelector('.banner-compact');
    compact.textContent = COMPACT_BANNER_ART.trimEnd();
    shineText(compact, true);
    el.addEventListener('click', resetDoors);
  }

  /* --------------------------------------------------------------- snow -- */

  function renderSnow() {
    if (!CONFIG.snow) return;
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    var host = document.createElement('div');
    host.className = 'snow';
    host.setAttribute('aria-hidden', 'true');

    var count = CONFIG.snowFlakes > 0
      ? CONFIG.snowFlakes
      : Math.round(Math.min(80, Math.max(18, window.innerWidth / 20)));
    for (var i = 0; i < count; i++) {
      var flake = document.createElement('div');
      flake.className = 'flake';
      flake.textContent = '*';
      flake.style.left = (Math.random() * 100).toFixed(2) + '%';
      flake.style.setProperty('--size', (0.5 + Math.random() * 0.9).toFixed(2) + 'em');
      flake.style.setProperty('--drift', (Math.random() * 14 - 7).toFixed(1) + 'vw');
      flake.style.setProperty('--fall', (7 + Math.random() * 11).toFixed(1) + 's');
      flake.style.setProperty('--delay', (-Math.random() * 18).toFixed(1) + 's');
      flake.style.opacity = (0.22 + Math.random() * 0.5).toFixed(2);
      host.appendChild(flake);
    }

    document.body.appendChild(host);
  }

  function shineOnHover(event) {
    shineText(event.currentTarget.querySelector('.door-art'));
  }

  function shineText(element, repeat) {
    var text = element.textContent;
    var lines = text.split('\n').map(function (line) { return Array.from(line); });
    var columns = Math.max(...lines.map(function (line) { return line.length; }));
    var columnDelay = (repeat ? 1800 : 950) / Math.max(1, columns - 1);
    var fragment = document.createDocumentFragment();
    var lastDelay = -1;
    var lastGlyph = null;

    lines.forEach(function (glyphs, row) {
      if (row) fragment.append('\n');
      glyphs.forEach(function (glyph, column) {
        if (/\s/.test(glyph)) {
          fragment.append(glyph);
          return;
        }

        var span = document.createElement('span');
        var delay = Math.round(column * columnDelay + row * 24);
        span.className = 'shine-char';
        span.textContent = glyph;
        span.style.setProperty('--shine-delay', delay + 'ms');
        fragment.append(span);
        if (delay > lastDelay) {
          lastDelay = delay;
          lastGlyph = span;
        }
      });
    });

    if (!lastGlyph) return;
    if (!repeat) {
      lastGlyph.addEventListener('animationend', function () {
        if (element.contains(lastGlyph)) element.textContent = text;
      }, { once: true });
    }
    element.replaceChildren(fragment);
  }

  /* ----------------------------------------------------------- keyboard -- */

  function moveDoorFocus(key) {
    var door = document.activeElement;
    if (door === document.body || door.id === 'banner') {
      var first = buttons.get(1);
      if (first) first.focus();
      return;
    }
    if (!door.classList.contains('door')) return;

    var day = Number(door.dataset.day);
    var columns = gridColumns(door);
    var column = (day - 1) % columns;
    if (key === 'h' && column === 0) return;
    if (key === 'l' && column === columns - 1) return;

    var offset = { h: -1, j: columns, k: -columns, l: 1 }[key];
    var next = buttons.get(day + offset);
    if (next) next.focus();
  }

  function init() {
    statusEl = document.getElementById('status');
    talk = document.getElementById('talk');
    loadState();
    paintBanner();
    build();
    renderSnow();
    window.addEventListener('resize', placeTalk);

    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape') {
        closeModal();
        closeTalk();
        return;
      }
      if (event.defaultPrevented || event.ctrlKey || event.metaKey || event.altKey) return;

      var key = event.key.toLowerCase();
      if (key === 'r' && !event.repeat) {
        resetDoors();
      } else if (!modalDoor && /^[hjkl]$/.test(key)) {
        event.preventDefault();
        moveDoorFocus(key);
      }
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
