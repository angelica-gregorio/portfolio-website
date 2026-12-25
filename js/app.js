/* ═══════════════════════════════════════════════════════════════
   PORTFOLIO RENDERING
   Content comes from /api/content (edited at /admin.html).
   If the API can't be reached, js/data.js (DEFAULT_CONTENT) is used.
════════════════════════════════════════════════════════════════ */

/* ─── Helpers ──────────────────────────────────────────────── */
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
// Only allow web links, site-relative paths and our own uploaded images
const safeUrl = u => {
    u = String(u ?? '').trim();
    if (!u || u === '#') return '';
    if (/^https?:\/\//i.test(u) || /^\/?[\w\-./%]+$/.test(u)) return u.replace(/\\/g, '/');
    return '';
};
// For use inside CSS url('...')
const cssUrl = u => safeUrl(u).replace(/['"()\s\\]/g, '');
const safeIcon = i => /^bi-[a-z0-9-]+$/.test(i || '') ? i : 'bi-stars';
const safeColor = c => /^#[0-9a-f]{3,8}$/i.test(c || '') ? c : '#005b35';

// Tag colours for project cards (dark background), assigned in order
const TAG_COLORS = ['#ff6b6b', '#ff9b6b', '#ffc96b', '#6bff9b', '#6bffdd', '#6b9fff', '#9b6bff', '#6bdfff'];
const tagStyle = i => { const c = TAG_COLORS[i % TAG_COLORS.length]; return `color:${c};background:${c}2e;border-color:${c}30`; };

// Skill group colours (light background)
const SKILL_COLORS = {
    red:    { c: '#d82f2f', bg: '#fce8eb' },
    purple: { c: '#6a3cb0', bg: '#efe6fb' },
    green:  { c: '#1a8040', bg: '#e0f5e8' },
    blue:   { c: '#2060c0', bg: '#e0ecff' },
    yellow: { c: '#8a6200', bg: '#fff3cc' },
    teal:   { c: '#0a7060', bg: '#d0f5ee' }
};

const ACCS = [
    { line: 'linear-gradient(90deg,#d82f2f,#ff8c42)', glow: 'rgba(216,47,47,.35)' },
    { line: 'linear-gradient(90deg,#4060e0,#9b6bff)', glow: 'rgba(64,96,224,.35)' },
    { line: 'linear-gradient(90deg,#20a060,#6bffdd)', glow: 'rgba(32,160,96,.35)' },
    { line: 'linear-gradient(90deg,#c09010,#ffc96b)', glow: 'rgba(192,144,16,.35)' },
    { line: 'linear-gradient(90deg,#9b3fcc,#ff6bdd)', glow: 'rgba(155,63,204,.35)' },
    { line: 'linear-gradient(90deg,#0090c0,#6bdfff)', glow: 'rgba(0,144,192,.35)' }
];
const DOTS = ['', 'cb', 'cy', 'cp', 'cg', 'ct'];
const CAT_LABELS = { all: 'All', competitions: 'Competitions', awards: 'Awards', volunteerism: 'Volunteerism', orgs: 'Organizations' };
const SPAN_COL = { tall: 'col-6 col-md-4', wide: 'col-12 col-md-8', sq: 'col-6 col-md-4' };
const SPAN_ASP = { tall: '3/4', wide: '16/9', sq: '1/1' };

let DATA = window.DEFAULT_CONTENT;

/* ─── Load content ─────────────────────────────────────────── */
// Fill in anything missing from the defaults so a half-empty database never
// breaks the page. The API returns [] for a section that was never saved, so an
// empty list counts as missing. The gallery and certifications can be left empty
// on purpose (the page hides them), as long as the main sections are filled in.
const MAIN_SECTIONS = ['projects', 'experience', 'education', 'awards', 'skills'];
const OPTIONAL_SECTIONS = ['gallery', 'certs'];
function withDefaults(live) {
    const base = window.DEFAULT_CONTENT;
    const out = { profile: { ...base.profile } };
    for (const [k, v] of Object.entries(live.profile || {})) if (v) out.profile[k] = v;
    const has = k => Array.isArray(live[k]) && live[k].length > 0;
    const isSetUp = MAIN_SECTIONS.every(has);
    for (const k of MAIN_SECTIONS) out[k] = has(k) ? live[k] : base[k];
    for (const k of OPTIONAL_SECTIONS) out[k] = has(k) || (isSetUp && Array.isArray(live[k])) ? live[k] : base[k];
    return out;
}

async function loadContent() {
    if (location.protocol === 'file:') return window.DEFAULT_CONTENT;
    try {
        const ctrl = new AbortController();
        const timer = setTimeout(() => ctrl.abort(), 12000); // the first request after a quiet spell can be slow
        const res = await fetch('/api/content', { signal: ctrl.signal });
        clearTimeout(timer);
        if (!res.ok) throw new Error(res.status);
        const live = await res.json();
        return withDefaults(live);
    } catch {
        return window.DEFAULT_CONTENT;
    }
}

/* ─── Profile (hero quote + about) ─────────────────────────── */
function renderProfile() {
    const p = DATA.profile || {};
    const q = document.getElementById('quoteText');
    if (q && p.quote) q.textContent = p.quote;
    // Home stats follow the content, so adding a project or award updates them
    const setStat = (id, n) => { const el = document.getElementById(id); if (el && n) el.textContent = n; };
    setStat('statProjects', (DATA.projects || []).length);
    setStat('statAwards', (DATA.awards || []).length);
    const about = document.getElementById('aboutBody');
    if (about && p.about) {
        about.innerHTML = String(p.about).split(/\n\s*\n/).map(par => `<p>${esc(par.trim())}</p>`).join('');
    }
}

/* ─── Projects carousel ────────────────────────────────────── */
const PPS = () => window.innerWidth < 576 ? 1 : window.innerWidth < 992 ? 2 : 3;

function cardHTML(p, i) {
    const a = ACCS[i % ACCS.length];
    const grad = `linear-gradient(135deg, ${a.glow.replace('.35', '.55')}, rgba(13,13,20,.85))`;
    const tags = (p.tags || []).map((t, ti) => `<span class="proj-tag" style="${tagStyle(i + ti)}">${esc(t)}</span>`).join('');
    const img = safeUrl(p.img);
    const thumb = img
        ? `<div class="proj-thumb">
             <img src="${esc(img)}" alt="${esc(p.title)} project screenshot" class="proj-thumb-img" loading="lazy">
             <div class="proj-thumb-overlay" style="background:${grad}"></div>
           </div>`
        : `<div class="proj-thumb" style="background:${grad}">
             <i class="bi ${safeIcon(p.icon)}" aria-hidden="true" style="color:rgba(255,255,255,.85);filter:drop-shadow(0 2px 8px ${a.glow})"></i>
           </div>`;
    const link = safeUrl(p.link);
    const arrow = link
        ? `<a href="${esc(link)}" target="_blank" rel="noopener" class="proj-arrow" style="background:${a.glow.replace('.35', '.9')}" aria-label="View ${esc(p.title)} (opens in a new tab)">
             <i class="bi bi-arrow-up-right" aria-hidden="true"></i>
           </a>`
        : '';
    return `
    <div class="proj-card">
      <div class="proj-card-accent" style="background:${a.line}"></div>
      ${thumb}
      <div class="proj-card-body">
        <h3 class="proj-title">${esc(p.title)}</h3>
        <div class="proj-desc2">${esc(p.desc)}</div>
        <div class="proj-tags">${tags}</div>
        <div class="proj-foot">
          <span class="proj-award">${esc(p.award)}</span>
          ${arrow}
        </div>
      </div>
    </div>`;
}

function showProjCount(i, pages) {
    const el = document.getElementById('projCount');
    if (el) el.textContent = `${i + 1} / ${pages}`;
}

function buildCarousel() {
    const inner = document.getElementById('projInner');
    const dots = document.getElementById('projDots');
    if (!inner || !dots) return;
    const projects = DATA.projects || [];
    const n = PPS();
    const pages = Math.ceil(projects.length / n);
    let itemsHTML = '';
    for (let s = 0; s < pages; s++) {
        const chunk = projects.slice(s * n, (s + 1) * n);
        let cells = chunk.map((p, li) => `<div style="flex:1;min-width:0">${cardHTML(p, s * n + li)}</div>`).join('');
        for (let pad = chunk.length; pad < n; pad++) cells += '<div style="flex:1;min-width:0"></div>';
        itemsHTML += `<div class="carousel-item${s === 0 ? ' active' : ''}"><div class="proj-slide">${cells}</div></div>`;
    }
    inner.innerHTML = itemsHTML;
    dots.innerHTML = '';
    for (let s = 0; s < pages; s++) {
        const dot = document.createElement('button');
        dot.className = 'proj-dot' + (s === 0 ? ' active' : '');
        dot.setAttribute('aria-label', `Slide ${s + 1}`);
        dot.onclick = () => bootstrap.Carousel.getOrCreateInstance(document.getElementById('projCarousel')).to(s);
        dots.appendChild(dot);
    }
    showProjCount(0, pages);
    const nav = document.querySelector('.proj-nav');
    if (nav) nav.style.visibility = pages > 1 ? '' : 'hidden';
}

let _rt, _lastPPS = PPS();
window.addEventListener('resize', () => {
    clearTimeout(_rt);
    _rt = setTimeout(() => {
        if (PPS() !== _lastPPS) { _lastPPS = PPS(); buildCarousel(); }
    }, 160);
});
document.getElementById('projCarousel')?.addEventListener('slid.bs.carousel', e => {
    const dots = document.querySelectorAll('.proj-dot');
    dots.forEach((d, i) => d.classList.toggle('active', i === e.to));
    showProjCount(e.to, dots.length);
});
document.getElementById('projPrev')?.addEventListener('click', () => bootstrap.Carousel.getOrCreateInstance(document.getElementById('projCarousel')).prev());
document.getElementById('projNext')?.addEventListener('click', () => bootstrap.Carousel.getOrCreateInstance(document.getElementById('projCarousel')).next());

/* ─── Experience timeline ──────────────────────────────────── */
function renderExperience() {
    const el = document.getElementById('tlGrid');
    if (!el) return;
    el.innerHTML = (DATA.experience || []).map((e, i) => {
        const isL = i % 2 === 0;
        // On phones both halves stack in one column, organization first (see .tl-org in styles.css)
        const co = `<h3 class="tl-co">${esc(e.co)}</h3><div class="tl-dt">${esc(e.dt)}</div>`;
        const ro = `<div class="tl-ro">${esc(e.ro)}</div><div class="tl-de">${esc(e.de)}</div>`;
        return `<div class="tl-row fu" style="transition-delay:${i * .07}s"><div class="tl-l${isL ? ' tl-org' : ''}">${isL ? co : ro}</div><div class="tl-c"><div class="tl-dot ${DOTS[i % DOTS.length]}" role="presentation"></div></div><div class="tl-r${isL ? '' : ' tl-org'}">${isL ? ro : co}</div></div>`;
    }).join('');
}

/* ─── Education ────────────────────────────────────────────── */
const BANNER_TINT = 'linear-gradient(rgba(0, 77, 44, 0.8), rgba(0, 160, 96, 0.8))';
// Banner photos load only when the visitor gets close to them, so they don't slow down the first view
const bgIo = new IntersectionObserver(entries => {
    entries.forEach(({ isIntersecting, target }) => {
        if (!isIntersecting) return;
        target.style.background = `${BANNER_TINT}, url('${target.dataset.bg}')`;
        bgIo.unobserve(target);
    });
}, { rootMargin: '600px 0px' });

function renderEducation() {
    const el = document.getElementById('eduGrid');
    if (!el) return;
    el.innerHTML = (DATA.education || []).map((e, i) => {
        const bgUrl = cssUrl(e.bg);
        const bg = BANNER_TINT;
        const logo = safeUrl(e.logo);
        const logoEl = logo
            ? `<img src="${esc(logo)}" alt="${esc(e.school)} logo" class="edu-banner-logo" loading="lazy">`
            : `<div class="edu-banner-logo-placeholder" style="background:${bg}"><i class="bi bi-mortarboard-fill" aria-hidden="true" style="color:rgba(255,255,255,.8);font-size:1.6rem"></i></div>`;
        const badges = [
            ...(e.highlights || []).map(b => `<span class="edu-badge hl">${esc(b)}</span>`),
            ...(e.badges || []).map(b => `<span class="edu-badge">${esc(b)}</span>`)
        ].join('');
        return `<div class="${e.full ? 'col-12' : 'col-sm-6 col-lg-4'} fu" style="transition-delay:${i * .08}s"><div class="edu-card"><div class="edu-banner" style="background:${bg}"${bgUrl ? ` data-bg="${esc(bgUrl)}"` : ''}>${logoEl}<h3 class="edu-banner-name" style="position:relative;z-index:1">${esc(e.school)}</h3></div><div class="edu-accent" style="background:${safeColor(e.accent)}"></div><div class="edu-body"><div class="edu-deg">${esc(e.deg)}</div><div class="mt-2">${badges}</div></div></div></div>`;
    }).join('');
    el.querySelectorAll('[data-bg]').forEach(b => bgIo.observe(b));
}

/* ─── Awards + certifications ──────────────────────────────── */
// "Champion — Robothon" → the result ("Champion") and what it was for ("Robothon")
function splitTitle(t) {
    const [head, ...rest] = String(t ?? '').split(/\s+[—–]\s+/);
    return rest.length ? [head, rest.join(' — ')] : ['', head];
}

// Picks the picture behind a big award panel from the award's own words
function awardImage(a) {
    const t = String(a.t ?? '').toLowerCase();
    if (/medal/.test(t)) return `medal-${(/silver|bronze/.exec(t) || ['gold'])[0]}`;
    if (/runner-?\s?up|2nd place|second place/.test(t)) return 'trophy-silver';
    if (/champion|winner|1st place|first place/.test(t) || a.ico === 'bi-trophy-fill') return 'trophy-gold';
    return 'star-gold';
}

function featuredAward(a, isLead) {
    const pic = awardImage(a);
    const [result, event] = splitTitle(a.t);
    return `
      <article class="aw-feat${isLead ? ' lead' : ''} fu">
        <img class="aw-pic ${pic.split('-')[0]}" src="resources/images/awards/${pic}.webp" alt="" loading="lazy">
        <span class="aw-dt">${esc(a.dt)}</span>
        <h3 class="aw-feat-t">${result ? `<span class="aw-result">${esc(result)}</span> ` : ''}<span class="${result ? 'aw-event' : 'aw-result'}">${esc(event)}</span></h3>
        <p class="aw-o">${esc(a.o)}</p>
      </article>`;
}

function awardRow(a) {
    const [result, event] = splitTitle(a.t);
    return `
      <li class="aw-row fu">
        <span class="aw-dt">${esc(a.dt)}</span>
        <div>
          <h3 class="aw-t"><span>${esc(event)}</span>${result ? ` <span class="aw-tag">${esc(result)}</span>` : ''}</h3>
          <div class="aw-o">${esc(a.o)}</div>
        </div>
      </li>`;
}

// The first three highlighted awards go in the big panels (the first one largest); the rest are listed below.
function renderAwards() {
    const awards = DATA.awards || [];
    const top = awards.filter(a => a.top).slice(0, 3);
    const rest = awards.filter(a => !top.includes(a));
    const feat = document.getElementById('awardsFeatured');
    if (feat) {
        const [lead, ...side] = top;
        feat.hidden = !lead;
        feat.innerHTML = lead
            ? featuredAward(lead, true) + (side.length ? `<div class="aw-side">${side.map(a => featuredAward(a)).join('')}</div>` : '')
            : '';
    }
    const list = document.getElementById('awardsList');
    if (list) {
        list.innerHTML = rest.map(awardRow).join('');
        list.hidden = rest.length === 0;
    }
    const certEl = document.getElementById('certsEl');
    if (certEl) {
        const certs = DATA.certs || [];
        certEl.innerHTML = certs.map(c => {
            const [issuer, name] = splitTitle(c);
            return `<li>${issuer ? `<span class="aw-dt">${esc(issuer)}</span>` : ''}<span class="aw-cert">${esc(name)}</span></li>`;
        }).join('');
        certEl.parentElement.hidden = certs.length === 0;
    }
}

/* ─── Skills ───────────────────────────────────────────────── */
function renderSkills() {
    const el = document.getElementById('skillsEl');
    if (!el) return;
    el.innerHTML = (DATA.skills || []).map(s => {
        const col = SKILL_COLORS[s.color] || SKILL_COLORS.red;
        return `
          <div class="sk-group">
            <h3 class="sk-group-t">${esc(s.g)}</h3>
            <div>${(s.items || []).map(it => `<span class="sk-tag" style="color:${col.c};background:${col.bg}">${esc(it)}</span>`).join('')}</div>
          </div>`;
    }).join('');
}

/* ─── Fade-up on scroll ────────────────────────────────────── */
document.body.classList.add('js-ready');
const io = new IntersectionObserver(entries => {
    entries.forEach(e => {
        if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
    });
}, { threshold: 0, rootMargin: '0px 0px -40px 0px' });

function observeAll() {
    document.querySelectorAll('.fu:not([data-o])').forEach(el => {
        el.dataset.o = '1';
        io.observe(el);
    });
}

/* ─── Gallery + lightbox ───────────────────────────────────── */
let activeF = 'all', filtItems = [], lbIdx = 0;

function renderGalFilters() {
    const el = document.getElementById('galFilters');
    if (!el) return;
    const gallery = DATA.gallery || [];
    el.innerHTML = '';
    // Only show filters that have photos; hide the bar if there's just one category
    const usedCats = Object.keys(CAT_LABELS).filter(c => c === 'all' || gallery.some(g => g.cat === c));
    el.hidden = usedCats.length <= 2;
    if (el.hidden) return;
    usedCats.forEach(c => {
        const li = document.createElement('li');
        li.className = 'nav-item';
        const btn = document.createElement('button');
        btn.className = 'nav-link' + (c === activeF ? ' active' : '');
        btn.textContent = CAT_LABELS[c];
        btn.dataset.c = c;
        btn.setAttribute('aria-pressed', c === activeF ? 'true' : 'false');
        btn.onclick = () => {
            activeF = c;
            el.querySelectorAll('.nav-link').forEach(b => {
                const on = b.dataset.c === c;
                b.classList.toggle('active', on);
                b.setAttribute('aria-pressed', on ? 'true' : 'false');
            });
            renderGal();
        };
        li.appendChild(btn);
        el.appendChild(li);
    });
}

function renderGal() {
    const g = document.getElementById('galGrid');
    if (!g) return;
    const gallery = DATA.gallery || [];
    filtItems = activeF === 'all' ? gallery : gallery.filter(x => x.cat === activeF);
    document.getElementById('gallery').hidden = gallery.length === 0;
    g.innerHTML = '';
    filtItems.forEach((item, idx) => {
        const col = document.createElement('div');
        col.className = (SPAN_COL[item.span] || SPAN_COL.sq) + ' fu';
        col.style.transitionDelay = `${(idx % 6) * .05}s`;
        const inner = document.createElement('div');
        inner.className = 'gal-item';
        inner.style.aspectRatio = SPAN_ASP[item.span] || SPAN_ASP.sq;
        inner.setAttribute('role', 'button');
        inner.setAttribute('tabindex', '0');
        inner.setAttribute('aria-label', `View photo: ${item.label}`);
        const img = safeUrl(item.img);
        const overlay = `<div class="gal-overlay" aria-hidden="true"><div class="gal-cat-label">${esc(CAT_LABELS[item.cat] || '')}</div><div class="gal-label">${esc(item.label)}</div></div>`;
        inner.innerHTML = img
            ? `<img src="${esc(img)}" alt="${esc(item.label)}" width="600" height="600" loading="lazy">${overlay}`
            : `<div class="gal-placeholder" style="background:#1a0a0a;width:100%;height:100%"><i class="bi bi-image" aria-hidden="true" style="color:#d82f2f"></i><span>${esc(item.label)}</span></div>${overlay}`;
        inner.onclick = () => openLb(idx);
        inner.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openLb(idx); } });
        col.appendChild(inner);
        g.appendChild(col);
    });
    observeAll();
}

