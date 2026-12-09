/* Premium experience enhancements — Anyaa District
 * Additive layer: reuses the existing Supabase-backed site_content model.
 * No database migration or changes to existing records are required.
 */
(function () {
  'use strict';

  const css = `
    .district-admin-launch{background:#ffd43b!important;color:#123b82!important;border-color:#ffd43b!important}
    .district-admin-launch:hover{background:#ffe78a!important;color:#09275a!important}
    .district-dashboard{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px;margin:16px 0}
    .district-dash-stat{background:#fff9e8;border:1px solid #f0df9b;border-radius:14px;padding:16px}
    .district-dash-stat b{display:block;font-size:25px;color:#123b82;line-height:1.1}
    .district-dash-stat span{display:block;color:#53627d;font-size:12px;margin-top:6px}
    .district-dash-actions{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;margin-top:16px}
    .district-dash-actions button{border:1px solid #dce4f0;background:#fff;border-radius:12px;padding:13px;text-align:left;color:#123b82;font:700 13px Mulish,Arial,sans-serif;cursor:pointer}
    .district-dash-actions button:hover{background:#fff9e8;border-color:#e5c84e}
    .district-health{background:#f5f8fd;border:1px solid #dfe7f2;border-radius:14px;padding:15px;margin-top:14px}
    .district-health h4{color:#123b82;font-size:19px;margin-bottom:9px}
    .district-health p{font-size:13px;color:#34435f;padding:5px 0;line-height:1.45}
    .district-health .good{color:#176b43}.district-health .attention{color:#8a5200}
    .district-news-filters{display:flex;gap:8px;justify-content:center;flex-wrap:wrap;margin:0 0 22px}
    .district-news-filters button{border:1px solid rgba(255,255,255,.45);background:rgba(255,255,255,.1);color:#fff;padding:9px 15px;border-radius:99px;font:700 12px Mulish,Arial,sans-serif;cursor:pointer}
    .district-news-filters button.active{background:#ffd43b;color:#123b82;border-color:#ffd43b}
    .district-empty{padding:24px;text-align:center;color:#eaf1ff;background:rgba(18,59,130,.08);border:1px solid rgba(18,59,130,.15);border-radius:14px}
    @media(max-width:600px){.district-dashboard{grid-template-columns:repeat(2,minmax(0,1fr))}.district-dash-actions{grid-template-columns:1fr}}
  `;
  const style = document.createElement('style');
  style.id = 'district-enhancements-css';
  style.textContent = css;
  document.head.appendChild(style);

  let newsFilter = 'upcoming';

  function getSiteContent() {
    try { return typeof content !== 'undefined' && content ? content : {}; }
    catch (_) { return {}; }
  }
  function escapeHtml(value) {
    try { return typeof esc === 'function' ? esc(value == null ? '' : String(value)) : String(value || '').replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c])); }
    catch (_) { return ''; }
  }
  function isFutureOrToday(date) {
    if (!date) return true;
    const today = new Date();
    today.setHours(0,0,0,0);
    const parsed = new Date(date + 'T00:00:00');
    return !Number.isNaN(parsed.getTime()) && parsed >= today;
  }

  window.setDistrictNewsFilter = function (filter) {
    newsFilter = filter;
    window.renderNews();
  };

  window.renderNews = function () {
    const wrap = document.getElementById('newsWrap');
    if (!wrap) return;
    const posts = (getSiteContent().posts || []).slice().sort((a,b) => String(a.date || '').localeCompare(String(b.date || '')));
    let filtered = posts;
    if (newsFilter === 'upcoming') filtered = posts.filter(p => isFutureOrToday(p.date));
    if (newsFilter === 'past') filtered = posts.filter(p => !!p.date && !isFutureOrToday(p.date));
    if (newsFilter === 'announcements') filtered = posts.filter(p => ['Announcement','Birthday','Post'].includes(p.type || 'Post'));
    filtered.sort((a,b) => {
      if (newsFilter === 'past') return String(b.date || '').localeCompare(String(a.date || ''));
      return String(a.date || '').localeCompare(String(b.date || ''));
    });
    const filters = [
      ['upcoming','Upcoming'],
      ['all','All updates'],
      ['announcements','Announcements'],
      ['past','Past events']
    ];
    const buttons = filters.map(([key,label]) => '<button type="button" class="' + (newsFilter === key ? 'active' : '') + '" aria-pressed="' + (newsFilter === key) + '" onclick="setDistrictNewsFilter(\'' + key + '\')">' + label + '</button>').join('');
    if (!posts.length) {
      wrap.innerHTML = '<div class="district-news-filters">' + buttons + '</div><div class="district-empty">No announcements or events have been published yet. Please check back soon.</div>';
      return;
    }
    const cards = filtered.map(p => {
      const img = p.img ? '<div class="nimg" role="img" aria-label="' + escapeHtml(p.title || 'District update') + '" style="background-image:url(&quot;' + escapeHtml(p.img) + '&quot;)"></div>' : '';
      const meta = [p.date,p.time,p.location].filter(Boolean).map(escapeHtml).join(' · ');
      return '<article class="ncard reveal">' + img + '<div class="nbody"><span class="ntype">' + escapeHtml(p.type || 'Post') + '</span><h3>' + escapeHtml(p.title || '') + '</h3><div class="ndate">' + meta + '</div><p>' + escapeHtml(p.body || '').replace(/\n/g,'<br>') + '</p><button class="btn btn-blue btn-sm" type="button" onclick="shareFB()">Share to Facebook</button></div></article>';
    }).join('');
    wrap.innerHTML = '<div class="district-news-filters" role="group" aria-label="Filter district updates">' + buttons + '</div>' + (cards ? '<div class="grid-news">' + cards + '</div>' : '<div class="district-empty">There are no updates in this category yet.</div>');
    if (typeof observeReveals === 'function') observeReveals();
  };

  window.openDistrictDashboard = function () {
    if (typeof requireAdmin !== 'function' || !requireAdmin()) return;
    const c = getSiteContent();
    const posts = c.posts || [];
    const futurePosts = posts.filter(p => isFutureOrToday(p.date));
    const executives = c.executives || [];
    const assemblies = c.assemblies || [];
    const gallery = c.gallery || [];
    const media = c.media || [];
    const pendingExec = executives.filter(e => !e.name || /^\[add name\]$/i.test(e.name.trim()));
    const checks = [
      [!!(c.hero && c.hero.t1 && c.hero.sub), 'Homepage welcome message is populated'],
      [assemblies.length > 0, assemblies.length + ' assembly profiles available'],
      [executives.length > 0 && pendingExec.length === 0, pendingExec.length ? pendingExec.length + ' leadership profile(s) still need names' : executives.length + ' leadership profile(s) listed'],
      [posts.length > 0, posts.length + ' news / event post(s) published'],
      [futurePosts.length > 0, futurePosts.length + ' upcoming or undated update(s) visible'],
      [gallery.length > 0, gallery.length + ' gallery photo(s) uploaded'],
      [media.length > 0, media.length + ' sermon / resource item(s) published'],
      [!!(c.email && c.email.includes('@')), 'Contact email is configured'],
      [!!(c.whatsapp && !/^2330+$/.test(c.whatsapp)), 'WhatsApp contact number is configured']
    ];
    const checkHtml = checks.map(([ok,label]) => '<p class="' + (ok ? 'good' : 'attention') + '">' + (ok ? '✓ ' : '• ') + escapeHtml(label) + '</p>').join('');
    const stat = (value,label) => '<div class="district-dash-stat"><b>' + value + '</b><span>' + label + '</span></div>';
    const html = '<div class="modal-head"><h3>District Admin Overview</h3><button class="x" onclick="closeModal()" aria-label="Close">✕</button></div>' +
      '<div class="modal-body"><p style="color:#65708b;font-size:13px">A quick overview of the public website content and shortcuts to the management tools.</p>' +
      '<div class="district-dashboard">' +
      stat(assemblies.length,'Assemblies') + stat(executives.length,'Leadership profiles') + stat(posts.length,'News & events') +
      stat(gallery.length,'Gallery photos') + stat(media.length,'Media resources') + stat(futurePosts.length,'Upcoming updates') +
      '</div><div class="district-health"><h4>Website content checklist</h4>' + checkHtml + '</div>' +
      '<div class="district-dash-actions">' +
      '<button onclick="managePosts()">📰 Manage news & events</button>' +
      '<button onclick="manageExec()">👥 Manage leadership</button>' +
      '<button onclick="manageMinistries()">🤝 Manage ministries</button>' +
      '<button onclick="manageGallery()">🖼 Manage gallery</button>' +
      '<button onclick="manageMedia()">🎧 Manage sermons & resources</button>' +
      '<button onclick="manageLive()">📺 Live stream settings</button>' +
      '<button onclick="openSettings()">⚙ Website settings</button>' +
      '<button onclick="viewMembers()">📋 View registered members</button>' +
      '<button onclick="changeAdminPass()">🔑 Change admin password</button>' +
      '</div><p style="font-size:11px;color:#8790a7;margin-top:14px">These figures describe saved website content, not visitor analytics. No tracking data is collected by this overview.</p></div>';
    if (typeof modal === 'function') modal(html,true);
  };

  function installAdminDashboardShortcut() {
    const bar = document.getElementById('adminBar');
    if (!bar || bar.querySelector('[data-district-dashboard]')) return;
    const button = document.createElement('button');
    button.type = 'button';
    button.dataset.districtDashboard = 'true';
    button.className = 'district-admin-launch';
    button.textContent = '▦ Overview';
    button.addEventListener('click', window.openDistrictDashboard);
    const first = bar.querySelector('#editToggle');
    if (first) bar.insertBefore(button, first);
    else bar.prepend(button);
  }

  function updateSearchMetadata() {
    const description = 'The Church of Pentecost, Anyaa District in the Anyaa Ablekuma Area, Accra, Ghana. Find local assemblies, worship information, district events, sermons and church news.';
    document.title = 'The Church of Pentecost | Anyaa District';
    let desc = document.querySelector('meta[name="description"]');
    if (!desc) { desc = document.createElement('meta'); desc.name = 'description'; document.head.appendChild(desc); }
    desc.content = description;
    const tags = {
      'og:type':'website',
      'og:title':'The Church of Pentecost — Anyaa District',
      'og:description':description,
      'og:url':'https://anyaa-district.vercel.app/',
      'og:site_name':'The Church of Pentecost — Anyaa District',
      'twitter:card':'summary'
    };
    Object.keys(tags).forEach(key => {
      let node = document.querySelector('meta[property="' + key + '"],meta[name="' + key + '"]');
      if (!node) { node = document.createElement('meta'); node.setAttribute(key.startsWith('twitter:') ? 'name' : 'property',key); document.head.appendChild(node); }
      node.content = tags[key];
    });
    let canonical = document.querySelector('link[rel="canonical"]');
    if (!canonical) { canonical = document.createElement('link'); canonical.rel = 'canonical'; document.head.appendChild(canonical); }
    canonical.href = 'https://anyaa-district.vercel.app/';
    let structured = document.getElementById('district-structured-data');
    if (!structured) { structured = document.createElement('script'); structured.id = 'district-structured-data'; structured.type = 'application/ld+json'; document.head.appendChild(structured); }
    const c = getSiteContent();
    structured.textContent = JSON.stringify({
      '@context':'https://schema.org',
      '@type':'Church',
      name:'The Church of Pentecost — Anyaa District',
      url:'https://anyaa-district.vercel.app/',
      address:{'@type':'PostalAddress',addressLocality:'Anyaa, Ablekuma',addressRegion:'Greater Accra',addressCountry:'GH'},
      email:c.email || 'copanyaadistrict@gmail.com',
      sameAs:Object.values(c.social || {}).filter(Boolean)
    });
  }

  function boot() {
    installAdminDashboardShortcut();
    updateSearchMetadata();
    if (typeof window.renderNews === 'function') window.renderNews();
    const bar = document.getElementById('adminBar');
    if (bar && typeof MutationObserver !== 'undefined') {
      new MutationObserver(installAdminDashboardShortcut).observe(bar,{attributes:true,attributeFilter:['class']});
    }
  }

  if (document.readyState === 'complete') setTimeout(boot, 300);
  else window.addEventListener('load', () => setTimeout(boot, 300));
})();
