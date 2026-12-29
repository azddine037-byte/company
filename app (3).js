/* شركة Azddine — مكتب المبيعات
   كل البيانات كتجي من data.json — بدّل فيه وماشي فهاد الملف. */
(function () {
  'use strict';

  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var DATA = null;
  var M = null;

  var STATUS_ICON = { live: '●', review: '◐', blocked: '■', building: '◔' };

  init();

  function init() {
    fetch('data.json', { cache: 'no-store' })
      .then(function (r) {
        if (!r.ok) throw new Error('data.json ' + r.status);
        return r.json();
      })
      .then(function (d) {
        DATA = d;
        M = d.meta;
        document.getElementById('boot').hidden = true;
        document.getElementById('app').hidden = false;
        renderHeader();
        renderScreen();
        renderReports();
 renderAnalytics();
        renderTeam();
 initChat();
        initTabs();
        if (window.THREE) {
          try { buildScene(); } catch (e) { console.warn(e); buildFallback(); }
        } else {
          buildFallback();
        }
      })
      .catch(function (e) {
        document.getElementById('boot').textContent = 'ما قدرناش نقراو data.json — ' + e.message;
      });
  }

  /* ---------------- header ---------------- */
  function renderHeader() {
    $('#companyName').textContent = M.company;
    $('#companyTag').textContent = M.tagline + ' · آخر تحديث: ' + M.updated_label;
    $('#statSales').textContent = money(M.sales_total);
    $('#statSites').textContent = DATA.sites.length;
    $('#statProducts').textContent = DATA.products.length;
    $('#sceneTag').textContent = 'مكتب 3D · ' + M.updated_label;
  }

  function money(n) {
    return '$' + (Math.round(n * 100) / 100).toFixed(n % 1 === 0 ? 0 : 2);
  }

  /* ---------------- big screen ---------------- */
  function renderScreen() {
    var live = DATA.sites.filter(function (s) { return s.status === 'live'; }).length;
    $('#bnSales').textContent = M.sales_today;
    $('#bnTotal').textContent = money(M.sales_total);
    $('#bnLive').textContent = live + '/' + DATA.sites.length;

    var pct = Math.min(100, (M.sales_total / M.goal.target_usd) * 100);
    $('#goalLabel').textContent = M.goal.label;
    $('#goalBar').style.width = pct.toFixed(1) + '%';
    $('#goalPct').textContent = 'تقدم: ' + pct.toFixed(1) + '%';

    $('#bigScreen').innerHTML = DATA.sites.map(function (s) {
      var unit = s.product_label || 'منتج';
      return '<div class="sitecard" data-site="' + s.id + '">' +
        '<div class="nm">' + s.name + '</div>' +
        '<div class="sub">' + s.subtitle + '</div>' +
        '<div class="num">' + s.product_count + ' <span class="unit">' + unit + '</span></div>' +
        '<span class="chip ' + s.status + '">' + STATUS_ICON[s.status] + ' ' + s.status_label + '</span>' +
        '</div>';
    }).join('');

    $$('#bigScreen .sitecard').forEach(function (el) {
      el.addEventListener('click', function () { openSheet(el.getAttribute('data-site')); });
    });

    $('#prodCount').textContent = DATA.products.length;
    $('#productList').innerHTML = DATA.products.map(function (p) {
      var mirrors = (p.mirrors || []).map(function (m) {
        var site = DATA.sites.filter(function (s) { return s.id === m; })[0];
        return '<span class="pm">' + (site ? site.name : m) + '</span>';
      }).join('');
      return '<a class="prow" href="' + p.url + '" target="_blank" rel="noopener">' +
        '<span class="pn">' + p.name + '</span>' + mirrors +
        '<span class="pp">' + money(p.price) + '</span></a>';
    }).join('');
  }

  /* ---------------- reports ---------------- */
  function renderReports() {
    $('#siteReports').innerHTML = DATA.sites.map(function (s) {
      return '<div class="card" style="margin-top:0;margin-bottom:9px">' +
        '<h3>' + s.name + ' <span class="chip ' + s.status + '">' + s.status_label + '</span></h3>' +
        '<p style="margin:0 0 6px;font-size:12px;color:#cfdaea">' + s.report.summary + '</p>' +
        '<div class="note" style="margin:0">كيتسنا: ' + s.report.waiting + '</div>' +
        '</div>';
    }).join('');

    var A = DATA.analytics || {};
 var anHas = (A.visitors_today !== null && A.visitors_today !== undefined);
 var anLine = '<div class="repcard"><b>زيارات موقع printables</b><div class="note">' + (anHas ? ('اليوم: ' + A.visitors_today + ' · 7 أيام: ' + (A.visitors_7d === null || A.visitors_7d === undefined ? '—' : A.visitors_7d) + (A.updated_label ? (' · آخر تحديث: ' + A.updated_label) : '')) : 'ما كايناش بيانات بعد') + '</div></div>';
 $('#siteReports').innerHTML = anLine + $('#siteReports').innerHTML;

 var ic = { publish: '✓', block: '✕', note: '•' };
    $('#dailyLog').innerHTML = DATA.reports.map(function (d) {
      var lines = d.lines.map(function (l) {
        return '<div class="line ' + l.type + '"><span class="ic">' + (ic[l.type] || '•') + '</span><span>' + l.text + '</span></div>';
      }).join('');
      return '<div class="day"><h4>' + d.title + ' — المبيعات: ' + money(d.sales) + '</h4>' + lines + '</div>';
    }).join('') || '<div class="empty">ما كاين حتى تقرير بعد.</div>';
  }

 
 /* ---------------- analytics ---------------- */
 function renderAnalytics() {
 var A = DATA.analytics || {};
 var st = document.getElementById('anStyle');
 if (!st) {
 st = document.createElement('style');
 st.id = 'anStyle';
 st.textContent = '.anpanel{display:grid;grid-template-columns:1fr 1fr;gap:8px;direction:rtl}' +
 '.anpanel .anbig{background:rgba(232,180,74,.08);border:1px solid rgba(232,180,74,.25);border-radius:10px;padding:8px 10px}' +
 '.anpanel .anbig b{display:block;font-size:22px;color:#e8b44a;line-height:1.1}' +
 '.anpanel .anbig span{font-size:11px;color:#8fa1bd}' +
 '.anpanel .anlist{grid-column:1 / -1}' +
 '.anpanel .anlist h4{margin:2px 0 4px;font-size:11.5px;color:#8fa1bd;font-weight:600}' +
 '.anpanel .anrow{display:flex;justify-content:space-between;gap:8px;font-size:12px;padding:3px 0;border-bottom:1px dashed rgba(255,255,255,.06)}' +
 '.anpanel .anrow span:first-child{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;max-width:78%;direction:ltr;text-align:right}' +
 '.anpanel .anrow span:last-child{color:#e8b44a;font-variant-numeric:tabular-nums}' +
 '.anpanel .anempty{grid-column:1 / -1;font-size:12.5px;color:#8fa1bd;text-align:center;padding:10px 0}' +
 '.anpanel .ssrow{display:grid;grid-template-columns:1fr auto auto;gap:6px;font-size:12px;padding:4px 0;border-bottom:1px dashed rgba(255,255,255,.06)}' +
 '.anpanel .ssrow span:first-child{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}' +
 '.anpanel .ssrow .ssv{color:#e8b44a;font-variant-numeric:tabular-nums;min-width:44px;text-align:left}' +
 '.anpanel .ssrow .sss{color:#8fa1bd;font-variant-numeric:tabular-nums;min-width:40px;text-align:left}';
 document.head.appendChild(st);
 }

 var box = $('#analyticsPanel');
 var fresh = $('#analyticsFresh');
 if (!box) {
 var anchor = $('#goalPct');
 if (!anchor) return;
 var card = document.createElement('div');
 card.className = 'card';
 card.id = 'analyticsCard';
 card.innerHTML = '<h3>زيارات موقع printables</h3><div id="analyticsPanel" class="anpanel"></div><p id="analyticsFresh" class="note" style="margin:6px 0 0"></p>';
 anchor.parentNode.parentNode.appendChild(card);
 box = $('#analyticsPanel');
 fresh = $('#analyticsFresh');
 }
 var has = (A.visitors_today !== null && A.visitors_today !== undefined) || (A.countries && A.countries.length) || (A.pages && A.pages.length);
 if (!has) {
 box.innerHTML = '<div class="anempty">ما كايناش بيانات بعد</div>';
 if (fresh) fresh.textContent = A.updated_label ? ('آخر محاولة تحديث: ' + A.updated_label) : 'ما كايناش بيانات بعد';
 return;
 }
 var html = '';
 html += '<div class="anbig"><b>' + (A.visitors_today === null || A.visitors_today === undefined ? '—' : A.visitors_today) + '</b><span>زوار اليوم</span></div>';
 html += '<div class="anbig"><b>' + (A.visitors_7d === null || A.visitors_7d === undefined ? '—' : A.visitors_7d) + '</b><span>زوار آخر 7 أيام</span></div>';
 if (A.countries && A.countries.length) {
 html += '<div class="anlist"><h4>أكثر 5 بلدان</h4>' + A.countries.slice(0,5).map(function (c) {
 return '<div class="anrow"><span>' + c.name + '</span><span>' + c.count + '</span></div>';
 }).join('') + '</div>';
 }
 if (A.pages && A.pages.length) {
 html += '<div class="anlist"><h4>أكثر 5 صفحات</h4>' + A.pages.slice(0,5).map(function (p) {
 return '<div class="anrow"><span>' + p.path + '</span><span>' + p.count + '</span></div>';
 }).join('') + '</div>';
 }
 box.innerHTML = html;
 if (fresh) fresh.textContent = A.updated_label ? ('آخر تحديث: ' + A.updated_label) : 'وقت التحديث ما معروفش';
 renderSiteStats();
 renderProductStats();
 }


 /* ---------------- per-site numbers ---------------- */
 function renderSiteStats() {
 var S = DATA.site_stats || [];
 var box = document.getElementById('siteStatsPanel');
 if (!box) {
 var anchor = document.getElementById('analyticsCard');
 if (!anchor) return;
 var card = document.createElement('div');
 card.className = 'card';
 card.id = 'siteStatsCard';
 card.innerHTML = '<h3>أرقام كل موقع</h3><div id="siteStatsPanel" class="anpanel"></div><p id="siteStatsFresh" class="note" style="margin:6px 0 0">كل رقم مقروء من داشبورد الموقع ديالو، و «غير متوفر» كتعني المنصة ما كتعطياش هاد الرقم.</p>';
 anchor.parentNode.insertBefore(card, anchor.nextSibling);
 box = document.getElementById('siteStatsPanel');
 }
 if (!S.length) { box.innerHTML = '<div class="anempty">ما كايناش بيانات بعد</div>'; return; }
 var rows = S.map(function (s) {
 var v = (s.views === null || s.views === undefined) ? 'غير متوفر' : (s.views + '');
 var sa = (s.sales === null || s.sales === undefined) ? 'غير متوفر' : (s.sales + '');
 return '<div class="anrow ssrow"><span>' + s.name + '</span><span class="ssv">' + v + '</span><span class="sss">' + sa + '</span></div>';
 }).join('');
 box.innerHTML = '<div class="anlist"><h4>الموقع — مشاهدات — مبيعات</h4>' + rows + '</div>' +
 '<div class="anlist"><h4>وقت القراءة</h4>' + S.map(function (s) {
 return '<div class="anrow"><span>' + s.name + '</span><span style="font-size:10.5px">' + (s.read_label || '—') + '</span></div>';
 }).join('') + '</div>';
 }

 /* ---------------- per-product numbers ---------------- */
 function renderProductStats() {
 var P = DATA.product_stats || {};
 var items = P.items || [];
 var box = document.getElementById('productStatsPanel');
 if (!box) {
 var anchor = document.getElementById('siteStatsCard') || document.getElementById('analyticsCard');
 if (!anchor) return;
 var card = document.createElement('div');
 card.className = 'card';
 card.id = 'productStatsCard';
 card.innerHTML = '<h3>المنتجات</h3><div id="productStatsPanel" class="anpanel"></div><p id="productStatsFresh" class="note" style="margin:6px 0 0"></p>';
 anchor.parentNode.insertBefore(card, anchor.nextSibling);
 box = document.getElementById('productStatsPanel');
 }
 if (!items.length) { box.innerHTML = '<div class="anempty">ما كايناش بيانات بعد</div>'; return; }
 function v(x) { return (x === null || x === undefined) ? 'غير متوفر' : (x + ''); }
 var rows = items.map(function (p) {
 return '<div class="anrow psrow"><span class="psn">' + p.name + '</span>' +
 '<span class="psv">' + v(p.page_views) + '</span>' +
 '<span class="psv">' + v(p.buy_clicks) + '</span>' +
 '<span class="psv">' + v(p.store_views) + '</span>' +
 '<span class="psv">' + v(p.store_sales) + '</span></div>';
 }).join('');
 box.innerHTML = '<div class="anlist"><h4>المنتج — مشاهدات الصفحة — ضغطات الشراء — مشاهدات الستور — مبيعات</h4>' +
 '<div class="anrow pshead"><span class="psn">المنتج</span><span class="psv">مشاهدات الصفحة</span><span class="psv">ضغطات الشراء</span><span class="psv">مشاهدات الستور</span><span class="psv">مبيعات</span></div>' +
 rows + '</div>';
 var fresh = document.getElementById('productStatsFresh');
 if (fresh) {
 var bits = [];
 if (P.read_label) bits.push('وقت القراءة: ' + P.read_label);
 if (P.note) bits.push(P.note);
 fresh.textContent = bits.join(' — ');
 }
 }


 /* ---------------- team ---------------- */
  function renderTeam() {
    $('#team').innerHTML = DATA.employees.map(function (e) {
      var site = DATA.sites.filter(function (s) { return s.id === e.site_id; })[0];
      return '<div class="emp">' +
        '<div class="ava">' + e.name.charAt(0) + '</div>' +
        '<div class="who">' +
        '<div class="n">' + e.name + ' <span class="chip ' + e.status + '">' +
        (e.status === 'blocked' ? 'محبوس' : e.status === 'waiting' ? 'كيتسنا' : 'كيخدم') + '</span></div>' +
        '<div class="r">' + e.role + (site ? ' · ' + site.name : '') + '</div>' +
        '<div class="l"><b>دار اليوم:</b> ' + e.did + '</div>' +
        '<div class="l"><b>كيتسنا:</b> ' + e.waiting_on + '</div>' +
        '<div class="l"><b>التالي:</b> ' + e.next + '</div>' +
        '</div></div>';
    }).join('');
  }

 
 /* ---------------- chat ---------------- */
 var CHAT = { sel: 'all', log: [] };

 function chatPerson(id) {
 if (id === 'mgr') {
 return { id: 'mgr', name: 'المدير', role: 'مسؤول الشركة', site: null };
 }
 var e = (DATA.employees || []).filter(function (x) { return x.id === id; })[0];
 if (!e) return null;
 var s = (DATA.sites || []).filter(function (x) { return x.id === e.site_id; })[0];
 return { id: e.id, name: e.name, role: e.role, site: s || null, emp: e };
 }

 function chatContext(p) {
 var out = [];
 out.push('الشركة: ' + (DATA.meta ? DATA.meta.company : ''));
 if (DATA.meta) out.push('المبيعات: ' + DATA.meta.sales_total + ' دولار، اليوم: ' + DATA.meta.sales_today);
 if (p.site) {
 out.push('الموقع ديالك: ' + p.site.name + ' — ' + (p.site.product_count || 0) + ' منتج، الحالة: ' + p.site.status_label);
 if (p.site.report && p.site.report.summary) out.push('ملخص: ' + p.site.report.summary);
 }
 if (p.emp) {
 if (p.emp.did) out.push('دار اليوم: ' + p.emp.did);
 if (p.emp.next) out.push('الخطوة الجاية: ' + p.emp.next);
 }
 var st = (DATA.site_stats || []).filter(function (x) { return p.site && x.id === p.site.id; })[0];
 if (st) out.push('الأرقام: مشاهدات ' + (st.views === null || st.views === undefined ? 'غير متوفر' : st.views) + '، مبيعات ' + (st.sales === null || st.sales === undefined ? 'غير متوفر' : st.sales));
 return out.join('. ');
 }

 function chatBubble(kind, who, text, busy) {
 var el = document.createElement('div');
 el.className = 'bub ' + kind + (busy ? ' busy' : '');
 el.innerHTML = (who ? '<span class="who">' + who + '</span>' : '') + '<span class="txt"></span>';
 el.querySelector('.txt').textContent = text;
 return el;
 }

 function renderChatPeople() {
 if (!CHAT) CHAT = { sel: 'all', log: [] };
 var box = document.getElementById('chatPeople');
 if (!box) return;
 var items = [{ id: 'all', name: 'الكل' }, { id: 'mgr', name: 'المدير' }].concat((DATA.employees || []).map(function (e) { return { id: e.id, name: e.name }; }));
 box.innerHTML = items.map(function (i) {
 return '<button type="button" data-p="' + i.id + '" class="' + (CHAT.sel === i.id ? 'on' : '') + '">' + i.name + '</button>';
 }).join('');
 box.querySelectorAll('button').forEach(function (b) {
 b.addEventListener('click', function () { CHAT.sel = b.getAttribute('data-p'); renderChatPeople(); });
 });
 }

 function chatAsk(p, text) {
 var sys = 'نتا ' + p.name + '، ' + p.role + ' فـ ' + (DATA.meta ? DATA.meta.company : '') + '. ' +
 'جاوب بالدارجة المغربية، فقرة قصيرة، ماشي نقاط وماشي عناوين، أقل من 40 كلمة. ' +
 'بلا مبالغة وبلا وعود، وما تديرش شي حاجة فالمنصات، غير الكلام. ' +
 'المعلومات ديالك: ' + chatContext(p) + ' ';
 var url = 'https://text.pollinations.ai/' + encodeURIComponent(sys + ' سؤال صاحب الشركة: ' + text) + '?model=openai';
 var ctl = new AbortController();
 var to = setTimeout(function () { ctl.abort(); }, 25000);
 return fetch(url, { signal: ctl.signal }).then(function (r) {
 clearTimeout(to);
 if (!r.ok) throw new Error('http ' + r.status);
 return r.text();
 }).then(function (t) {
 var s = (t || '').trim();
 if (!s) throw new Error('empty');
 return s;
 });
 }


 function shortAnswer(t) {
 var s = (t || '').replace(/[*_#>`]/g, '').replace(/\s+/g, ' ').trim();
 var words = s.split(' ');
 if (words.length > 42) s = words.slice(0, 42).join(' ') + '…';
 if (s.length > 300) s = s.slice(0, 300) + '…';
 return s;
 }

 function chatSend(text) {
 if (!CHAT) CHAT = { sel: 'all', log: [] };
 var log = document.getElementById('chatLog');
 if (!log) return;
 if (log.querySelector('.chatempty')) log.innerHTML = '';
 log.appendChild(chatBubble('me', 'نتا', text));
 var targets = CHAT.sel === 'all' ? ['mgr'].concat((DATA.employees || []).map(function (e) { return e.id; })) : [CHAT.sel];
 if (CHAT.sel === 'all') targets = ['mgr', (DATA.employees || [])[0] ? DATA.employees[0].id : 'mgr'];
 var pending = [];
 targets.forEach(function (id) {
 var p = chatPerson(id);
 if (!p) return;
 var el = chatBubble('them', p.name + ' · ' + p.role, 'كيكتب…', true);
 log.appendChild(el); pending.push([p, el]);
 });
 log.scrollTop = log.scrollHeight;
 pending.forEach(function (pair) {
 var p = pair[0], el = pair[1];
 chatAsk(p, text).then(function (answer) {
 el.classList.remove('busy');
 el.querySelector('.txt').textContent = shortAnswer(answer);
 }).catch(function () {
 el.classList.remove('busy');
 el.querySelector('.txt').textContent = 'الخدمة مشغولة دابا، عاود جرب من بعد شوية.';
 }).then(function () { log.scrollTop = log.scrollHeight; });
 });
 }

 function initChat() {
 if (!DATA) return;
 try { renderChatPeople(); } catch (e) { console && console.warn && console.warn('chat init', e); }
 var form = document.getElementById('chatForm');
 if (form) {
 form.addEventListener('submit', function (ev) {
 ev.preventDefault();
 var inp = document.getElementById('chatInput');
 var v = (inp.value || '').trim();
 if (!v) return;
 inp.value = '';
 chatSend(v);
 });
 }
 }

 /* ---------------- tabs ---------------- */
  function initTabs() {
    $$('.tabs button').forEach(function (b) {
      b.addEventListener('click', function () {
        var v = b.getAttribute('data-view');
        $$('.tabs button').forEach(function (x) { x.classList.toggle('on', x === b); });
        ['office', 'screen', 'reports', 'team', 'chat'].forEach(function (k) {
          var el = document.getElementById('view-' + k);
          if (el) el.hidden = (k !== v);
        });
        window.scrollTo(0, 0);
        if (v === 'office' && window.__officeResize) setTimeout(window.__officeResize, 40);
      });
    });
  }

  /* ---------------- sheet ---------------- */
  function openSheet(id) {
    var s = DATA.sites.filter(function (x) { return x.id === id; })[0];
    if (!s) return;
    var prods = DATA.products.filter(function (p) {
      return s.id === 'payhip' || (p.mirrors || []).indexOf(s.id) >= 0;
    });
    var prodHtml = prods.length ? '<div class="sec"><h4>المنتجات هنا (' + prods.length + ')</h4><div class="plist">' +
      prods.map(function (p) {
        return '<a class="prow" href="' + p.url + '" target="_blank" rel="noopener">' +
          '<span class="pn">' + p.name + '</span><span class="pp">' + money(p.price) + '</span></a>';
      }).join('') + '</div></div>' : '';

    var html = '<div class="grab"></div>' +
      '<h2>' + s.name + ' <span class="chip ' + s.status + '">' + STATUS_ICON[s.status] + ' ' + s.status_label + '</span>' +
      '<button class="close" data-close>✕</button></h2>' +
      '<p class="sub">' + s.subtitle + '</p>' +
      '<dl class="kv">' +
      '<dt>الرابط</dt><dd style="word-break:break-all">' + (s.url ? s.url.replace(/^https?:\/\//, '') : '—') + '</dd>' +
      '<dt>' + (s.product_label || 'منتج') + '</dt><dd>' + s.product_count + '</dd>' +
      '<dt>الفلوس</dt><dd>' + s.payout + '</dd>' +
      '<dt>الرسوم</dt><dd>' + s.fee + '</dd>' +
      '</dl>' +
      (s.status === 'blocked' ? '<div class="warn">هاد الموقع محبوس: ' + s.report.waiting + '</div>' : '') +
      '<div class="sec"><h4>التقرير</h4><p style="margin:0;font-size:12px;color:#cfdaea">' + s.report.summary + '</p></div>' +
      '<div class="sec"><h4>شنو دار اليوم</h4><ul>' + s.report.done.map(function (d) { return '<li>' + d + '</li>'; }).join('') + '</ul></div>' +
      '<div class="sec"><h4>كيتسنا</h4><p style="margin:0;font-size:12px">' + s.report.waiting + '</p></div>' +
      '<div class="sec"><h4>الخطوة الجاية</h4><p style="margin:0;font-size:12px">' + s.report.next + '</p></div>' +
      prodHtml +
      (s.url ? '<a class="btn" href="' + s.url + '" target="_blank" rel="noopener">حل الموقع</a>' : '') +
      '<button class="btn ghost" data-close>سد</button>';

    var sheet = $('#sheet');
    $('#sheetInner').innerHTML = html;
    sheet.hidden = false;
    document.body.style.overflow = 'hidden';
    $$('#sheetInner [data-close]').forEach(function (b) { b.addEventListener('click', closeSheet); });
    sheet.addEventListener('click', function (e) { if (e.target === sheet) closeSheet(); });
  }

  function closeSheet() {
    $('#sheet').hidden = true;
    document.body.style.overflow = '';
  }

  /* ---------------- 3D office ---------------- */
  function buildScene() {
    var host = document.getElementById('scene');
    var W = host.clientWidth || 360;
    var H = host.clientHeight || 360;

    var scene = new THREE.Scene();
    scene.background = new THREE.Color(0x0d131c);
    scene.fog = new THREE.Fog(0x0d131c, 20, 40);

    var camera = new THREE.PerspectiveCamera(42, W / H, 0.1, 200);
    var renderer = new THREE.WebGLRenderer({ antialias: W > 420 });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(W, H, false);
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    host.appendChild(renderer.domElement);

    /* lights */
    scene.add(new THREE.HemisphereLight(0xa9c2e2, 0x151c26, 0.95));
    var dir = new THREE.DirectionalLight(0xffe9c4, 0.75);
    dir.position.set(6, 12, 8);
    scene.add(dir);
    var glow = new THREE.PointLight(0x6fb6ff, 0.7, 18);
    glow.position.set(0, 3.2, -4.6);
    scene.add(glow);
    var warm = new THREE.PointLight(0xffcf8a, 0.5, 22);
    warm.position.set(0, 6, 4);
    scene.add(warm);

    /* room */
    var floorMat = new THREE.MeshStandardMaterial({ color: 0x222c3c, roughness: 0.95, metalness: 0 });
    var floor = new THREE.Mesh(new THREE.PlaneGeometry(15, 13), floorMat);
    floor.rotation.x = -Math.PI / 2;
    scene.add(floor);

    var rugMat = new THREE.MeshStandardMaterial({ color: 0x1b2330, roughness: 1 });
    var rug = new THREE.Mesh(new THREE.PlaneGeometry(10.6, 7.2), rugMat);
    rug.rotation.x = -Math.PI / 2;
    rug.position.y = 0.01;
    scene.add(rug);

    var wallMat = new THREE.MeshStandardMaterial({ color: 0x2a3547, roughness: 0.9 });
    var back = new THREE.Mesh(new THREE.PlaneGeometry(16, 11), wallMat);
    back.position.set(0, 5.5, -6.5);
    scene.add(back);
    var sideMat = new THREE.MeshStandardMaterial({ color: 0x232d3d, roughness: 0.95 });
    var left = new THREE.Mesh(new THREE.PlaneGeometry(14, 11), sideMat);
    left.position.set(-7.6, 5.5, 0);
    left.rotation.y = Math.PI / 2;
    scene.add(left);
    var right = left.clone();
    right.position.x = 7.6;
    right.rotation.y = -Math.PI / 2;
    scene.add(right);

    /* baseboard trim */
    var trimMat = new THREE.MeshStandardMaterial({ color: 0x1a2331, roughness: 0.9 });
    var trim = new THREE.Mesh(new THREE.BoxGeometry(15, 0.22, 0.08), trimMat);
    trim.position.set(0, 0.11, -6.44);
    scene.add(trim);

    /* ---- big screen ---- */
    var screenTex = makeBigScreenTexture();
    var bigGroup = new THREE.Group();
    var bigPlane = new THREE.Mesh(new THREE.PlaneGeometry(7.8, 4.0),
      new THREE.MeshBasicMaterial({ map: screenTex }));
    bigPlane.position.set(0, 3.4, -6.3);
    bigGroup.add(bigPlane);
    bigGroup.userData.action = 'screen';
    scene.add(bigGroup);

    /* ---- desks ---- */
    var xs = [-2.35, 2.35];
    var zs = [-4.35, -2.0, 0.35];
    var idx = 0;
    DATA.sites.forEach(function (site) {
      var row = Math.floor(idx / 2);
      var col = idx % 2;
      var g = makeDesk(site);
      g.scale.setScalar(0.88);
      g.position.set(xs[col], 0, zs[row]);
      scene.add(g);
      idx++;
    });

    /* ---- camera orbit ---- */
    var target = new THREE.Vector3(0, 2.9, -2.6);
    var orbit = { r: 15, theta: 0, phi: 1.05 };
    var camParam = (new URLSearchParams(location.search).get('cam') || '').split(',').map(Number);
    if (camParam.length === 3 && camParam.every(function (v) { return !isNaN(v); })) {
      orbit.r = camParam[0]; orbit.phi = camParam[1]; target.y = camParam[2];
    }
    function applyCamera() {
      var sp = Math.sin(orbit.phi), cp = Math.cos(orbit.phi);
      camera.position.set(
        target.x + orbit.r * sp * Math.sin(orbit.theta),
        target.y + orbit.r * cp,
        target.z + orbit.r * sp * Math.cos(orbit.theta)
      );
      camera.lookAt(target);
      renderer.render(scene, camera);
    }

    var drag = null;
    var el = renderer.domElement;
    el.addEventListener('pointerdown', function (e) {
      drag = { x: e.clientX, y: e.clientY, theta: orbit.theta, phi: orbit.phi, moved: 0 };
      el.setPointerCapture && el.setPointerCapture(e.pointerId);
    });
    el.addEventListener('pointermove', function (e) {
      if (!drag) return;
      var dx = e.clientX - drag.x, dy = e.clientY - drag.y;
      drag.moved = Math.max(drag.moved, Math.abs(dx) + Math.abs(dy));
      orbit.theta = clamp(drag.theta - dx * 0.005, -0.62, 0.62);
      orbit.phi = clamp(drag.phi - dy * 0.004, 0.72, 1.26);
      applyCamera();
    });
    el.addEventListener('pointerup', function (e) {
      if (drag && drag.moved < 8) pick(e.clientX, e.clientY);
      drag = null;
    });
    el.addEventListener('pointercancel', function () { drag = null; });

    el.addEventListener('wheel', function (e) {
      e.preventDefault();
      orbit.r = clamp(orbit.r + e.deltaY * 0.012, 9, 24);
      applyCamera();
    }, { passive: false });

    var pinch = null;
    el.addEventListener('touchstart', function (e) {
      if (e.touches.length === 2) pinch = dist2(e.touches);
    }, { passive: true });
    el.addEventListener('touchmove', function (e) {
      if (e.touches.length === 2 && pinch) {
        var d = dist2(e.touches);
        orbit.r = clamp(orbit.r - (d - pinch) * 0.02, 9, 24);
        pinch = d;
        applyCamera();
      }
    }, { passive: true });
    el.addEventListener('touchend', function () { pinch = null; });

    /* pick */
    var ray = new THREE.Raycaster();
    var ndc = new THREE.Vector2();
    function pick(cx, cy) {
      var rect = el.getBoundingClientRect();
      ndc.x = ((cx - rect.left) / rect.width) * 2 - 1;
      ndc.y = -((cy - rect.top) / rect.height) * 2 + 1;
      ray.setFromCamera(ndc, camera);
      var hits = ray.intersectObjects(scene.children, true);
      for (var i = 0; i < hits.length; i++) {
        var o = hits[i].object;
        while (o) {
          if (o.userData && o.userData.action === 'screen') {
            $$('.tabs button').forEach(function (b) {
              if (b.getAttribute('data-view') === 'screen') b.click();
            });
            return;
          }
          if (o.userData && o.userData.siteId) { openSheet(o.userData.siteId); return; }
          o = o.parent;
        }
      }
    }

    function dist2(t) {
      var dx = t[0].clientX - t[1].clientX, dy = t[0].clientY - t[1].clientY;
      return Math.sqrt(dx * dx + dy * dy);
    }

    window.__officeResize = function () {
      var w = host.clientWidth || 360, h = host.clientHeight || 360;
      camera.aspect = w / h;
      camera.fov = 42;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
      applyCamera();
    };
    window.addEventListener('resize', window.__officeResize);
    applyCamera();

    /* ---- builders ---- */
    function makeDesk(site) {
      var g = new THREE.Group();
      g.userData.siteId = site.id;

      var woodMat = new THREE.MeshStandardMaterial({ color: 0x33415a, roughness: 0.7, metalness: 0.08 });
      var top = new THREE.Mesh(new THREE.BoxGeometry(2.7, 0.14, 1.35), woodMat);
      top.position.y = 1.02;
      g.add(top);

      var legMat = new THREE.MeshStandardMaterial({ color: 0x1d2634, roughness: 0.8 });
      [[-1.2, -0.55], [1.2, -0.55], [-1.2, 0.55], [1.2, 0.55]].forEach(function (p) {
        var leg = new THREE.Mesh(new THREE.BoxGeometry(0.1, 1.0, 0.1), legMat);
        leg.position.set(p[0], 0.5, p[1]);
        g.add(leg);
      });

      /* monitor */
      var mFrame = new THREE.Mesh(new THREE.BoxGeometry(1.22, 0.72, 0.07),
        new THREE.MeshStandardMaterial({ color: 0x0e131b, roughness: 0.5, metalness: 0.4 }));
      mFrame.position.set(-0.5, 1.62, 0.18);
      mFrame.rotation.x = -0.06;
      g.add(mFrame);

      var tex = makeSiteTexture(site);
      var mScreen = new THREE.Mesh(new THREE.PlaneGeometry(1.12, 0.63),
        new THREE.MeshBasicMaterial({ map: tex }));
      mScreen.position.set(-0.5, 1.62, 0.222);
      mScreen.rotation.x = -0.06;
      g.add(mScreen);

      var stand = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.24, 0.1), legMat);
      stand.position.set(-0.5, 1.2, 0.15);
      g.add(stand);

      /* chair + person */
      var chairMat = new THREE.MeshStandardMaterial({ color: 0x1a2230, roughness: 0.9 });
      var seat = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.1, 16), chairMat);
      seat.position.set(0.45, 0.56, -0.75);
      g.add(seat);
      var backRest = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.66, 0.1), chairMat);
      backRest.position.set(0.45, 0.9, -1.02);
      g.add(backRest);

      var bodyColor = site.status === 'blocked' ? 0xb2505a : site.status === 'live' ? 0x2f7f63 : 0x3c5f8a;
      var body = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.26, 0.62, 14),
        new THREE.MeshStandardMaterial({ color: bodyColor, roughness: 0.75 }));
      body.position.set(0.45, 0.95, -0.75);
      g.add(body);
      var head = new THREE.Mesh(new THREE.SphereGeometry(0.17, 18, 14),
        new THREE.MeshStandardMaterial({ color: 0xd9b08c, roughness: 0.8 }));
      head.position.set(0.45, 1.42, -0.75);
      g.add(head);

      /* name plate */
      var label = makeLabel(site.name);
      label.position.set(0.45, 1.95, -0.75);
      g.add(label);

      /* status lamp on the desk */
      var lampColor = site.status === 'blocked' ? 0xef5f6b : site.status === 'live' ? 0x2ecc8f : 0xf0a63c;
      var lamp = new THREE.Mesh(new THREE.SphereGeometry(0.07, 12, 10),
        new THREE.MeshBasicMaterial({ color: lampColor }));
      lamp.position.set(1.12, 1.14, 0.42);
      g.add(lamp);

      return g;
    }

    function makeLabel(text) {
      var c = document.createElement('canvas');
      c.width = 256; c.height = 64;
      var x = c.getContext('2d');
      x.clearRect(0, 0, c.width, c.height);
      x.fillStyle = 'rgba(9,13,20,0.72)';
      roundRect(x, 4, 8, 248, 48, 22);
      x.fill();
      x.strokeStyle = 'rgba(232,180,74,0.65)';
      x.lineWidth = 2;
      roundRect(x, 4, 8, 248, 48, 22);
      x.stroke();
      x.fillStyle = '#f2e6c9';
      x.font = 'bold 30px "Segoe UI", Tahoma, sans-serif';
      x.textAlign = 'center';
      x.textBaseline = 'middle';
      x.direction = 'rtl';
      x.fillText(text, 128, 33);
      var tex = new THREE.CanvasTexture(c);
      var mat = new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false });
      var sp = new THREE.Sprite(mat);
      sp.scale.set(1.5, 0.375, 1);
      return sp;
    }

    function makeSiteTexture(site) {
      var c = document.createElement('canvas');
      c.width = 512; c.height = 288;
      var x = c.getContext('2d');
      x.fillStyle = '#0d1520';
      x.fillRect(0, 0, 512, 288);
      x.fillStyle = 'rgba(232,180,74,0.10)';
      x.fillRect(0, 0, 512, 62);
      x.fillStyle = '#e8b44a';
      x.font = 'bold 34px "Segoe UI", Tahoma, sans-serif';
      x.textAlign = 'right';
      x.direction = 'rtl';
      x.fillText(site.name, 480, 44);
      x.fillStyle = '#9fb3ce';
      x.font = '22px "Segoe UI", Tahoma, sans-serif';
      x.fillText(site.subtitle, 480, 100);
      x.fillStyle = '#e8eef8';
      x.font = 'bold 56px "Segoe UI", Tahoma, sans-serif';
      x.fillText(String(site.product_count), 480, 170);
      x.fillStyle = '#7e93b0';
      x.font = '20px "Segoe UI", Tahoma, sans-serif';
      x.fillText(site.product_label || 'منتج', 400, 170);
      var col = site.status === 'blocked' ? '#ef5f6b' : site.status === 'live' ? '#2ecc8f' : '#f0a63c';
      x.fillStyle = col;
      x.beginPath();
      x.arc(60, 216, 10, 0, Math.PI * 2);
      x.fill();
      x.fillStyle = col;
      x.font = 'bold 24px "Segoe UI", Tahoma, sans-serif';
      x.textAlign = 'right';
      x.fillText(site.status_label, 480, 226);
      x.fillStyle = '#3b4a60';
      x.fillRect(60, 252, 392, 3);
      return new THREE.CanvasTexture(c);
    }

    function makeBigScreenTexture() {
      var c = document.createElement('canvas');
      c.width = 1024; c.height = 512;
      var x = c.getContext('2d');
      var grad = x.createLinearGradient(0, 0, 1024, 512);
      grad.addColorStop(0, '#0a1220');
      grad.addColorStop(1, '#122033');
      x.fillStyle = grad;
      x.fillRect(0, 0, 1024, 512);
      x.strokeStyle = '#060a11';
      x.lineWidth = 14;
      x.strokeRect(7, 7, 1010, 498);

      x.direction = 'rtl';
      x.textAlign = 'center';
      x.fillStyle = '#e8b44a';
      x.font = 'bold 54px "Segoe UI", Tahoma, sans-serif';
      x.fillText(M.company + ' — مكتب المبيعات', 512, 82);

      x.fillStyle = '#8fa1bd';
      x.font = '26px "Segoe UI", Tahoma, sans-serif';
      x.fillText(DATA.sites.length + ' مواقع · ' + DATA.products.length + ' منتجات · ' + M.sales_total + ' مبيعات', 512, 126);

      var n = DATA.sites.length;
      var perRow = 3;
      var bw = 300, bh = 128, gap = 16;
      var totalW = perRow * bw + (perRow - 1) * gap;
      var startX = (1024 - totalW) / 2;
      DATA.sites.forEach(function (s, i) {
        var r = Math.floor(i / perRow), cIdx = i % perRow;
        var bx = startX + cIdx * (bw + gap);
        var by = 158 + r * (bh + gap);
        x.fillStyle = 'rgba(255,255,255,0.045)';
        roundRect(x, bx, by, bw, bh, 14);
        x.fill();
        x.strokeStyle = 'rgba(255,255,255,0.08)';
        x.lineWidth = 1.5;
        roundRect(x, bx, by, bw, bh, 14);
        x.stroke();

        var col = s.status === 'blocked' ? '#ef5f6b' : s.status === 'live' ? '#2ecc8f' : s.status === 'review' ? '#f0a63c' : '#4aa8e8';
        x.fillStyle = col;
        x.beginPath();
        x.arc(bx + bw - 24, by + 26, 7, 0, Math.PI * 2);
        x.fill();

        x.fillStyle = '#e8eef8';
        x.font = 'bold 26px "Segoe UI", Tahoma, sans-serif';
        x.textAlign = 'right';
        x.fillText(s.name, bx + bw - 40, by + 44);

        x.fillStyle = '#9fb3ce';
        x.font = '20px "Segoe UI", Tahoma, sans-serif';
        x.fillText(s.status_label, bx + bw - 20, by + 78);

        x.fillStyle = '#e8b44a';
        x.font = 'bold 34px "Segoe UI", Tahoma, sans-serif';
        x.textAlign = 'left';
        x.fillText(String(s.product_count), bx + 22, by + 104);
        x.fillStyle = '#7e93b0';
        x.font = '17px "Segoe UI", Tahoma, sans-serif';
        x.fillText(s.product_label || 'منتج', bx + 22 + String(s.product_count).length * 20 + 8, by + 104);
      });

      return new THREE.CanvasTexture(c);
    }

    function roundRect(ctx, x, y, w, h, r) {
      ctx.beginPath();
      ctx.moveTo(x + r, y);
      ctx.arcTo(x + w, y, x + w, y + h, r);
      ctx.arcTo(x + w, y + h, x, y + h, r);
      ctx.arcTo(x, y + h, x, y, r);
      ctx.arcTo(x, y, x + w, y, r);
      ctx.closePath();
    }

    function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  }

  /* fallback if three.js is not available */
  function buildFallback() {
    var host = document.getElementById('scene');
    host.innerHTML = '<div class="fallback">' + DATA.sites.map(function (s) {
      return '<button class="sitecard" data-site="' + s.id + '" style="text-align:right">' +
        '<div class="nm">' + s.name + '</div>' +
        '<div class="num">' + s.product_count + ' <span class="unit">' + (s.product_label || 'منتج') + '</span></div>' +
        '<span class="chip ' + s.status + '">' + s.status_label + '</span></button>';
    }).join('') + '</div>';
    $$('#scene .sitecard').forEach(function (el) {
      el.addEventListener('click', function () { openSheet(el.getAttribute('data-site')); });
    });
  }
})();