let lbReturnFocus = null;
function openLb(idx) {
    lbIdx = idx; renderLb();
    lbReturnFocus = document.activeElement;
    document.getElementById('lb').classList.add('open');
    document.body.style.overflow = 'hidden';
    document.querySelector('#lb .lb-close')?.focus();
}
function renderLb() {
    const item = filtItems[lbIdx];
    const img = document.getElementById('lbImg');
    document.getElementById('lbPh')?.remove();
    const src = safeUrl(item.img);
    if (src) {
        img.src = src; img.alt = item.label; img.style.display = 'block';
    } else {
        img.removeAttribute('src'); img.style.display = 'none';
        const ph = document.createElement('div');
        ph.id = 'lbPh';
        ph.style.cssText = 'width:100%;aspect-ratio:16/9;border-radius:12px;display:flex;align-items:center;justify-content:center;flex-direction:column;gap:12px;background:#1a0a0a';
        ph.innerHTML = `<i class="bi bi-image" aria-hidden="true" style="font-size:3.5rem;color:#d82f2f"></i>`;
        img.insertAdjacentElement('afterend', ph);
    }
    document.getElementById('lbCat').textContent = CAT_LABELS[item.cat] || '';
    document.getElementById('lbTitle').textContent = item.label;
}
function lbGo(dir) { lbIdx = (lbIdx + dir + filtItems.length) % filtItems.length; renderLb(); }
function lbBg(e) { if (e.target.id === 'lb') closeLb(); }
function closeLb() {
    document.getElementById('lb').classList.remove('open');
    document.body.style.overflow = '';
    document.getElementById('lbPh')?.remove();
    lbReturnFocus?.focus();
}
document.addEventListener('keydown', e => {
    if (!document.getElementById('lb').classList.contains('open')) return;
    if (e.key === 'Escape') closeLb();
    if (e.key === 'ArrowLeft') lbGo(-1);
    if (e.key === 'ArrowRight') lbGo(1);
});

