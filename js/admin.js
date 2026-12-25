/* ═══════════════════════════════════════════════════════════════
   ADMIN DASHBOARD
   Edits the portfolio content stored in MongoDB through /api.
════════════════════════════════════════════════════════════════ */

const KEY = 'portfolio-admin-password';
const getPw = () => { try { return sessionStorage.getItem(KEY) || ''; } catch { return ''; } };
const setPw = v => { try { v ? sessionStorage.setItem(KEY, v) : sessionStorage.removeItem(KEY); } catch { } };

async function api(path, { method = 'GET', body, password = getPw() } = {}) {
    const res = await fetch(`/api${path}`, {
        method,
        headers: {
            ...(body ? { 'Content-Type': 'application/json' } : {}),
            ...(password ? { 'x-admin-password': password } : {})
        },
        body: body ? JSON.stringify(body) : undefined
    });
    const data = await res.json().catch(() => ({}));
    if (res.status === 401) { logout(); throw new Error(data.error || 'Please sign in again.'); }
    if (!res.ok) throw new Error(data.error || `Request failed (${res.status}).`);
    return data;
}

/* ─── What each section looks like in the editor ───────────────
   Field types: text | textarea | list (one per line) | bool | select | image | icon | color
   groups: [title, description, [field keys]] — how the form is split up
──────────────────────────────────────────────────────────────── */
const SECTIONS = [
    {
        id: 'profile', label: 'Profile', icon: 'bi-person', kind: 'object',
        help: 'The quote beside your photo and the "About Me" text.',
        fields: [
            { k: 'quote', label: 'Hero quote', type: 'textarea', rows: 3 },
            { k: 'about', label: 'About Me', type: 'textarea', rows: 12, hint: 'Leave a blank line between paragraphs.' }
        ],
        groups: [
            ['Hero', 'The short quote next to your photo at the top of the page.', ['quote']],
            ['About', 'Your introduction in the About section.', ['about']]
        ]
    },
    {
        id: 'projects', label: 'Projects', icon: 'bi-kanban', title: 'title', noun: 'project',
        help: 'Cards in the Projects carousel, in this order. Put your best work first.',
        sub: p => (p.tags || []).join(' · '),
        blank: { title: 'New project', desc: '', tags: [], icon: 'bi-cpu-fill', img: '', link: '', award: '' },
        fields: [
            { k: 'title', label: 'Title', type: 'text', required: true, wide: true },
            { k: 'desc', label: 'Description', type: 'textarea', rows: 4, hint: 'What it is, what you did, and a result (numbers help).' },
            { k: 'tags', label: 'Tags', type: 'list', rows: 3, hint: 'One per line, e.g. Python.' },
            { k: 'award', label: 'Award / highlight', type: 'text', placeholder: '🏆 Champion — …' },
            { k: 'img', label: 'Cover image', type: 'image', hint: 'Optional. Without an image, the icon is shown.' },
            { k: 'icon', label: 'Icon', type: 'icon' },
            { k: 'link', label: 'Project link', type: 'text', placeholder: 'https://github.com/…', hint: 'Optional. Leave empty to hide the arrow button.' }
        ],
        groups: [
            ['Details', 'What visitors read on the card.', ['title', 'desc', 'tags', 'award']],
            ['Media', 'The top of the card shows the image, or the icon if there is none.', ['img', 'icon']],
            ['Link', 'Where the card\'s arrow button goes.', ['link']]
        ]
    },
    {
        id: 'experience', label: 'Experience', icon: 'bi-briefcase', title: 'co', noun: 'experience',
        help: 'Your work and organization timeline, newest first.',
        sub: e => [e.ro, e.dt].filter(Boolean).join(' · '),
        blank: { co: 'New organization', dt: '', ro: '', de: '' },
        fields: [
            { k: 'co', label: 'Organization', type: 'text', required: true },
            { k: 'ro', label: 'Role', type: 'text' },
            { k: 'dt', label: 'Dates', type: 'text', placeholder: '2025 – Present' },
            { k: 'de', label: 'Description', type: 'textarea', rows: 3 }
        ],
        groups: [['Role', 'Shown as one entry on the timeline.', ['co', 'ro', 'dt', 'de']]]
    },
    {
        id: 'education', label: 'Education', icon: 'bi-mortarboard', title: 'school', noun: 'school',
        help: 'School cards in the Education section.',
        sub: e => e.deg,
        blank: { school: 'New school', deg: '', logo: '', bg: '', accent: '#005b35', full: false, highlights: [], badges: [] },
        fields: [
            { k: 'school', label: 'School', type: 'text', required: true },
            { k: 'deg', label: 'Degree / program', type: 'text' },
            { k: 'highlights', label: 'Highlighted badges', type: 'list', rows: 3, hint: 'One per line, shown in green (years, GPA).' },
            { k: 'badges', label: 'Other badges', type: 'list', rows: 3, hint: 'One per line.' },
            { k: 'logo', label: 'Logo', type: 'image' },
            { k: 'bg', label: 'Banner background', type: 'image' },
            { k: 'accent', label: 'Accent colour', type: 'color' },
            { k: 'full', label: 'Show as a wide card', type: 'bool' }
        ],
        groups: [
            ['School', null, ['school', 'deg']],
            ['Badges', 'Small labels under the degree.', ['highlights', 'badges']],
            ['Appearance', 'How the card looks.', ['logo', 'bg', 'accent', 'full']]
        ]
    },
    {
        id: 'awards', label: 'Awards', icon: 'bi-trophy', title: 't', noun: 'award',
        help: 'Award cards. The first three highlighted awards get the big panels at the top, and the first of those is the largest.',
        sub: a => [a.o, a.dt].filter(Boolean).join(' · '),
        blank: { dt: '', t: 'New award', o: '', ico: 'bi-award-fill', top: false },
        fields: [
            { k: 't', label: 'Award', type: 'text', required: true, wide: true },
            { k: 'o', label: 'Organization / detail', type: 'text' },
            { k: 'dt', label: 'Date', type: 'text', placeholder: 'Nov 2026' },
            { k: 'ico', label: 'Icon', type: 'icon' },
            { k: 'top', label: 'Highlight this award', type: 'bool', hint: 'Its picture is picked from the title: Champion, Runner-Up, Gold / Silver / Bronze Medal, or a star.' }
        ],
        groups: [
            ['Award', null, ['t', 'o', 'dt']],
            ['Appearance', null, ['ico', 'top']]
        ]
    },
    {
        id: 'certs', label: 'Certifications', icon: 'bi-patch-check', kind: 'strings',
        help: 'Shown as pills under Awards.',
        field: { label: 'Certifications', hint: 'One per line, in the order you want them shown.', rows: 12 }
    },
    {
        id: 'gallery', label: 'Gallery', icon: 'bi-images', title: 'label', noun: 'photo',
        help: 'Photos in the Gallery. Filter buttons appear once you use more than one category.',
        sub: g => CATS[g.cat],
        blank: { img: '', label: '', cat: 'competitions', span: 'sq' },
        fields: [
            { k: 'img', label: 'Photo', type: 'image', required: true },
            { k: 'label', label: 'Caption', type: 'text' },
            { k: 'cat', label: 'Category', type: 'select', options: [['competitions', 'Competitions'], ['awards', 'Awards'], ['volunteerism', 'Volunteerism'], ['orgs', 'Organizations']] },
            { k: 'span', label: 'Shape', type: 'select', options: [['sq', 'Square'], ['tall', 'Tall'], ['wide', 'Wide']] }
        ],
        groups: [
            ['Photo', 'Shown in the gallery grid.', ['img']],
            ['Details', null, ['label', 'cat', 'span']]
        ]
    },
    {
        id: 'skills', label: 'Skills', icon: 'bi-tools', title: 'g', noun: 'skill group',
        help: 'Skill groups in the About section.',
        sub: s => `${(s.items || []).length} skills`,
        blank: { g: 'New group', color: 'red', items: [] },
        fields: [
            { k: 'g', label: 'Group name', type: 'text', required: true },
            { k: 'color', label: 'Colour', type: 'select', options: [['red', 'Red'], ['purple', 'Purple'], ['green', 'Green'], ['blue', 'Blue'], ['yellow', 'Yellow'], ['teal', 'Teal']] },
            { k: 'items', label: 'Skills', type: 'list', rows: 6, hint: 'One per line.' }
        ],
        groups: [
            ['Group', null, ['g', 'color']],
            ['Skills', null, ['items']]
        ]
    }
];
const CATS = { competitions: 'Competitions', awards: 'Awards', volunteerism: 'Volunteerism', orgs: 'Organizations' };

