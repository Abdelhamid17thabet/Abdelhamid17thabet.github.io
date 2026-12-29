/* Builds the page from content.js, lays the copper between the parts and runs the signal along it. */
{
  const $ = (s, from = document) => from.querySelector(s), $$ = (s, from = document) => [...from.querySelectorAll(s)];
  const root = document.documentElement, calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const DOT = 3; // one dot of the pixel art is 3 pixels of the page

  /* a missing quote or comma in content.js stops the whole file: say so instead of showing an empty page */
  let ready = false, built = false;
  try { ready = Boolean(SITE); } catch { /* it stopped half way */ }
  const explain = () => {
    document.documentElement.className = '';
    document.body.innerHTML = '<p class="problem"><b>There is a small mistake in content.js.</b> Usually a quote or a comma is missing near the last thing you changed. Every text needs quotes around it, also a single word. Press F12 and open "Console" to see the line number.</p>';
  };
  addEventListener('error', e => { if (!built && e instanceof ErrorEvent) explain(); });
  if (!ready) {
    explain();
    throw new Error('content.js could not be read');
  }

  /* el('p.big', {attributes}, ...children): texts are always added as text, so any character is safe in content.js */
  const el = (what, props = {}, ...kids) => {
    const [tag, ...names] = what.split('.'), node = document.createElement(tag);
    if (names.length) node.className = names.join(' ');
    for (const [k, v] of Object.entries(props)) if (v !== undefined && v !== false) node.setAttribute(k, v === true ? '' : v);
    node.append(...kids.flat().filter(k => k || k === 0));
    return node;
  };
  const press = (node, does) => { node.onclick = does; return node; };
  const list = v => (Array.isArray(v) ? v : v ? [v] : []), word = v => String(v ?? '').trim().toLowerCase();
  /* mistakes that do not stop the page are written above it */
  const notices = [], notice = text => notices.push(text);
  const plainObject = v => v && typeof v === 'object' && !Array.isArray(v);
  const known = (where, item, words) => { for (const key of Object.keys(item)) if (!words.includes(key)) notice(`${where}: '${key}' is not one of the lines this page knows${words.includes(key.toLowerCase()) ? `. Write ${key.toLowerCase()} in small letters` : ''}.`); };
  /* 'github.com/you' works too, and so does only the user name */
  const web = (url, home = 'https://github.com/') => (/^[a-z]+:/i.test(url) ? url : String(url).split('/')[0].includes('.') ? 'https://' + url : home + String(url).replace(/^[@/]+/, ''));
/* a file from the media folder, with or without 'media/' in front. Signs like # would cut the address short */
  const file = path => {
    path = String(path).trim().replace(/\\/g, '/');
    if (/^(https?:|data:)/i.test(path)) return path;
    if (/^[\w-]+(\.[\w-]+)+\//.test(path)) return 'https://' + path;
    path = path.replace(/^(\.?\/)+/, '');
    return (path.includes('/') ? path : 'media/' + path).replace(/%(?![0-9a-f]{2})/gi, '%25').replace(/#/g, '%23').replace(/\?/g, '%3F');
  };
  /* the link of a project or certificate: a whole address, or a file in the media folder */
  const linkOf = (name, link) => {
    if (!link) return '';
    link = String(link).trim();
    if (/^media\//i.test(link) || (/\.pdf$/i.test(link) && !link.includes('/'))) return file(link);
    if (/^https?:/i.test(link) || link.split('/')[0].includes('.')) return web(link);
    notice(`${name}: link needs a whole address, starting with https://.`);
    return '';
  };
  const outside = { target: '_blank', rel: 'noopener' };

  const used = new Set(['top', 'about', 'projects', 'skills', 'certificates', 'contact', 'settings', 'sidebar', 'customize', 'upgrade', 'downloads']);
  /* the address of a project or certificate: index.html#line-follower opens it */
  const address = (name, spare) => {
    const plain = name.normalize('NFD').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 60);
    const id = plain && !used.has(plain) ? plain : spare;
    used.add(id);
    return id;
  };
  /* projects with the same group sit together in one section. Without a group they go into 'Projects' */
  const groupOf = p => String(p.group || 'Projects').trim();
  const groups = [...new Set(list(SITE.projects).filter(Boolean).map(groupOf))].map(title => ({ title, id: title === 'Projects' ? 'projects' : address(title, 'group') }));
  const place = p => groups.findIndex(g => g.title === groupOf(p));
  const projects = list(SITE.projects).filter(Boolean).sort((a, b) => place(a) - place(b) || Boolean(b.featured) - Boolean(a.featured)).map((p, i) => {
    const name = String(p.name || 'Project without a name'), id = address(name, 'project-' + (i + 1));
    if (p.screen && !SCENES[word(p.screen)]) notice(`${name}: '${p.screen}' is not a screen. Choose one of ${Object.keys(SCENES).join(', ')}.`);
    known(name, p, ['sample', 'check', 'featured', 'group', 'diagrams', 'name', 'screen', 'short', 'about', 'points', 'facts', 'tags', 'image', 'video', 'videos', 'link']);
    if (p.facts && !plainObject(p.facts)) notice(`${name}: facts needs pairs, like facts: { 'Status': 'Finished' }.`);
    return { ...p, name, id, group: groupOf(p), screen: word(p.screen), facts: plainObject(p.facts) ? p.facts : {}, link: linkOf(name, p.link) };
  });
  const certificates = list(SITE.certificates).filter(Boolean).map((c, i) => {
    if (typeof c !== 'object') c = { name: c };
    const name = String(c.name || 'Certificate without a name');
    if (/\.pdf$/i.test(c.image ?? '')) { notice(`${name}: '${c.image}' is a PDF. Write it after pdf, not after image.`); c = { ...c, image: '', pdf: c.pdf || c.image }; }
    known(name, c, ['sample', 'name', 'by', 'year', 'length', 'about', 'did', 'learned', 'image', 'pdf', 'link']);
    if (typeof c.year === 'number' && (c.year < 2020 || c.year > 2100 || c.year % 1)) notice(`${name}: the page read the year as ${c.year}. Put quotes around it, also around 2025-06.`);
    return { ...c, name, id: address(name, 'certificate-' + (i + 1)), link: linkOf(name, c.link) };
  });
  if (SITE.skills && !plainObject(SITE.skills)) notice("skills needs groups, like skills: { 'Tools': ['KiCad', 'Git'] }.");
  const skills = Object.entries(plainObject(SITE.skills) ? SITE.skills : SITE.skills ? { 'Skills': SITE.skills } : {}).map(([k, v]) => [k, list(v)]).filter(([, v]) => v.length), contact = SITE.contact ?? {};

  /* ---- texts at the top ---- */
  root.dataset.board = word(SITE.board);
  const BOARDS = ['green', 'blue', 'red', 'purple', 'black'];
  if (SITE.board && !BOARDS.includes(word(SITE.board))) notice(`'${SITE.board}' is not a board colour. Choose one of ${BOARDS.join(', ')}.`);
  known('SITE', SITE, ['board', 'name', 'role', 'line', 'note', 'about', 'photo', 'projects', 'skills', 'certificates', 'contact']);
  known('contact', contact, ['text', 'email', 'phone', 'linkedin', 'github', 'cv']);
  if (typeof contact.phone === 'number') notice('Put quotes around the phone number, or it loses its first zero.');
  if (SITE.name) document.title = [SITE.name, SITE.role].filter(Boolean).join(' | ');
  for (const key of ['name', 'role', 'line', 'note']) {
    const node = $('#' + key);
    node.textContent = SITE[key] ?? '';
    node.hidden = !SITE[key];
  }
  $('#name').style.setProperty('--letters', Math.max(7, ...String(SITE.name ?? '').split(/[\s-]+/).map(part => part.length)));

  /* ---- sections. data-node marks a part that the copper runs to ---- */
  const sections = $('#sections'), nav = $('#nav');
  const section = (id, title, ...kids) => {
    const node = el('section', { id, tabindex: '-1' }, title && el('h2', {}, title), ...kids);
    sections.append(node);
    if (title) {
      const button = press(el('button', { type: 'button', 'aria-describedby': 'hint' }, title), () => (on ? visit(node) : ask()));
      button.onpointerup = () => { if (!on) ask(); }; // as with the power button, the click can get lost after a swipe
      nav.append(button);
    }
    return node;
  };
  /* the menu is dead until the power is on: it only points at the power button */
  let asking;
  const ask = () => { if (root.classList.contains('dying')) show(); root.classList.remove('ask'); void root.offsetWidth; root.classList.add('ask'); clearTimeout(asking); asking = setTimeout(() => root.classList.remove('ask'), 1300); };
  const visit = node => { power(); node.scrollIntoView(); node.focus({ preventScroll: true }); };
  /* a wrong file name should say so instead of leaving an empty frame */
  /* a note in the place of a picture until it has arrived */
  const loading = img => {
    if (img.complete && img.naturalWidth) return img;
    const note = el('p.loading', { role: 'status' }, 'Loading the certificate...');
    img.classList.add('waiting');
    img.addEventListener('load', () => { note.remove(); img.classList.remove('waiting'); });
    img.addEventListener('error', () => note.remove());
    return [note, img];
  };
  const missing = (node, name) => { node.onerror = () => node.replaceWith(el('p.missing', {}, `Could not show ${name}. Check the name, and use jpg, png or mp4`)); return node; };

  const about = list(SITE.about).filter(Boolean);
  if (about.length || SITE.photo) section('about', '', el('article.shield', { 'data-node': true }, SITE.photo && missing(el('img', { src: file(SITE.photo), alt: SITE.name ?? '' }), SITE.photo), el('div', {}, el('h2', {}, 'About me'), about.map(text => el('p', {}, text)))));

  const chip = p => press(el('button.chip', { 'data-node': true, 'aria-label': `${p.name}, open the datasheet` },
    el('span.body', {}, el('span.screen', {}, el('canvas', { width: 64, height: 40, 'data-scene': p.screen })),
      el('span.mark', {}, el('b', {}, p.name), el('i.led', {})),
      (p.short || p.about) && el('span.short', {}, p.short || p.about),
      el('span.pad', {}, p.video ? 'Open, with video' : 'Open datasheet')),
    (p.sample || p.check) && el('span.sticker', {}, p.sample ? 'Sample' : 'To confirm')), () => openSheet(projects, projects.indexOf(p)));
  /* a few projects in the last row would leave a gap, so the row length follows their number */
  const chips = own => el('div.chips' + (own.length === 1 ? '.alone' : ''), { style: `--wide:${own.length < 5 ? own.length : own.length < 7 ? 3 : 4}` }, own.map(chip));
  for (const { title, id } of groups) {
    const own = projects.filter(p => p.group === title), best = own.filter(p => p.featured), others = own.filter(p => !p.featured);
    if (best.length && others.length) section(id, title, el('h3.row', {}, 'Featured'), chips(best), el('h3.row', {}, 'More projects'), chips(others));
    else section(id, title, chips(own));
  }

  if (skills.length) section('skills', 'Skills', el('div.switches', {}, skills.map(([name, items]) => el('div.dip', { 'data-node': true }, el('h3', {}, name), el('ul', {}, items.map((item, i) => el('li', { style: `--wait:${i * 110}ms` }, el('i', {}), el('span', {}, item))))))));

  /* certificates: the boxes on the conveyor. The list under it opens the same ones, because boxes move and a list does not */
  if (certificates.length) {
    section('certificates', 'Certificates',
      el('div.machine', { 'data-node': true, role: 'img', 'aria-label': 'Pixel drawing of a conveyor. Every box is one certificate and gets a stamp. The list below has the same certificates' }, el('canvas', { height: 84 })),
      el('p.how', {}, 'Press a certificate to see what I did and learned.'),
      el('ol.passed', { style: `--wide:${certificates.length % 3 ? Math.min(2, certificates.length) : 3}` }, certificates.map((c, i) => el('li', {}, press(el('button.cert', { 'aria-haspopup': 'dialog' },
        el('span.number', {}, String(i + 1)),
        el('span.what', {}, el('b', {}, c.name), el('span', {}, [c.by, c.year].filter(Boolean).join(', '))),
        c.sample && el('span.sticker', {}, 'Sample')), () => openSheet(certificates, i))))));
    /* the pictures are fetched one by one when the reader comes near, so a press shows them at once */
    const near = new IntersectionObserver(entries => {
      if (!entries.some(e => e.isIntersecting)) return;
      near.disconnect();
      if (navigator.connection?.saveData) return;
      const next = queue => { if (!queue.length) return; const img = new Image(); img.onload = img.onerror = () => next(queue.slice(1)); img.src = queue[0]; };
      next(certificates.filter(c => c.image).map(c => file(c.image)));
    }, { rootMargin: '600px' });
    near.observe($('#certificates'));
  }

  /* ---- the serial terminal ---- */
  const bare = url => String(url).replace(/^(https?:\/\/)?(www\.)?/, '').replace(/\/$/, '');
  /* mail and phone links do nothing where no app is set up, so these rows can also be copied */
  const copyRow = (name, text, href) => {
    const value = el('em', {}, text), said = el('span.said', { role: 'status' });
    const copy = async () => {
      try { await navigator.clipboard.writeText(text); said.textContent = 'Copied'; } catch {
        const range = document.createRange();
        range.selectNodeContents(value);
        getSelection().removeAllRanges();
        getSelection().addRange(range);
        said.textContent = 'Selected, now copy it';
      }
    };
    return el('li', {}, press(el('a', { href }, el('span', {}, name), value), () => { copy(); }), press(el('button.copy', { 'aria-label': 'Copy the ' + name }, 'Copy'), copy), said);
  };
  const linkRow = (name, text, href) => el('li', {}, el('a', { href, ...outside }, el('span', {}, name), el('em', {}, text)));
  section('contact', 'Contact', el('div.display', { 'data-node': true }, el('div.glass', {},
    el('p.dimmed', {}, 'COM3, 115200 baud'), el('p', {}, el('b', {}, '> '), 'link ok'), contact.text && el('p', {}, el('b', {}, '> '), contact.text),
    el('ul', {},
      contact.email && copyRow('email', String(contact.email), 'mailto:' + contact.email),
      contact.phone && copyRow('phone', String(contact.phone), 'tel:' + String(contact.phone).replace(/[^+\d]/g, '')),
      contact.linkedin && linkRow('linkedin', bare(contact.linkedin), web(contact.linkedin, 'https://www.linkedin.com/in/')),
      contact.github && linkRow('github', bare(contact.github), web(contact.github)),
      contact.cv && linkRow('cv', 'open the PDF', file(contact.cv))),
    el('p', {}, el('b', {}, '> '), el('i.cursor', {})))),
el('div.end', {}, el('button.reset', { id: 'reset', 'aria-label': 'Reset. Switches the power off and goes back to the top' }, el('canvas', { width: 40, height: 36, 'aria-hidden': 'true' })), el('span', { 'aria-hidden': 'true' }, 'Reset')));

  /* ---- the datasheet ---- */
  const sheet = $('#sheet'), framed = self !== top; // inside a frame the history belongs to the page around it
  let shelf = projects, current = -1, before = null; // shelf = the list that the open sheet belongs to
  function fillSheet(i) {
    const p = shelf[i], many = shelf.length, isProject = shelf === projects, tags = list(p.tags), facts = Object.entries(isProject ? p.facts ?? {} : { 'Given by': p.by, 'Date': p.year, 'Length': p.length }).filter(([, v]) => v);
    current = i;
    const name = p.video || p.image, half = Math.max(2, Math.ceil(tags.length / 2));
    const media = p.video ? missing(el('video', { src: file(p.video), poster: p.image ? file(p.image) : undefined, controls: true, muted: true, playsinline: true, preload: 'metadata' }), name)
      : p.image && !isProject ? el('a', { href: file(p.image), title: 'Open full size', ...outside }, loading(missing(el('img', { src: file(p.image), alt: `${p.name} certificate` }), name)))
      : p.image ? missing(el('img', { src: file(p.image), alt: p.name }), name) : el('canvas', { width: 64, height: 40, 'data-scene': isProject ? p.screen : 'certificate' });
    const step = (text, by) => press(el('button', {}, text), () => turn(by));
    const pinout = el('canvas', { width: 60, height: half * 11 + 6, 'aria-hidden': 'true' });
    if (tags.length) drawPinout(pinout, tags.length);
    const table = facts.length > 0 && el('table', {}, el('tbody', {}, facts.map(([k, v]) => el('tr', {}, el('th', { scope: 'row' }, k), el('td', {}, String(v))))));
    sheet.replaceChildren(el('div.paper', {},
      el('header', {}, el('div', {}, el('h2', { id: 'sheet-title', tabindex: '-1' }, p.name), el('p', {}, (isProject ? (p.sample ? 'Sample datasheet' : 'Datasheet') : p.sample ? 'Sample certificate' : 'Certificate') + (many > 1 ? `, ${i + 1} of ${many}` : ''))),
        el('nav', {}, many > 1 && [step('Previous', -1), step('Next', 1)], press(el('button.close', {}, 'Close'), shut))),
      el('div.columns', {},
        !isProject ? el('div', {},
          p.about && el('p.lead', {}, p.about),
          list(p.did).length > 0 && [el('h3', {}, 'What I did'), el('ul', {}, list(p.did).map(x => el('li', {}, x)))],
          list(p.learned).length > 0 && [el('h3', {}, 'What I learned'), el('ul', {}, list(p.learned).map(x => el('li', {}, x)))],
          p.pdf && el('p', {}, el('a.link', { href: file(p.pdf), ...outside }, 'Open the PDF')), p.link && el('p', {}, el('a.link', { href: p.link, ...outside }, 'Check it online'))) : el('div', {},
          (p.about || p.short) && [el('h3', {}, 'Description'), p.short && p.about && el('p.lead', {}, p.short), el('p', {}, p.about || p.short)],
          list(p.points).length > 0 && [el('h3', {}, 'How it works'), el('ul', {}, list(p.points).map(x => el('li', {}, x)))],
          p.link && el('p', {}, el('a.link', { href: p.link, ...outside }, 'Open the project page'))),
        el('div', {}, el('figure', {}, media),
          table,
          isProject && tags.length > 0 && [el('h3', {}, 'Pins'), el('div.pinout', {}, pinout, el('ol', {}, tags.map((tag, n) => el('li', {}, el('b', {}, String(n + 1)), String(tag)))))])),
      isProject && list(p.videos).length > 0 && el('div.diagrams.clips', {}, list(p.videos).map(v => el('figure', {},
        el('figcaption', {}, v.text || (v.video ? 'Video' : 'Photo')),
        !v.video ? missing(el('img', { src: file(v.image), alt: `${p.name}: ${v.text || 'photo'}` }), v.image) : missing(el('video', { src: file(v.video), poster: v.image ? file(v.image) : undefined, controls: true, muted: true, playsinline: true, preload: 'metadata' }), v.video)))),
      isProject && list(p.diagrams).length > 0 && el('div.diagrams', {}, list(p.diagrams).map(g => el('figure', {},
        el('figcaption', {}, g.text || 'Diagram', el('span', {}, 'press the picture for full size')),
        el('a', { href: file(g.image), ...outside }, missing(el('img', { src: file(g.image), alt: `${p.name}: ${g.text || 'diagram'}` }), g.image)))))));
    sheet.scrollTop = 0;
    watchScreens();
    $('#sheet-title').focus({ preventScroll: true });
  }
  const turn = by => { fillSheet((current + by + shelf.length) % shelf.length); remember('replaceState'); };
  /* outside a frame the address follows the open sheet, and Back closes it. Next and Previous keep the mark as it is: without one, Close must not leave the page */
  const remember = how => { if (!framed) try { history[how](how === 'pushState' ? { sheet: true } : history.state, '', '#' + shelf[current].id); } catch { /* some browsers refuse this for files */ } };
  let closing = false, waiting = null; // Close steps back in the history, which ends a moment later: a sheet asked for in between waits for it
  function openSheet(from, i, linked = false) {
    if (closing && !linked) { waiting = [from, i]; return; }
    shelf = from;
    before = $$(from === projects ? '.chip' : '.cert')[i];
    if (!sheet.open) sheet.showModal();
    root.classList.add('reading');
    fillSheet(i);
    if (!linked) remember('pushState');
  }
  try { if (!framed) history.scrollRestoration = 'manual'; } catch { /* only a comfort */ } // closing a sheet must not move the page
  function shut() {
    sheet.close();
    if (framed) return;
    try { if (history.state?.sheet) { closing = true; history.back(); } else if (location.hash) history.replaceState(null, '', location.pathname + location.search); } catch { /* the sheet is closed anyway */ }
  }
  sheet.addEventListener('cancel', e => { e.preventDefault(); shut(); });
  /* a click beside the paper closes it, but not when the press began on the paper, as in selecting text */
  let beside = false;
  sheet.addEventListener('pointerdown', e => { beside = e.target === sheet; });
  sheet.addEventListener('click', e => e.target === sheet && beside && shut());
  sheet.addEventListener('close', () => { if (sheet.open) return; root.classList.remove('reading'); sheet.replaceChildren(); before?.focus({ preventScroll: true }); });
  sheet.addEventListener('keydown', e => {
    const by = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
    if (by && shelf.length > 1 && !e.altKey && !e.ctrlKey && !e.metaKey && !e.target.closest('video')) turn(by);
  });

  /* a link to a project or a section starts with the power on */
  function follow() {
    const was = sheet.open || closing;
    let id = '';
    const next = waiting;
    closing = false;
    waiting = null;
    try { id = decodeURIComponent(location.hash.slice(1)); } catch { /* not one of our addresses */ }
    const from = [projects, certificates].find(items => items.some(p => p.id === id)), i = from ? from.findIndex(p => p.id === id) : -1, place = id && $$('section').find(node => node.id === id);
    if (from) { power(); if (!sheet.open || shelf !== from || current !== i) { if (!sheet.open) $$(from === projects ? '.chip' : '.cert')[i].closest('section').scrollIntoView({ behavior: 'instant' }); openSheet(from, i, true); } }
    else if (was) { sheet.close(); if (next) openSheet(...next); } // going back only closes the sheet, the page stays where it is
    else if (place) visit(place);
  }
  addEventListener('popstate', follow);

  /* ---- little screens: only the ones in view are drawn, 15 times a second ---- */
  const screens = new Map();
  const seen = new IntersectionObserver(entries => entries.forEach(e => { const s = screens.get(e.target); if (s) s.visible = e.isIntersecting; }));
  function fit(canvas) {
    /* whole device pixels per dot, so that no dot is wider than its neighbour */
    const room = canvas.parentElement.clientWidth - parseFloat(getComputedStyle(canvas.parentElement).paddingLeft) * 2, whole = Math.floor((room * devicePixelRatio) / 64) / devicePixelRatio, k = whole * 64 > room * 0.86 ? whole : room / 64;
    if (room > 0) canvas.style.width = 64 * k + 'px';
  }
  function watchScreens() {
    for (const canvas of screens.keys()) if (!canvas.isConnected) { seen.unobserve(canvas); screens.delete(canvas); }
    for (const canvas of $$('canvas[data-scene]')) {
      fit(canvas);
      if (screens.has(canvas)) continue;
      screens.set(canvas, { visible: false, offset: 3 + Math.random() * 9 });
      drawScene(canvas, canvas.dataset.scene, 5);
      seen.observe(canvas);
    }
  }
  const machine = $('.machine'), belt = machine && $('canvas', machine);
  let started = 0, boxes = [], aimed = -1;
  /* a press on a box opens its certificate. The box is chosen when the finger goes down, because it moves */
  if (belt) {
    const under = e => { const r = belt.getBoundingClientRect(), x = ((e.clientX - r.left) / r.width) * belt.width, near = boxes.filter(b => Math.abs(b[1] - x) < 20).sort((a, b) => Math.abs(a[1] - x) - Math.abs(b[1] - x))[0]; return near ? near[0] : -1; };
    belt.onpointerdown = e => { aimed = under(e); };
    belt.onpointermove = e => { belt.style.cursor = under(e) >= 0 ? 'pointer' : ''; };
    belt.onclick = e => { const i = aimed >= 0 ? aimed : under(e); aimed = -1; if (i >= 0) openSheet(certificates, i); };
  }

  /* ---- the board and its copper ---- */
  const board = $('#board'), copper = $('#copper'), signal = $('#signal');
  let wires = [], parts = [], size = '', on = false;
  const colour = name => getComputedStyle(root).getPropertyValue(name).trim();
  const seeded = n => { const v = Math.sin(n * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); };

  /* the dots between corner points, with the corners cut at 45 degrees */
  function path(...corners) {
    const dots = [], cut = 5;
    let [x, y] = corners[0];
    dots.push([x, y]);
    const walk = (tx, ty) => { while (x !== tx || y !== ty) { x += Math.sign(tx - x); y += Math.sign(ty - y); dots.push([x, y]); } };
    corners.slice(1).forEach(([tx, ty], i) => {
      const next = corners[i + 2];
      if (next) {
        const long = Math.abs(tx - x) + Math.abs(ty - y), after = Math.abs(next[0] - tx) + Math.abs(next[1] - ty), c = Math.min(cut, long, after);
        walk(tx - Math.sign(tx - x) * c, ty - Math.sign(ty - y) * c);
        walk(tx + Math.sign(next[0] - tx) * c, ty + Math.sign(next[1] - ty) * c);
      } else walk(tx, ty);
    });
    return dots;
  }
  /* one trunk goes down the left edge. Above every row of parts a rail leaves it, with a drop to each part */
  function wire() {
    wires = [];
    parts = [];
    const o = board.getBoundingClientRect(), at = node => { const r = node.getBoundingClientRect(), d = v => Math.round(v / DOT); return { x: d(r.left - o.left), y: d(r.top - o.top), w: d(r.width), h: d(r.height) }; };
    const add = (dots, from, node) => { const w = { dots, from, node, lit: 0, heading: 0 }; wires.push(w); return w; };
    const button = at($('#power')), hero = at($('.hero')), left = o.width < 820 ? 5 : 11, x0 = button.x + Math.round(button.w / 2), y0 = button.y + Math.round(button.h * 0.78);
    const rows = [];
    if (on) for (const node of $$('[data-node]')) { const a = at(node), row = rows.at(-1); if (row && Math.abs(row.y - a.y) < 4) row.nodes.push([node, a]); else rows.push({ y: a.y, nodes: [[node, a]] }); }
    const low = getComputedStyle($('.hero')).display === 'flex' ? at($('.supply')).y + at($('.supply')).h + 5 : hero.y + hero.h - 4;
    if (!rows.length) { add(path([x0, y0], [x0, low], [left, low], [left, Math.round(board.clientHeight / DOT)]), null); return; }
    let trunk = null, y = 0, x = x0;
    rows.forEach((row, r) => {
      const rail = row.y - 9;
      trunk = add(r ? path([left, y], [left, rail]) : path([x0, y0], [x0, low], [left, low], [left, rail]), trunk);
      y = rail;
      let part = trunk;
      x = left;
      for (const [node, a] of row.nodes) {
        const to = a.x + Math.round(a.w / 2);
        part = add(path([x, rail], [to, rail]), part);
        if (to - x > 46) parts.push([Math.round((x + to) / 2), rail, parts.length % 3]);
        add(path([to, rail], [to, row.y + 3]), part, node);
        x = to;
      }
    });
  }

  /* sizes that depend on the window. Whole device pixels per dot here too */
  function measure() {
    const wide = Math.floor((document.body.clientWidth - (innerWidth < 820 ? 8 : 40)) / DOT) * DOT, button = $('#power');
    board.style.width = Math.min(1200, wide) + 'px';
    button.style.width = '';
    button.style.width = (112 * Math.max(1, Math.floor((button.clientWidth * devicePixelRatio) / 112))) / devicePixelRatio + 'px';
    root.classList.toggle('tall', !on && $('#hint').getBoundingClientRect().bottom + scrollY > innerHeight);
    return board.clientWidth + 'x' + board.clientHeight;
  }
  const rest = () => sparks.forEach(spark => { spark.style.opacity = 0; spark.style.transform = 'none'; });
  function layout() {
    rest();
    size = measure();
    $$('canvas[data-scene]').forEach(fit);
    if (belt && belt.clientWidth) { belt.width = Math.min(400, Math.floor(belt.clientWidth / DOT)); boxes = drawMachine(belt, machine.classList.contains('lit') ? (calm ? 2.1 : (performance.now() - started) / 1000) : 0, machine.classList.contains('lit'), certificates.length); }
    const W = Math.ceil(board.clientWidth / DOT), H = Math.ceil(board.clientHeight / DOT);
    const lit = new Map(wires.map((w, i) => [i, w.lit / w.dots.length]));
    const count = wires.length;
    wire();
    if (count === wires.length) wires.forEach((w, i) => { w.lit = Math.round((lit.get(i) ?? 0) * w.dots.length); });
    for (const canvas of [copper, signal]) { canvas.width = W; canvas.height = H; canvas.style.width = W * DOT + 'px'; canvas.style.height = H * DOT + 'px'; }

    const d = pen(copper), mask = colour('--mask'), light = colour('--mask-light'), dark = colour('--mask-dark'), bench = colour('--bench');
    d.r(0, 0, W, H, mask);
    /* faint tracks under the paint, only for the looks */
    for (let n = 0; n < (W * H) / 6500; n++) { // from the top down, so a longer page keeps the ones it has
      const lanes = 3 + Math.floor(seeded(n) * 4), x = Math.floor(seeded(n + 50) * W), y = Math.floor(((n + seeded(n + 99)) * 6500) / W), down = 20 + Math.floor(seeded(n + 7) * 90), side = seeded(n + 3) < 0.5 ? -1 : 1, long = 10 + Math.floor(seeded(n + 12) * 22), more = 14 + Math.floor(seeded(n + 21) * 60);
      for (let k = 0; k < lanes; k++) {
        const a = x + k * 4, turn = y + down - side * k * 2;
        d.r(a, y, 1, turn - y, light);
        for (let i = 0; i < long; i++) d.r(a + side * i, turn + i, 1, 1, light);
        d.r(a + side * long, turn + long, 1, more, light);
        for (const [vx, vy] of [[a, y], [a + side * long, turn + long + more]]) { d.r(vx - 1, vy - 1, 3, 3, light); d.r(vx, vy, 1, 1, dark); }
      }
    }
    /* shadows of the parts */
    const o = board.getBoundingClientRect();
    if (on) for (const node of $$('[data-node]')) { const r = node.getBoundingClientRect(); d.r((r.left - o.left) / DOT + 3, (r.top - o.top) / DOT + 4, r.width / DOT, r.height / DOT, '#0005'); }
    for (const w of wires) for (const [x, y] of w.dots) d.r(x - 3, y - 3, 7, 7, mask);
    for (const [edge, colours] of [[5, '#6e3a18'], [3, '#c47a3c'], [1, '#eab077']]) for (const w of wires) for (const [x, y] of w.dots) d.r(x - (edge >> 1), y - (edge >> 1), edge, edge, colours);
    for (const w of wires) if (w.from && !w.node) { const [x, y] = w.dots[0]; via(d, x, y, '#c47a3c'); }
    parts.forEach(p => drawPart(d, ...p, true));
    /* the rim and the four screw holes */
    d.r(0, 0, W, 2, light); d.r(0, 0, 2, H, light); d.r(W - 2, 0, 2, H, dark); d.r(0, H - 4, W, 2, dark); d.r(0, H - 2, W, 2, '#a98a45');
    for (const [x, y] of [[0, 0], [W - 2, 0], [0, H - 2], [W - 2, H - 2]]) d.r(x, y, 2, 2, bench);
    if (W > 270) for (const x of [11, W - 12]) for (const y of [11, H - 14]) { d.disc(x, y, 5, GOLD[2]); d.disc(x - 1, y - 1, 4, GOLD[3]); d.disc(x, y, 4, GOLD[1]); d.disc(x, y, 3, bench); }
    glow(true);
    wake();
  }
  const via = (d, x, y, c) => { d.r(x - 2, y - 2, 5, 5, c); d.r(x - 1, y - 1, 3, 3, '#20252d'); };

  /* ---- the signal ---- */
  const HOT = [[7, '#ffb52e55'], [5, '#ffb52e'], [3, '#fff1b8']];
  function glow(all = false) {
    const d = pen(signal);
    let drawn = false;
    for (const w of wires) {
      const from = all ? 0 : w.shown ?? 0, to = w.lit;
      if (to <= from) continue;
      drawn = true;
      for (const [edge, colours] of HOT) for (let i = Math.max(0, from - 4); i < to; i++) { const [x, y] = w.dots[i]; if (edge === 7 && i < from) continue; d.r(x - (edge >> 1), y - (edge >> 1), edge, edge, colours); }
      w.shown = to;
    }
    if (drawn) { for (const w of wires) if (w.from && w.lit && !w.node) via(d, ...w.dots[0], '#ffe08a'); parts.forEach(([x, y, kind]) => drawPart(d, x, y, kind)); }
  }
  const sparks = Array.from({ length: 9 }, () => { const b = el('b.spark', { 'aria-hidden': 'true' }); board.append(b); return b; });
  let awake = false, then = 0, tick = 0, blink = 0;
  function run(dt, now) {
    const top = board.getBoundingClientRect().top, end = scrollY + innerHeight >= root.scrollHeight - 4;
    /* the signal stays a little below the middle of the window, and reaches everything at the end of the page */
    const limit = end ? Infinity : Math.max($('.hero').offsetHeight + 40, innerHeight * 0.72 - top) / DOT, above = (-top - 60) / DOT;
    for (const w of wires) {
      if (w.from && w.from.lit < w.from.dots.length) continue;
      let go = calm ? Infinity : dt * 300;
      while (go > 0 && w.lit < w.dots.length && w.dots[w.lit][1] <= limit) { if (w.dots[w.lit][1] > above) go--; w.lit++; }
      if (w.node && w.lit === w.dots.length && !w.node.classList.contains('lit')) { w.node.classList.add('lit'); if (w.node === machine) started = now; }
    }
    glow();
    /* sparks run along the lit copper that is in view */
    const low = (innerHeight - top) / DOT, alive = wires.filter(w => w.lit > 14 && w.dots[0][1] < low && w.dots[w.lit - 1][1] > above);
    sparks.forEach((spark, i) => {
      const w = !calm && alive[i % alive.length || 0], s = w ? Math.floor(now * 0.09 + i * 71) % (w.dots.length + 40) : 0, dot = w && s < w.lit && w.dots[s];
      const seen = dot && !parts.some(([x, y]) => Math.abs(dot[0] - x) < 12 && Math.abs(dot[1] - y) < 5); // they pass under the parts
      spark.style.opacity = seen ? 1 : 0;
      spark.style.transform = dot ? `translate(${(dot[0] - 1) * DOT}px, ${(dot[1] - 1) * DOT}px)` : 'none';
    });
  }
  function frame(now) {
    if (!awake) return;
    if (on && !sheet.open) run(Math.min(0.05, (now - then) / 1000), now);
    then = now;
    if (!on && !calm && now - blink > 550) { blink = now; dim = !dim; drawSupply($('#supply'), false, dim); }
    if (on && now - tick > 66) {
      tick = now;
      for (const [canvas, s] of screens) if (s.visible && !calm && (sheet.open ? sheet.contains(canvas) : canvas.closest('.lit'))) drawScene(canvas, canvas.dataset.scene, now / 1000 + s.offset);
      if (belt && !sheet.open && machine.classList.contains('lit')) { const r = machine.getBoundingClientRect(); if (r.bottom > 0 && r.top < innerHeight) boxes = drawMachine(belt, calm ? 2.1 : Math.max(0, now - started) / 1000, true, certificates.length); }
    }
    if (calm && !on) awake = false; else requestAnimationFrame(frame);
  }
  let dim = true;
  const wake = () => { if (!awake) { awake = true; then = performance.now(); requestAnimationFrame(frame); } };

  /* ---- power: until the button is pressed there is only the first screen, so there is nothing to scroll to ---- */
  let dying;
  function show() {
    root.classList.toggle('on', on);
    root.classList.toggle('locked', !on);
    root.classList.remove('ask', 'dying');
    clearTimeout(dying);
    drawSupply($('#supply'), on, true);
    $('#power-text').textContent = on ? 'Switch the power off' : 'Power on';
    $('#power').title = on ? 'Press again to switch it off' : '';
    $('#hint').textContent = on ? 'Power on, scroll down' : 'Press to start';
    for (const button of $$('button', nav)) button.setAttribute('aria-disabled', String(!on));
  }
  function power() {
    if (on) return;
    on = true;
    show();
    layout();
  }
  /* everything goes dark, and the page is locked at the top again */
  function off() {
    if (!on) return;
    if (sheet.open) shut();
    on = false;
    wires = [];
    $$('.lit').forEach(node => node.classList.remove('lit'));
    show();
    scrollTo({ top: 0, behavior: 'instant' });
    layout();
    root.classList.add('dying');
    $('#hint').textContent = 'Power off';
    dying = setTimeout(show, 1300);
    $('#power').focus({ preventScroll: true });
    if (!framed && location.hash) try { history.replaceState(null, '', location.pathname + location.search); } catch { /* only the address */ }
  }
  /* the power button switches on and off. The second half of a double tap is ignored, or it would look broken */
  let down = null, handled = false, switched = -9999;
  const toggle = () => { const now = performance.now(); if (now - switched < 600) return; switched = now; if (on) off(); else power(); };
  $('#power').onpointerdown = e => { down = e.button ? null : [e.clientX, e.clientY]; handled = false; };
  $('#power').onpointercancel = () => { down = null; };
  /* reacts when the finger lifts: some browsers drop the click that follows a swipe */
  $('#power').onpointerup = e => { if (down && Math.hypot(e.clientX - down[0], e.clientY - down[1]) < 15) { handled = true; toggle(); } down = null; };
  $('#power').onkeydown = e => { if (e.repeat) e.preventDefault(); };
  $('#power').onclick = e => { if (handled && e.detail) handled = false; else toggle(); };
  /* reset: the cap goes down first, then everything goes off */
  const reset = $('#reset'), cap = isDown => drawReset($('canvas', reset), isDown);
  let resetting = false;
  cap(false);
  reset.onpointerdown = () => cap(true);
  reset.onpointerleave = reset.onpointercancel = () => { if (!resetting) cap(false); };
  reset.onclick = () => { if (resetting) return; resetting = true; cap(true); setTimeout(() => { resetting = false; cap(false); switched = performance.now(); off(); }, 260); };
  /* holding the key a little too long must not scroll the page away */
  let holding = false;
  addEventListener('keydown', e => {
    if (e.key !== 'Enter' && e.key !== ' ') return;
    if (holding && e.repeat) e.preventDefault();
    else if (!on && !e.target.closest('a, button')) { e.preventDefault(); holding = true; switched = performance.now(); power(); }
  });
  addEventListener('keyup', () => { holding = false; });

  const resized = () => { if (measure() !== size) layout(); };
  new ResizeObserver(resized).observe(board);
  addEventListener('resize', resized);
  if (notices.length) board.before(el('div.notice', {}, el('b', {}, 'To fix in content.js'), notices.map(text => el('p', {}, text))));
  show();
  layout();
  watchScreens();
  document.fonts?.ready.then(layout);
  built = true;
  if (location.hash) follow();
}