/* ─── CV modal ─────────────────────────────────────────────── */
let cvReturnFocus = null;
function openCv() {
    cvReturnFocus = document.activeElement;
    document.getElementById('cvOv').classList.add('open');
    document.body.style.overflow = 'hidden';
    document.querySelector('#cvOv .cv-x')?.focus();
}
function closeCv() {
    document.getElementById('cvOv').classList.remove('open');
    document.body.style.overflow = '';
    cvReturnFocus?.focus();
}
function cvBg(e) { if (e.target.id === 'cvOv') closeCv(); }
document.addEventListener('keydown', e => { if (e.key === 'Escape' && document.getElementById('cvOv').classList.contains('open')) closeCv(); });

/* ─── Buttons: data-action="…" ─────────────────────────────────
   Click handlers live here, not in onclick="" attributes, so the
   Content Security Policy can block any script injected into the page.
──────────────────────────────────────────────────────────────── */
const ACTIONS = {
    openCv: () => openCv(),
    closeCv: () => closeCv(),
    cvBg: e => cvBg(e),
    lbBg: e => lbBg(e),
    lbPrev: () => lbGo(-1),
    lbNext: () => lbGo(1),
    closeLb: () => closeLb()
};
document.addEventListener('click', e => {
    const el = e.target.closest('[data-action]');
    if (el && ACTIONS[el.dataset.action]) ACTIONS[el.dataset.action](e);
});