// How the sidebar is grouped
const NAV = [
    [null, ['overview']],
    ['Content', ['profile', 'projects', 'experience', 'education']],
    ['Recognition', ['awards', 'certs']],
    ['Media & skills', ['gallery', 'skills']]
];

/* ─── State ────────────────────────────────────────────────── */
let saved = null;     // last content from the server
let draft = null;     // what's being edited
let current = 'overview';
let openItem = null;  // index of the expanded item
let query = '';       // search text

const $ = id => document.getElementById(id);
const clone = o => JSON.parse(JSON.stringify(o));
const sectionOf = id => SECTIONS.find(s => s.id === id);
const isDirty = id => !!sectionOf(id) && JSON.stringify(draft?.[id]) !== JSON.stringify(saved?.[id]);
const anyDirty = () => !!draft && SECTIONS.some(s => isDirty(s.id));
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const imgSrc = u => (u || '').replace(/\\/g, '/');
const countOf = s => s.kind === 'object' ? null : (draft[s.id] || []).length;

function timeAgo(iso) {
    if (!iso) return 'never';
    const d = new Date(iso), m = Math.round((Date.now() - d) / 60000);
    if (m < 1) return 'just now';
    if (m < 60) return `${m} min ago`;
    if (m < 1440) return `${Math.round(m / 60)} h ago`;
    return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
}

