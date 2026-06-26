/* ============================================================
   Manogna Makineni — Portfolio interactivity
   - Animated metric counters
   - EVM AI Agent chat demo
   - Expandable experience timeline
   - Skills explorer / filter
   ============================================================ */
(function () {
  'use strict';

  /* ---------- tiny helpers ---------- */
  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  var $ = function (id) { return document.getElementById(id); };

  /* ============================================================
     1. ANIMATED METRICS
     ============================================================ */
  var metricDefs = [
    { target: 4, suffix: '+', label: 'Years of Oracle Fusion delivery', color: '#1B1A19' },
    { target: 4, suffix: '', label: 'Oracle certifications', color: 'var(--accent)' },
    { target: 13, suffix: '', label: 'EVM metrics automated by agent', color: '#1B1A19' },
    { target: 20000, suffix: '+', label: 'Students trained nationwide', color: '#1B1A19', isK: true },
  ];

  function formatMetric(def, v) {
    return def.isK ? (Math.round(v / 1000) + 'K' + def.suffix) : (v.toLocaleString() + def.suffix);
  }

  function renderMetrics() {
    var grid = $('metric-grid');
    grid.innerHTML = metricDefs.map(function (m) {
      return '<div class="metric-cell">' +
        '<div class="metric-value" style="color:' + m.color + '">' + formatMetric(m, 0) + '</div>' +
        '<div class="metric-label">' + esc(m.label) + '</div>' +
        '</div>';
    }).join('');
  }

  var counted = false;
  function animateMetrics() {
    if (counted) return;
    counted = true;
    var values = $('metric-grid').querySelectorAll('.metric-value');
    var dur = 1500, start = performance.now();
    function tick(now) {
      var t = Math.min(1, (now - start) / dur);
      var e = 1 - Math.pow(1 - t, 3);
      metricDefs.forEach(function (m, i) {
        values[i].textContent = formatMetric(m, Math.round(m.target * e));
      });
      if (t < 1) requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
    // Guarantee final values land even if rAF is throttled (background tabs)
    setTimeout(function () {
      metricDefs.forEach(function (m, i) { values[i].textContent = formatMetric(m, m.target); });
    }, dur + 300);
  }

  function setupMetricObserver() {
    var anchor = $('metrics-anchor');
    if (anchor && 'IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (en.isIntersecting) { animateMetrics(); io.disconnect(); }
        });
      }, { threshold: 0.35 });
      io.observe(anchor);
    } else {
      animateMetrics();
    }
    // Fallback: never leave counters stuck at 0
    setTimeout(animateMetrics, 2600);
  }

  /* ============================================================
     2. EVM AI AGENT CHAT
     ============================================================ */
  var messages = [
    { isText: true, heading: 'EVM AGENT · MM_PROJECT ONLINE',
      lines: ['Ask about Project Apollo — I compute 13 EVM metrics live from Oracle Fusion PPM REST + BIP REST.'] },
  ];

  var chips = [
    { id: 'schedule', label: 'Is Apollo on schedule?' },
    { id: 'evm', label: 'Full EVM summary' },
    { id: 'status', label: 'Overall project status' },
  ];

  var questions = {
    schedule: 'Is Project Apollo on schedule?',
    evm: 'Give me the full EVM summary for Apollo.',
    status: "What's the overall project status?",
  };

  function response(type) {
    if (type === 'schedule') {
      return { isText: true, heading: 'SCHEDULE · PROJECT APOLLO',
        lines: ['Baseline finish: 12 Aug 2026', 'Forecast finish: 26 Aug 2026',
          'Schedule slip ≈ 2 weeks (computed from MAX ProgressAsOfDate).'] };
    }
    if (type === 'status') {
      return { isStatus: true, statusLabel: 'WATCH', statusColor: '#9A6B00', statusBg: '#FBF1D9',
        lines: ['Schedule Performance Index (SPI) 0.92 — below the 0.95 target.',
          'Cost Performance Index (CPI) 0.97.',
          'Forecast EAC $2.47M vs BAC $2.40M → projected overrun ~$74K.'],
        recommend: 'Re-baseline schedule and review near-term resource loading; cost variance is recoverable with corrective action.' };
    }
    var rows = [
      { label: 'BAC', value: '$2.40M', valColor: '#1B1A19', valBg: '#FCFBFA' },
      { label: 'PV / BCWS', value: '$1.20M', valColor: '#1B1A19', valBg: '#FCFBFA' },
      { label: 'EV / BCWP', value: '$1.10M', valColor: '#1B1A19', valBg: '#FCFBFA' },
      { label: 'AC / ACWP', value: '$1.14M', valColor: '#1B1A19', valBg: '#FCFBFA' },
      { label: 'SV', value: '−$96K', valColor: '#B23A2E', valBg: '#F8E5E2' },
      { label: 'CV', value: '−$34K', valColor: '#B23A2E', valBg: '#F8E5E2' },
      { label: 'SPI', value: '0.92', valColor: '#9A6B00', valBg: '#FBF1D9' },
      { label: 'CPI', value: '0.97', valColor: '#9A6B00', valBg: '#FBF1D9' },
      { label: 'ETC', value: '$1.34M', valColor: '#1B1A19', valBg: '#FCFBFA' },
      { label: 'EAC', value: '$2.47M', valColor: '#1B1A19', valBg: '#FCFBFA' },
      { label: 'VAC', value: '−$74K', valColor: '#B23A2E', valBg: '#F8E5E2' },
      { label: 'TCPI', value: '1.03', valColor: '#9A6B00', valBg: '#FBF1D9' },
      { label: 'CSI', value: '0.89', valColor: '#9A6B00', valBg: '#FBF1D9' },
    ];
    return { isEvm: true, heading: 'FULL EVM SUMMARY · PROJECT APOLLO', rows: rows,
      summary: 'Project is slightly behind schedule and marginally over cost (SPI 0.92, CPI 0.97). Forecast at completion exceeds budget by ~$74K — status WATCH. Corrective action recommended on schedule.' };
  }

  function renderMessage(msg) {
    if (msg.isUser) {
      return '<div class="msg"><div class="msg-user">' + esc(msg.text) + '</div></div>';
    }
    if (msg.isTyping) {
      return '<div class="msg"><div class="msg-typing"><span></span><span></span><span></span></div></div>';
    }
    if (msg.isText) {
      return '<div class="msg"><div class="msg-text">' +
        '<div class="msg-heading">' + esc(msg.heading) + '</div>' +
        msg.lines.map(function (l) { return '<div class="msg-line">' + esc(l) + '</div>'; }).join('') +
        '</div></div>';
    }
    if (msg.isStatus) {
      return '<div class="msg"><div class="msg-status">' +
        '<div class="msg-status-badge" style="color:' + msg.statusColor + ';background:' + msg.statusBg + '">' +
        '<span class="dot" style="background:' + msg.statusColor + '"></span>' + esc(msg.statusLabel) + '</div>' +
        msg.lines.map(function (l) { return '<div class="msg-line">' + esc(l) + '</div>'; }).join('') +
        '<div class="msg-recommend"><b>Recommendation:</b> ' + esc(msg.recommend) + '</div>' +
        '</div></div>';
    }
    if (msg.isEvm) {
      return '<div class="msg"><div class="msg-evm">' +
        '<div class="msg-heading">' + esc(msg.heading) + '</div>' +
        '<div class="evm-rows">' +
        msg.rows.map(function (r) {
          return '<div class="evm-row" style="background:' + r.valBg + '">' +
            '<span class="evm-row-label">' + esc(r.label) + '</span>' +
            '<span class="evm-row-value" style="color:' + r.valColor + '">' + esc(r.value) + '</span>' +
            '</div>';
        }).join('') +
        '</div>' +
        '<div class="evm-summary">' + esc(msg.summary) + '</div>' +
        '</div></div>';
    }
    return '';
  }

  function renderChat() {
    var box = $('chat-messages');
    box.innerHTML = messages.map(renderMessage).join('');
    box.scrollTop = box.scrollHeight;
  }

  var replyTimer = null;
  function ask(type) {
    if (replyTimer) return; // ignore clicks while a reply is pending
    messages.push({ isUser: true, text: questions[type] });
    messages.push({ isTyping: true });
    renderChat();
    replyTimer = setTimeout(function () {
      messages = messages.filter(function (m) { return !m.isTyping; });
      messages.push(response(type));
      renderChat();
      replyTimer = null;
    }, 1050);
  }

  function renderChips() {
    var box = $('chat-chips');
    box.innerHTML = '';
    chips.forEach(function (chip) {
      var btn = document.createElement('button');
      btn.className = 'chip';
      btn.textContent = chip.label;
      btn.addEventListener('click', function () { ask(chip.id); });
      box.appendChild(btn);
    });
  }

  /* ============================================================
     3. AGENT ARCHITECTURE (static list)
     ============================================================ */
  var architecture = [
    { num: '1', title: 'Business Objects', desc: 'MM_PROJECT_PROGRESS, MM_PROJECT_BUDGET_VERSION, MM_PROJECT_BAC' },
    { num: '2', title: 'Tools + Worker Agent', desc: 'Persona, prompts, topics & routing logic configured in AI Agent Studio' },
    { num: '3', title: 'REST data sources', desc: 'BIP REST for baseline cost · Fusion PPM REST for live progress' },
    { num: '4', title: 'Executive output', desc: 'Color-coded HTML EVM dashboard with narrative summary & next actions' },
  ];

  function renderArchitecture() {
    $('architecture').innerHTML = architecture.map(function (a) {
      return '<div class="arch-item">' +
        '<div class="arch-num">' + esc(a.num) + '</div>' +
        '<div><div class="arch-item-title">' + esc(a.title) + '</div>' +
        '<div class="arch-item-desc">' + esc(a.desc) + '</div></div>' +
        '</div>';
    }).join('');
  }

  /* ============================================================
     4. EXPERIENCE TIMELINE (accordion)
     ============================================================ */
  var jobs = [
    {
      initial: 'R', company: 'RITE', tag: 'AI AGENT', role: 'Oracle Fusion PPM · EVM AI Agent (MM_PROJECT)',
      period: 'Present', location: 'rite.digital · Hyderabad',
      iconBg: '#F6E9E6', iconColor: '#C74634',
      bullets: [
        'Designed & developed an end-to-end Earned Value Management AI Agent in Oracle AI Agent Studio, computing 13 EVM metrics: BAC, PV, EV, ACWP, SV, CV, SPI, CPI, ETC, EAC, VAC, TCPI, CSI.',
        'Configured Business Objects, Tools and a Worker Agent persona with defined prompts, topics and routing logic.',
        'Implemented three question routings: schedule-delay lookup, full color-coded EVM summary, and GOOD/WATCH/EXCEPTION/CRITICAL status from SPI/CPI thresholds.',
        'Solved key challenges: BIP REST as authoritative baseline source, MAX ProgressAsOfDate logic, inclusive +1 day PV rule, ISO timestamp handling.',
      ],
    },
    {
      initial: 'A', company: 'Apps Associates', tag: 'CX · CONVERSION · AI', role: 'Oracle CX Conversion Lead · AI Agent Studio Consultant',
      period: 'Aug 2022 — Apr 2026', location: 'ZOLL Medical Corporation · Hyderabad',
      iconBg: '#EAF0F7', iconColor: '#3D6CA8',
      bullets: [
        'Owned the complete Oracle CX Service conversion for ZOLL Medical — SR headers, activities, relationships, parts (Depot & Non-Depot), charges & estimates — from design through post-go-live.',
        'Authored a detailed technical blog on Depot Repair SR Parts migration from Oracle EBS to Oracle Fusion Cloud.',
        'Built AI Agent Teams and embedded Guided Journeys into Fusion pages via Visual Builder Studio.',
        'Executed large-scale EBS 11i → Fusion conversions using FBDI, HDL, REST API & Simplified Versions across Items, Orders, Work Orders, Subscriptions and more.',
      ],
      awards: ['Spot Award 2023', 'Learning Star of the Year 2023'],
    },
    {
      initial: 'C', company: 'Cal Soft', tag: 'ML · COMPUTER VISION', role: 'Machine Learning Intern',
      period: 'Jan 2022 — Jul 2022', location: 'Hyderabad',
      iconBg: '#EAF2EE', iconColor: '#2E7D6B',
      bullets: [
        'Completed an ML internship at Indian Servers; delivered 2 computer-vision projects and won 1st place in an OpenCV contest (laptop control without keyboard/mouse).',
        'Built 50+ chatbots across MNC and medical-care domains using Machine Learning.',
        'Tech: Python, OpenCV, Flask, FastAPI, PostgreSQL, ML algorithms & anomaly detection.',
      ],
    },
  ];

  var activeJob = 0;

  function renderTimeline() {
    var box = $('timeline');
    box.innerHTML = jobs.map(function (job, i) {
      var active = activeJob === i;
      var detail = '';
      if (active) {
        var bullets = job.bullets.map(function (b) {
          return '<div class="job-bullet"><span class="job-bullet-dot"></span>' +
            '<span class="job-bullet-text">' + esc(b) + '</span></div>';
        }).join('');
        var awards = '';
        if (job.awards && job.awards.length) {
          awards = '<div class="job-awards">' + job.awards.map(function (a) {
            return '<span class="job-award">🏆 ' + esc(a) + '</span>';
          }).join('') + '</div>';
        }
        detail = '<div class="job-detail">' + bullets + awards + '</div>';
      }
      return '<div class="job' + (active ? ' active' : '') + '" data-job="' + i + '">' +
        '<div class="job-head">' +
        '<div class="job-icon" style="background:' + job.iconBg + ';color:' + job.iconColor + '">' + esc(job.initial) + '</div>' +
        '<div class="job-main">' +
        '<div class="job-top"><span class="job-company">' + esc(job.company) + '</span>' +
        '<span class="job-tag" style="color:' + job.iconColor + ';background:' + job.iconBg + '">' + esc(job.tag) + '</span></div>' +
        '<div class="job-role">' + esc(job.role) + '</div>' +
        '<div class="job-period">' + esc(job.period) + ' · ' + esc(job.location) + '</div>' +
        '</div>' +
        '<div class="job-chevron">⌄</div>' +
        '</div>' + detail +
        '</div>';
    }).join('');

    box.querySelectorAll('.job').forEach(function (elJob) {
      elJob.addEventListener('click', function () {
        var i = parseInt(elJob.getAttribute('data-job'), 10);
        activeJob = (activeJob === i) ? -1 : i;
        renderTimeline();
      });
    });
  }

  /* ============================================================
     5. SKILLS EXPLORER
     ============================================================ */
  var skillData = [
    { cat: 'ai', catLabel: 'AI & AGENTS', dot: '#C74634', names: ['Oracle AI Agent Studio', 'OCI Generative AI', 'Business Objects', 'Tools & Worker Agents', 'Agent Prompts & Topics', 'Guided Journeys', 'VB Studio Agent Tasks', 'Seeded AI Agents'] },
    { cat: 'report', catLabel: 'REPORTING', dot: '#C8862A', names: ['Oracle BIP', 'OTBI', 'EVM / PPM Analytics', 'Drill-down Reports', 'BIP REST API', 'Executive HTML Dashboards'] },
    { cat: 'data', catLabel: 'DATA', dot: '#2E7D6B', names: ['FBDI', 'HDL', 'REST API Loads', 'Simplified Versions', 'EBS 11i → Fusion', 'Items & Pricing', 'Sales & Purchase Orders', 'Work Orders & Definitions'] },
    { cat: 'modules', catLabel: 'MODULES', dot: '#4A5B8A', names: ['CX Service', 'Manufacturing', 'Maintenance', 'Procurement (P2P)', 'Order Management (O2C)', 'Subscription', 'Installed Base', 'AP Invoices & Fixed Assets'] },
    { cat: 'platform', catLabel: 'PLATFORM', dot: '#6B6560', names: ['Application Composer', 'Groovy Scripting', 'Page Composer', 'Visual Builder Studio', 'Sandbox', 'Redwood UI'] },
  ];

  var filterDefs = [
    { id: 'all', label: 'All' }, { id: 'ai', label: 'AI & Agents' }, { id: 'report', label: 'Reporting' },
    { id: 'data', label: 'Data Conversion' }, { id: 'modules', label: 'Modules' }, { id: 'platform', label: 'Platform' },
  ];

  var activeFilter = 'all';

  function renderFilters() {
    var box = $('skill-filters');
    box.innerHTML = '';
    filterDefs.forEach(function (f) {
      var btn = document.createElement('button');
      btn.className = 'skill-filter' + (activeFilter === f.id ? ' active' : '');
      btn.textContent = f.label;
      btn.addEventListener('click', function () {
        activeFilter = f.id;
        renderFilters();
        renderSkills();
      });
      box.appendChild(btn);
    });
  }

  function renderSkills() {
    var items = [];
    skillData.forEach(function (g) {
      if (activeFilter === 'all' || activeFilter === g.cat) {
        g.names.forEach(function (n) { items.push({ name: n, dot: g.dot, catLabel: g.catLabel }); });
      }
    });
    $('skill-grid').innerHTML = items.map(function (sk) {
      return '<div class="skill-item">' +
        '<span class="skill-dot" style="background:' + sk.dot + '"></span>' +
        '<span class="skill-name">' + esc(sk.name) + '</span>' +
        '<span class="skill-cat">' + esc(sk.catLabel) + '</span>' +
        '</div>';
    }).join('');
  }

  /* ============================================================
     6. CERTIFICATIONS
     ============================================================ */
  var certs = [
    { title: 'Oracle AI Agent Studio for Fusion Applications Developers Professional', meta: '1Z0-1155-1' },
    { title: 'Oracle Fusion AI Agent Studio Certified Developer Professional', meta: 'Release 1' },
    { title: 'Oracle Fusion AI Agent Studio Foundations Associate', meta: 'Release 1' },
    { title: 'Oracle Cloud Infrastructure 2025 Certified Generative AI Professional', meta: 'OCI 2025' },
  ];

  var certIcon = '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="var(--accent)" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="9" r="6"></circle><path d="M9 14.5 L7.5 21 L12 18.5 L16.5 21 L15 14.5"></path><path d="M9.5 9 l1.8 1.8 L15 7"></path></svg>';

  function renderCerts() {
    $('cert-grid').innerHTML = certs.map(function (c) {
      return '<div class="cert-card">' +
        '<div class="cert-icon">' + certIcon + '</div>' +
        '<div><div class="cert-title">' + esc(c.title) + '</div>' +
        '<div class="cert-meta">' + esc(c.meta) + '</div></div>' +
        '</div>';
    }).join('');
  }

  /* ============================================================
     INIT
     ============================================================ */
  function init() {
    renderMetrics();
    setupMetricObserver();
    renderChat();
    renderChips();
    renderArchitecture();
    renderTimeline();
    renderFilters();
    renderSkills();
    renderCerts();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