// Fonts and icons load without blocking the page (they start as media="print")
document.querySelectorAll('link[data-async-css]').forEach(l => { l.media = 'all'; });

/* ─── Smooth scroll ────────────────────────────────────────── */
document.querySelectorAll('a[href^="#"]').forEach(a => {
    a.addEventListener('click', e => {
        const href = a.getAttribute('href');
        if (href.length < 2) return;
        const t = document.querySelector(href);
        if (t) { e.preventDefault(); t.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
    });
});

/* ─── Contact form: submit in place ────────────────────────── */
const form = document.getElementById('contactForm');
if (form) {
    const status = document.getElementById('formStatus');
    const btn = form.querySelector('.btn-send');
    form.addEventListener('submit', async e => {
        e.preventDefault();
        btn.disabled = true;
        status.textContent = 'Sending…';
        status.className = 'form-status';
        try {
            const res = await fetch(form.action, { method: 'POST', body: new FormData(form), headers: { Accept: 'application/json' } });
            if (!res.ok) throw new Error();
            form.reset();
            status.textContent = "Thanks! Your message was sent. I'll get back to you soon.";
            status.classList.add('ok');
        } catch {
            status.textContent = 'Sorry, something went wrong. Please email me directly instead.';
            status.classList.add('err');
        } finally {
            btn.disabled = false;
        }
    });
}

const yr = document.getElementById('yr');
if (yr) yr.textContent = new Date().getFullYear();

/* ─── Start ────────────────────────────────────────────────── */
function renderAll() {
    renderProfile();
    buildCarousel();
    renderExperience();
    renderEducation();
    renderAwards();
    renderSkills();
    renderGalFilters();
    renderGal();
    observeAll();
}

observeAll(); // static sections animate right away
// Compare content without caring about field order, which the database can change
const sorted = v => Array.isArray(v) ? v.map(sorted)
    : v && typeof v === 'object' ? Object.fromEntries(Object.keys(v).sort().map(k => [k, sorted(v[k])]))
    : v;
const sameContent = (a, b) => JSON.stringify(sorted(a)) === JSON.stringify(sorted(b));

// Show the built-in content immediately, then swap in the saved content if it's different.
// The page is never blank while the database wakes up.
renderAll();
loadContent().then(d => {
    if (sameContent(d, DATA)) return;
    DATA = d;
    renderAll();
});