function toast(msg, isErr = false) {
    const t = $('toast');
    t.innerHTML = `<i class="bi ${isErr ? 'bi-exclamation-circle' : 'bi-check-circle'}"></i> ${esc(msg)}`;
    t.className = 'toast show' + (isErr ? ' err' : '');
    clearTimeout(toast._t);
    toast._t = setTimeout(() => t.className = 'toast', 3400);
}

/* ─── Login ────────────────────────────────────────────────── */
function showLogin() { $('appView').hidden = true; $('loginView').hidden = false; $('pw').focus(); }
function logout() { setPw(''); saved = draft = null; showLogin(); }

$('loginForm').addEventListener('submit', async e => {
    e.preventDefault();
    $('loginErr').textContent = '';
    const btn = e.submitter; btn.disabled = true;
    const pw = $('pw').value;
    try {
        await api('/login', { method: 'POST', password: pw });
        setPw(pw);
        $('pw').value = '';
        await start();
    } catch (err) { $('loginErr').textContent = err.message; }
    finally { btn.disabled = false; }
});
$('logoutBtn').onclick = () => {
    if (anyDirty() && !confirm('You have unsaved changes. Sign out anyway?')) return;
    logout();
};

async function start() {
    try {
        saved = await api('/admin/content');
    } catch (err) {
        if (!getPw()) return;
        $('loginView').hidden = true; $('appView').hidden = false;
        $('panel').innerHTML = `<div class="empty err"><i class="bi bi-exclamation-triangle"></i><p>${esc(err.message)}</p></div>`;
        return;
    }
    draft = clone(saved);
    $('loginView').hidden = true;
    $('appView').hidden = false;
    renderAll();
}

