/* Programme scheduling and unified account access — Anyaa District */
(function () {
  'use strict';
  const $ = id => document.getElementById(id);
  const esc = v => String(v == null ? '' : v).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const today = () => { const d = new Date(); d.setHours(0,0,0,0); return d; };
  const parseDate = v => { if (!v) return null; const d = new Date(String(v).slice(0,10) + 'T00:00:00'); return Number.isNaN(d.getTime()) ? null : d; };
  const dateText = v => { const d = parseDate(v); return d ? d.toLocaleDateString(undefined,{day:'numeric',month:'short',year:'numeric'}) : ''; };
  const weekdays = ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
  const ordinal = {'1':'first','2':'second','3':'third','4':'fourth','last':'last'};

  function scheduleOf(p) {
    const type = p.scheduleType || 'once';
    const start = p.startDate || p.date || '';
    const end = p.endDate || '';
    if (type === 'weekly') return 'Every ' + (weekdays[Number(p.weekday)] || 'selected weekday') + (start ? ' · From ' + dateText(start) : '') + (end ? ' to ' + dateText(end) : '');
    if (type === 'monthly') return 'Every ' + (ordinal[String(p.monthWeek)] || 'first') + ' ' + (weekdays[Number(p.weekday)] || 'selected weekday') + ' of the month' + (start ? ' · From ' + dateText(start) : '') + (end ? ' to ' + dateText(end) : '');
    if (start && end && start !== end) return dateText(start) + ' – ' + dateText(end);
    return dateText(start);
  }
  function monthOccurrence(year, month, week, weekday) {
    if (week === 'last') {
      const d = new Date(year, month + 1, 0);
      d.setDate(d.getDate() - ((d.getDay() - weekday + 7) % 7));
      return d;
    }
    const first = new Date(year, month, 1);
    const day = 1 + ((weekday - first.getDay() + 7) % 7) + (Number(week || 1) - 1) * 7;
    const d = new Date(year, month, day);
    return d.getMonth() === month ? d : null;
  }
  function nextOccurrence(p) {
    const type = p.scheduleType || 'once';
    const start = parseDate(p.startDate || p.date);
    const end = parseDate(p.endDate);
    const base = today();
    if (type === 'once') {
      if (!start) return null;
      const last = end || start;
      return last >= base ? (start >= base ? start : base) : null;
    }
    if (!start) return null;
    const from = start > base ? start : base;
    if (end && end < from) return null;
    const weekday = Number(p.weekday);
    if (!Number.isInteger(weekday) || weekday < 0 || weekday > 6) return null;
    if (type === 'weekly') {
      const d = new Date(from);
      d.setDate(d.getDate() + ((weekday - d.getDay() + 7) % 7));
      if (d < start) d.setDate(d.getDate() + 7);
      return !end || d <= end ? d : null;
    }
    if (type === 'monthly') {
      for (let offset = 0; offset < 24; offset++) {
        const month = new Date(from.getFullYear(), from.getMonth() + offset, 1);
        const d = monthOccurrence(month.getFullYear(), month.getMonth(), String(p.monthWeek || '1'), weekday);
        if (d && d >= from && d >= start && (!end || d <= end)) return d;
      }
    }
    return null;
  }
  function scheduleMeta(p) {
    const label = scheduleOf(p);
    const next = nextOccurrence(p);
    return {label, next, upcoming: !!next};
  }
  function postMeta(p) {
    return [scheduleOf(p), p.time, p.location].filter(Boolean).map(esc).join(' · ');
  }

  window.editPost = function (i) {
    if (!window.requireAdmin || !requireAdmin()) return;
    const old = i >= 0 ? (content.posts || [])[i] : null;
    const p = Object.assign({type:'Announcement',title:'',date:'',startDate:'',endDate:'',scheduleType:'once',weekday:'0',monthWeek:'1',time:'',location:'',body:'',img:''}, old || {});
    p.startDate = p.startDate || p.date || '';
    p.scheduleType = p.scheduleType || 'once';
    const typeOpts = POST_TYPES.map(t => '<option value="' + esc(t) + '"' + (p.type === t ? ' selected' : '') + '>' + esc(t) + '</option>').join('');
    const weekdayOpts = weekdays.map((d,n) => '<option value="' + n + '"' + (Number(p.weekday) === n ? ' selected' : '') + '>' + d + '</option>').join('');
    const weekOpts = [['1','First'],['2','Second'],['3','Third'],['4','Fourth'],['last','Last']].map(([v,l]) => '<option value="' + v + '"' + (String(p.monthWeek) === v ? ' selected' : '') + '>' + l + '</option>').join('');
    modal('<div class="modal-head"><h3>' + (i >= 0 ? 'Edit' : 'New') + ' Post / Programme' + '</h3><button class="x" onclick="managePosts()">✕</button></div><div class="modal-body">' +
      '<div class="field"><label>Type</label><select id="p_type">' + typeOpts + '</select></div>' +
      '<div class="field"><label>Title</label><input id="p_title" value="' + esc(p.title) + '"></div>' +
      '<div class="field"><label>Programme schedule</label><select id="p_schedule" onchange="togglePostScheduleFields()"><option value="once"' + (p.scheduleType === 'once' ? ' selected' : '') + '>One-time programme / date range</option><option value="weekly"' + (p.scheduleType === 'weekly' ? ' selected' : '') + '>Repeats every week</option><option value="monthly"' + (p.scheduleType === 'monthly' ? ' selected' : '') + '>Repeats every month</option></select></div>' +
      '<div class="field"><label id="p_start_label">Starting date</label><input id="p_start" type="date" value="' + esc(p.startDate) + '"></div>' +
      '<div class="field" id="p_end_wrap"><label>Ending date' + '</label><input id="p_end" type="date" value="' + esc(p.endDate) + '"><small class="hint">For recurring programmes, leave this blank if it continues indefinitely.</small></div>' +
      '<div class="field" id="p_weekday_wrap" style="display:none"><label>Day of the week</label><select id="p_weekday">' + weekdayOpts + '</select></div>' +
      '<div class="field" id="p_monthweek_wrap" style="display:none"><label>Which week of the month?</label><select id="p_monthweek">' + weekOpts + '</select></div>' +
      '<div class="field"><label>Time (optional)</label><input id="p_time" value="' + esc(p.time) + '" placeholder="e.g. 9:00 AM"></div>' +
      '<div class="field"><label>Location (optional)</label><input id="p_loc" value="' + esc(p.location) + '"></div>' +
      '<div class="field"><label>Details</label><textarea id="p_body">' + esc(p.body) + '</textarea></div>' +
      '<div class="field"><label>Flyer / image (upload, or paste a link)</label><input id="p_img" value="' + esc(p.img) + '" placeholder="https://...jpg or upload below"><input id="p_imgfile" type="file" accept="image/*" style="margin-top:8px" onchange="uploadPostImg()"><div class="hint" id="p_imginfo"></div></div>' +
      '<button class="btn btn-blue full-btn" onclick="savePost(' + i + ')">Save</button></div>', true);
    window.togglePostScheduleFields();
  };
  window.togglePostScheduleFields = function () {
    const type = $('p_schedule') && $('p_schedule').value;
    if (!type) return;
    $('p_weekday_wrap').style.display = type === 'once' ? 'none' : 'block';
    $('p_monthweek_wrap').style.display = type === 'monthly' ? 'block' : 'none';
    $('p_start_label').textContent = type === 'once' ? 'Starting date' : 'Start recurring from';
    $('p_end_wrap').style.display = 'block';
  };
  window.savePost = async function (i) {
    if (!requireAdmin()) return;
    const scheduleType = $('p_schedule').value;
    const startDate = $('p_start').value;
    const endDate = $('p_end').value;
    if (!startDate) { alert('Please select a starting date.'); return; }
    if (endDate && endDate < startDate) { alert('The ending date cannot be earlier than the starting date.'); return; }
    const obj = {
      type:$('p_type').value, title:$('p_title').value.trim(), date:startDate,
      startDate:startDate, endDate:endDate, scheduleType:scheduleType,
      weekday:scheduleType === 'once' ? null : Number($('p_weekday').value),
      monthWeek:scheduleType === 'monthly' ? $('p_monthweek').value : null,
      time:$('p_time').value.trim(), location:$('p_loc').value.trim(),
      body:$('p_body').value.trim(), img:$('p_img').value.trim()
    };
    if (!obj.title) { alert('Please enter a title.'); return; }
    content.posts = content.posts || [];
    if (i >= 0) content.posts[i] = Object.assign({}, content.posts[i], obj);
    else content.posts.unshift(obj);
    await save();
    managePosts();
  };

  let newsFilter = 'upcoming';
  window.setDistrictNewsFilter = function (filter) { newsFilter = filter; window.renderNews(); };
  window.renderNews = function () {
    const wrap = $('newsWrap'); if (!wrap) return;
    const posts = (content.posts || []).slice();
    const isAnnouncement = p => ['Announcement','Birthday','Post'].includes(p.type || 'Post');
    let filtered = posts.filter(p => {
      const upcoming = !!nextOccurrence(p);
      if (newsFilter === 'upcoming') return upcoming;
      if (newsFilter === 'past') return !upcoming;
      if (newsFilter === 'announcements') return isAnnouncement(p);
      return true;
    });
    filtered.sort((a,b) => {
      const da = nextOccurrence(a), db = nextOccurrence(b);
      if (newsFilter === 'past') return String(b.startDate || b.date || '').localeCompare(String(a.startDate || a.date || ''));
      return (da ? da.getTime() : Infinity) - (db ? db.getTime() : Infinity);
    });
    const filters = [['upcoming','Upcoming'],['all','All updates'],['announcements','Announcements'],['past','Past events']];
    const buttons = filters.map(([key,label]) => '<button type="button" class="' + (newsFilter === key ? 'active' : '') + '" aria-pressed="' + (newsFilter === key) + '" onclick="setDistrictNewsFilter(\'' + key + '\')">' + label + '</button>').join('');
    if (!posts.length) { wrap.innerHTML = '<div class="district-news-filters">' + buttons + '</div><div class="district-empty">No announcements or events have been published yet. Please check back soon.</div>'; return; }
    const cards = filtered.map(p => '<article class="ncard reveal">' +
      (p.img ? '<div class="nimg" style="background-image:url(&quot;' + esc(p.img) + '&quot;)"></div>' : '') +
      '<div class="nbody"><span class="ntype">' + esc(p.type || 'Post') + '</span><h3>' + esc(p.title || '') + '</h3>' +
      '<div class="ndate">' + postMeta(p) + '</div><p>' + esc(p.body || '').replace(/\n/g,'<br>') + '</p><button class="btn btn-blue btn-sm" onclick="shareFB()">Share to Facebook</button></div></article>').join('');
    wrap.innerHTML = '<div class="district-news-filters" role="group" aria-label="Filter district updates">' + buttons + '</div>' + (cards ? '<div class="grid-news">' + cards + '</div>' : '<div class="district-empty">There are no updates in this category yet.</div>');
    if (typeof observeReveals === 'function') observeReveals();
  };
  window.renderHomeUpdates = function () {
    const wrap = $('homeUpdatesGrid'); if (!wrap) return;
    const posts = (content.posts || []).slice().sort((a,b) => {
      const da = nextOccurrence(a), db = nextOccurrence(b);
      return (da ? da.getTime() : Infinity) - (db ? db.getTime() : Infinity);
    }).slice(0,3);
    if (!posts.length) { wrap.innerHTML = '<div class="home-updates-empty" style="grid-column:1/-1">No announcements or flyers have been published yet. Please check back for district updates.</div>'; return; }
    wrap.innerHTML = posts.map(p => {
      const image = p.img ? '<img class="home-update-image" src="' + esc(p.img) + '" alt="' + esc(p.title || 'District flyer') + '" loading="lazy">' : '<div class="home-update-placeholder" aria-hidden="true">✦</div>';
      return '<article class="home-update-card">' + image + '<div class="home-update-body"><span class="home-update-type">' + esc(p.type || 'Post') + '</span><h3>' + esc(p.title || 'District update') + '</h3><div class="home-update-date">' + postMeta(p) + '</div><p>' + esc(p.body || '') + '</p></div></article>';
    }).join('');
  };

  /* One public login entry point: Supabase identifies admins securely via is_admin(). */
  window.openAuth = function () {
    modal('<div class="modal-head"><h3 id="authTitle">Welcome</h3><button class="x" onclick="closeModal()">✕</button></div>' +
      '<div class="tabs"><button id="tabIn" class="active" onclick="authTab(\'in\')">Login</button><button id="tabUp" onclick="authTab(\'up\')">Sign Up</button></div>' +
      '<div class="modal-body"><div class="err" id="merr"></div><div class="ok" id="mok"></div>' +
      '<div id="signIn"><div class="field"><label>Email address</label><input id="siEmail" type="email" autocomplete="username" placeholder="you@email.com"></div>' +
      '<div class="field"><label>Password</label><input id="siPass" type="password" autocomplete="current-password" placeholder="Your password" onkeydown="if(event.key===\'Enter\')doSignIn()"></div>' +
      '<button class="btn btn-blue full-btn" onclick="doSignIn()">Login</button></div>' +
      '<div id="signUp" style="display:none"><div class="field"><label>Full Name</label><input id="suName" placeholder="Your full name"></div>' +
      '<div class="field"><label>Email</label><input id="suEmail" type="email" placeholder="you@email.com"></div>' +
      '<div class="field"><label>Phone</label><input id="suPhone" placeholder="024 000 0000"></div>' +
      '<div class="field"><label>Your Assembly</label><select id="suAsm">' + (content.assemblies || []).map(a => '<option>' + esc(a.name) + '</option>').join('') + '</select></div>' +
      '<div class="field"><label>Password</label><input id="suPass" type="password" placeholder="Choose a password"></div>' +
      '<button class="btn btn-gold full-btn" onclick="doSignUp()">Create Account</button></div></div>');
  };
  window.doSignIn = async function () {
    const email = $('siEmail').value.trim().toLowerCase(), pass = $('siPass').value;
    if (!email || !pass) { showErr('merr','Enter your email address and password.'); return; }
    if (MODE !== 'supabase') { showErr('merr','Please try again when the secure account service is connected.'); return; }
    try {
      const {data,error} = await sb.auth.signInWithPassword({email,password:pass});
      if (error) { showErr('merr',error.message); return; }
      await afterAuth(data.user);
      closeModal();
      renderAcct();
      if (session && session.type === 'admin') {
        openAdminBar();
        if (typeof window.openDistrictDashboard === 'function') window.openDistrictDashboard();
      }
    } catch (e) { showErr('merr','Login failed. Please check your details and try again.'); }
  };

  function updateLoginLinks() {
    document.querySelectorAll('a[onclick*="openAuth(\'admin\')"]').forEach(a => {
      a.textContent = 'Login / Sign Up';
      a.removeAttribute('onclick');
      a.addEventListener('click', () => window.openAuth('member'));
    });
    const signIn = document.querySelector('#acct .signin');
    if (signIn) signIn.textContent = 'Login / Sign Up';
  }
  const originalRenderAcct = window.renderAcct;
  if (typeof originalRenderAcct === 'function') {
    window.renderAcct = function () { originalRenderAcct(); updateLoginLinks(); };
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', updateLoginLinks);
  else updateLoginLinks();
  window.addEventListener('load', () => setTimeout(() => { updateLoginLinks(); window.renderNews(); window.renderHomeUpdates(); }, 650));
  setTimeout(() => { updateLoginLinks(); if ($('newsWrap')) window.renderNews(); }, 100);
})();