/* ─── Navigation ───────────────────────────────────────────── */
function go(id) {
    current = id; openItem = null; query = '';
    closeNav();
    renderAll();
    window.scrollTo(0, 0);
}
function renderAll() { renderTabs(); renderTopbar(); renderPanel(); }

function renderTabs() {
    const link = id => {
        const s = sectionOf(id) || { id, label: 'Overview', icon: 'bi-grid' };
        const active = id === current;
        const count = sectionOf(id) && s.kind !== 'object' ? `<span class="count">${countOf(s)}</span>` : '';
        const hasFill = !['bi-images', 'bi-tools'].includes(s.icon);
        return `<button class="nav-link${active ? ' active' : ''}" data-id="${id}"${active ? ' aria-current="page"' : ''}>
            <i class="bi ${s.icon}${active && hasFill ? '-fill' : ''}"></i><span>${s.label}</span>
            ${isDirty(id) ? '<span class="dot" title="Unsaved changes"></span>' : count}</button>`;
    };
    $('tabs').innerHTML = NAV.map(([title, ids]) =>
        `<div class="nav-group">${title ? `<div class="nav-title">${title}</div>` : ''}${ids.map(link).join('')}</div>`).join('');
    $('tabs').querySelectorAll('.nav-link').forEach(b => b.onclick = () => go(b.dataset.id));
    updateSavebar();
}

function renderTopbar() {
    const s = sectionOf(current);
    $('crumbs').innerHTML = s
        ? `<button class="crumb" data-go="overview">Dashboard</button><i class="bi bi-chevron-right"></i><span>${s.label}</span>`
        : `<span>Dashboard</span>`;
    $('crumbs').querySelector('[data-go]')?.addEventListener('click', () => go('overview'));
    $('status').innerHTML = anyDirty()
        ? `<span class="pill warn"><i class="bi bi-circle-fill"></i> Unsaved changes</span>`
        : `<span class="pill ok"><i class="bi bi-check-circle-fill"></i> Saved</span><span class="updated">Updated ${timeAgo(saved.updatedAt)}</span>`;
}

function updateSavebar() {
    const dirty = isDirty(current);
    $('savebar').hidden = !dirty;
    if (dirty) $('saveMsg').textContent = `Unsaved changes in ${sectionOf(current).label}`;
}

const closeNav = () => document.body.classList.remove('nav-open');
$('menuBtn').onclick = () => document.body.classList.add('nav-open');
$('scrim').onclick = closeNav;

/* ─── Field rendering ──────────────────────────────────────── */
function fieldHTML(f, value, path) {
    const id = `f-${path}-${f.k}`.replace(/\W/g, '-');
    const hint = f.hint ? `<small class="hint">${esc(f.hint)}</small>` : '';
    const req = f.required ? ' required' : '';
    const label = `<label for="${id}">${esc(f.label)}${f.required ? ' <span class="req">*</span>' : ''}</label>`;
    const data = `data-k="${f.k}" data-type="${f.type}"`;
    switch (f.type) {
        case 'textarea':
            return `<div class="field wide">${label}<textarea id="${id}" ${data} rows="${f.rows || 3}"${req}>${esc(value)}</textarea>${hint}</div>`;
        case 'list':
            return `<div class="field">${label}<textarea id="${id}" ${data} rows="${f.rows || 3}">${esc((value || []).join('\n'))}</textarea>${hint}</div>`;
        case 'bool':
            return `<div class="field check"><label class="switch"><input type="checkbox" id="${id}" ${data}${value ? ' checked' : ''}><span class="track"></span> ${esc(f.label)}</label>${hint}</div>`;
        case 'select':
            return `<div class="field">${label}<select id="${id}" ${data}>${f.options.map(([v, l]) => `<option value="${v}"${v === value ? ' selected' : ''}>${esc(l)}</option>`).join('')}</select>${hint}</div>`;
        case 'color':
            return `<div class="field">${label}<div class="row-inline"><input type="color" value="${esc(value || '#005b35')}" data-mirror="${id}" aria-label="Pick a colour"><input id="${id}" ${data} type="text" value="${esc(value)}" placeholder="#005b35"></div>${hint}</div>`;
        case 'icon':
            return `<div class="field">${label}<div class="row-inline"><span class="icon-prev"><i class="bi ${esc(value)}"></i></span><input id="${id}" ${data} type="text" value="${esc(value)}" placeholder="bi-trophy-fill"></div><small class="hint">Browse names at <a href="https://icons.getbootstrap.com/" target="_blank" rel="noopener">icons.getbootstrap.com</a> and add <code>bi-</code> in front.</small></div>`;
        case 'image':
            return `<div class="field wide">${label}
                <div class="img-field">
                    <div class="img-prev">${value ? `<img src="${esc(imgSrc(value))}" alt="">` : '<i class="bi bi-image"></i><small>No image</small>'}</div>
                    <div class="img-controls">
                        <div class="row-inline">
                            <label class="btn"><i class="bi bi-upload"></i> Upload photo<input type="file" accept="image/*" data-upload="${id}" hidden></label>
                            ${value ? `<button type="button" class="btn ghost" data-clear="${id}"><i class="bi bi-x-lg"></i> Remove</button>` : ''}
                        </div>
                        <input id="${id}" ${data} type="text" value="${esc(value)}" placeholder="…or paste an image link"${req}>
                        ${hint}
                    </div>
                </div></div>`;
        default:
            return `<div class="field${f.wide ? ' wide' : ''}">${label}<input id="${id}" ${data} type="text" value="${esc(value)}" placeholder="${esc(f.placeholder || '')}"${req}>${hint}</div>`;
    }
}

function formHTML(s, value, path) {
    const groups = s.groups || [[null, null, s.fields.map(f => f.k)]];
    return groups.map(([title, desc, keys]) => `<section class="fgroup">
        ${title ? `<div class="fgroup-head"><h3>${esc(title)}</h3>${desc ? `<p>${esc(desc)}</p>` : ''}</div>` : ''}
        <div class="fgroup-body">${keys.map(k => fieldHTML(s.fields.find(f => f.k === k), value?.[k], path)).join('')}</div>
    </section>`).join('');
}

function readField(input) {
    switch (input.dataset.type) {
        case 'bool': return input.checked;
        case 'list': return input.value.split('\n').map(s => s.trim()).filter(Boolean);
        default: return input.value;
    }
}

/* ─── Overview ─────────────────────────────────────────────── */
function overviewHTML() {
    const cards = SECTIONS.map(s => {
        const n = countOf(s);
        const meta = n === null ? 'Quote & About text' : `${n} ${n === 1 ? 'item' : 'items'}`;
        return `<button class="stat" data-go="${s.id}">
            <span class="stat-icon"><i class="bi ${s.icon}"></i></span>
            <span class="stat-body"><b>${s.label}</b><small>${meta}</small></span>
            ${isDirty(s.id) ? '<span class="pill warn sm">Unsaved</span>' : '<i class="bi bi-arrow-right stat-go"></i>'}
        </button>`;
    }).join('');
    return `<div class="page-head"><div><h1>Dashboard</h1>
            <p class="muted">Everything on your portfolio, in one place. Pick a section to edit it.</p></div>
            <a class="btn" href="./" target="_blank" rel="noopener"><i class="bi bi-box-arrow-up-right"></i> View live site</a></div>
        <div class="stats">${cards}</div>
        <div class="tips">
            <h2><i class="bi bi-lightbulb"></i> How editing works</h2>
            <ol>
                <li><b>Each section saves on its own.</b> Make your changes, then click <b>Save changes</b> at the bottom.</li>
                <li><b>Changes go live within about a minute.</b> The site keeps a short copy so it loads fast.</li>
                <li><b>Order matters.</b> Items appear on the site in the order shown here. Use the arrows to move them.</li>
                <li><b>Photos are resized for you.</b> Upload straight from your phone or computer.</li>
            </ol>
        </div>`;
}

/* ─── Panel ────────────────────────────────────────────────── */
function renderPanel() {
    const panel = $('panel');
    if (current === 'overview') {
        panel.innerHTML = overviewHTML();
        panel.querySelectorAll('[data-go]').forEach(b => b.onclick = () => go(b.dataset.go));
        return;
    }
    const s = sectionOf(current);
    const n = countOf(s);
    const head = `<div class="page-head"><div>
            <h1>${s.label}${n !== null && !s.kind ? ` <span class="count-pill">${n}</span>` : ''}</h1>
            <p class="muted">${esc(s.help)}</p></div>
        ${s.kind ? '' : `<button class="btn primary" id="addBtn"><i class="bi bi-plus-lg"></i> Add ${s.noun}</button>`}</div>`;

    let body = '';
    if (s.kind === 'object') {
        body = `<div class="card"><div class="card-body flat" data-path="obj">${formHTML(s, draft[s.id], 'obj')}</div></div>`;
    } else if (s.kind === 'strings') {
        const f = { k: 'list', type: 'list', ...s.field };
        body = `<div class="card"><div class="card-body flat" data-path="strings"><section class="fgroup"><div class="fgroup-head"><h3>List</h3><p>${esc(s.help)}</p></div><div class="fgroup-body one">${fieldHTML(f, draft[s.id], 'strings')}</div></section></div></div>`;
    } else {
        const items = draft[s.id] || [];
        body = items.length
            ? `<div class="toolbar"><div class="search"><i class="bi bi-search"></i><input id="search" type="search" placeholder="Search ${s.label.toLowerCase()}…" aria-label="Search ${s.label.toLowerCase()}"></div>
                <span class="muted small">Shown on the site in this order</span></div>
               <div class="list">${items.map((item, i) => itemHTML(s, item, i, items.length)).join('')}</div>
               <div class="empty" id="noMatch" hidden><i class="bi bi-search"></i><p>Nothing matches your search.</p></div>`
            : `<div class="empty"><i class="bi bi-inbox"></i><p>No ${s.label.toLowerCase()} yet.</p><button class="btn primary" id="addBtn2"><i class="bi bi-plus-lg"></i> Add ${s.noun}</button></div>`;
    }
    panel.innerHTML = head + body;
    bindPanel(s);
}

function itemHTML(s, item, i, n) {
    const open = openItem === i;
    const title = item[s.title] || '(untitled)';
    const sub = s.sub?.(item) || '';
    const thumb = item.img || item.logo;
    return `<div class="item${open ? ' open' : ''}" data-i="${i}" data-text="${esc((title + ' ' + sub).toLowerCase())}">
        <div class="item-head">
            <span class="item-num">${String(i + 1).padStart(2, '0')}</span>
            <button class="item-toggle" data-toggle="${i}" aria-expanded="${open}">
                ${thumb ? `<img class="thumb" src="${esc(imgSrc(thumb))}" alt="" loading="lazy">` : `<span class="thumb icon"><i class="bi ${esc(item.icon || item.ico || s.icon)}"></i></span>`}
                <span class="item-title"><b>${esc(title)}</b><small>${esc(sub)}</small></span>
                ${item.top ? '<span class="pill red sm">Highlighted</span>' : ''}
            </button>
            <div class="item-actions">
                <button class="icon-btn" data-move="${i},-1" ${i === 0 ? 'disabled' : ''} aria-label="Move up" title="Move up"><i class="bi bi-arrow-up"></i></button>
                <button class="icon-btn" data-move="${i},1" ${i === n - 1 ? 'disabled' : ''} aria-label="Move down" title="Move down"><i class="bi bi-arrow-down"></i></button>
                <button class="icon-btn hide-sm" data-dup="${i}" aria-label="Duplicate" title="Duplicate"><i class="bi bi-copy"></i></button>
                <button class="icon-btn danger" data-del="${i}" aria-label="Delete" title="Delete"><i class="bi bi-trash3"></i></button>
                <button class="icon-btn" data-toggle="${i}" aria-label="${open ? 'Collapse' : 'Edit'}" title="${open ? 'Collapse' : 'Edit'}"><i class="bi bi-chevron-down chev"></i></button>
            </div>
        </div>
        ${open ? `<div class="item-body" data-path="${i}">${formHTML(s, item, i)}
            <div class="item-foot"><button class="btn ghost" data-toggle="${i}">Done</button></div></div>` : ''}
    </div>`;
}

function applyFilter() {
    const panel = $('panel'), q = query.trim().toLowerCase();
    let shown = 0;
    panel.querySelectorAll('.item[data-i]').forEach(c => {
        const ok = !q || c.dataset.text.includes(q);
        c.hidden = !ok;
        if (ok) shown++;
    });
    if ($('noMatch')) $('noMatch').hidden = shown > 0;
}

function bindPanel(s) {
    const panel = $('panel');

    const add = () => {
        draft[s.id] = [clone(s.blank), ...(draft[s.id] || [])];
        openItem = 0; query = '';
        changed(true);
        panel.querySelector('.item.open input, .item.open textarea')?.focus();
    };
    $('addBtn')?.addEventListener('click', add);
    $('addBtn2')?.addEventListener('click', add);

    const search = $('search');
    if (search) {
        search.value = query;
        search.addEventListener('input', () => { query = search.value; applyFilter(); });
        applyFilter();
    }

    panel.querySelectorAll('[data-toggle]').forEach(b => b.onclick = () => {
        const i = +b.dataset.toggle;
        openItem = openItem === i ? null : i;
        renderPanel();
        if (openItem !== null) panel.querySelector(`.item[data-i="${i}"]`)?.scrollIntoView({ block: 'nearest' });
    });
    panel.querySelectorAll('[data-move]').forEach(b => b.onclick = () => {
        const [i, d] = b.dataset.move.split(',').map(Number);
        const list = draft[s.id];
        [list[i], list[i + d]] = [list[i + d], list[i]];
        if (openItem === i) openItem = i + d; else if (openItem === i + d) openItem = i;
        changed(true);
    });
    panel.querySelectorAll('[data-dup]').forEach(b => b.onclick = () => {
        const i = +b.dataset.dup;
        draft[s.id].splice(i + 1, 0, clone(draft[s.id][i]));
        openItem = i + 1;
        changed(true);
    });
    panel.querySelectorAll('[data-del]').forEach(b => b.onclick = () => {
        const i = +b.dataset.del;
        const name = draft[s.id][i][s.title] || `this ${s.noun}`;
        if (!confirm(`Delete "${name}"?\n\nYou can still click Discard before saving to get it back.`)) return;
        draft[s.id].splice(i, 1);
        openItem = null;
        changed(true);
    });

    // Typing updates the draft without re-rendering (so the cursor stays put)
    panel.querySelectorAll('[data-k]').forEach(input => {
        const ev = input.type === 'checkbox' || input.tagName === 'SELECT' ? 'change' : 'input';
        input.addEventListener(ev, () => {
            const path = input.closest('[data-path]').dataset.path;
            const v = readField(input);
            if (path === 'obj') draft[s.id] = { ...draft[s.id], [input.dataset.k]: v };
            else if (path === 'strings') draft[s.id] = v;
            else draft[s.id][+path][input.dataset.k] = v;

            if (input.dataset.type === 'icon') input.parentElement.querySelector('.icon-prev i').className = `bi ${input.value}`;
            if (input.dataset.type === 'color' && /^#[0-9a-f]{6}$/i.test(input.value)) input.parentElement.querySelector('[type=color]').value = input.value;
            if (input.dataset.type === 'image') {
                const prev = input.closest('.img-field').querySelector('.img-prev');
                prev.innerHTML = input.value ? `<img src="${esc(imgSrc(input.value))}" alt="">` : '<i class="bi bi-image"></i><small>No image</small>';
            }
            // Keep the item's title in sync
            const item = input.closest('.item[data-i]');
            if (item && input.dataset.k === s.title) item.querySelector('.item-title b').textContent = input.value || '(untitled)';
            changed(false);
        });
    });
    panel.querySelectorAll('[data-mirror]').forEach(picker => picker.addEventListener('input', () => {
        const target = $(picker.dataset.mirror);
        target.value = picker.value;
        target.dispatchEvent(new Event('input'));
    }));
    panel.querySelectorAll('[data-clear]').forEach(b => b.onclick = () => {
        const target = $(b.dataset.clear);
        target.value = '';
        target.dispatchEvent(new Event('input'));
        renderPanel();
    });
    panel.querySelectorAll('[data-upload]').forEach(inp => inp.addEventListener('change', async () => {
        const file = inp.files[0];
        if (!file) return;
        const label = inp.closest('label');
        label.classList.add('busy');
        try {
            const url = await uploadImage(file);
            const target = $(inp.dataset.upload);
            target.value = url;
            target.dispatchEvent(new Event('input'));
            renderPanel();
            toast('Photo uploaded. Remember to save.');
        } catch (err) {
            toast(err.message, true);
        } finally {
            label.classList.remove('busy');
        }
    }));
}

function changed(rerender) {
    renderTabs();
    renderTopbar();
    if (rerender) renderPanel();
}

/* ─── Photo upload: shrink in the browser, then send ───────── */
async function uploadImage(file) {
    if (!file.type.startsWith('image/')) throw new Error('Choose an image file.');
    const MAX = 1600;
    let bitmap;
    try { bitmap = await createImageBitmap(file); }
    catch { throw new Error("Couldn't read that image. Try a JPEG or PNG (iPhone HEIC photos may need converting)."); }
    const scale = Math.min(1, MAX / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(bitmap.width * scale);
    canvas.height = Math.round(bitmap.height * scale);
    canvas.getContext('2d').drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    // WebP keeps transparency (for logos) and is much smaller than PNG.
    let data = canvas.toDataURL('image/webp', 0.82);
    if (!data.startsWith('data:image/webp')) data = canvas.toDataURL('image/jpeg', 0.85); // older Safari
    const { url } = await api('/images', { method: 'POST', body: { data, name: file.name } });
    return url;
}

/* ─── Save / discard ───────────────────────────────────────── */
$('saveBtn').onclick = async () => {
    const s = sectionOf(current);
    // Check required fields before sending
    if (!s.kind) {
        const missing = (draft[s.id] || []).findIndex(item => s.fields.some(f => f.required && !String(item[f.k] || '').trim()));
        if (missing >= 0) {
            openItem = missing; query = ''; renderPanel();
            toast(`Item ${missing + 1} is missing a required field (marked *).`, true);
            return;
        }
    }
    $('saveBtn').disabled = true;
    try {
        const updated = await api(`/content/${s.id}`, { method: 'PUT', body: { value: draft[s.id] } });
        saved[s.id] = updated[s.id];
        saved.updatedAt = updated.updatedAt;
        draft[s.id] = clone(updated[s.id]);
        renderAll();
        toast(`${s.label} saved. The live site updates within about a minute.`);
    } catch (err) {
        toast(err.message, true);
    } finally {
        $('saveBtn').disabled = false;
    }
};
$('discardBtn').onclick = () => {
    if (!confirm(`Discard your unsaved changes to ${sectionOf(current).label}?`)) return;
    draft[current] = clone(saved[current]);
    openItem = null;
    renderAll();
};
window.addEventListener('beforeunload', e => {
    if (anyDirty()) { e.preventDefault(); e.returnValue = ''; }
});

/* ─── Go ───────────────────────────────────────────────────── */
if (getPw()) start(); else showLogin();
