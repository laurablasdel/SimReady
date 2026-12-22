/* SimReady app: the shift (home, timeline) and its stops. */
(() => {
  const view = document.getElementById('view');

  // ---- Saved progress (this browser only) ----
  const KEY = 'simready.v1';
  const blank = { done: {}, room: '', level: '', name: '', carts: [], roomCarts: {}, tools: {}, rooms: {}, mks: {}, prep: {} };
  let state = load();
  function load() {
    try { const s = { ...blank, ...JSON.parse(localStorage.getItem(KEY) || '{}') }; s.rooms = s.rooms || {}; s.mks = s.mks || {}; s.roomCarts = s.roomCarts || {}; s.prep = s.prep || {}; return s; }
    catch { return { ...blank }; }
  }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch {} updateProgress(); }

  // ---- Rooms by level (set by the Simulation Technician, Dec 2026) ----
  const ROOMS = {
    '211a': '211-A · Medical-Surgical / ICU',
    '211e': '211-E · OB',
    '211c': '211-C · Pediatrics',
    '217': '217 · ICU / Surgery',
    all: 'All four rooms: 211-A, 211-E, 211-C and 217',
  };
  const ROOM_ORDER = ['211a', '211e', '211c', '217'];
  // Level 2's shift is 211-A only; 211-E, 211-C and 217 (tour, manikins, carts) are on the sim-day prep pages (#/prep).
  const LEVEL_ROOMS = { 0: ['211a'], 1: ['211a'], 2: ['211a'], 3: ['211a'], 4: ROOM_ORDER };
  const levelNum = () => (state.level === '' || state.level == null ? null : Number(state.level));
  const myRooms = () => LEVEL_ROOMS[levelNum()] || ['211a'];
  const multiRoom = () => myRooms().length > 1;
  // Room tours (Room check): Level 2 tours 211-A only; the other rooms' tours are on the sim-day prep pages (#/prep).
  const tourRooms = () => (levelNum() === 2 ? ['211a'] : myRooms());
  const codeRoom = () => (multiRoom() ? 'all' : '211a');
  const shortRoom = (k) => (ROOMS[k] || '').split(' · ')[0];
  // Level 4 browsing: the first room and manikin are explored in full, the others as a quick look.
  const QUICK_ROOM = { '211e': ['warmer', 'nightstand', 'computer'], '211c': ['door', 'headwall', 'monitor'], '217': ['computer', 'vent', 'chart'] };
  const QUICK_MK = { simmom: ['ivarm', 'abdomen'], simnewb: ['umbilical', 'heart'], simjunior: ['brachial', 'lungs'], simbaby: ['fontanelle', 'brachial'], adult217: ['carotid', 'ivarm'] };
  const myManikins = () => myRooms().flatMap((r) => (window.SIMREADY_MANIKINS.BY_ROOM[r] || []).map((m) => ({ key: m, room: r })));
  if (levelNum() !== null && state.room !== codeRoom()) { state.room = codeRoom(); try { localStorage.setItem(KEY, JSON.stringify(state)); } catch {} }
  function setLevel(l) { state.level = l === '' ? '' : String(l); if (l !== '') state.room = codeRoom(); save(); }

  const CARTS_NEEDED = 3;

  // ---- The shift: nine stops ----
  const STOPS = [
    { id: 'howsim', time: '0700', short: 'Report', title: 'Report', kicker: 'How simulation works', mins: 4, tone: 'paper',
      objective: 'Know the five steps of simulation, what to bring and how to stay safe.', why: 'Arrive prepared, and know that anyone can stop everything with “This is not a simulation.”', render: renderHowSim },
    { id: 'roles', time: '0710', short: 'Your role', title: 'Your role on the team', kicker: 'Roles and duties', mins: 4, tone: 'paper',
      objective: 'Know the seven sim roles, what each one does, and where to find your assignment.', why: 'Everyone knows their job when the scenario starts.', render: renderRoles },
    { id: 'map', time: '0715', short: 'Find your unit', title: 'Find your unit', kicker: 'Simulation Suite 211', mins: 3, tone: 'paper',
      objective: 'Find your room, the medication machine, IV fluids and the debrief room.', why: 'No time lost looking for your room or supplies on sim day.', render: renderMap },
    { id: 'room', time: '0730', short: 'Room check', title: 'Room safety check', kicker: 'Before you touch the patient', mins: 7, tone: 'night',
      objective: 'Locate gloves, sharps, oxygen and suction, the monitor and the pump, then work through your room’s orientation checklist.', why: 'Patient safety starts before you touch the patient.', render: renderRoom },
    { id: 'carts', time: '0745', short: 'Gather supplies', title: 'Gather supplies', kicker: 'The supply carts', mins: 8, tone: 'paper',
      objective: `Gather complete supply sets from the real carts for ${CARTS_NEEDED} procedures.`, why: 'Fewer trips out of the room in the middle of a scenario.', render: renderCarts },
    { id: 'manikin', time: '0800', short: 'Assess', title: 'Assess your patient', kicker: 'Meet your manikin', mins: 6, tone: 'night',
      objective: 'Find the pulse and assessment points, and learn what the manikin can and can’t do.', why: 'Assess the manikin like a real patient, without damaging it.', render: renderManikin },
    { id: 'patientid', time: '0805', short: 'Patient ID', title: 'Patient ID check', kicker: 'Before every medication', mins: 5, tone: 'paper',
      objective: 'Find and read the patient’s bands, check orientation, and match two identifiers before medications and blood.', why: 'It’s one of the first things faculty watch for at the bedside.', render: renderPatientId },
    { id: 'practice', time: '0815', short: 'Equipment', title: 'Equipment practice', kicker: 'Pump, chart and medication cabinet', mins: 10, tone: 'paper',
      objective: 'Practice the IV pump, the practice chart and the SimServe Rx medication machine. Room 217 also practices the SimCab Rx.', why: 'Your hands are free to focus on the patient.', render: renderPractice },
    { id: 'sbar', time: '0825', short: 'SBAR call', title: 'SBAR call', kicker: 'Calling the provider', mins: 7, tone: 'paper',
      objective: 'Report a change in your patient’s condition using SBAR, and recommend what she needs.', why: 'Clear, confident communication during the scenario.', render: renderSbar },
    { id: 'ready', time: '0830', short: 'Hand-off', title: 'Hand-off: Ready check', kicker: 'End of shift', mins: 5, tone: 'paper',
      objective: '10 questions: one from every stop, plus one more on safety. Pass to get your shift report and completion code.', why: 'Your proof of completion for faculty.', render: renderReady },
  ];
  const stopMins = (s) => (s.id === 'room' && multiRoom() ? 14 : s.id === 'manikin' && multiRoom() ? 10 : s.mins);

  // ---- Small helpers ----
  const h = (html) => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content; };
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const doneCount = () => STOPS.filter((s) => state.done[s.id]).length;
  const othersDone = () => STOPS.every((s) => s.id === 'ready' || state.done[s.id]);
  const nextStop = () => STOPS.find((s) => !state.done[s.id]);
  const minsLeft = () => STOPS.filter((s) => !state.done[s.id]).reduce((a, s) => a + stopMins(s), 0);
  const stopStatus = (s, nx) => (state.done[s.id] ? 'done' : s.id === 'ready' && !othersDone() ? 'locked' : nx && nx.id === s.id ? 'now' : '');
  // Full address, because url() inside a CSS variable resolves against the stylesheet's folder.
  const iconUrl = (id) => new URL(`img/icons/${id}.svg`, location.href).href;

  function updateProgress() {
    const n = doneCount(), nx = nextStop();
    const st = document.getElementById('progress-text');
    if (st) st.innerHTML = nx ? `<b>${nx.time}</b> · ${n} of ${STOPS.length} done` : `Shift complete · ${n} of ${STOPS.length}`;
    renderShift();
  }
  // The shift timeline under the top bar: where am I, what's done, what's next.
  let currentId = 'home';
  function renderShift() {
    const nav = document.getElementById('shift');
    if (!nav) return;
    const nx = nextStop();
    nav.innerHTML = `<ol style="--n:${STOPS.length}">${STOPS.map((s) => {
      const st = stopStatus(s, nx), here = s.id === currentId;
      const sr = st === 'done' ? ', done' : st === 'locked' ? ', opens when the other stops are done' : st === 'now' ? ', up next' : '';
      return `<li class="${st}"><a href="#/${s.id}"${here ? ' aria-current="page"' : ''}><span class="tm">${s.time}${st === 'now' ? ' · Now' : ''}</span><b>${esc(s.short)}</b><span class="sr-only">${sr}</span></a></li>`;
    }).join('')}</ol>`;
    const ol = nav.firstElementChild, li = nav.querySelector('[aria-current]')?.parentElement || nav.querySelector('li.now');
    if (li && ol.scrollWidth > ol.clientWidth) ol.scrollLeft = li.offsetLeft - 24;
  }

  // Point a box at part of a 360° room photo (equirectangular image used as a background).
  const COVER = { '211a': [152, -12, 3.4], '211e': [-20, -10, 3.4], '211c': [0, -10, 3.4], '217': [-20, -10, 3.4] };
  function aimPhotos(root = document) {
    root.querySelectorAll('[data-pano-src]').forEach((el) => {
      const C = el.offsetWidth, Ch = el.offsetHeight;
      if (!C) return;
      const W = Math.max(C * +el.dataset.zoom, Ch * 2.2), H = W / 2;
      el.style.backgroundImage = `url(${el.dataset.panoSrc})`;
      el.style.backgroundSize = `${W}px ${H}px`;
      el.style.backgroundPosition = `${C / 2 - (0.5 + +el.dataset.yaw / 360) * W}px ${Ch / 2 - (0.5 - +el.dataset.pitch / 180) * H}px`;
    });
  }
  const roomPhoto = (key, cls, zoomBoost = 1) => {
    const R = (window.SIMREADY_ROOMS || {})[key];
    const [yaw, pitch, zoom] = COVER[key] || [0, -10, 3.4];
    return R && R.photo ? `<div class="${cls}" role="img" aria-label="Photo of room ${esc(shortRoom(key))}" data-pano-src="${R.photo.src}" data-yaw="${yaw}" data-pitch="${pitch}" data-zoom="${zoom * zoomBoost}"></div>` : '';
  };
  addEventListener('resize', () => aimPhotos());

  // Touch screens have no hover: the first tap shows an item's name, the second tap selects it.
  const noHover = matchMedia('(hover: none)');
  function peekFirst(el, scope) {
    if (!noHover.matches || el.classList.contains('peek')) return false;
    (scope || document).querySelectorAll('.peek').forEach((n) => n.classList.remove('peek'));
    el.classList.add('peek');
    return true;
  }

  // Find-it challenges: after a right answer, keep the question and "Yes!" up briefly, then show the next question with a clear feedback line.
  const FOUND_PAUSE = 1500;
  // 360° photo view (Pannellum). Items are clickable spots placed by [yaw, pitch].
  let openPanos = [];
  function makePano(el, P, names, onPick) {
    if (!window.pannellum) { el.innerHTML = '<p class="pano-fail">The 360° photo could not load. Use the Map view.</p>'; return null; }
    el.setAttribute('role', 'region'); el.setAttribute('aria-label', '360° photo. Use the arrow keys to look around, and Tab to reach each dot.');
    const v = window.pannellum.viewer(el, {
      type: 'equirectangular', panorama: P.src, autoLoad: true, compass: false, showFullscreenCtrl: true,
      yaw: P.yaw || 0, pitch: -8, hfov: 100, minHfov: 50, maxHfov: 110,
      minPitch: P.minPitch ?? -55, maxPitch: 60, mouseZoom: false,
      hotSpots: Object.entries(P.spots).filter(([id]) => names[id]).map(([id, [yaw, pitch, lab]]) => ({
        yaw, pitch, cssClass: 'pano-hot' + (lab ? ' lab-' + lab : ''),
        createTooltipFunc: (div) => {
          div.dataset.id = id; div.setAttribute('role', 'button'); div.tabIndex = 0; div.setAttribute('aria-label', names[id]);
          const label = document.createElement('span'); label.className = 'pano-label'; label.textContent = names[id]; div.appendChild(label);
          div.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.stopPropagation(); onPick(id); } });
        },
        clickHandlerFunc: () => { const d = el.querySelector(`.pano-hot[data-id="${id}"]`); if (d && peekFirst(d, el)) return; onPick(id); },
      })),
    });
    openPanos.push(v);
    return v;
  }

  // Lowercase the first letter for use mid-sentence, but keep abbreviations such as "IV" as they are.
  const lowerFirst = (t) => /^[A-Z]{2}/.test(t) ? t : t.charAt(0).toLowerCase() + t.slice(1);

  function nextAfterPause(fb, go) {
    return setTimeout(() => { fb.textContent = ''; fb.className = 'fb'; go(); }, FOUND_PAUSE);
  }
  function markDone(id) { if (!state.done[id]) { state.done[id] = true; save(); } }

  function stopShell(stop, body) {
    const i = STOPS.indexOf(stop);
    const next = STOPS[i + 1];
    const frag = h(`
      <header class="opener">
        <span class="tm" aria-hidden="true">${stop.time}</span>
        <div><span class="kicker"><span class="sr-only">Shift time ${stop.time}. </span>${esc(stop.kicker)}</span><h1 id="stop-title">${esc(stop.title)}</h1>
          <p>${esc(stop.objective)}</p><p class="why"><b>Why it matters:</b> ${esc(stop.why)}</p></div>
        <span class="meta">Stop ${i + 1} of ${STOPS.length}<br>About ${stopMins(stop)} min</span>
      </header>
      <div id="stop-body"></div>
      <div class="complete" id="stop-complete" role="status" ${state.done[stop.id] ? '' : 'hidden'}>
        <p><span class="seal" aria-hidden="true">✓</span><span>${esc(stop.short)} is checked off<small>${next ? `Next on your shift: ${next.time} · ${esc(next.title)}` : 'Your shift is complete.'}</small></span></p>
        <div class="row"><a class="btn" href="#/home">Your shift</a>${next ? `<a class="btn primary" href="#/${next.id}">Next: ${esc(next.title)} →</a>` : ''}</div>
      </div>`);
    frag.getElementById('stop-body').append(body);
    return frag;
  }
  function showComplete(id) {
    markDone(id);
    const c = document.getElementById('stop-complete');
    if (c && c.hidden) { c.hidden = false; (c.querySelector('.btn.primary') || c.querySelector('.btn'))?.focus({ preventScroll: true }); c.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); }
  }

  // One pump activity's completion summary (sent by the IV pump trainer), for the PDF reports.
  function pumpTable(d) {
    if (!d || !d.tasks) return '';
    return `<p>${esc(d.pump)} · ${d.minutes} min on task · ${d.alerts} limit alert${d.alerts === 1 ? '' : 's'} during practice</p>
      <table><thead><tr><th>Task</th><th>Completed</th></tr></thead><tbody>${d.tasks.map((x) => `<tr><td>${esc(x.text)}</td><td>${x.at ? esc(x.at) : 'Not done'}</td></tr>`).join('')}</tbody></table>`;
  }

  // ---- Home: the shift report ----
  function renderHome() {
    const lvl = levelNum(), nx = nextStop(), n = doneCount(), rooms = myRooms();
    const M = window.SIMREADY_MANIKINS;
    const patients = myManikins().map((m) => M.MANIKINS[m.key].name);
    const all = n === STOPS.length;
    const roomText = lvl === null ? 'Choose your level' : multiRoom() ? 'All four rooms' : `Room ${shortRoom(rooms[0])}`;
    const goals = `<div class="goals"><span class="kicker">By the end of this shift you can</span><ul>
      <li><b>Find</b> your room, the medication machine and supplies</li>
      <li><b>Locate</b> safety equipment before patient contact</li>
      <li><b>Gather</b> supplies and <b>check</b> your patient’s ID</li>
      <li><b>Assess</b> the manikin and know its limits</li>
      <li><b>Call</b> the provider with SBAR and <b>hand off</b> with your completion code</li></ul></div>`;
    const noName = !state.name;
    const picker = `<form class="levelpick-form" novalidate>
      <label class="namepick"><span>1 · Your name <small>as it appears on your class roster</small></span><input id="stu-name" type="text" autocomplete="name" maxlength="60" value="${esc(state.name || '')}" aria-describedby="name-note"></label>
      <p class="note" id="name-note">Your name goes on your shift report at the end. It stays in this browser; nothing is sent.</p>
      <fieldset class="levelpick"${noName ? ' disabled' : ''}><legend>2 · Choose your level to start your shift${noName ? '<small> Type your name first.</small>' : ''}</legend><div class="opts">
      ${[0, 1, 2, 3, 4].map((l) => `<label><input type="radio" name="lvl" value="${l}" ${state.level === String(l) ? 'checked' : ''}><span>Level ${l}<small>${l === 2 ? '211-A + prep' : l === 4 ? 'No sim yet' : '211-A'}</small></span></label>`).join('')}
      </div></fieldset></form>
      <p class="note">Your level decides which rooms and manikins you’ll get to know. You can change it later.</p>`;
    const report = lvl === null ? picker : `
      ${state.name ? '' : `<form class="namepick late" id="late-name"><label><span>Add your name for your shift report</span><input id="stu-name" type="text" autocomplete="name" maxlength="60" required></label><button class="btn" type="submit">Save name</button></form>`}
      <div class="band"><span class="bc" aria-hidden="true"></span><span><b>${state.name ? esc(state.name.toUpperCase()) : 'STUDENT NURSE'}</b> · Level ${lvl} · ${esc(roomText)}</span><button type="button" id="change-level">Change name or level</button></div>
      ${lvl === 4 ? '<p class="notice">Level 4 doesn’t have an active simulation right now. Everything here is optional: explore any room you like.</p>' : ''}
      <dl class="report">
        <dt>Unit</dt><dd>${multiRoom() ? 'Simulation Suite 211 and Room 217' : esc(ROOMS[rooms[0]])}</dd>
        <dt>${patients.length > 1 ? 'Patients' : 'Patient'}</dt><dd>${esc(patients.join(', '))}</dd>
        <dt>${all ? 'Status' : 'Now'}</dt><dd>${all ? 'Shift complete' : `<span class="mono">${nx.time}</span> ${esc(nx.title)}`}</dd>
        <dt>Time left</dt><dd>${all ? 'None' : `About ${minsLeft()} minutes`}</dd>
      </dl>
      ${all ? '<a class="btn primary" href="#/ready">See your shift report →</a>' : `<a class="btn primary" href="#/${nx.id}">${n ? 'Continue' : 'Start'}: ${esc(nx.title)} →</a>`}`;
    const frag = h(`
      <section class="home-hero" aria-labelledby="home-title">
        <div class="cover">${roomPhoto(rooms[0], 'photo')}
          <div class="t"><span class="eyebrow">${n ? 'Welcome back' : 'Welcome'}${lvl === null ? '' : ' · ' + esc(roomText)}</span>
            <h1 id="home-title">${all ? 'You’re ready for simulation.' : n ? 'Pick up where you left off.' : 'Your first shift in the CSLC.'}</h1>
            <p>${STOPS.length} stops, about ${STOPS.reduce((a, s) => a + stopMins(s), 0)} minutes. Walk your real room, gather from the real carts and meet your patient before sim day. You can stop and come back any time.</p></div></div>
        <div class="side">${report}${goals}</div>
      </section>
      <div class="schedule-head"><h2>Your shift</h2><p>${lvl === null ? 'Choose your level above to start' : `${n} of ${STOPS.length} done`}</p></div>
      <ol class="schedule${lvl === null ? ' nolevel' : ''}">${STOPS.map((s) => {
        if (lvl === null) return `<li class="locked"><span class="row-off"><span class="tm">${s.time}</span><span class="ic" aria-hidden="true" style="--m:url(${iconUrl(s.id)})"></span><span><b>${esc(s.title)}</b><small>${esc(s.objective)}</small></span><span class="st">Choose your level</span></span></li>`;
        const st = stopStatus(s, nx);
        const label = st === 'done' ? '✓ Done' : st === 'now' ? 'Up next' : st === 'locked' ? 'Opens last' : `${stopMins(s)} min`;
        return `<li class="${st}"><a href="#/${s.id}"><span class="tm">${s.time}</span><span class="ic" aria-hidden="true" style="--m:url(${iconUrl(s.id)})"></span><span><b>${esc(s.title)}</b><small>${esc(s.objective)}</small></span><span class="st">${label}</span></a></li>`;
      }).join('')}</ol>
      ${lvl === 2 || lvl === 4 ? `<section class="prep-home" aria-labelledby="prep-h"><div class="schedule-head"><h2 id="prep-h">Sim-day prep</h2><p>Do it before your sim day in that room. Find it later at <a href="#/prep">SimReady › Sim-day prep</a>.</p></div>
        <ul class="prep-list">${Object.entries(window.SIMREADY_PREP || {}).map(([k, p]) => `<li><a href="#/prep/${k}"><b>${esc(p.title)}</b><small>${esc(p.home)} Ends with a PDF report for Blackboard.</small><span>${state.prep[k] && state.prep[k].done ? '✓ Done' : esc(p.time || 'About 20 min')}</span></a></li>`).join('')}</ul></section>` : ''}`);
    const clean = (v) => v.trim().replace(/\s+/g, ' ');
    const nameIn = frag.getElementById('stu-name'), lateForm = frag.getElementById('late-name');
    if (nameIn && !lateForm) nameIn.oninput = () => {
      state.name = clean(nameIn.value); save();
      const fs = document.querySelector('.levelpick'), lg = fs && fs.querySelector('legend small');
      if (fs) fs.disabled = !state.name;
      if (lg) lg.hidden = !!state.name;
    };
    if (lateForm) lateForm.onsubmit = (e) => { e.preventDefault(); const v = clean(nameIn.value); if (!v) return nameIn.focus(); state.name = v; save(); route(); };
    frag.querySelectorAll('input[name="lvl"]').forEach((r) => { r.onchange = () => { if (!state.name) return; setLevel(r.value); route(); document.getElementById('home-title')?.focus(); }; });
    const ch = frag.getElementById('change-level');
    if (ch) ch.onclick = () => { setLevel(''); route(); document.getElementById('stu-name')?.focus(); };
    return frag;
  }

  // ---- 0700 Report (How simulation works) ----
  function renderHowSim() {
    const QUIZ = [
      { q: 'Prep work is optional. I can look over the patient information after the scenario.', a: false, why: 'Preparation is your ticket to simulation. Finish it before you arrive; it guides you through the scenario you’ll experience.' },
      { q: 'If my simulated patient has a medication ordered, I can just say “I gave it” without doing the safety checks.', a: false, why: 'Under our fictional contract, you treat it as real: look up the dose, scrub the port and complete every safety check.' },
      { q: 'It’s fine to tell a classmate in a later group what happened in my scenario.', a: false, why: 'Scenario details are confidential. Sharing them takes away other students’ chance to build their own clinical judgment, and it is an academic integrity matter.' },
      { q: 'If someone is actually hurt or ill, I say “This is not a simulation” and the scenario stops.', a: true, why: 'Anyone can stop a scenario with that phrase. Call 911 for a life-threatening emergency.' },
      { q: 'Simulated medications are safe to take home for extra practice.', a: false, why: 'Simulated medications are labeled “for simulation use only – not for human use” and never leave the CSLC.' },
      { q: 'The Simulation Survey at the end of the semester is where I can say what went well, what could use some work and what I’d like to see going forward.', a: true, why: 'Evaluation is step 5. Your feedback shapes the simulations for the students who come after you.' },
    ];
    const STEPS = [
      { n: 1, name: 'Preparation', sub: 'Your ticket to simulation', when: 'Before sim day', text: 'Complete your prep work before you arrive. It guides you through the simulation you will experience.' },
      { n: 2, name: 'Prebrief', sub: 'Get oriented', when: 'Sim day', big: true, text: 'Your facilitator orients you to the room, the manikin and your role, explains what the manikin can and can’t do, and gives you report on your patient.' },
      { n: 3, name: 'Scenario', sub: 'Care for your patient', when: 'Sim day', big: true, text: 'You care for the patient as a team. The facilitator may give cues, play the provider on the phone or pause the scenario.' },
      { n: 4, name: 'Debrief', sub: 'Make sense of it', when: 'Sim day', big: true, text: 'Faculty lead a structured talk about what happened, why, and what you would do next time. Most of the learning happens here.' },
      { n: 5, name: 'Evaluation', sub: 'Your feedback', when: 'End of semester', text: 'The Simulation Survey asks what went well, what could use some work and what you’d like to see going forward.' },
    ];
    const BRING = [
      ['Uniform', 'Full DON clinical uniform'], ['ID badge', 'Your student ID badge'], ['Stethoscope', 'Plus penlight and pen'],
      ['References', 'Your clinical references'], ['Prep work', 'Finished before you arrive'], ['Phone away', 'Phones and smart watches put away'],
      ['On time', 'Late arrival may count as an absence'],
    ];
    const body = h(`
      <section class="rp-steps" aria-labelledby="rp-h">
        <h2 id="rp-h">Simulation happens in five steps</h2>
        <div class="path5">
          <p class="big3"><span>Steps 2–4 · </span>The big three: what we spend sim day on</p>
          <ol>
            ${STEPS.map((st) => `<li class="s5${st.big ? ' big' : ''}">
              <span class="num" aria-hidden="true">${st.n}</span>
              <span class="when">${st.when}</span>
              <b><span class="sr-only">Step ${st.n}: </span>${st.name}</b>
              <em>${st.sub}</em>
              <p>${st.text}</p></li>`).join('')}
          </ol>
        </div>
      </section>
      <div class="rp-brief">
        <section class="rp-bring" aria-labelledby="rp-bring-h">
          <h2 id="rp-bring-h">What to bring on sim day</h2>
          <ul>${BRING.map(([b, t]) => `<li><span class="tick" aria-hidden="true">✓</span><span><b>${b}</b>${t}</span></li>`).join('')}</ul>
        </section>
        <blockquote class="rp-contract"><span class="kicker">Our fictional contract</span>
          <p>Treat it as real.</p>
          <small>Care for the manikin as you would a real patient, and talk to the family and team as you would at the bedside.</small></blockquote>
      </div>
      <section class="rp-day" aria-labelledby="rp-day-h">
        <h2 id="rp-day-h" class="rp-h2">On sim day, faculty will also show you</h2>
        <ul class="rp-daylist">
          <li><b>The medication system</b><span>How the medication machine works for your room.</span></li>
          <li><b>Plus/Delta on your calculation sheet</b><span>In debrief you’ll name what went well (Plus) and what to change (Delta). For example:</span>
            <dl class="pd"><dt class="plus">Plus</dt><dd>Great patient education; communicated well with family.</dd>
            <dt class="delta">Delta</dt><dd>Did not flush IV before giving meds; did not ask patient’s mother for code when she called to verify it was her.</dd></dl></li>
        </ul>
      </section>
      <section aria-labelledby="rp-safe-h">
        <h2 id="rp-safe-h" class="rp-h2">Four safety rules</h2>
        <ul class="rp-safe">
          <li class="red"><b>Real emergency?</b><p class="say">“This is not a simulation.”</p><p>Anyone can say it, and the scenario stops. Call 911 for a life-threatening emergency.</p></li>
          <li class="red"><b>Real needles, simulated medications</b><p>Never recap: use the red sharps containers. Simulated medications are not for human use. Tell faculty about a latex allergy before sim.</p></li>
          <li class="green"><b>A safe place to learn</b><p>Everyone is assumed to be capable and to want to improve. If a scenario becomes distressing, tell a facilitator. You may step out at any time.</p></li>
          <li class="ink"><b>Confidential and recorded</b><p>Keep the scenario and debriefing to yourself. Rooms have cameras and microphones; recordings are seen only by DON faculty and CSLC staff and kept about 14 days. Don’t take your own photos or video.</p></li>
        </ul>
      </section>
      <div class="section-title"><h2>Report check</h2></div>
      <p>Answer all ${QUIZ.length} correctly to check off report. You can change an answer as many times as you like.</p>
      <div class="quiz" id="quiz"></div>`);
    const quiz = body.getElementById('quiz');
    const answers = {};
    QUIZ.forEach((item, i) => {
      const q = h(`<div class="q" id="q${i}"><p id="qt-a-${i}">${i + 1}. ${esc(item.q)}</p><div class="row" role="group" aria-labelledby="qt-a-${i}">
        <button class="btn" type="button" data-v="true" aria-pressed="false">True</button>
        <button class="btn" type="button" data-v="false" aria-pressed="false">False</button></div>
        <p class="fb" aria-live="polite"></p></div>`).firstElementChild;
      q.querySelectorAll('button').forEach((b) => b.onclick = () => {
        const v = b.dataset.v === 'true', ok = v === item.a;
        answers[i] = ok;
        q.querySelectorAll('button').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
        q.className = 'q ' + (ok ? 'right' : 'wrong');
        q.querySelector('.fb').innerHTML = `<strong>${ok ? 'Correct.' : 'Not quite.'}</strong> ${esc(item.why)}`;
        if (QUIZ.every((_, j) => answers[j])) showComplete('howsim');
      });
      quiz.append(q);
    });
    return body;
  }

  // ---- 0710 Your role: roles and duties (faculty Simulation Orientation Checklist) ----
  function renderRoles() {
    const C = window.SIMREADY_CHECKS, ROLES = C.ROLES;
    const QS = [
      { q: 'An antibiotic is due. Who verifies the order and gives it?', a: 'med' },
      { q: 'Who leads the assessment and coordinates care at the bedside?', a: 'primary' },
      { q: 'The team needs to record the assessment, the medication given and how the patient responded. Whose job is it?', a: 'doc' },
      { q: 'The patient becomes unresponsive and an emergency team is called. Who responds and helps stabilize?', a: 'met' },
      { q: 'A provider orders a new IV start, and it is your assigned task. Which role are you?', a: 'interv' },
      { q: 'The team isn’t sure who to call about a change in the patient. Who helps with questions and escalation?', a: 'charge' },
      { q: 'Who shares the family’s concerns or what they noticed about the patient?', a: 'family' },
    ];
    const name = (id) => ROLES.find((r) => r.id === id).name;
    const body = h(`
      <section class="rl-board" aria-labelledby="rl-board-h">
        <div><span class="kicker">On sim day</span><h2 id="rl-board-h">Find your role on the assignment board</h2>
          <p>Faculty post everyone’s role on the <b>assignment board</b> before the scenario. Pick up the <b>badge</b> for your role and wear it so the team, and the faculty watching, know who is doing what. Roles change between scenarios, so learn them all.</p></div>
        <div class="rl-badge" aria-hidden="true"><span>SIM ROLE</span><b>Med Nurse</b><small>Verifies orders · gives meds</small></div>
      </section>
      <div class="section-title"><h2>The seven roles</h2></div>
      <ul class="rl-cards">${ROLES.map((r) => `<li><b>${esc(r.name)}</b><span>${esc(r.duty)}</span></li>`).join('')}</ul>
      <div class="section-title"><h2>Match each role to its duty</h2></div>
      <p>Select a role, then select its duty. Matched pairs turn green.</p>
      <div class="rl-match" id="rl-match">
        <div class="rl-col" role="group" aria-label="Roles"></div>
        <div class="rl-col" role="group" aria-label="Duties"></div>
      </div>
      <p class="fb" id="rl-mfb" aria-live="polite"></p>
      <div id="rl-quiz-wrap" hidden>
        <div class="section-title"><h2>Whose job is it?</h2></div>
        <p>Answer all ${QS.length} correctly to finish this stop.</p>
        <div class="quiz" id="rl-quiz"></div>
      </div>`);
    const [colR, colD] = body.querySelectorAll('.rl-col'), mfb = body.getElementById('rl-mfb');
    const matched = new Set();
    let pickRole = null;
    const duties = shuffle(ROLES);
    const drawMatch = () => {
      colR.innerHTML = ROLES.map((r) => `<button type="button" class="rl-btn${matched.has(r.id) ? ' ok' : ''}" data-role="${r.id}" aria-pressed="${pickRole === r.id}" ${matched.has(r.id) ? 'disabled' : ''}>${esc(r.name)}${matched.has(r.id) ? ' <span aria-hidden="true">✓</span>' : ''}</button>`).join('');
      colD.innerHTML = duties.map((r) => `<button type="button" class="rl-btn duty${matched.has(r.id) ? ' ok' : ''}" data-duty="${r.id}" ${matched.has(r.id) ? 'disabled' : ''}>${esc(r.duty)}</button>`).join('');
    };
    body.getElementById('rl-match').addEventListener('click', (e) => {
      const r = e.target.closest('[data-role]'), d = e.target.closest('[data-duty]');
      if (r) { pickRole = r.dataset.role; drawMatch(); mfb.className = 'fb'; mfb.textContent = `${name(pickRole)} selected. Now select its duty.`; colD.querySelector('button:not([disabled])')?.focus(); return; }
      if (!d) return;
      if (!pickRole) { mfb.className = 'fb no'; mfb.textContent = 'Select a role first.'; colR.querySelector('button:not([disabled])')?.focus(); return; }
      if (d.dataset.duty === pickRole) {
        matched.add(pickRole); mfb.className = 'fb ok'; mfb.innerHTML = `<strong>✓ Match.</strong> ${esc(name(pickRole))}: ${esc(ROLES.find((x) => x.id === pickRole).duty)}`;
        pickRole = null; drawMatch();
        if (matched.size === ROLES.length) { mfb.innerHTML = '<strong>✓ All seven matched.</strong> Now try some situations.'; quizWrap.hidden = false; quizWrap.querySelector('h2').setAttribute('tabindex', '-1'); quizWrap.querySelector('h2').focus(); }
        else colR.querySelector('button:not([disabled])')?.focus();
      } else { mfb.className = 'fb no'; mfb.innerHTML = `<strong>Not that one.</strong> That duty belongs to another role. Try again.`; }
    });
    drawMatch();
    const quizWrap = body.getElementById('rl-quiz-wrap'), quiz = body.getElementById('rl-quiz');
    const answers = {};
    QS.forEach((item, i) => {
      const opts = shuffle([item.a, ...pickN(ROLES.map((r) => r.id).filter((x) => x !== item.a), 3)]);
      const q = h(`<div class="q"><p id="qt-b-${i}">${i + 1}. ${esc(item.q)}</p><div class="row" role="group" aria-labelledby="qt-b-${i}">${opts.map((o) => `<button class="btn" type="button" data-v="${o}" aria-pressed="false">${esc(name(o))}</button>`).join('')}</div><p class="fb" aria-live="polite"></p></div>`).firstElementChild;
      q.querySelectorAll('button').forEach((b) => b.onclick = () => {
        const ok = b.dataset.v === item.a;
        answers[i] = ok;
        q.querySelectorAll('button').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
        q.className = 'q ' + (ok ? 'right' : 'wrong');
        const R = ROLES.find((x) => x.id === item.a);
        q.querySelector('.fb').innerHTML = ok ? `<strong>Correct.</strong> ${esc(R.name)}: ${esc(R.duty)}` : `<strong>Not quite.</strong> ${esc(name(b.dataset.v))}: ${esc(ROLES.find((x) => x.id === b.dataset.v).duty)}`;
        if (QS.every((_, j) => answers[j])) showComplete('roles');
      });
      quiz.append(q);
    });
    return body;
  }

  // ---- Stop 2: Suite map (drawn from the Simulation Technician's floor sketch) ----
  const PLACES = [
    { id: '212', label: 'Debrief 212', x: 40, y: 20, w: 520, h: 120, kind: 'room', info: 'Debrief Room 212. Prebriefing and debriefing are held here, so this is usually where you start and finish your simulation day.' },
    { id: '211f', label: 'Control 211-F', x: 40, y: 140, w: 150, h: 140, kind: 'control', info: 'Control room 211-F, for the OB room. Faculty run the manikin, voices and cameras from here. Students do not enter during a scenario.' },
    { id: '211e', label: 'OB 211-E', x: 190, y: 140, w: 370, h: 140, kind: 'sim', info: 'OB simulation room 211-E. Manikins: SimMom and SimNewB.' },
    { id: 'hall', label: 'Hallway', x: 40, y: 280, w: 430, h: 64, kind: 'hall', info: 'The main hallway. Enter from the left end. It connects every simulation room and control room, and ends at supply room 211-D.' },
    { id: 'simserve', label: 'SimServe', x: 250, y: 284, w: 92, h: 22, kind: 'station', info: 'SimServe, the newest medication machine, in the hallway. Simulated medications are retrieved here.' },
    { id: 'fluids', label: 'IV fluids', x: 350, y: 284, w: 84, h: 22, kind: 'station', photo: 'img/rooms/fluids-cabinet.jpg', photoCaption: 'Medication and fluids cabinet (hallway)', info: 'IV fluids tower, in the hallway next to SimServe: the old Pyxis tower with shelves. It holds D5 ½ NS, 0.9% normal saline and lactated Ringer’s.' },
    { id: 'nutrition', label: 'Nutrition', x: 236, y: 318, w: 84, h: 22, kind: 'station', info: 'Nutrition station, in the hallway outside control room 211-B. Simulated food is kept here: if your patient asks for something to eat or drink, get it here.' },
    { id: '211d', label: 'Supply 211-D', x: 470, y: 280, w: 90, h: 64, kind: 'supply', info: 'Supply room 211-D, at the end of the hallway. Storage areas are open only to faculty, staff and course instructors unless you are given permission.' },
    { id: '211a', label: 'Med-Surg / ICU 211-A', x: 40, y: 344, w: 190, h: 136, kind: 'sim', info: 'Medical-surgical and ICU simulation room 211-A. Manikin: SimMan 3G.' },
    { id: '211b', label: 'Control 211-B', x: 230, y: 344, w: 96, h: 136, kind: 'control', info: 'Control room 211-B, shared by Med-Surg 211-A and Peds 211-C. Faculty run the manikin from here. Students do not enter during a scenario.' },
    { id: '211c', label: 'Peds 211-C', x: 326, y: 344, w: 234, h: 136, kind: 'sim', info: 'Pediatric simulation room 211-C. Manikins: SimJunior and SimBaby.' },
  ];
  function renderMap() {
    const mine = PLACES.find((p) => p.id === myRooms()[0]);
    const TASKS = [
      { ask: multiRoom() ? `Your shift starts in ${mine.label}. Find it.` : `Your simulation is in ${mine.label}. Find your room.`, id: mine.id },
      { ask: 'After the scenario, where do you go to debrief?', id: '212' },
      { ask: 'In the 211 suite, where do you get a bag of IV fluids?', id: 'fluids' },
      { ask: 'In the 211 suite, where do you get simulated medications?', id: 'simserve' },
      { ask: 'Your patient asks for something to eat. Where do you go?', id: 'nutrition' },
    ];
    let t = 0;
    const order = ['212', '211f', '211e', 'hall', '211a', '211b', '211c', '211d', 'nutrition', 'simserve', 'fluids'];
    const shapes = order.map((id) => PLACES.find((p) => p.id === id)).map((p) => {
      const small = p.kind === 'station';
      const lines = small ? [p.label] : p.label.split(' ').reduce((a, w) => { const last = a[a.length - 1]; (last && (last + ' ' + w).length <= (p.w < 130 ? 7 : 14)) ? a[a.length - 1] = last + ' ' + w : a.push(w); return a; }, []);
      const cx = p.id === 'hall' ? p.x + 90 : p.x + p.w / 2, cy = p.y + p.h / 2 - (lines.length - 1) * 9 + (small ? 4 : 5);
      const here = mine && mine.id === p.id ? `<text class="you" x="${cx}" y="${p.y + p.h - 12}" text-anchor="middle">★ Your room</text>` : '';
      return `<g class="place ${p.kind}" data-id="${p.id}" role="button" tabindex="0" aria-label="${esc(p.label)}">
        <rect x="${p.x}" y="${p.y}" width="${p.w}" height="${p.h}" rx="${small ? 5 : 2}"/>
        ${lines.map((l, i) => `<text x="${cx}" y="${cy + i * 18}" text-anchor="middle">${esc(l)}</text>`).join('')}${here}</g>`;
    }).join('');
    const body = h(`
      <div class="map-layout">
        <div class="panel map-panel">
          <svg class="suite" viewBox="0 0 600 500" role="group" aria-label="Simulation Suite 211 floor map">
            ${shapes}
            <g class="doors" aria-hidden="true">
              <path d="M40 40v28M40 92v28"/><path d="M40 295v34"/>
            </g>
            <g class="entry" aria-hidden="true"><path d="M8 312h26M26 304l8 8-8 8"/><text x="4" y="300">In</text></g>
          </svg>
          <p class="map-note">${multiRoom() ? '<strong>You’ll also visit Room 217.</strong> ' : ''}Room 217 (ICU / Surgery) is outside this suite: go down the hallway and to the left. It’s a good walk, so allow extra time.</p>
          <button class="btn" type="button" id="hall-btn" aria-expanded="false" aria-controls="hall-pano">Look around the hallway (360° photo)</button>
          <div class="pano pano-hall" id="hall-pano" hidden></div>
        </div>
        <div>
          <div class="panel challenge" aria-live="polite">
            <p class="eyebrow">Find it · <span id="t-num"></span></p>
            <h2 id="t-ask"></h2>
            <p id="t-fb" class="fb"></p>
          </div>
          <div class="panel" id="place-info"><p class="eyebrow">Explore</p><p>Select any room on the map to learn what happens there.</p></div>
        </div>
      </div>`);
    const ask = body.getElementById('t-ask'), num = body.getElementById('t-num'), fb = body.getElementById('t-fb'), info = body.getElementById('place-info');
    const showTask = () => {
      if (t >= TASKS.length) { num.textContent = 'all found'; ask.textContent = 'You know your way around the suite.'; showComplete('map'); return; }
      num.textContent = `${t + 1} of ${TASKS.length}`; ask.textContent = TASKS[t].ask;
    };
    showTask();
    let waiting = null;
    const pick = (g) => {
      if (waiting) return;
      const p = PLACES.find((x) => x.id === g.dataset.id);
      info.innerHTML = `<p class="eyebrow">Explore</p><h3>${esc(p.label)}</h3><p>${esc(p.info)}</p>${p.photo ? `<figure class="place-photo"><img src="${p.photo}" alt="${esc(p.photoCaption)}: tall cabinet with labeled bins of IV fluids"><figcaption>${esc(p.photoCaption)}</figcaption></figure>` : ''}`;
      if (t >= TASKS.length) return;
      if (p.id === TASKS[t].id) {
        g.classList.add('found'); fb.className = 'fb ok'; fb.innerHTML = `<strong>✓ Yes!</strong> That’s ${esc(p.label)}.`;
        waiting = nextAfterPause(fb, () => { waiting = null; t++; showTask(); });
      } else { fb.className = 'fb no'; fb.innerHTML = `<strong>Not that one.</strong> That’s ${esc(p.label)}. Try again.`; }
    };
    const suite = body.querySelector('svg.suite'), hallBtn = body.getElementById('hall-btn'), hallPano = body.getElementById('hall-pano');
    let hallView = null;
    hallBtn.onclick = () => {
      const open = hallPano.hidden; hallPano.hidden = !open; hallBtn.setAttribute('aria-expanded', open);
      hallBtn.textContent = open ? 'Hide the hallway photo' : 'Look around the hallway (360° photo)';
      if (open && !hallView) hallView = makePano(hallPano, { src: 'img/rooms/hallway.jpg', yaw: 0, minPitch: -50, spots: { '211f': [-92.3, -15.8], '211a': [90, -15.8], nutrition: [27, -32.6] } },
        Object.fromEntries(PLACES.map((p) => [p.id, p.label])), (id) => pick(suite.querySelector(`.place[data-id="${id}"]`)));
    };
    body.querySelectorAll('.place').forEach((g) => {
      g.addEventListener('click', () => pick(g));
      g.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(g); } });
    });
    return body;
  }

  // ---- 0730 Room safety check (room data lives in js/room-*.js) ----
  // Levels 0, 1, 2, 3: 211-A in full. Level 4 browsing: 211-A in full, then a quick look at 211-E, 211-C and 217.
  function renderRoom() {
    const rooms = tourRooms();
    if (rooms.length === 1) return renderOneRoom(rooms[0], 'full', () => { showComplete('room'); });
    const wrap = h(`<ol class="stepper" aria-label="Rooms on your shift"></ol><div id="room-one"></div>`);
    const step = wrap.querySelector('.stepper'), host = wrap.getElementById('room-one');
    let cur = rooms.find((k) => !state.rooms[k]) || rooms[0];
    const draw = () => {
      step.innerHTML = rooms.map((k, i) => `<li class="${state.rooms[k] ? 'done' : ''}"><button type="button" data-k="${k}" aria-current="${k === cur}">${esc(shortRoom(k))}<small>${state.rooms[k] ? '✓ Checked' : i === 0 ? 'Full check' : 'Quick look · 3 items'}</small></button></li>`).join('');
      step.querySelectorAll('button').forEach((b) => { b.onclick = () => { cur = b.dataset.k; show(); step.querySelector(`[data-k="${cur}"]`)?.focus(); }; });
    };
    const show = () => {
      openPanos.forEach((v) => { try { v.destroy(); } catch {} }); openPanos = [];
      draw();
      host.replaceChildren(renderOneRoom(cur, cur === rooms[0] ? 'full' : 'quick', () => {
        state.rooms[cur] = true; save(); draw();
        const nk = rooms.find((k) => !state.rooms[k]);
        if (!nk) { showComplete('room'); return null; }
        return { label: `Next room: ${shortRoom(nk)} →`, go: () => { cur = nk; show(); step.scrollIntoView({ block: 'start', behavior: 'smooth' }); } };
      }));
    };
    show();
    return wrap;
  }
  // A small "you are here" map of the suite for the room stage.
  function miniMap(key) {
    if (key === '217') return '<p class="mini">Room 217 is outside Suite 211: down the hallway and to the left.</p>';
    const rects = PLACES.filter((p) => p.kind !== 'station').map((p) => `<rect x="${p.x}" y="${p.y}" width="${p.w}" height="${p.h}" fill="${p.id === key ? '#3fb58a' : p.kind === 'hall' ? 'none' : '#163437'}" stroke="#5c8e8a" stroke-width="6"/>`).join('');
    return `<div class="mini"><svg viewBox="30 10 540 480" aria-hidden="true">${rects}</svg><span>You are here: <strong>${esc(shortRoom(key))}</strong> in Simulation Suite 211.</span></div>`;
  }
  // Room orientation (faculty Simulation Orientation Checklist, js/room-checks.js): each check is a dot in the 360° photo.
  // Full check: shared checks + this room's checks. Quick look (Level 2 other rooms): this room's checks only.
  function roomChecks(key, mode) {
    const C = window.SIMREADY_CHECKS;
    if (!C || !C.ROOM[key]) return null;
    const own = C.ROOM[key], at = (C.PLACES || {})[key] || {};
    const all = [...(mode === 'quick' ? [] : C.SHARED.filter((x) => !(own.skip || []).includes(x.id)).map((x) => ({ id: 's-' + x.id, t: x.t, note: x.note }))), ...own.items.map((x) => ({ id: 'r-' + x.id, t: x.t, note: x.note }))];
    return { title: own.title, placed: all.filter((x) => at[x.id]).map((x) => ({ ...x, at: at[x.id] })), later: all.filter((x) => !at[x.id]).map((x) => ({ ...x, where: ((C.LATER || {})[key] || {})[x.id] || '' })) };
  }
  function roomChecklist(key, mode) {
    const K = roomChecks(key, mode);
    if (!K) return '';
    return `<section class="panel rck" id="rc-check-${key}" aria-labelledby="rck-h-${key}">
      <div class="rck-head"><div><p class="eyebrow">Room orientation · ${esc(K.title)}</p><h2 id="rck-h-${key}">Find each check in ${esc(shortRoom(key))}</h2></div><span class="rck-count" aria-live="polite">0 of ${K.placed.length} found</span></div>
      <p class="rck-lead">Faculty walk you through these on sim day. Drag to look around and select each green dot.</p>
      <div class="rck-grid">
        <div><div class="pano rck-pano" id="rck-pano-${key}"></div>
          <label class="check rck-labels"><input type="checkbox" class="rck-showlabels"> Show all labels</label></div>
        <div>
          <div class="rck-info" aria-live="polite"><p class="rck-tip">Select a dot to see what it is.</p></div>
          <ul class="rck-dots" aria-label="Checks in this room">${K.placed.map((x) => `<li data-c="${x.id}"><span class="rck-dot" aria-hidden="true"></span>${esc(x.t)}</li>`).join('')}</ul>
          ${K.later.length ? `<div class="rck-later"><p class="eyebrow">On sim day, also check</p><ul>${K.later.map((x) => `<li>${esc(x.t)}${x.where ? `<small> · ${esc(x.where)}</small>` : ''}</li>`).join('')}</ul>
            <button class="btn" type="button" data-later>I’ll check these on sim day</button></div>` : ''}
          <div class="rck-next" aria-live="polite"></div>
        </div>
      </div>
    </section>`;
  }
  function renderOneRoom(key, mode, onDone) {
    const rooms = window.SIMREADY_ROOMS || {};
    const R = rooms[key];
    const TASKS = mode === 'quick' ? R.tasks.filter((x) => QUICK_ROOM[key].includes(x.id)) : R.tasks;
    const seen = new Set();
    let t = 0;
    // Layout edit mode (for staff): open index.html?edit=1#/room
    const editing = new URLSearchParams(location.search).has('edit');
    const usePhoto = !!R.photo && !editing;
    let viewMode = usePhoto ? 'photo' : 'map';
    const LKEY = 'simready.layout.' + key;
    let saved = {};
    if (editing) { try { saved = JSON.parse(localStorage.getItem(LKEY) || '{}'); } catch {} }
    const layoutOf = (s) => {
      const v = saved[s.id];
      const o = v && !Array.isArray(v) ? v : {};
      return { m: [...((Array.isArray(v) ? v : o.m) || s.move || [0, 0])], s: [...(o.s || s.size || [1, 1])], r: o.r ?? s.rotate ?? 0 };
    };
    const spots = R.spots.map((s) => `<g class="hot${s.always ? ' always' : ''}" data-id="${s.id}" role="button" tabindex="0" aria-label="${esc(s.name)}" transform="translate(${layoutOf(s).m.join(' ')})"><g class="rot"><g class="shape">${s.svg}</g></g>
        <text class="hot-label" x="${s.label[0]}" y="${s.label[1]}" text-anchor="middle">${esc(s.name.split(':')[0].replace(' and chart computer', ''))}</text></g>`).join('');
    const body = h(`
      ${mode === 'quick' ? `<p class="callout"><strong>Quick look.</strong> You did the full safety check in ${esc(shortRoom(myRooms()[0]))}. Here, find ${TASKS.length} things that are different about ${esc(shortRoom(key))}.</p>` : ''}
      <div class="map-layout">
        <div class="panel map-panel">
          ${usePhoto ? `<div class="view-tabs tabs" role="group" aria-label="Room view"><button class="btn" type="button" data-view="photo" aria-pressed="true">Photo</button><button class="btn" type="button" data-view="map" aria-pressed="false">Map</button></div>` : ''}
          <div class="row room-bar"><strong>${esc(R.name)}</strong>
            <label class="check"><input type="checkbox" id="show-labels"> Show all labels</label></div>
          <svg class="roomplan${(() => { const v = (R.viewBox || '0 0 600 480').split(' ').map(Number); return v[2] > v[3] ? ' wide' : ''; })()}" id="roomplan" viewBox="${R.viewBox || '0 0 600 480'}" role="group" aria-label="Room ${esc(R.name)}, seen from above">${R.shell}${spots}</svg>
          ${usePhoto ? `<div class="pano" id="room-pano"></div><p class="map-note" id="photo-note">Drag to look around the room. Select a circle to learn about that item.</p>` : ''}
          <p class="map-note" id="map-note">${esc(R.intro)}</p>
          ${editing ? `<div class="edit-bar" role="region" aria-label="Layout editing">
            <p><strong>Layout edit mode.</strong> Drag an item to move it. Then use the buttons to size or turn the selected item. Keyboard: arrow keys move, Alt + arrow keys resize, R turns. Changes are kept in this browser until you copy them.</p>
            <p class="edit-picked">Selected: <strong id="edit-picked">nothing yet. Tap an item.</strong></p>
            <div class="row edit-tools">
              <button class="btn" type="button" data-grow="0 1.1">Wider</button><button class="btn" type="button" data-grow="0 0.909">Narrower</button>
              <button class="btn" type="button" data-grow="1 1.1">Longer</button><button class="btn" type="button" data-grow="1 0.909">Shorter</button>
              <button class="btn" type="button" id="rotate-item">Turn 90°</button><button class="btn" type="button" id="reset-item">Reset item</button></div>
            <div class="row"><button class="btn primary" type="button" id="copy-layout">Copy layout</button><button class="btn" type="button" id="reset-layout">Reset to saved</button><span id="edit-status" aria-live="polite"></span></div>
            <textarea id="layout-out" rows="4" readonly hidden></textarea></div>` : ''}
        </div>
        <div>
          <div class="panel challenge">
            <div aria-live="polite"><p class="eyebrow">Find it · <span id="r-num"></span></p>
            <h2 id="r-ask"></h2>
            <p id="r-fb" class="fb"></p></div>
            <p id="r-hint" class="hint" hidden>Hard to see in the photo? Switch to <strong>Map</strong>.</p>
            <div id="r-next"></div>
            <ol class="chklist" id="r-list" aria-label="Safety check progress"></ol>
          </div>
          <div class="panel" id="spot-info"><p class="eyebrow">Explore · <span id="r-seen">0</span> of ${R.spots.length} found</p><p>Point at anything in the room to see its name${'ontouchstart' in window ? ' (on a touch screen, tap once)' : ''}. Select it to learn what you’ll do with it.</p></div>
          <div class="panel">${miniMap(key)}</div>
        </div>
      </div>
      ${roomChecklist(key, mode)}`);
    const plan = body.getElementById('roomplan'), ask = body.getElementById('r-ask'), num = body.getElementById('r-num'), fb = body.getElementById('r-fb'), info = body.getElementById('spot-info');
    const panoEl = body.getElementById('room-pano'), hint = body.getElementById('r-hint');
    body.getElementById('show-labels').onchange = (e) => { plan.classList.toggle('labels', e.target.checked); if (panoEl) panoEl.classList.toggle('labels', e.target.checked); };
    const list = body.getElementById('r-list'), nextBox = body.getElementById('r-next');
    const shortName = (id) => R.spots.find((x) => x.id === id).name.split(':')[0].replace(' and chart computer', '');
    const updateHint = () => { hint.hidden = !(viewMode === 'photo' && t < TASKS.length && R.photo && !R.photo.spots[TASKS[t].id]); };
    let finished = false, foundAll = false;
    const chk = body.getElementById('rc-check-' + key), K = roomChecks(key, mode);
    const got = new Set();
    let laterOk = !K || !K.later.length;
    const listDone = () => !chk || (got.size >= K.placed.length && laterOk);
    const tryFinish = () => {
      if (finished || !foundAll || !listDone()) return;
      finished = true;
      ask.textContent = mode === 'quick' ? `${shortRoom(key)} is checked.` : 'You know your way around the room.';
      const nx = onDone();
      const boxes = [nextBox, chk && chk.querySelector('.rck-next')].filter(Boolean);
      boxes.forEach((bx) => { bx.innerHTML = nx ? `<button class="btn primary" type="button">${esc(nx.label)}</button>` : '<p class="fb ok"><strong>✓ Room check complete.</strong></p>'; if (nx) bx.firstChild.onclick = nx.go; });
      const focusIn = chk && chk.contains(document.activeElement) ? boxes[1] : boxes[0];
      if (nx && focusIn) focusIn.firstChild.focus({ preventScroll: false });
    };
    const orientChanged = () => {
      chk.querySelector('.rck-count').textContent = `${got.size} of ${K.placed.length} found`;
      if (foundAll && !finished) ask.textContent = listDone() ? '' : 'All found. Now finish the room orientation below.';
      if (!foundAll && listDone()) chk.querySelector('.rck-next').innerHTML = '<p class="fb">Room orientation done. Finish the find-it questions above to complete the room.</p>';
      else if (got.size >= K.placed.length && !laterOk) chk.querySelector('.rck-next').innerHTML = '<p class="fb">All dots found. Read the sim-day list above and select the button.</p>';
      tryFinish();
    };
    if (chk) {
      const info = chk.querySelector('.rck-info'), pEl = chk.querySelector('.rck-pano');
      const pickC = (id) => {
        const x = K.placed.find((y) => y.id === id); if (!x) return;
        got.add(id);
        pEl.querySelectorAll(`[data-id="${id}"]`).forEach((n) => n.classList.add('seen'));
        chk.querySelector(`.rck-dots [data-c="${id}"]`)?.classList.add('got');
        info.innerHTML = `<p class="eyebrow">✓ Found</p><h3>${esc(x.t)}</h3><p>${esc(x.at[3] || '')}</p>${x.note ? `<p>${esc(x.note)}</p>` : ''}`;
        orientChanged();
      };
      chk.querySelector('.rck-showlabels').onchange = (e) => pEl.classList.toggle('labels', e.target.checked);
      chk.querySelector('[data-later]')?.addEventListener('click', (e) => { laterOk = true; e.target.disabled = true; e.target.textContent = '✓ Noted for sim day'; orientChanged(); });
      setTimeout(() => {
        const names = Object.fromEntries(K.placed.map((x) => [x.id, x.t]));
        const spots = Object.fromEntries(K.placed.map((x) => [x.id, x.at.slice(0, 3)]));
        const P = R.photo ? { src: R.photo.src, yaw: (K.placed[0] || {}).at ? K.placed[0].at[0] : R.photo.yaw, minPitch: R.photo.minPitch, spots } : null;
        if (P) makePano(pEl, P, names, pickC); else pEl.innerHTML = '<p class="pano-fail">No room photo yet.</p>';
      }, 0);
    }
    const showTask = () => {
      updateHint();
      list.innerHTML = TASKS.map((x, i) => i < t ? `<li class="done"><span class="box" aria-hidden="true">✓</span>${esc(shortName(x.id))}<span class="sr-only">, found</span></li>`
        : i === t ? `<li class="now"><span class="box" aria-hidden="true"></span>Item ${i + 1}: answer the question above<span class="tag" aria-hidden="true">NOW</span></li>`
        : `<li><span class="box" aria-hidden="true"></span>Item ${i + 1}</li>`).join('');
      if (t >= TASKS.length) {
        num.textContent = 'all found';
        foundAll = true;
        ask.textContent = listDone() ? (mode === 'quick' ? `${shortRoom(key)} is checked.` : 'You know your way around the room.') : 'All found. Now finish the room orientation below.';
        tryFinish();
        return;
      }
      num.textContent = `${t + 1} of ${TASKS.length}`; ask.textContent = TASKS[t].ask;
    };
    showTask();
    let waiting = null;
    const pick = (g) => {
      if (waiting) return;
      const s = R.spots.find((x) => x.id === g.dataset.id);
      [plan, panoEl].forEach((c) => c && c.querySelectorAll(`[data-id="${s.id}"]`).forEach((n) => n.classList.add('seen'))); seen.add(s.id);
      info.innerHTML = `<p class="eyebrow">Explore · ${seen.size} of ${R.spots.length} found</p><h3>${esc(s.name)}</h3><p>${esc(s.info)}</p><p><strong>In sim:</strong> ${esc(s.todo)}</p>`;
      if (t >= TASKS.length) return;
      if (s.id === TASKS[t].id) { fb.className = 'fb ok'; fb.innerHTML = `<strong>✓ Yes!</strong> That’s the ${esc(lowerFirst(s.name))}.`; waiting = nextAfterPause(fb, () => { waiting = null; t++; showTask(); }); }
      else { fb.className = 'fb no'; fb.innerHTML = `<strong>Not that one.</strong> That’s the ${esc(lowerFirst(s.name))}. Try again.`; }
    };
    body.querySelectorAll('.hot').forEach((g) => { const L = layoutOf(R.spots.find((x) => x.id === g.dataset.id)); sizeShape(g, L.s, L.r); });
    if (editing) { setupEditing(body, plan, R, LKEY, layoutOf); return body; }
    if (usePhoto) {
      const names = Object.fromEntries(R.spots.map((s) => [s.id, s.name.split(':')[0].replace(' and chart computer', '')]));
      const mapNote = body.getElementById('map-note'), photoNote = body.getElementById('photo-note'), tabs = body.querySelectorAll('.view-tabs .btn');
      let pano = null;
      const setView = (v) => {
        viewMode = v;
        tabs.forEach((b) => b.setAttribute('aria-pressed', b.dataset.view === v));
        panoEl.hidden = photoNote.hidden = v !== 'photo'; mapNote.hidden = v === 'photo'; plan.toggleAttribute('hidden', v === 'photo');
        if (v === 'photo' && !pano) pano = makePano(panoEl, R.photo, names, (id) => pick({ dataset: { id } }));
        updateHint();
      };
      tabs.forEach((b) => { b.onclick = () => setView(b.dataset.view); });
      mapNote.hidden = true; plan.setAttribute('hidden', '');
      setTimeout(() => setView('photo'), 0);
    }
    body.querySelectorAll('.hot').forEach((g) => {
      g.addEventListener('click', () => { if (peekFirst(g, plan)) return; pick(g); });
      g.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(g); } });
    });
    return body;
  }

  // Scale an item's drawing (not its label) from its top-left corner.
  function sizeShape(g, sz, r = 0) {
    const shape = g.querySelector('.shape');
    g.querySelector('.rot').style.transform = r ? `rotate(${r}deg)` : '';
    if (!shape.dataset.box) {
      // Measure once, unscaled. The fragment isn't in the page yet, so use the drawing's own numbers.
      const nums = [...shape.innerHTML.matchAll(/\b(x|y|cx|cy)="(-?[\d.]+)"/g)];
      const xs = nums.filter((n) => n[1].endsWith('x')).map((n) => +n[2]), ys = nums.filter((n) => n[1].endsWith('y')).map((n) => +n[2]);
      shape.dataset.box = [Math.min(...xs), Math.min(...ys)].join(' ');
    }
    const [ox, oy] = shape.dataset.box.split(' ').map(Number);
    if (sz[0] === 1 && sz[1] === 1) shape.removeAttribute('transform');
    else shape.setAttribute('transform', `translate(${ox} ${oy}) scale(${sz[0]} ${sz[1]}) translate(${-ox} ${-oy})`);
  }

  function setupEditing(body, plan, R, LKEY, layoutOf) {
    plan.classList.add('editing', 'labels');
    const status = body.getElementById('edit-status'), out = body.getElementById('layout-out');
    const lay = Object.fromEntries(R.spots.map((s) => [s.id, layoutOf(s)]));
    const store = () => { try { localStorage.setItem(LKEY, JSON.stringify(lay)); } catch {} };
    const apply = (g) => { const L = lay[g.dataset.id]; g.setAttribute('transform', `translate(${L.m.join(' ')})`); sizeShape(g, L.s, L.r); };
    const toSvg = (e) => { const pt = plan.createSVGPoint(); pt.x = e.clientX; pt.y = e.clientY; return pt.matrixTransform(plan.getScreenCTM().inverse()); };
    let current = null;
    const picked = body.getElementById('edit-picked');
    const select = (g) => { current = g; plan.querySelectorAll('.hot.selected').forEach((x) => x.classList.remove('selected')); g.classList.add('selected'); picked.textContent = name(g); };
    const name = (g) => g.getAttribute('aria-label');
    const rotate = (g, by) => { const L = lay[g.dataset.id]; L.r = (L.r + by) % 360; apply(g); store(); status.textContent = 'Turned ' + name(g) + ' to ' + L.r + '°.'; };
    const grow = (axis, by) => {
      if (!current) { status.textContent = 'Select an item first.'; return; }
      const L = lay[current.dataset.id];
      const i = Math.abs(L.r % 180) === 90 ? 1 - axis : axis; // turned sideways: swap
      L.s[i] = Math.min(4, Math.max(0.3, +(L.s[i] * by).toFixed(2)));
      apply(current); store(); status.textContent = 'Resized ' + name(current) + '.';
    };
    body.querySelectorAll('[data-grow]').forEach((b) => { b.onclick = () => { const [a, f] = b.dataset.grow.split(' '); grow(+a, +f); }; });
    body.getElementById('reset-item').onclick = () => {
      if (!current) { status.textContent = 'Select an item first.'; return; }
      const s = R.spots.find((x) => x.id === current.dataset.id);
      lay[s.id] = { m: [...(s.move || [0, 0])], s: [...(s.size || [1, 1])], r: s.rotate || 0 };
      apply(current); store(); status.textContent = name(current) + ' is back to its saved place and size.';
    };
    body.getElementById('rotate-item').onclick = () => { if (current) rotate(current, 90); else status.textContent = 'Select an item first.'; };
    // Drag to move
    body.querySelectorAll('.hot').forEach((g) => {
      let start = null;
      g.addEventListener('pointerdown', (e) => {
        e.preventDefault(); g.setPointerCapture(e.pointerId); g.focus(); select(g);
        const p = toSvg(e); start = { x: p.x, y: p.y, m: [...lay[g.dataset.id].m] }; g.classList.add('dragging');
      });
      g.addEventListener('pointermove', (e) => {
        if (!start) return;
        const p = toSvg(e);
        if (!start.moving && Math.hypot(p.x - start.x, p.y - start.y) < 4) return; // a tap selects without nudging
        start.moving = true;
        lay[g.dataset.id].m = [Math.round(start.m[0] + p.x - start.x), Math.round(start.m[1] + p.y - start.y)];
        apply(g);
      });
      const end = () => { if (!start) return; const moved = start.moving; start = null; g.classList.remove('dragging'); if (moved) { store(); status.textContent = 'Moved ' + name(g) + '.'; } };
      g.addEventListener('pointerup', end); g.addEventListener('pointercancel', end);
      g.addEventListener('focus', () => select(g));
      // Arrow keys move; Alt + arrow keys resize. Shift = bigger steps.
      g.addEventListener('keydown', (e) => {
        if (e.key === 'r' || e.key === 'R') { e.preventDefault(); rotate(g, e.shiftKey ? 15 : 90); return; }
        const k = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
        if (!k) return;
        e.preventDefault();
        const L = lay[g.dataset.id];
        if (e.altKey) { if (k[0]) grow(0, k[0] > 0 ? 1.1 : 1 / 1.1); else grow(1, k[1] < 0 ? 1.1 : 1 / 1.1); return; }
        else { const st = e.shiftKey ? 10 : 2; L.m = [L.m[0] + k[0] * st, L.m[1] + k[1] * st]; status.textContent = 'Moved ' + name(g) + '.'; }
        apply(g); store();
      });
    });

    body.getElementById('copy-layout').onclick = async () => {
      const changed = {};
      Object.entries(lay).forEach(([id, L]) => {
        const c = {};
        if (L.m[0] || L.m[1]) c.move = L.m;
        if (L.s[0] !== 1 || L.s[1] !== 1) c.size = L.s;
        if (L.r) c.rotate = L.r;
        if (Object.keys(c).length) changed[id] = c;
      });
      const text = 'SimReady layout ' + LKEY.split('.').pop() + ': ' + JSON.stringify(changed);
      out.value = text; out.hidden = false; out.select();
      try { await navigator.clipboard.writeText(text); status.textContent = 'Copied. Paste it into the chat with Claude to save it for students.'; }
      catch { status.textContent = 'Select the text below and copy it (Ctrl+C), then paste it into the chat with Claude.'; }
    };
    body.getElementById('reset-layout').onclick = () => {
      try { localStorage.removeItem(LKEY); } catch {}
      R.spots.forEach((s) => { lay[s.id] = { m: [...(s.move || [0, 0])], s: [...(s.size || [1, 1])], r: s.rotate || 0 }; });
      document.querySelectorAll('#roomplan .hot').forEach(apply);
      status.textContent = 'Back to the saved layout.'; out.hidden = true;
    };
  }


  // ---- Stop 4: Supply carts (211-A game) ----
  function renderCarts() {
    // Level 2 (and Level 4 browsing): 3 procedures in 211-A, then 1 quick procedure in each other room.
    const rooms = myRooms(), others = rooms.filter((r) => r !== '211a');
    const multi = others.length > 0;
    let cur = '211a';
    const roomDone = (r) => (r === '211a' ? state.carts.length >= CARTS_NEEDED : (state.roomCarts[r] || []).length >= 1);
    const allDone = () => rooms.every(roomDone);
    const body = h(`
      ${multi ? `<p class="callout">Gather <strong>${CARTS_NEEDED} procedures in 211-A</strong>, then <strong>1 quick procedure</strong> in each of the other rooms so you know where their supplies are kept.</p>
        <ol class="rc-rooms" id="cart-rooms" aria-label="Rooms on your shift"></ol>` : ''}
      <p id="cart-count" class="count" aria-live="polite"></p>
      <div class="game-host" id="game-host"><p style="padding:16px">Loading the supply carts…</p></div>`);
    const host = body.getElementById('game-host');
    const showCount = () => {
      const el = document.getElementById('cart-count') || body.getElementById('cart-count');
      if (!el) return;
      if (cur === '211a') { el.replaceChildren(track211a()); el.className = 'count gs-count'; }
      else el.innerHTML = `${esc(shortRoom(cur))}: ${roomDone(cur) ? '<b>✓ Done</b> (practice more if you like)' : 'gather <b>1 procedure</b>'}`;
    };
    const drawRooms = () => {
      const ol = document.getElementById('cart-rooms') || body.getElementById('cart-rooms');
      if (!ol) return;
      ol.innerHTML = rooms.map((r) => `<li class="${roomDone(r) ? 'done' : ''}"><button type="button" data-r="${r}" aria-current="${r === cur}">${esc(shortRoom(r))}<small>${roomDone(r) ? '✓ Done' : r === '211a' ? CARTS_NEEDED + ' procedures' : '1 procedure'}</small></button></li>`).join('');
    };
    const checkAll = () => { drawRooms(); showCount(); if (allDone()) showComplete('carts'); };
    // 211-A progress: 3 boxes that fill in with each finished procedure's name.
    const procName = (id) => { const o = host.querySelector(`#cart-task option[value="${id}"]`); return o ? o.dataset.name || o.textContent : id; };
    const shortProc = (id) => { const s = procName(id).replace(/^Gather for (an? )?/, '').split(' · ')[0]; return s.charAt(0).toUpperCase() + s.slice(1); };
    const track211a = () => {
      const n = Math.min(state.carts.length, CARTS_NEEDED);
      const d = document.createElement('div'); d.className = 'gs-track';
      d.innerHTML = `<p class="gs-tl"><b>${n} of ${CARTS_NEEDED}</b> procedures done${n >= CARTS_NEEDED ? ' ✓' : ''}</p><ol>${Array.from({ length: CARTS_NEEDED }, (_, i) => {
        const id = state.carts[i];
        return `<li class="${id ? 'done' : ''}"><span>${id ? '✓' : i + 1}</span>${id ? esc(shortProc(id)) : 'Procedure ' + (i + 1)}</li>`;
      }).join('')}</ol>`;
      return d;
    };
    const load211a = () => {
      host.innerHTML = '<p style="padding:16px">Loading the supply carts…</p>';
      fetch('game/211a-supply-practice.html')
        .then((r) => { if (!r.ok) throw new Error(r.status); return r.text(); })
        .then((html) => {
          if (cur !== '211a') return;
          host.innerHTML = html;
          // Scripts added with innerHTML do not run, so re-create them.
          host.querySelectorAll('script').forEach((old) => { const sc = document.createElement('script'); sc.textContent = old.textContent; old.replaceWith(sc); });
          const fb = host.querySelector('#cart-feedback'), task = host.querySelector('#cart-task');
          if (!fb || !task) return;
          // A second tracker beside "Check my supplies", a "Tray complete" banner, and check marks in the procedure list.
          const near = document.createElement('div'); near.className = 'gs-near';
          host.querySelector('#cart-check').parentNode.before(near);
          const win = document.createElement('div'); win.className = 'gs-win'; win.hidden = true; win.setAttribute('role', 'status');
          fb.after(win);
          [...task.options].forEach((o) => { o.dataset.name = o.textContent; });
          const marks = () => [...task.options].forEach((o) => {
            o.textContent = o.value === 'restock' ? o.dataset.name + ' (optional, doesn’t count)' : (state.carts.includes(o.value) ? '✓ ' : '') + o.dataset.name;
          });
          const drawNear = () => { near.replaceChildren(track211a()); marks(); showCount(); };
          const ok = () => task.value !== 'restock' && /^Supply (retrieval|selection|collection) complete|^Supply checklist met/.test(fb.textContent);
          const showWin = () => {
            if (!ok()) { win.hidden = true; return; }
            const n = Math.min(state.carts.length, CARTS_NEEDED), left = [...task.options].find((o) => o.value !== 'restock' && !state.carts.includes(o.value));
            const name = esc(shortProc(task.value));
            if (n < CARTS_NEEDED) {
              win.innerHTML = `<p><b>✓ Tray complete: ${name}.</b> ${n} of ${CARTS_NEEDED} procedures done. ${CARTS_NEEDED - n} to go.</p>${left ? '<button class="btn primary" type="button">Next procedure →</button>' : ''}`;
              const b = win.querySelector('button');
              if (b) b.onclick = () => { task.value = left.value; task.dispatchEvent(new Event('change')); win.hidden = true; task.scrollIntoView({ block: 'center', behavior: 'smooth' }); task.focus({ preventScroll: true }); };
            } else {
              const more = multiRoom() && !allDone();
              win.innerHTML = `<p><b>✓ Tray complete: ${name}.</b> All ${CARTS_NEEDED} procedures done in 211-A.${more ? ' Pick the next room above.' : ''}</p>${more ? '' : '<a class="btn primary" href="#/manikin">Continue to Assess →</a>'}`;
            }
            win.hidden = false;
          };
          drawNear();
          new MutationObserver(() => {
            if (ok() && !state.carts.includes(task.value)) { state.carts.push(task.value); save(); checkAll(); }
            drawNear(); showWin();
          }).observe(fb, { childList: true, characterData: true, subtree: true });
          task.addEventListener('change', () => { win.hidden = true; });
        })
        .catch(() => { host.innerHTML = '<p style="padding:16px">The supply carts could not be loaded. Please refresh the page.</p>'; });
    };
    const loadRoom = (r) => {
      const go = () => window.SimRoomCarts.mount(host, r, { done: state.roomCarts[r] || [], onDone: (id) => {
        const list = state.roomCarts[r] = state.roomCarts[r] || [];
        if (!list.includes(id)) { list.push(id); save(); checkAll(); }
      } });
      if (window.SimRoomCarts) return go();
      host.innerHTML = '<p style="padding:16px">Loading the supply carts…</p>';
      const sc = document.createElement('script'); sc.src = 'game/room-carts.js';
      sc.onload = () => { if (cur === r) go(); };
      sc.onerror = () => { host.innerHTML = '<p style="padding:16px">The supply carts could not be loaded. Please refresh the page.</p>'; };
      document.head.appendChild(sc);
    };
    const show = (r) => { cur = r; drawRooms(); showCount(); if (r === '211a') load211a(); else loadRoom(r); };
    const ol = body.getElementById('cart-rooms');
    if (ol) ol.addEventListener('click', (e) => { const b = e.target.closest('[data-r]'); if (b && b.dataset.r !== cur) { show(b.dataset.r); const nb = ol.querySelector(`[data-r="${b.dataset.r}"]`); if (nb) nb.focus(); } });
    drawRooms(); showCount();
    if (cur === '211a') load211a();
    return body;
  }

  // ---- 0800 Assess your patient (Meet your manikin; data in js/manikins.js) ----
  // Level 2 (and Level 4 browsing): full exploration of the first manikin, then 2 key spots on each of the others.
  // opt (from a sim-day prep page): { list: [{ key, room }], onDone } explores each manikin in full, with no care questions.
  function renderManikin(stop, opt) {
    opt = opt || {};
    const M = window.SIMREADY_MANIKINS, prep = !!opt.list;
    const list = opt.list || myManikins(), ids = list.map((m) => m.key), roomOf = Object.fromEntries(list.map((m) => [m.key, m.room]));
    const isQuick = (k) => !prep && ids.length > 1 && k !== ids[0];
    let ruleOk = {};
    const allMkDone = () => ids.every((k) => state.mks[k]);
    const body = h(`
      <p class="callout">${prep ? `In <strong>${esc(ROOMS[roomOf[ids[0]]])}</strong> you’ll care for <strong>${ids.map((k) => esc(M.MANIKINS[k].name)).join('</strong> and <strong>')}</strong>. Find the key spots on ${ids.length > 1 ? 'each one' : 'your patient'}.` : ids.length > 1
        ? `On your shift you’ll meet <strong>${ids.length} manikins</strong>. Explore <strong>${esc(M.MANIKINS[ids[0]].name)}</strong> in full, then find 2 key spots on each of the others.`
        : `In <strong>${esc(ROOMS[ids.length ? roomOf[ids[0]] : '211a'])}</strong> you’ll care for <strong>${esc(M.MANIKINS[ids[0]].name)}</strong>.`}</p>
      ${ids.length > 1 ? `<ol class="stepper" id="mk-steps" aria-label="Manikins on your shift"></ol>` : ''}
      <div class="map-layout">
        <div class="panel map-panel">
          <div class="view-tabs tabs" id="mk-view" role="group" aria-label="Manikin view" hidden><button class="btn" type="button" data-v="photo" aria-pressed="true">Photo</button><button class="btn" type="button" data-v="drawing" aria-pressed="false">Drawing</button></div>
          <div class="row room-bar"><strong id="mk-name"></strong><label class="check"><input type="checkbox" id="mk-labels"> Show all labels</label></div>
          <div class="mk-photo" id="mk-photo" role="group" hidden><img id="mk-img" alt=""></div>
          <svg class="manikin" id="mk-svg" viewBox="-90 0 480 480" role="group"></svg>
          <p class="map-note" id="mk-photo-note" hidden>Photo from above, head at the top. Your patient’s right side is on your left, as if you stand at the foot of the bed.</p>
          <p class="map-note" id="mk-draw-note">Front view. Your patient’s right side is on your left.</p>
        </div>
        <div>
          <div class="panel challenge"><div aria-live="polite"><p class="eyebrow">Find it · <span id="mk-num"></span></p><h2 id="mk-ask"></h2><p id="mk-fb" class="fb"></p></div><div id="mk-next"></div></div>
          <div class="panel" id="mk-info"><p>Point at a circle to see its name. Select it to learn what you can assess there.</p></div>
        </div>
      </div>
      ${prep ? '' : `<div class="section-title"><h2>Caring for the manikin: okay or not okay?</h2></div>
      <p>Answer all ${M.RULES.length} correctly. Together with the find-it challenges, this checks off the stop.</p>
      <div class="quiz" id="mk-rules"></div>`}`);
    const nameEl = body.getElementById('mk-name'), svg = body.getElementById('mk-svg'), ask = body.getElementById('mk-ask'), num = body.getElementById('mk-num'), fb = body.getElementById('mk-fb'), info = body.getElementById('mk-info');
    const photoBox = body.getElementById('mk-photo'), photoImg = body.getElementById('mk-img'), viewTabs = body.getElementById('mk-view');
    const photoNote = body.getElementById('mk-photo-note'), drawNote = body.getElementById('mk-draw-note');
    let mkView = 'photo';
    body.getElementById('mk-labels').onchange = (e) => { svg.classList.toggle('labels', e.target.checked); photoBox.classList.toggle('labels', e.target.checked); };
    const setMkView = (v) => {
      mkView = v;
      const usePhoto = v === 'photo' && !!M.PHOTOS[cur.key];
      viewTabs.querySelectorAll('[data-v]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.v === (usePhoto ? 'photo' : 'drawing'))));
      photoBox.hidden = photoNote.hidden = !usePhoto; drawNote.hidden = usePhoto; svg.toggleAttribute('hidden', usePhoto);
    };
    viewTabs.querySelectorAll('[data-v]').forEach((b) => { b.onclick = () => setMkView(b.dataset.v); });
    const check = () => { if (prep) { if (allMkDone() && opt.onDone) opt.onDone(); return; } if (allMkDone() && M.RULES.every((_, j) => ruleOk[j])) showComplete('manikin'); };
    const steps = body.getElementById('mk-steps'), nextBox = body.getElementById('mk-next');
    const drawSteps = () => {
      if (!steps) return;
      steps.innerHTML = ids.map((k) => `<li class="${state.mks[k] ? 'done' : ''}"><button type="button" data-m="${k}" aria-current="${cur && cur.key === k}">${esc(M.MANIKINS[k].name)}<small>${esc(shortRoom(roomOf[k]))} · ${state.mks[k] ? '✓ Done' : isQuick(k) ? '2 spots' : 'Full exploration'}</small></button></li>`).join('');
      steps.querySelectorAll('[data-m]').forEach((b) => { b.onclick = () => { show(b.dataset.m); steps.querySelector(`[data-m="${b.dataset.m}"]`)?.focus(); }; });
    };
    let tasks = [], t = 0, cur, waiting = null;
    function show(key) {
      cur = Object.assign({ key }, M.MANIKINS[key]);
      const base = M.BODIES[cur.body], flip = cur.flip || [];
      const B = { figure: base.figure, spots: Object.fromEntries(Object.entries(base.spots).map(([k, v]) => [k, flip.includes(k) ? [300 - v[0], v[1], v[2]] : v])) };
      nameEl.textContent = cur.name + ' · ' + cur.who;
      svg.setAttribute('aria-label', cur.name + ', front view');
      // Labels sit outside the body (left or right), spread so they never overlap, with a pointer line.
      const place = {};
      ['L', 'R'].forEach((side) => {
        const list = cur.spots.filter((id) => (B.spots[id][0] < 150) === (side === 'L')).sort((a, b) => B.spots[a][1] - B.spots[b][1]);
        let last = -99;
        list.forEach((id) => { const y = Math.max(B.spots[id][1], last + 24); place[id] = [side, y]; last = y; });
      });
      svg.innerHTML = `<g class="figure">${B.figure}</g>` + cur.spots.map((id) => {
        const [x, y, r] = B.spots[id];
        return `<g class="mk-spot" data-id="${id}" role="button" tabindex="0" aria-label="${esc(M.SPOTS[id].name)}"><circle cx="${x}" cy="${y}" r="${r}"/></g>`;
      }).join('') + `<g class="mk-labels" aria-hidden="true">${cur.spots.map((id) => {
        const [x, y, r] = B.spots[id], [side, ly] = place[id], L = side === 'L';
        const lx = L ? 44 : 256, ex = L ? 48 : 252;
        return `<g class="mk-label" data-for="${id}"><path d="M${ex} ${ly - 5}L${L ? x - r : x + r} ${y}"/><text x="${lx}" y="${ly}" text-anchor="${L ? 'end' : 'start'}">${esc(M.SPOTS[id].name)}</text></g>`;
      }).join('')}</g>`;
      clearTimeout(waiting); waiting = null;
      tasks = isQuick(key) ? QUICK_MK[key].map((id) => M.TASKS.find((x) => x.id === id)).filter(Boolean) : M.TASKS.filter((k) => cur.spots.includes(k.id)).slice(0, 5);
      t = 0; fb.textContent = ''; fb.className = 'fb'; nextBox.innerHTML = '';
      info.innerHTML = `<p class="eyebrow">${esc(cur.name)}</p><p>Point at a circle to see its name. Select it to learn what you can assess there.</p>`;
      drawSteps();
      next();
      svg.querySelectorAll('.mk-spot').forEach((g) => {
        // Show this spot's name while pointing at it or tabbing to it.
        const lab = svg.querySelector(`.mk-label[data-for="${g.dataset.id}"]`);
        const on = () => lab.classList.add('hover'), off = () => lab.classList.remove('hover');
        g.addEventListener('mouseenter', on); g.addEventListener('mouseleave', off);
        g.addEventListener('focus', on); g.addEventListener('blur', off);
        g.addEventListener('click', () => { if (noHover.matches && !lab.classList.contains('hover')) { svg.querySelectorAll('.mk-label.hover').forEach((n) => n.classList.remove('hover')); on(); return; } pick(g); });
        g.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(g); } });
      });
      // Photo view: the same spots as buttons placed on the photo.
      const ph = M.PHOTOS[key];
      viewTabs.hidden = !ph;
      photoBox.querySelectorAll('.mk-pin').forEach((n) => n.remove());
      if (ph) {
        photoImg.src = ph.src; photoImg.alt = cur.name + ', photographed from above';
        photoBox.setAttribute('aria-label', cur.name + ', photo from above');
        cur.spots.filter((id) => ph.spots[id]).forEach((id) => {
          const [x, y, lab] = ph.spots[id];
          const b = document.createElement('button');
          b.type = 'button'; b.className = 'mk-pin' + (lab ? ' lab-' + lab : ''); b.dataset.id = id; b.style.left = x + '%'; b.style.top = y + '%';
          b.setAttribute('aria-label', M.SPOTS[id].name);
          b.innerHTML = `<span class="pano-label">${esc(M.SPOTS[id].name)}</span>`;
          b.onclick = () => { if (peekFirst(b, photoBox)) return; pick(svg.querySelector(`.mk-spot[data-id="${id}"]`)); };
          photoBox.appendChild(b);
        });
      }
      setMkView(mkView);
    }
    function next() {
      if (t >= tasks.length) {
        num.textContent = 'all found'; ask.textContent = 'You know your way around ' + cur.name + '.';
        if (!state.mks[cur.key]) { state.mks[cur.key] = true; save(); drawSteps(); }
        const nk = ids.find((k) => !state.mks[k]);
        if (nk) { nextBox.innerHTML = `<button class="btn primary" type="button">Next: ${esc(M.MANIKINS[nk].name)} →</button>`; nextBox.firstChild.onclick = () => { show(nk); steps?.scrollIntoView({ block: 'start', behavior: 'smooth' }); }; }
        else if (!prep && !M.RULES.every((_, j) => ruleOk[j])) nextBox.innerHTML = '<p class="hint">Now answer the care questions below.</p>';
        check(); return;
      }
      num.textContent = (t + 1) + ' of ' + tasks.length; ask.textContent = tasks[t].ask;
    }
    function pick(g) {
      if (waiting) return;
      const id = g.dataset.id, S = M.SPOTS[id], text = (cur.notes && cur.notes[id]) || S.info;
      g.classList.add('seen'); svg.querySelector(`.mk-label[data-for="${id}"]`).classList.add('seen');
      photoBox.querySelectorAll(`.mk-pin[data-id="${id}"]`).forEach((n) => n.classList.add('seen'));
      info.innerHTML = `<p class="eyebrow">${esc(cur.name)}</p><h3>${esc(S.name)}</h3><p>${esc(text)}</p>`;
      if (t >= tasks.length) return;
      const nm = lowerFirst(S.name);
      if (id === tasks[t].id) { fb.className = 'fb ok'; fb.innerHTML = `<strong>✓ Yes!</strong> That spot is for ${esc(nm)}.`; waiting = nextAfterPause(fb, () => { waiting = null; t++; next(); }); }
      else { fb.className = 'fb no'; fb.innerHTML = `<strong>Not that one.</strong> That spot is for ${esc(nm)}. Try again.`; }
    }
    const rules = body.getElementById('mk-rules');
    if (rules) M.RULES.forEach((item, i) => {
      const q = h(`<div class="q"><p id="qt-c-${i}">${i + 1}. ${esc(item.q)}</p><div class="row" role="group" aria-labelledby="qt-c-${i}">
        <button class="btn" type="button" data-v="true" aria-pressed="false">Okay</button>
        <button class="btn" type="button" data-v="false" aria-pressed="false">Not okay</button></div>
        <p class="fb" aria-live="polite"></p></div>`).firstElementChild;
      q.querySelectorAll('button').forEach((b) => b.onclick = () => {
        const good = (b.dataset.v === 'true') === item.ok;
        ruleOk[i] = good;
        q.querySelectorAll('button').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
        q.className = 'q ' + (good ? 'right' : 'wrong');
        q.querySelector('.fb').innerHTML = `<strong>${good ? 'Correct.' : 'Not quite.'}</strong> ${esc(item.why)}`;
        check();
      });
      rules.append(q);
    });
    show(ids.find((k) => !state.mks[k]) || ids[0]);
    return body;
  }

  function renderPractice() {
    const lvl = state.level === '' ? null : Number(state.level);
    const pumpTip = lvl === null ? 'Choose your level on the home screen so your practice orders match your level.'
      : lvl <= 1 ? 'Level ' + lvl + ': your practice orders are basic IV fluids and IV piggyback antibiotics.'
      : 'Level ' + lvl + ': your practice orders come from Med-Surg, ICU, Labor & Delivery and Pediatrics.';
    const TOOLS = [
      { id: 'med', optional: true, name: 'Clinical cabinet practice (optional)', url: 'trainers/medstation/index.html', note: 'Practice the Pyxis-style and Omnicell-style medication cabinets you will meet at clinical sites: sign in, remove a medication, count and waste. Not required. In the sim lab, medications come from the SimServe Rx in the hallway or the SimCab Rx in Room 217.' },
    ];
    // Room 217 students practice the SimCab Rx inside SimReady (rebuilt from the ATU SimCab Rx orientation video).
    const needsSimcab = myRooms().includes('217');
    // SimServe Rx (hallway machine, 211 suite): required for Levels 0-3; Level 4 can try it.
    const simserveReq = lvl !== null && lvl <= 3;
    const allDone = () => TOOLS.every((x) => x.optional || state.tools[x.id]) && state.tools.pump && state.tools.chart && (!needsSimcab || state.tools.simcab) && (!simserveReq || state.tools.simserve);
    const body = h(`<div id="pump-slot"></div><div id="chart-slot"></div><div id="simserve-slot"></div><div id="simcab-slot"></div><div class="tool-list" id="tools"></div>`);
    const list = body.getElementById('tools');
    // IV pump: the IV Pump Practice Lab runs inside SimReady (copied to trainers/pump), locked to the modular pump.
    // Three activities check the pump off: hang the fluids, the alarm drill, and one practice order programmed
    // correctly. The pump check is an optional self-check with no grade. The trainer reports progress with
    // "ivp-goal" (guided activities) and "ivp-result" (practice orders) events.
    {
      if (state.tools.pump && state.tools.pumpOrder === undefined) state.tools.pumpOrder = true; // progress saved before the pump activities existed
      const ACTS = [
        { id: 'pumpHang', mode: 'hang', name: 'Hang the fluids', note: 'Hang two IV fluids and a piggyback on the IV pole, prime, load and trace each line, then program all three.' },
        { id: 'pumpAlarms', mode: 'alarms', name: 'Alarms: stop the beeping', note: 'Channel A alarms five different ways. Silence it, find the cause, fix it and get it infusing again.' },
        { id: 'pumpOrder', mode: 'practice', name: 'Program a practice order', note: 'A new order each round. Program one correctly.' },
        { id: 'pumpCheck', mode: 'check', name: 'Pump check (optional)', note: 'Hang, program and fix an alarm with no step-by-step hints. A self-check only: no score is kept.', optional: true },
      ];
      const REQ = ACTS.filter((x) => !x.optional);
      const pumpDone = () => REQ.every((x) => state.tools[x.id]);
      state.tools.pump = pumpDone();
      const pumpPanel = h(`<section class="panel pump-panel" aria-labelledby="pump-h">
          <h2 class="ph" id="pump-h">IV infusion pump</h2>
          <p class="levels">This is the two-channel modular pump used in the Simulation &amp; Learning Center: Channel A on the left, Channel B on the right. Finish the first three activities to check the pump off.</p>
          <p class="levels">${esc(pumpTip)}</p>
          <ol class="pump-acts">${ACTS.map((x) => `<li class="pump-act${state.tools[x.id] ? ' done' : ''}" data-act="${x.id}">
            <span class="mark" aria-hidden="true">${state.tools[x.id] ? '✓' : ''}</span>
            <span class="txt"><b>${esc(x.name)}</b><span>${esc(x.note)}</span><span class="st" aria-live="polite">${state.tools[x.id] ? (x.optional ? 'Finished.' : 'Done.') : ''}</span></span>
            <button class="btn${state.tools[x.id] ? '' : ' primary'}" data-mode="${x.mode}">${state.tools[x.id] ? 'Again' : 'Start'}<span class="sr-only">: ${esc(x.name)}</span></button></li>`).join('')}</ol>
          <p class="levels" id="pump-status" aria-live="polite">${pumpDone() ? '✓ Pump practice complete. You can keep practicing.' : ''}</p>
          <div class="row"><button class="btn" id="pump-full" hidden>Full screen</button></div>
          <div id="pump-mount"></div></section>`).firstElementChild;
      const mark = (act, msg) => {
        const li = pumpPanel.querySelector(`[data-act="${act.id}"]`);
        if (msg != null) li.querySelector('.st').textContent = msg;
        if (!state.tools[act.id]) return;
        li.classList.add('done'); li.querySelector('.mark').textContent = '✓';
        if (!act.optional && pumpDone() && !state.tools.pump) {
          state.tools.pump = true;
          pumpPanel.querySelector('#pump-status').textContent = '✓ Pump practice complete. You can keep practicing.';
          if (allDone()) showComplete('practice');
        }
        save();
      };
      const mountPump = (act) => {
        const fr = document.createElement('iframe');
        fr.src = 'trainers/pump/index.html?level=' + encodeURIComponent(state.level) + '&mode=' + act.mode + '#practice';
        fr.title = 'IV pump: ' + act.name; fr.className = 'pump-frame'; fr.allow = 'autoplay; fullscreen';
        fr.addEventListener('load', () => {
          try {
            fr.contentWindow.addEventListener('ivp-goal', (ev) => {
              const d = ev.detail || {};
              if (d.scenario !== act.mode) return;
              if (d.done) state.tools[act.id] = true;
              mark(act, d.done ? (act.optional ? 'Finished. Not graded.' : 'Done.') : `${d.met} of ${d.total} steps done.`);
            });
            fr.contentWindow.addEventListener('ivp-summary', (ev) => {
              const d = ev.detail || {};
              if (d.scenario !== act.mode) return;
              state.pumpSum = state.pumpSum || {};
              state.pumpSum[act.id] = { ...d, name: act.name, optional: !!act.optional, date: new Date().toLocaleDateString('en-US') };
              save();
            });
            fr.contentWindow.addEventListener('ivp-result', (ev) => {
              const d = ev.detail || {};
              if (act.mode !== 'practice') return;
              state.pumpSum = state.pumpSum || {};
              state.pumpSum[act.id] = { name: act.name, orders: true, correct: d.correct, total: d.total, date: new Date().toLocaleDateString('en-US') };
              save();
              if (d.ok) state.tools[act.id] = true;
              mark(act, `${d.correct} of ${d.total} orders programmed correctly${d.ok ? '.' : '. Check the feedback in the pump and try the next order.'}`);
            });
          } catch (e) { /* only works when served from the same site */ }
        });
        pumpPanel.querySelector('#pump-mount').replaceChildren(fr);
        pumpPanel.querySelectorAll('.pump-act').forEach((li) => li.classList.toggle('open', li.dataset.act === act.id));
        const full = pumpPanel.querySelector('#pump-full'); full.hidden = !fr.requestFullscreen; full.onclick = () => fr.requestFullscreen();
        fr.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
      };
      pumpPanel.querySelectorAll('[data-mode]').forEach((btn) => { btn.onclick = () => mountPump(ACTS.find((x) => x.mode === btn.dataset.mode)); });
      body.getElementById('pump-slot').append(pumpPanel);
    }
    // Practice chart: the SimEHR orientation runs inside SimReady (copied to trainers/chart) with Taylor Morgan.
    // Level 2 does 3 tasks (Level 2 has its own charting task); every other level does all 9.
    {
      const CHART_SHORT = ['open', 'vitals', 'sched'];
      const CHART_TASKS = [
        { id: 'open', name: 'Open your patient', note: 'Find Taylor Morgan on the status board and open her chart.' },
        { id: 'safety', name: 'Check allergies and code status', note: 'Read the patient panel beside the chart tabs.' },
        { id: 'hgb', name: 'Find the latest hemoglobin', note: 'Open the Diagnostics tab and use the newest result.' },
        { id: 'ack', name: 'Acknowledge the new order', note: 'Find the order marked NEW and acknowledge it.' },
        { id: 'vitals', name: 'Chart a set of vital signs', note: 'From the Worklist: check Vital Signs, then Document.' },
        { id: 'assess', name: 'Complete a focused assessment', note: 'From the Worklist: check an assessment, then Document.' },
        { id: 'sched', name: 'Give a scheduled medication', note: 'On the MAR: scan the wristband, then the medication.' },
        { id: 'prn', name: 'Give a PRN and document its effect', note: 'Give acetaminophen, then reassess and document.' },
        { id: 'note', name: 'Write a nursing note', note: 'Describe the care you gave and sign the note.' },
      ];
      const short = String(state.level) === '2';
      const total = short ? 3 : 9;
      const lvq = /^[0-4]$/.test(String(state.level)) ? 'level=' + state.level : '';
      const qs = '?' + [short ? 'tasks=open,vitals,sched' : '', lvq].filter(Boolean).join('&');
      const panel = h(`<section class="panel pump-panel" aria-labelledby="chart-h">
          <h2 class="ph" id="chart-h">Practice chart</h2>
          <p class="levels">Chart on Taylor Morgan, the same practice patient from the Patient ID check and the SBAR call. Sign in with your name, then follow the task list beside the chart. <b>Show me</b> points to the next thing to tap.</p>
          <ol class="pump-acts" id="chart-acts">${CHART_TASKS.filter((x) => !short || CHART_SHORT.includes(x.id)).map((x) => `<li class="pump-act${(state.tools.chartIds || []).includes(x.id) || state.tools.chart ? ' done' : ''}" data-task="${x.id}">
            <span class="mark" aria-hidden="true">${(state.tools.chartIds || []).includes(x.id) || state.tools.chart ? '✓' : ''}</span>
            <span class="txt"><b>${esc(x.name)}</b><span>${esc(x.note)}</span></span></li>`).join('')}</ol>
          <p class="levels" id="chart-status" aria-live="polite">${state.tools.chart ? '\u2713 Practice chart complete. You can keep practicing.' : 'About ' + (short ? 10 : 25) + ' minutes. Your charting stays on this device.'}</p>
          <div class="row"><button class="btn primary" id="chart-start">${state.tools.chart ? 'Open the chart again' : 'Start the practice chart'}</button><button class="btn" id="chart-full" hidden>Full screen</button></div>
          <div id="chart-mount"></div></section>`).firstElementChild;
      panel.querySelector('#chart-start').onclick = () => {
        const fr = document.createElement('iframe');
        fr.src = 'trainers/chart/index.html' + qs;
        fr.title = 'Practice chart for Taylor Morgan'; fr.className = 'pump-frame chart-frame';
        fr.addEventListener('load', () => {
          try {
            fr.contentWindow.addEventListener('ehr-goal', (ev) => {
              const d = ev.detail || {};
              const st = panel.querySelector('#chart-status');
              if (Array.isArray(d.ids)) {
                state.tools.chartIds = [...new Set([...(state.tools.chartIds || []), ...d.ids])]; save();
                d.ids.forEach((id) => { const li = panel.querySelector(`[data-task="${id}"]`); if (li) { li.classList.add('done'); li.querySelector('.mark').textContent = '✓'; } });
              }
              if (d.done && d.total === total) {
                if (!state.tools.chart) { state.tools.chart = true; save(); if (allDone()) showComplete('practice'); }
                st.textContent = '\u2713 Practice chart complete. You can keep practicing.';
              } else if (!state.tools.chart) st.textContent = `${d.met} of ${d.total} tasks done.`;
            });
          } catch (e) { /* only works when served from the same site */ }
        });
        panel.querySelector('#chart-mount').replaceChildren(fr);
        const full = panel.querySelector('#chart-full'); full.hidden = !fr.requestFullscreen; full.onclick = () => fr.requestFullscreen();
        fr.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
      };
      body.getElementById('chart-slot').append(panel);
    }
    {
      // SimServe Rx: the hallway medication machine for the 211 suite (js/simserve.js).
      const SS = window.SimServe;
      const NOTES = ['Sign in with your user name and password.', 'Remove Medication, then search by part of the name or ID.', 'Routine orders are black, PRN orders green. Select the one due now.',
        'Take from the cell the top bar names, scan, Confirm, close the drawer.', 'Count back, then waste the partial dose with a witness.', 'Check marks show what you gave.', 'Waste / Return: an unopened tablet goes in the return bin.', 'Use the key at the top right.'];
      const isDone = (i) => state.tools.simserve || i < (state.tools.simserveStep || 0);
      const panel = h(`<section class="panel pump-panel" aria-labelledby="ssx-h">
          <h2 class="ph" id="ssx-h">SimServe Rx medication machine · 211 suite</h2>
          <p class="levels">In the 211 suite you get medications from the SimServe Rx in the hallway. Practice one patient start to finish: a routine dose, a controlled PRN with a witness, and a return.${simserveReq ? '' : ' Optional for Level 4.'}</p>
          <ol class="pump-acts" id="ssx-acts">${SS.STEPS.map((s, i) => `<li class="pump-act${isDone(i) ? ' done' : ''}"><span class="mark" aria-hidden="true">${isDone(i) ? '✓' : ''}</span><span class="txt"><b>${esc(s)}</b><span>${esc(NOTES[i])}</span></span></li>`).join('')}</ol>
          <p class="levels" id="ssx-status" aria-live="polite">${state.tools.simserve ? '✓ Walkthrough complete.' : 'About 6 minutes.'}</p>
          <div class="row"><button class="btn primary" id="ssx-start">${state.tools.simserve ? 'Practice again' : 'Start SimServe Rx practice'}</button></div>
          <div id="ssx-mount"></div>
          <ol class="pump-acts"><li class="pump-act${state.tools.simserveCount ? ' done' : ''}" id="ssx-opt"><span class="mark" aria-hidden="true">${state.tools.simserveCount ? '✓' : ''}</span>
            <span class="txt"><b>Shift count and discrepancy (optional)</b><span>Count the controlled drugs with a witness, then resolve a count that doesn’t match.</span></span>
            <button class="btn" id="ssx-count">${state.tools.simserveCount ? 'Again' : 'Start'}<span class="sr-only">: shift count practice</span></button></li></ol>
          <div id="ssx-cmount"></div></section>`).firstElementChild;
      const tick = (n) => panel.querySelectorAll('#ssx-acts .pump-act').forEach((li, i) => { if (i < n) { li.classList.add('done'); li.querySelector('.mark').textContent = '✓'; } });
      panel.querySelector('#ssx-start').onclick = () => {
        panel.querySelector('#ssx-cmount').replaceChildren();
        SS.mount(panel.querySelector('#ssx-mount'), { onStep: (n) => { if (n > (state.tools.simserveStep || 0)) { state.tools.simserveStep = n; save(); } tick(n); }, onDone: () => {
          state.tools.simserve = true; save(); tick(SS.STEPS.length);
          panel.querySelector('#ssx-status').textContent = '✓ Walkthrough complete.';
          if (allDone()) showComplete('practice');
        } });
        panel.querySelector('#ssx-mount').scrollIntoView({ block: 'start', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
      };
      panel.querySelector('#ssx-count').onclick = () => {
        panel.querySelector('#ssx-mount').replaceChildren();
        SS.mount(panel.querySelector('#ssx-cmount'), { part: 'count', onDone: () => {
          state.tools.simserveCount = true; save();
          const li = panel.querySelector('#ssx-opt'); li.classList.add('done'); li.querySelector('.mark').textContent = '✓';
        } });
        panel.querySelector('#ssx-cmount').scrollIntoView({ block: 'start', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
      };
      body.getElementById('simserve-slot').append(panel);
    }
    if (needsSimcab) {
      const SCX_STEPS = [['Log in', 'Sign in to the SimCab Rx.'], ['Choose patient', 'Pick the right patient, not the one with a similar name.'], ['Review order', 'Check the drug, dose, route and time.'], ['Find the drug', 'Search for the ordered medication.'],
        ['Pull from drawer', 'Open the right drawer and take the right amount.'], ['Scan', 'Scan the medication label.'], ['Document', 'Record what you removed.'], ['Log out', 'Sign out before you leave the machine.']];
      const slot = body.getElementById('simcab-slot');
      const panel = h(`<section class="panel simcab-panel" aria-labelledby="scx-h"><div class="row">
          <img src="img/simcab/cabinet.jpg" alt="The SimCab Rx medication cart in Room 217, with its monitor on top and numbered drawers below." width="120" height="167" style="border-radius:6px">
          <div style="flex:1;min-width:220px"><h2 class="ph" id="scx-h">SimCab Rx · Room 217</h2>
          <p class="levels">In 217 you get medications from the SimCab Rx in the room. Walk through one dose, start to finish.</p>
          <ol class="pump-acts" id="scx-acts">${SCX_STEPS.map((s, i) => `<li class="pump-act${state.tools.simcab || i < (state.tools.simcabStep || 0) ? ' done' : ''}"><span class="mark" aria-hidden="true">${state.tools.simcab || i < (state.tools.simcabStep || 0) ? '✓' : ''}</span><span class="txt"><b>${esc(s[0])}</b><span>${esc(s[1])}</span></span></li>`).join('')}</ol>
          <p class="levels" id="scx-status" aria-live="polite">${state.tools.simcab ? '✓ Walkthrough complete.' : 'About 4 minutes.'}</p>
          <button class="btn primary" id="scx-start">${state.tools.simcab ? 'Practice again' : 'Start SimCab Rx practice'}</button></div></div>
          <div id="scx-mount"></div></section>`).firstElementChild;
      panel.querySelector('#scx-start').onclick = (e) => {
        e.target.hidden = true;
        const tick = (n) => panel.querySelectorAll('#scx-acts .pump-act').forEach((li, i) => { if (i < n) { li.classList.add('done'); li.querySelector('.mark').textContent = '✓'; } });
        window.SimCab.mount(panel.querySelector('#scx-mount'), { onStep: (n) => { if (n > (state.tools.simcabStep || 0)) { state.tools.simcabStep = n; save(); } tick(n); }, onDone: () => {
          state.tools.simcab = true; save(); tick(SCX_STEPS.length);
          panel.querySelector('#scx-status').textContent = '✓ Walkthrough complete.';
          if (allDone()) showComplete('practice');
        } });
      };
      slot.append(panel);
    }
    // Clinical cabinet practice (optional): the MedStation trainer runs inside SimReady (trainers/medstation).
    // It practices Pyxis-style and Omnicell-style cabinets used at clinical sites; it is not the hallway SimServe Rx.
    TOOLS.forEach((t) => {
      const el = h(`<section class="panel pump-panel" aria-labelledby="tool-${t.id}-h"><h2 class="ph" id="tool-${t.id}-h">${esc(t.name)}</h2>
        <p class="levels">${esc(t.note)}</p>
        <div class="row"><button class="btn" data-open>${'Open cabinet practice'}</button><button class="btn" data-full hidden>Full screen</button></div>
        <div data-mount></div></section>`).firstElementChild;
      el.querySelector('[data-open]').onclick = () => {
        const fr = document.createElement('iframe');
        fr.src = t.url; fr.title = t.name; fr.className = 'pump-frame';
        el.querySelector('[data-mount]').replaceChildren(fr);
        const full = el.querySelector('[data-full]'); full.hidden = !fr.requestFullscreen; full.onclick = () => fr.requestFullscreen();
        fr.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
      };
      list.append(el);
    });
    return body;
  }

  // ---- Stop 7: Ready check (one question from each stop plus one safety question; 8 of 10 to pass, set by the Simulation Technician) ----
  const READY_COUNT = 10, READY_PASS = 8;
  const shuffle = (a) => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const pickN = (a, n) => shuffle(a).slice(0, n);
  // Short code from name, date and room, so the same finish always shows the same code.
  function readyCode(name, date, room) {
    let x = 2166136261;
    for (const c of `${name.trim().toLowerCase()}|${date}|${room}|simready-2027`) { x ^= c.charCodeAt(0); x = Math.imul(x, 16777619) >>> 0; }
    const abc = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
    let s = ''; for (let i = 0; i < 6; i++) { s += abc[x % abc.length]; x = Math.floor(x / abc.length) || (x ^ 0x5bd1e995) >>> 0; }
    return 'SR-' + s.slice(0, 3) + '-' + s.slice(3);
  }
  // Ready check (set by the Simulation Technician, Dec 2026): one high-priority question from each of the
  // nine stops, plus one more from the safety set. Each topic is written once, so no topic repeats.
  function readyPool() {
    const mc = (stop, q, right, wrong, why, safety) => ({ stop, q, right, opts: shuffle([right, ...wrong]), why, safety: !!safety });
    const M = window.SIMREADY_MANIKINS;
    const pen = M.RULES[0];
    const pool = {
      howsim: [
        mc('howsim', 'Someone is actually hurt or ill during a scenario. What do you say?', '“This is not a simulation.”', ['“Pause, please.”', '“Code blue.”', '“Time out.”'], 'Anyone can stop a scenario with that phrase. Call 911 for a life-threatening emergency.', true),
        mc('howsim', 'Where does most of the learning in simulation happen?', 'In the debrief', ['In the prebrief', 'Before you arrive', 'In the hallway afterwards'], 'Right after the scenario, faculty lead a structured discussion of what happened, why, and what you would do next time.'),
        mc('howsim', 'You pulled a medication you did not give, for example an acetaminophen tablet. What do you do with it?', 'Return it to the external return bin by the medication machine', ['Throw it in the trash', 'Put it back in the machine drawer', 'Keep it in your pocket for later'], 'Unused medications go in the external return bin next to the medication dispensing machine. Simulated medications are not for human use and never leave the CSLC.'),
      ],
      roles: [
        mc('roles', 'A medication is on the calculation sheet and the machine lets you pull it. Can you give it?', 'Not until you verify there is an active order', ['Yes, the machine checks the order', 'Yes, if it’s on the calculation sheet', 'Yes, if the Med Nurse agrees'], 'A calculation sheet or the medication machine does not mean there is an order. Verify the active order.', true),
        mc('roles', 'Which role verifies orders and medication safety, and gives medications?', 'Med Nurse', ['Primary Nurse', 'Documentation Nurse', 'Charge Nurse'], 'The Med Nurse verifies orders and medication safety and gives medications.'),
        mc('roles', 'Where do you find your role on sim day?', 'On the assignment board', ['In your prep work', 'You choose when you arrive', 'In the debrief room'], 'Faculty post roles on the assignment board; wear the badge for your role.'),
      ],
      map: [
        mc('map', 'In the 211 suite, where do you get simulated medications?', 'SimServe, in the hallway', ['Supply room 211-D', 'Control room 211-B', 'Debrief Room 212'], 'SimServe, the medication machine, is in the hallway.'),
        mc('map', 'In the 211 suite, where do you get a bag of IV fluids?', 'The IV fluids tower next to SimServe', ['Supply room 211-D', 'The nutrition station', 'Control room 211-F'], 'The IV fluids tower in the hallway holds D5 ½ NS, 0.9% normal saline and lactated Ringer’s.'),
        mc('map', 'After the scenario, where do you go to debrief?', 'Debrief Room 212', ['Control room 211-B', 'Supply room 211-D', 'Stay in the simulation room'], 'Prebriefing and debriefing are held in Room 212.'),
      ],
      room: [
        mc('room', 'You have a used needle. What do you do?', 'Drop it straight into the red sharps container without recapping', ['Recap it, then put it on the tray', 'Leave it on the bed for faculty', 'Put it in the trash can'], 'Real needles are used in sim. Never recap.', true),
        mc('room', 'Before you touch the patient or the equipment, what do you do?', 'Perform hand hygiene, then put on gloves', ['Put on gloves, then wash your hands afterward', 'Nothing: the manikin isn’t a real patient', 'Wear gloves only for sterile procedures'], 'Hand hygiene and gloves come first, just as in clinical.'),
        mc('room', 'Your patient’s oxygen saturation is dropping. Where do you connect oxygen?', 'The oxygen hookup on the wall by the bed', ['The crash cart', 'The IV pole', 'The supply cart'], 'Connect oxygen or suction at the oxygen hookup on the wall.'),
      ],
      carts: [
        mc('carts', 'You gathered supplies you did not use. What do you do with them?', 'Return them to where they belong on the cart', ['Take them home to practice', 'Leave them on the bed', 'Throw them away'], 'Returning unused practice supplies keeps the carts ready for the next group. You practiced this in Gather supplies.'),
        mc('carts', 'Why gather a complete supply tray before you go into the room?', 'So you don’t leave the patient in the middle of a procedure to find supplies', ['So faculty can grade your tray', 'Because you can’t bring supplies in later', 'So you can take the extras home'], 'A complete tray means fewer trips out of the room during the scenario.'),
      ],
      manikin: [
        mc('manikin', 'When you talk to your manikin, who answers you?', 'A faculty member, through a speaker in the manikin', ['No one: manikins can’t talk', 'A recording that plays the same answers', 'The classmate playing the Family Member'], 'Introduce yourself and ask questions as you would with a real patient. A faculty member is the patient’s voice.'),
        { stop: 'manikin', q: `Okay or not okay? ${pen.q}`, right: pen.ok ? 'Okay' : 'Not okay', opts: ['Okay', 'Not okay'], why: pen.why, safety: false },
        mc('manikin', 'Where do you feel a carotid pulse?', 'The side of the neck', ['The inside of the upper arm', 'The wrist, on the thumb side', 'The groin'], M.SPOTS.carotid.info),
      ],
      patientid: [
        mc('patientid', 'How do you ask your patient to confirm who they are?', '“Can you tell me your full name and date of birth?”', ['“Are you the patient in bed 101-1?”', '“You’re Taylor Morgan, right?”', 'Check the room number on the door'], 'An open question lets the patient give you the information, so you can compare it with the wristband. A room or bed number is never an identifier.'),
        mc('patientid', 'The blood bank number on the patient’s band and on the blood unit have two digits swapped. Everything else matches. What do you do?', 'Don’t hang it: keep it out of the line and call the blood bank', ['Hang it: the name, DOB and MRN match', 'Hang it, then tell the provider', 'Ask the patient whether it’s their blood'], 'Never hang blood with any mismatch.', true),
        mc('patientid', 'Which band tells everyone the patient needs fall precautions?', 'The yellow fall-risk band', ['The red allergy band', 'The white ID band', 'The blood bank band'], 'Yellow means fall risk: bed low and locked, call light in reach, non-skid socks, and help when getting up.'),
      ],
      practice: [
        mc('practice', 'The IV pump starts alarming. What do you do?', 'Press SILENCE, read the message, fix the cause, then restart the infusion', ['Turn the pump off and back on', 'Press SILENCE and wait for faculty', 'Open the door and reload the tubing'], 'SILENCE quiets it for two minutes. Read the message, fix the cause at the bedside, then get it infusing again.'),
        mc('practice', 'In the practice chart, you give a scheduled medication on the MAR. What do you scan first?', 'The patient’s wristband', ['The medication label', 'The room number on the door', 'Nothing; you only tap Save'], 'Scan the wristband first to confirm the right patient, then scan each medication label, then Save.'),
        mc('practice', 'You took a set of vital signs. Where do you go in the chart to document them?', 'The Worklist: check the Vital Signs box for that time, then Document', ['The Vital Signs Flowsheet tab', 'The nursing note', 'The MAR'], 'Vital signs are documented from the Worklist. The Flowsheet shows what has been charted, but you can’t enter vital signs there.'),
      ],
      sbar: [
        mc('sbar', 'You call the provider about your patient. The provider asks, “What would you like me to do?” What is the best answer?', 'A specific request, such as a stat chest X-ray, an arterial blood gas and a respiratory therapy evaluation', ['“Could you come and evaluate her?”', '“Whatever you think is best.”', '“Should I keep turning her oxygen up?”'], 'You’re at the bedside. Recommend what you think the patient needs.'),
        mc('sbar', 'The provider gives you new orders over the phone. What do you do?', 'Read the orders back and say when you’ll reassess', ['Say “okay” and hang up', 'Write them down after you finish your care', 'Wait for the orders to appear in the chart'], 'Reading back catches errors, and a reassessment time closes the loop.'),
      ],
    };
    // One from each stop, then one more safety question that wasn't already picked.
    const picked = Object.values(pool).map((qs) => pickN(qs, 1)[0]);
    const extra = pickN(Object.values(pool).flat().filter((q) => q.safety && !picked.includes(q)), 1);
    const more = extra.length ? extra : pickN(Object.values(pool).flat().filter((q) => !picked.includes(q)), 1);
    return shuffle([...picked, ...more]);
  }
  function renderReady() {
    const left = STOPS.filter((s) => s.id !== 'ready' && !state.done[s.id]);
    if (left.length) {
      return h(`<div class="panel"><h2>Hand-off opens at the end of your shift</h2><p>The Ready check asks about every stop. You still have:</p>
        <ul class="chklist">${left.map((s) => `<li><span class="box" aria-hidden="true"></span><a href="#/${s.id}"><span class="mono">${s.time}</span> ${esc(s.title)}</a></li>`).join('')}</ul></div>`);
    }
    const body = h(`<div id="ready-area"></div><div class="pp-print" id="ho-print" aria-hidden="true"></div>`);
    const area = body.getElementById('ready-area');
    // The shift report: everything the student did, in the same PDF style as the sim-day prep reports.
    const CART_NAMES = { gather: 'Peripheral IV start', foley: 'Foley catheter insertion', secondary: 'Secondary infusion', subq: 'Subcutaneous injection', im: 'IM injection', ivpush: 'IV-push medication', narcotic: 'IV-push narcotic', blood: 'Blood infusion' };
    const DID = {
      howsim: 'Reviewed the five steps of simulation, the fictional contract and safety rules, and answered the true-or-false check.',
      roles: 'Matched each simulation role to its duties and learned where to find the role assignment.',
      map: 'Found the simulation room, Debrief Room 212, the IV fluids, the medication machine and the nutrition station.',
      room: () => `Completed the room safety check and orientation checklist in ${tourRooms().map(shortRoom).join(', ')}.`,
      carts: () => `Gathered complete supply trays for: ${state.carts.map((c) => CART_NAMES[c] || c).join(', ') || 'none recorded'}.`,
      manikin: () => `Found the pulse and assessment points on ${myManikins().map((m) => window.SIMREADY_MANIKINS.MANIKINS[m.key].name).join(', ')} and reviewed the manikin care rules.`,
      patientid: 'Checked two identifiers, read the patient’s bands, stopped a mismatched blood unit and checked orientation.',
      practice: () => ['IV pump practice' + (state.tools.pump ? ' (complete)' : ''), 'practice chart' + (state.tools.chart ? ' (complete)' : ''), ...(state.tools.simserve ? ['SimServe Rx walkthrough (complete)'] : []), ...(state.tools.simserveCount ? ['SimServe Rx shift count (optional, complete)'] : []), ...(state.tools.simcab ? ['SimCab Rx walkthrough (complete)'] : [])].join('; ') + '.',
      sbar: 'Called the provider with an SBAR report, recommended a plan and read back the orders.',
    };
    const printShift = (r) => {
      const when = new Date().toLocaleString([], { year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' });
      const rows = STOPS.filter((s) => s.id !== 'ready').map((s) => {
        const d = DID[s.id], txt = typeof d === 'function' ? d() : d;
        return `<tr><td>${esc(s.time)} ${esc(s.title)}</td><td>${state.done[s.id] ? 'Done' : 'Not done'}</td><td>${esc(txt || '')}</td></tr>`;
      }).join('');
      const prep = Object.entries(window.SIMREADY_PREP || {}).filter(([k]) => state.prep[k] && state.prep[k].done).map(([, p]) => esc(p.title));
      document.getElementById('ho-print').innerHTML = `
        <h1>SimReady · Shift report</h1>
        <p class="pp-sub">ATU Department of Nursing · Clinical Simulation &amp; Learning Center · Orientation</p>
        <dl class="pp-dl"><dt>Student</dt><dd>${esc(r.name)}</dd><dt>Level</dt><dd>${r.level != null && r.level !== '' ? 'Level ' + esc(r.level) : 'Not chosen'}</dd>
        <dt>${r.room === 'all' ? 'Rooms' : 'Room'}</dt><dd>${esc(ROOMS[r.room] || 'Not chosen')}</dd>
        <dt>Ready check</dt><dd>${r.score} of ${READY_COUNT} (passed ${esc(new Date(r.date + 'T12:00').toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' }))})</dd>
        <dt>Completion code</dt><dd>${esc(r.code)}</dd><dt>Saved</dt><dd>${esc(when)}</dd></dl>
        <h2>Shift stops</h2>
        <table><thead><tr><th>Stop</th><th>Status</th><th>What you did</th></tr></thead><tbody>${rows}</tbody></table>
        ${Object.keys(state.pumpSum || {}).length ? `<h2>IV pump practice</h2>${Object.values(state.pumpSum).map((d) => d.orders
          ? `<h3>${esc(d.name)}</h3><p>${d.correct} of ${d.total} practice orders programmed correctly (${esc(d.date)}).</p>`
          : `<h3>${esc(d.name)}${d.optional ? ' (self-check, not graded)' : ''}</h3>${pumpTable(d)}`).join('')}` : ''}
        ${prep.length ? `<h2>Sim-day prep</h2><p>Completed: ${prep.join(', ')}. Each prep page has its own report.</p>` : ''}
        <p class="pp-foot">Made in SimReady on the student’s own device. This is a practice activity; faculty decide how it is used.</p>`;
      document.body.classList.add('printing-prep');
      const off = () => { document.body.classList.remove('printing-prep'); window.removeEventListener('afterprint', off); };
      window.addEventListener('afterprint', off);
      window.print();
    };
    const cert = (r) => {
      const M = window.SIMREADY_MANIKINS, first = myRooms()[0];
      const mk = myManikins().find((m) => M.PHOTOS[m.key]);
      area.innerHTML = `<div class="report-s">
        <div class="cert" id="cert">
          <div class="seal" aria-hidden="true">SIM<br>READY<br>ATU · CSLC</div>
          <span class="kicker">Shift report · orientation complete</span>
          <h2>${esc(r.name)} is ready for simulation.</h2>
          <dl>
            <dt>Date</dt><dd>${esc(new Date(r.date + 'T12:00').toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' }))}</dd>
            ${r.level != null && r.level !== '' ? `<dt>Level</dt><dd>Level ${esc(r.level)}</dd>` : ''}
            <dt>${r.room === 'all' ? 'Rooms' : 'Room'}</dt><dd>${esc(ROOMS[r.room] || 'Not chosen')}</dd>
            <dt>Ready check</dt><dd>${r.score} of ${READY_COUNT}</dd>
          </dl>
          <p class="kicker">Completion code</p>
          <span class="cert-code">${esc(r.code)}</span>
          <p class="cert-note">Select <b>Save shift report as PDF</b>, choose <b>Save as PDF</b> as the printer, and upload the PDF to Blackboard the way your instructor asks. Nothing is sent from SimReady.</p>
          <div class="row no-print"><button class="btn primary" type="button" id="print">Save shift report as PDF</button><button class="btn" type="button" id="again">Take the check again</button></div>
        </div>
        <div>
          <span class="kicker">Before sim day</span><h2>Three things to do next</h2>
          <ol class="next-list">
            <li><div><b>Finish your prep work</b>It’s your ticket to sim.</div></li>
            <li><div><b>Check your uniform and supplies</b>DON uniform, ID badge, stethoscope, penlight and pen.</div></li>
            <li><div><b>Be on time</b>Prebrief is usually in Debrief Room 212. Late arrival may count as an absence.</div></li>
          </ol>
          <div style="margin-top:28px"><span class="kicker">You’ve already been here</span>
            <div class="thumbs">
              <figure>${roomPhoto(first, 'ph', 1.6)}<figcaption>Your room · ${esc(shortRoom(first))}</figcaption></figure>
              ${mk ? `<figure><img src="${M.PHOTOS[mk.key].src}" alt=""><figcaption>Your patient · ${esc(M.MANIKINS[mk.key].name)}</figcaption></figure>` : ''}
              <figure><img src="img/rooms/fluids-cabinet.jpg" alt=""><figcaption>Fluids cabinet</figcaption></figure>
            </div></div>
        </div></div>`;
      aimPhotos(area);
      area.querySelector('#print').onclick = () => printShift(r);
      area.querySelector('#again').onclick = start;
    };
    const askName = (score) => {
      area.innerHTML = `<div class="panel"><h2>You passed: ${score} of ${READY_COUNT}</h2>
        <p>Type your name as it appears on your class roster. It shows on your completion page and stays in this browser.</p>
        <form id="name-form" class="row"><label class="grow">Your name<input id="ready-name" type="text" autocomplete="name" required maxlength="60" value="${esc(state.name || '')}"></label>
        <button class="btn primary" type="submit">Show my completion code</button></form></div>`;
      area.querySelector('#ready-name').focus();
      area.querySelector('#name-form').onsubmit = (e) => {
        e.preventDefault();
        const name = area.querySelector('#ready-name').value.trim().replace(/\s+/g, ' ');
        if (!name) return;
        state.name = name;
        const d = new Date(), date = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
        const room = levelNum() === null ? '211a' : codeRoom();
        state.ready = { name, date, room, level: state.level, score, code: readyCode(name, date, room) };
        save(); markDone('ready'); updateProgress();
        cert(state.ready);
      };
    };
    function start() {
      const qs = readyPool(); let i = 0, score = 0;
      const show = () => {
        const it = qs[i];
        area.innerHTML = `<div class="panel">
          <div class="qprog" aria-hidden="true">${qs.map((_, j) => `<i class="${j < i ? 'on' : j === i ? 'cur' : ''}"></i>`).join('')}</div>
          <p class="eyebrow">Question ${i + 1} of ${qs.length} · ${esc(STOPS.find((s) => s.id === it.stop).title)}</p>
          <h2 class="ready-q">${esc(it.q)}</h2>
          <div class="ready-opts" role="group" aria-label="Answers">${it.opts.map((o) => `<button class="btn" type="button">${esc(o)}</button>`).join('')}</div>
          <p class="fb" aria-live="polite"></p>
          <div class="row"><button class="btn primary" type="button" id="ready-next" hidden>${i + 1 < qs.length ? 'Next question →' : 'See my score'}</button></div></div>`;
        const btns = area.querySelectorAll('.ready-opts .btn'), fb = area.querySelector('.fb'), nx = area.querySelector('#ready-next');
        btns.forEach((b) => b.onclick = () => {
          const ok = b.textContent === it.right;
          if (ok) score++;
          btns.forEach((x) => { x.disabled = true; if (x.textContent === it.right) x.classList.add('right'); });
          if (!ok) b.classList.add('wrong');
          fb.className = 'fb ' + (ok ? 'ok' : 'no');
          fb.innerHTML = `<strong>${ok ? 'Correct.' : 'Not quite.'}</strong> ${ok ? '' : `The answer is: ${esc(it.right)}. `}${esc(it.why)}`;
          nx.hidden = false; nx.focus();
        });
        nx.onclick = () => { i++; if (i < qs.length) show(); else finish(); };
      };
      const finish = () => {
        if (score >= READY_PASS) return askName(score);
        area.innerHTML = `<div class="panel"><h2>${score} of ${READY_COUNT}: not yet</h2>
          <p>You need ${READY_PASS} of ${READY_COUNT} to pass. Review the stops if you like, then try again. You’ll get a new set of questions.</p>
          <div class="row"><button class="btn primary" type="button" id="retry">Try again</button><a class="btn" href="#/home">Back to your path</a></div></div>`;
        area.querySelector('#retry').onclick = start;
        area.querySelector('#retry').focus();
      };
      show();
    }
    const intro = () => {
      area.innerHTML = `<div class="panel"><h2>${READY_COUNT} questions from every stop</h2>
        <p>Answer ${READY_PASS} of ${READY_COUNT} correctly to pass. You’ll see the right answer after each question. If you don’t pass, you can try again right away with new questions.</p>
        <div class="row"><button class="btn primary" type="button" id="go">Start the Ready check</button></div></div>`;
      area.querySelector('#go').onclick = start;
    };
    if (state.ready && state.done.ready) cert(state.ready); else intro();
    return body;
  }

  // ---- Practice patient for the two new stops ----
  // Taylor Morgan is the SimEHR orientation practice patient (MRN ORIENT-001). She is not one of the simulation
  // scenario patients, so these activities never preview a scenario.
  // DRAFT CLINICAL CONTENT: written for the Simulation Technician to review and approve before students use it.
  const PRACTICE_PT = { band: 'MORGAN, TAYLOR', name: 'Morgan, Taylor', dob: '03/14/1968', mrn: 'ORIENT-001', room: '101-1', allergy: 'SULFA' };

  // ---- 0805 Patient ID check ----
  // DRAFT CLINICAL CONTENT (band colors, blood band, orientation, MAR cases) for the Simulation Technician to review.
  function renderPatientId() {
    const P = PRACTICE_PT;
    const BB = 'BB 48213';
    const YEAR = new Date().getFullYear();
    const idBand = `<div class="band"><span class="bc" aria-hidden="true"></span><dl><dt>Name</dt><dd>${P.band}</dd><dt>DOB</dt><dd>${P.dob}</dd><dt>MRN</dt><dd>${P.mrn}</dd></dl></div>`;
    const idCard = `<div class="card"><p class="lbl">Patient’s ID band</p>${idBand}<span class="allergy">ALLERGY: ${P.allergy}</span></div>`;
    const STEPS = ['Where to look', 'Ask the patient', 'Read the bands', 'Orientation', 'MAR checks'];
    let step = 0;
    const body = h(`<p class="callout">Practice patient: <strong>Taylor Morgan</strong>, the same patient you’ll chart on in the practice chart.</p>
      <div class="panel idq" id="id-area"></div>`);
    const area = body.getElementById('id-area');
    const progress = () => `<ol class="chklist pid-steps" aria-label="Patient ID check progress">${STEPS.map((l, i) => {
      const cls = i < step ? 'done' : i === step ? 'now' : '';
      return `<li class="${cls}"><span class="box" aria-hidden="true">${cls === 'done' ? '✓' : ''}</span>${l}${cls === 'now' ? '<span class="tag" aria-hidden="true">NOW</span>' : ''}</li>`;
    }).join('')}</ol>`;
    const frame = (eyebrow, title, inner) => {
      area.innerHTML = `<div class="pid-wrap"><div class="pid-main"><p class="eyebrow">${eyebrow}</p><h2 tabindex="-1">${title}</h2>${inner}
        <p class="fb" aria-live="polite"></p><div class="row pid-next"></div></div>${progress()}</div>`;
      return area.querySelector('.fb');
    };
    const say = (fb, ok, text) => { fb.className = 'fb ' + (ok ? 'ok' : 'no'); fb.innerHTML = `<strong>${ok ? 'Correct.' : 'Not quite.'}</strong> ${text}`; };
    const next = (label, go) => { const box = area.querySelector('.pid-next'); box.innerHTML = `<button class="btn primary" type="button">${esc(label)}</button>`; box.firstChild.onclick = go; box.firstChild.focus(); };
    const advance = () => { step++; FLOW[step](); area.querySelector('h2').focus(); };
    const lock = (sel) => area.querySelectorAll(sel).forEach((x) => { x.disabled = true; });

    // 1. Where do you look?
    const SPOTS = [
      { id: 'door', label: 'Door name sign', x: 11, y: 30, why: 'The door sign tells you whose room it is, not who is in the bed. Roommates, visitors and transfers happen.' },
      { id: 'board', label: 'Whiteboard', x: 37, y: 22, why: 'Whiteboards are often out of date. Never use one to identify a patient.' },
      { id: 'bed', label: 'Bed number 101-1', x: 66, y: 15, why: 'A room or bed number is never a patient identifier. Beds get reassigned.' },
      { id: 'band', label: 'Wristband', x: 71, y: 70, ok: true, why: 'The wristband is the only one attached to the patient. Compare it with what she tells you and with the MAR.' },
      { id: 'chart', label: 'Bedside chart', x: 89, y: 36, why: 'The chart tells you about a patient, not which patient is in front of you.' },
    ];
    const showLook = () => {
      const fb = frame('Step 1 · Where to look', 'You walk into Room 101-1. Where do you look to confirm who your patient is?', `
        <div class="pid-scene">
          <svg viewBox="0 0 600 300" aria-hidden="true">
            <rect x="0" y="0" width="600" height="250" fill="#f4efe4"/><rect x="0" y="250" width="600" height="50" fill="#e4dccb"/>
            <rect x="22" y="58" width="92" height="192" fill="#d8c7a3" stroke="#8c8575"/><circle cx="100" cy="160" r="4" fill="#8c8575"/>
            <rect x="36" y="80" width="64" height="20" fill="#fff" stroke="#8c8575"/>
            <rect x="150" y="40" width="150" height="90" fill="#fff" stroke="#8c8575" stroke-width="2"/>
            <path d="M162 62h80M162 80h110M162 98h60" stroke="#9fb9b5" stroke-width="4" stroke-linecap="round"/>
            <rect x="370" y="30" width="56" height="22" rx="3" fill="#0f2629"/>
            <rect x="335" y="95" width="18" height="120" fill="#b9c4c2"/><rect x="560" y="120" width="14" height="95" fill="#b9c4c2"/>
            <rect x="340" y="170" width="230" height="30" rx="6" fill="#dfe7e6" stroke="#8c8575"/>
            <ellipse cx="372" cy="160" rx="30" ry="14" fill="#fff" stroke="#c9c2b2"/>
            <circle cx="380" cy="146" r="17" fill="#c69c7b"/><path d="M364 140q16-18 34 0" fill="#5a4333"/>
            <rect x="395" y="150" width="160" height="28" rx="10" fill="#8fb3c9"/>
            <path d="M420 168q20 14 30 12" stroke="#c69c7b" stroke-width="9" fill="none" stroke-linecap="round"/>
            <rect x="420" y="203" width="14" height="10" rx="2" fill="#f1e7c8" stroke="#8c8575" transform="rotate(-10 427 208)"/>
            <rect x="540" y="120" width="34" height="44" rx="3" fill="#fff" stroke="#8c8575"/><path d="M546 132h22M546 142h22M546 152h14" stroke="#c9c2b2" stroke-width="3"/>
          </svg>
          ${SPOTS.map((sp) => `<button class="pid-spot" type="button" data-s="${sp.id}" style="left:${sp.x}%;top:${sp.y}%">${sp.label}</button>`).join('')}
        </div>`);
      area.querySelectorAll('.pid-spot').forEach((b) => b.onclick = () => {
        const sp = SPOTS.find((x) => x.id === b.dataset.s);
        b.classList.add(sp.ok ? 'right' : 'wrong');
        say(fb, !!sp.ok, esc(sp.why));
        if (sp.ok) { lock('.pid-spot'); next('Next: ask the patient →', advance); }
      });
    };

    // 2. Ask
    const ASK = [
      { t: '“Can you tell me your full name and date of birth?”', ok: true, why: 'An open question lets the patient give you the information, so you can compare it with the wristband.' },
      { t: '“You’re Taylor Morgan, right?”', why: 'A yes-or-no question invites the patient to agree, even if they are confused, hard of hearing or not the person you think.' },
      { t: '“Are you the patient in bed 101-1?”', why: 'A room or bed number is never a patient identifier.' },
    ];
    const showAsk = () => {
      const fb = frame('Step 2 · Ask', 'How do you ask Taylor to identify herself?', `<div class="idcheck"><div>${idCard}</div>
        <div class="choices" role="group" aria-label="Choose what to say">${ASK.map((o, i) => `<button class="btn" type="button" data-i="${i}">${esc(o.t)}</button>`).join('')}</div></div>`);
      area.querySelectorAll('[data-i]').forEach((b) => b.onclick = () => {
        const o = ASK[+b.dataset.i];
        say(fb, !!o.ok, esc(o.why) + (o.ok ? ' She answers: “Taylor Morgan, March 14th, 1968.” It matches her band.' : ''));
        if (o.ok) { lock('[data-i]'); next('Next: read her bands →', advance); }
      });
    };

    // 3. Read the bands
    const BANDS = [
      { id: 'id', cls: 'b-id', html: `<b>${P.band}</b><span>DOB ${P.dob} · MRN ${P.mrn}</span>`, label: 'White ID band' },
      { id: 'allergy', cls: 'b-allergy', html: `<b>ALLERGY</b><span>${P.allergy}</span>`, label: 'Red allergy band' },
      { id: 'fall', cls: 'b-fall', html: '<b>FALL RISK</b>', label: 'Yellow fall-risk band' },
      { id: 'blood', cls: 'b-blood', html: `<b>BLOOD BANK</b><span>${BB}</span>`, label: 'Blood bank band' },
    ];
    const BQ = [
      { q: 'Taylor wears four bands. Which one tells everyone she needs fall precautions?', a: 'fall',
        right: 'Yellow means fall risk: bed low and locked, call light in reach, non-skid socks, and help when she gets up.',
        hint: { id: 'That’s her ID band. It identifies her, but it doesn’t flag a risk.', allergy: 'Red flags an allergy. Look for the fall-risk color.', blood: 'That’s her blood bank band. Look for the fall-risk color.' } },
      { q: 'Taylor is ordered 1 unit of packed red blood cells. Which band do you match to the blood unit?', a: 'blood',
        right: `The blood bank band number (${BB}) links Taylor to the blood that was crossmatched for her. It’s checked against the unit at the bedside, with a second nurse per policy.`,
        hint: { id: 'Her ID band still matters, but blood also has its own number. Find the band that carries it.', allergy: 'The allergy band doesn’t link her to a blood unit.', fall: 'The fall-risk band doesn’t link her to a blood unit.' } },
    ];
    let bq = 0;
    const showBands = () => {
      const Q = BQ[bq];
      const fb = frame(`Step 3 · Read the bands · ${bq + 1} of ${BQ.length + 1}`, esc(Q.q), `
        <div class="wrist" role="group" aria-label="Taylor’s bands"><span class="arm" aria-hidden="true"></span>
          ${BANDS.map((B) => `<button type="button" class="wb ${B.cls}" data-b="${B.id}" aria-label="${B.label}">${B.html}</button>`).join('')}</div>`);
      area.querySelectorAll('[data-b]').forEach((b) => b.onclick = () => {
        const ok = b.dataset.b === Q.a;
        b.classList.toggle('right', ok); b.classList.toggle('wrong', !ok);
        say(fb, ok, esc(ok ? Q.right : Q.hint[b.dataset.b]));
        if (!ok) return;
        lock('[data-b]');
        bq++;
        next(bq < BQ.length ? 'Next question →' : 'Check the blood unit →', bq < BQ.length ? showBands : showUnit);
      });
    };
    const showUnit = () => {
      const fb = frame(`Step 3 · Read the bands · ${BQ.length + 1} of ${BQ.length + 1}`, 'The unit arrives from the blood bank. Do you hang it?', `
        <div class="idcheck">
          <div class="card"><p class="lbl">Taylor’s blood bank band</p><div class="wb b-blood static"><b>BLOOD BANK</b><span>${BB}</span></div>
            <p class="lbl" style="margin-top:16px">Taylor’s ID band</p>${idBand}</div>
          <div class="card unit"><p class="lbl">Blood unit tag</p><dl><dt>Recipient</dt><dd>${P.band}</dd><dt>DOB</dt><dd>${P.dob}</dd><dt>MRN</dt><dd>${P.mrn}</dd><dt>Blood bank #</dt><dd>BB 48231</dd></dl>
            <p class="med">Packed red blood cells · 1 unit · O positive</p></div></div>
        <div class="row" role="group" aria-label="Your decision" style="margin-top:16px"><button class="btn" type="button" data-v="go">Everything matches: hang it</button><button class="btn" type="button" data-v="stop">Stop: don’t hang it</button></div>`);
      area.querySelectorAll('[data-v]').forEach((b) => b.onclick = () => {
        const ok = b.dataset.v === 'stop';
        say(fb, ok, ok ? 'The band says BB 48213; the unit says BB 48231. Two digits are swapped. Never hang blood with any mismatch: keep it out of the line and call the blood bank.'
          : 'Name, DOB and MRN match, but compare the blood bank numbers digit by digit.');
        if (ok) { lock('[data-v]'); next('Next: check orientation →', advance); }
      });
    };

    // 4. Orientation
    const ORQ = [
      { id: 'place', t: '“Can you tell me where you are right now?”', reply: '“I’m in the hospital. Room 101, I think.”', note: 'Oriented to place.', counts: 'place' },
      { id: 'time', t: '“What year is it?”', reply: `“Oh… ${YEAR - 7}? No, wait. I’m not sure.”`, note: `It’s ${YEAR}. She isn’t oriented to time.`, counts: 'time' },
      { id: 'pres', t: '“Who is the president right now?”', reply: '“Oh, don’t get me started on politics. You know who it is!”', note: 'A deflection isn’t an answer. Ask something else to check orientation.' },
      { id: 'ok', t: '“Are you feeling okay today?”', reply: '“I’m fine, honey.”', note: 'A yes-or-no comfort question doesn’t test orientation.' },
      { id: 'lead', t: `“It’s ${YEAR}, right?”`, reply: '“Sure, if you say so.”', note: 'A leading question gives her the answer. Ask it open-ended.' },
    ];
    const showOrient = () => {
      const asked = new Set();
      const fb = frame('Step 4 · Orientation', 'She knows who she is. Check orientation to place and time.', `
        <div class="pid-chat">
          <div class="chat-log" aria-live="polite"><p class="say-dr">“Taylor Morgan, March 14th, 1968.”</p></div>
          <div class="choices" role="group" aria-label="What do you ask?">${ORQ.map((o) => `<button class="btn" type="button" data-o="${o.id}">${esc(o.t)}</button>`).join('')}</div>
        </div><div id="or-decide"></div>`);
      const log = area.querySelector('.chat-log');
      area.querySelectorAll('[data-o]').forEach((b) => b.onclick = () => {
        const o = ORQ.find((x) => x.id === b.dataset.o);
        b.disabled = true;
        log.insertAdjacentHTML('beforeend', `<p class="say-you">${esc(o.t)}</p><p class="say-dr">${esc(o.reply)}</p><p class="coach${o.counts ? ' good' : ''}">${esc(o.note)}</p>`);
        log.scrollTop = log.scrollHeight;
        if (o.counts) asked.add(o.counts);
        fb.className = 'fb'; fb.textContent = asked.size < 2 ? `Checked: ${['person', ...asked].join(', ')}. Keep going.` : '';
        if (asked.size === 2 && !area.querySelector('#or-decide').innerHTML) decide();
      });
      const decide = () => {
        lock('[data-o]');
        const box = area.querySelector('#or-decide');
        box.innerHTML = `<h3 class="pid-h3">Taylor is oriented to…</h3><div class="choices" role="group" aria-label="Orientation">
          <button class="btn" type="button" data-d="3">Person, place and time (× 3)</button>
          <button class="btn" type="button" data-d="2">Person and place, not time (× 2)</button>
          <button class="btn" type="button" data-d="1">Person only (× 1)</button></div>`;
        box.querySelector('[data-d]').focus();
        box.querySelectorAll('[data-d]').forEach((b) => b.onclick = () => {
          const ok = b.dataset.d === '2';
          say(fb, ok, ok ? 'She knew her name and where she is, but not the year. Compare this with her baseline from report: a new change gets reported to the provider.'
            : 'Look back at her answers: name ✓, place ✓, year ✗.');
          if (ok) { lock('[data-d]'); next('Next: MAR checks →', advance); }
        });
      };
    };

    // 5. MAR checks
    const CASES = [
      { mar: { name: 'Morgan, Taylor', dob: '03/14/1986', mrn: 'ORIENT-001', med: 'Lisinopril 10 mg PO · daily · due 0900' }, ok: false,
        why: 'The MAR says 1986; the band says 1968. If either identifier doesn’t match, stop and clarify before you give anything.',
        hint: 'Compare the date of birth number by number.' },
      { mar: { name: 'Morgan, Taylor', dob: '03/14/1968', mrn: 'ORIENT-001', med: 'Ceftriaxone 1 g IVPB · daily · due 0900' }, ok: true,
        why: 'Name and date of birth match, and ceftriaxone isn’t a sulfa drug. Go on with the rest of your medication safety checks.',
        hint: 'Name ✓, DOB ✓, and the drug isn’t on her allergy band. This one is safe to continue.' },
      { mar: { name: 'Morgan, Taylor', dob: '03/14/1968', mrn: 'ORIENT-001', med: 'Sulfamethoxazole-trimethoprim DS 1 tab PO · BID · due 0900' }, ok: false,
        why: 'The identifiers match, but sulfamethoxazole is a sulfa drug and her red band says SULFA. Hold it and call the provider.',
        hint: 'The identifiers match. Now read the drug name against her bands.' },
      { mar: { name: 'Morgan, Taylor', dob: '03/14/1968', mrn: 'ORIENT-001', med: 'Ondansetron 4 mg IV · every 6 hours as needed for nausea', note: 'Order status: DISCONTINUED yesterday. It is still on the calculation sheet, and the medication machine still lets you pull it.' }, ok: false,
        why: 'A calculation sheet or the medication machine does not mean there is an order. This one was discontinued, so verify the active order before you give anything.',
        hint: 'The identifiers match. Now read the order status, not just the drug.' },
    ];
    let ci = 0;
    const showCase = () => {
      const C = CASES[ci];
      const fb = frame(`Step 5 · MAR check ${ci + 1} of ${CASES.length}`, 'Do you give this medication?', `
        <div class="idcheck">${idCard}
          <div class="card mar"><p class="lbl">MAR · Room ${P.room}</p><dl><dt>Name</dt><dd>${esc(C.mar.name)}</dd><dt>DOB</dt><dd>${esc(C.mar.dob)}</dd><dt>MRN</dt><dd>${esc(C.mar.mrn)}</dd></dl>
            <p class="med">${esc(C.mar.med)}</p>${C.mar.note ? `<p class="mar-note">${esc(C.mar.note)}</p>` : ''}</div></div>
        <div class="row" role="group" aria-label="Your decision" style="margin-top:16px"><button class="btn" type="button" data-v="match">Continue</button><button class="btn" type="button" data-v="stop">Stop and clarify</button></div>`);
      area.querySelectorAll('[data-v]').forEach((b) => b.onclick = () => {
        const ok = (b.dataset.v === 'match') === C.ok;
        say(fb, ok, esc(ok ? C.why : C.hint));
        if (!ok) return;
        lock('[data-v]');
        if (ci + 1 < CASES.length) next('Next MAR check →', () => { ci++; showCase(); area.querySelector('h2').focus(); });
        else { step = STEPS.length; area.querySelector('.pid-steps').outerHTML = progress(); showComplete('patientid'); }
      });
    };

    const FLOW = [showLook, showAsk, showBands, showOrient, showCase];
    FLOW[0]();
    return body;
  }

  // ---- 0825 SBAR call ----
  // DRAFT CLINICAL CONTENT (vital signs, labs, recommendation, orders) for the Simulation Technician to review.
  function renderSbar() {
    const P = PRACTICE_PT;
    const TURNS = [
      { k: 'S', name: 'Situation', prompt: 'This is Dr. Lee.', ask: 'What do you say first?', opts: [
        { t: 'This is [your name], the nurse caring for Taylor Morgan in Room 101-1. I’m calling because her oxygen saturation has dropped to 89% on 4 liters and she’s more short of breath.', ok: true },
        { t: 'Hi Dr. Lee, this is [your name] on med-surg. I have Taylor Morgan, your pneumonia patient. Do you have a minute to talk about her?', dr: 'I’m listening. What’s going on with her right now?' },
        { t: 'This is [your name] calling about Taylor Morgan. She came in last night through the emergency department with four days of cough and fever, and overnight she…', dr: 'Okay, but why are you calling me right now?' },
        { t: 'This is [your name] in 101-1. Taylor Morgan’s vital signs are a little off this morning, so I thought I should let you know.', dr: '“A little off” how? Lead with the problem.' },
      ] },
      { k: 'B', name: 'Background', prompt: 'Remind me about her.', ask: 'Give her background.', opts: [
        { t: 'She’s 58, admitted last night with right lower lobe pneumonia, on IV ceftriaxone. She’s a full code and allergic to sulfa.', ok: true },
        { t: 'She has high blood pressure, had her appendix out at 20, lives with her spouse, never smoked, drinks socially, and her mother had diabetes.', dr: 'That’s a lot of history I don’t need right now. Why was she admitted, and what is she on?' },
        { t: 'She’s 58 with pneumonia.', dr: 'What is she being treated with, and what’s her code status?' },
        { t: 'You saw her last night when she was admitted from the ED.', dr: 'I saw six admissions last night. Give me the short version.' },
      ] },
      { k: 'A', name: 'Assessment', prompt: 'What are her vital signs right now?', ask: 'Report her vital signs.', opts: [
        { t: 'Respiratory rate 26, heart rate 112, blood pressure 124/78, temperature 100.8, and SpO₂ 89% on 4 liters nasal cannula.', ok: true },
        { t: 'Her SpO₂ is 89%. The rest are about the same as earlier.', dr: '“About the same” isn’t a number. Give me all of them.' },
        { t: 'Respiratory rate 26, heart rate 112, blood pressure 124/78.', dr: 'And her oxygen saturation, on how much oxygen? Temperature?' },
        { t: 'She’s tachycardic, tachypneic, febrile and hypoxic.', dr: 'Give me the actual numbers so I can see how far off she is.' },
      ] },
      { k: 'A', name: 'Assessment', prompt: 'What was she like earlier?', ask: 'Give her baseline so the provider can see the trend.', opts: [
        { t: 'At 0400 she was 95% on 2 liters, respiratory rate 18, heart rate 88, and alert and oriented times 3.', ok: true },
        { t: 'She was doing fine overnight.', dr: 'Fine how? Give me numbers I can compare.' },
        { t: 'I don’t know. I just took report at 0700.', dr: 'Check her flowsheet before you call. I need her trend.' },
        { t: 'Her vitals were normal at 0400 except she was on oxygen.', dr: 'How much oxygen, and what was her saturation on it?' },
      ] },
      { k: 'A', name: 'Assessment', prompt: 'Anything else on your assessment?', ask: 'What else did you find?', opts: [
        { t: 'Crackles in her right base, and she’s newly confused: she couldn’t tell me the year. At 0400 she was oriented times 3.', ok: true },
        { t: 'Her lungs sound kind of junky, and she seems tired, probably because she didn’t sleep well.', dr: 'Junky where: crackles, wheezes? Which side? And is she tired, or is her mental status different?' },
        { t: 'Nothing else really. She’s just more short of breath.', dr: 'Did you listen to her lungs and check her orientation?' },
        { t: 'She’s anxious, so I think that’s why her heart rate and breathing are up.', dr: 'Maybe, but anxiety can be a sign of hypoxia. What did you hear in her lungs, and is she oriented?' },
      ] },
      { k: 'A', name: 'Assessment', prompt: 'What have you already done?', ask: 'Tell the provider what you’ve done.', opts: [
        { t: 'I raised the head of the bed, coached her with deep breathing and the incentive spirometer, and increased her oxygen from 2 to 4 liters per the titration order. Her SpO₂ went from 90 to 89%.', ok: true },
        { t: 'Nothing yet. I wanted to call you first.', dr: 'Did you do anything within her current orders before you called?' },
        { t: 'I gave her a breathing treatment.', dr: 'She doesn’t have a breathing treatment ordered. What did you do within her orders?' },
        { t: 'I turned her oxygen up.', dr: 'From what to what, and did it help?' },
      ] },
      { k: 'A', name: 'Assessment', prompt: 'Any labs?', ask: 'Report her labs.', opts: [
        { t: 'This morning’s white count is 15.2, up from 12.1 on admission. Her admission chest X-ray showed a right lower lobe infiltrate. No blood gas yet.', ok: true },
        { t: 'Her labs are fine.', dr: 'Which labs? What’s her white count doing?' },
        { t: 'Let me pull them up… hold on…', dr: 'Have her results in front of you before you call, so you aren’t searching while I wait.' },
        { t: 'Her white count is high.', dr: 'High compared to what? Give me the number and the trend.' },
      ] },
      { k: 'R', name: 'Recommendation', prompt: 'So what would you like me to do?', ask: 'Recommend something specific. This is where most students struggle.', opts: [
        { t: 'I’m concerned her breathing is getting worse. I’d like a stat chest X-ray and an arterial blood gas, and an order for respiratory therapy to evaluate her for a higher-flow oxygen device.', ok: true },
        { t: 'Could you come and evaluate her?', dr: 'I’m in a procedure for the next 30 minutes. What do you want ordered in the meantime?' },
        { t: 'Whatever you think is best. What do you want me to do?', dr: 'You’re at the bedside. What do you think she needs?' },
        { t: 'Should I keep turning her oxygen up until her sats come up?', dr: 'Up to what, and then what? Tell me what you’re asking for.' },
      ] },
      { k: 'R', name: 'Read-back', prompt: 'Okay. I’m ordering a stat portable chest X-ray, an arterial blood gas, and a respiratory therapy evaluation for a higher-flow oxygen device. Read that back to me.', ask: 'Read back the orders and say when you’ll reassess.', opts: [
        { t: 'I have a stat portable chest X-ray, an arterial blood gas, and a respiratory therapy evaluation for a higher-flow device. I’ll recheck her vital signs in 15 minutes and call you back if her SpO₂ stays below 92% or she gets more confused.', ok: true },
        { t: 'Got it. Thank you!', dr: 'Please read the orders back to me.' },
        { t: 'Chest X-ray and blood gas. I’ll call if anything changes.', dr: 'You missed one order. And when will you reassess her, and what would make you call back?' },
        { t: 'Stat portable chest X-ray, arterial blood gas and a respiratory therapy evaluation.', dr: 'Good. When will you reassess her, and what would make you call me back?' },
      ] },
    ];
    TURNS.forEach((T) => { T.order = T.opts.map((_, j) => j).sort(() => Math.random() - 0.5); });
    const PHASES = [['S', 'Situation'], ['B', 'Background'], ['A', 'Assessment'], ['R', 'Recommendation']];
    const body = h(`
      <div class="sbar">
        <div>
          <ol class="sbar-steps" id="sb-steps" aria-label="SBAR progress"></ol>
          <div class="call-head"><span class="dot" aria-hidden="true"></span><div><strong>Dr. Avery Lee</strong><small>Attending provider · on the phone</small></div><span class="turn-count" id="sb-count"></span></div>
          <div class="call-log" id="sb-log" aria-live="polite"></div>
          <div id="sb-turn"></div>
        </div>
        <aside class="chart-card" aria-label="Your patient">
          <span class="kicker">Before you call</span>
          <h2>Taylor Morgan · Room ${P.room}</h2>
          <dl>
            <dt>Age</dt><dd>58</dd><dt>Admitted</dt><dd>Last evening, from the ED</dd><dt>Diagnosis</dt><dd>Right lower lobe pneumonia</dd>
            <dt>Treatment</dt><dd>Ceftriaxone 1 g IV daily</dd><dt>Code</dt><dd>Full code</dd><dt>Allergy</dt><dd>Sulfa (rash)</dd>
            <dt>O₂ order</dt><dd>Nasal cannula, titrate to keep SpO₂ ≥ 92%</dd>
          </dl>
          <h4>0400 baseline</h4>
          <dl><dt>SpO₂</dt><dd>95% on 2 L</dd><dt>RR · HR</dt><dd>18 · 88</dd><dt>Mental status</dt><dd>Alert, oriented × 3</dd></dl>
          <h4>Labs and imaging</h4>
          <dl><dt>WBC</dt><dd>15.2 today (12.1 on admission)</dd><dt>Chest X-ray</dt><dd>Admission: right lower lobe infiltrate</dd><dt>ABG</dt><dd>None yet</dd></dl>
          <h4>Now, 0900</h4>
          <p>She says she’s more short of breath. You raised the head of the bed, coached deep breathing and the incentive spirometer, and raised her O₂ from 2 to 4 L per the order. Ten minutes later:</p>
          <dl><dt>RR</dt><dd>26</dd><dt>HR</dt><dd>112</dd><dt>BP</dt><dd>124/78</dd><dt>Temp</dt><dd>100.8 °F</dd><dt>SpO₂</dt><dd>89% on 4 L (was 90%)</dd><dt>Lungs</dt><dd>Crackles, right base</dd><dt>Mental status</dt><dd>Not sure of the year</dd></dl>
        </aside>
      </div>`);
    const log = body.getElementById('sb-log'), turn = body.getElementById('sb-turn'), stepsEl = body.getElementById('sb-steps'), countEl = body.getElementById('sb-count');
    let i = 0, firstTry = 0, missed = false;
    const say = (who, text) => { const p = document.createElement('p'); p.className = who === 'you' ? 'say-you' : 'say-dr'; p.innerHTML = `<b>${who === 'you' ? 'You' : 'Dr. Lee'}</b>${esc(text)}`; log.append(p); log.scrollTop = log.scrollHeight; };
    const drawSteps = () => {
      const cur = i < TURNS.length ? TURNS[i].k : 'done';
      const idx = PHASES.findIndex(([k]) => k === cur);
      stepsEl.innerHTML = PHASES.map(([k, n], j) => `<li class="${cur === 'done' || j < idx ? 'done' : j === idx ? 'now' : ''}">${k}<small>${n}</small></li>`).join('');
      countEl.textContent = i < TURNS.length ? `Turn ${i + 1} of ${TURNS.length}` : 'Call ended';
    };
    const ask = () => {
      drawSteps();
      if (i >= TURNS.length) {
        say('dr', 'That’s right. I’ll look at the results as soon as they post.');
        turn.innerHTML = `<div class="sb-end"><p class="fb ok"><strong>✓ Call complete.</strong> You gave a full SBAR, made a specific recommendation and read back the orders.</p>
          <p class="sb-score">${firstTry} of ${TURNS.length} replies right on the first try${firstTry === TURNS.length ? '. Nicely done.' : '. Try the call again to beat it: the replies are shuffled each time.'}</p>
          <ul class="sb-tips"><li><b>Lead with the problem.</b> Name, patient, room, and why you’re calling, in one breath.</li>
          <li><b>Bring numbers and a trend.</b> Now vs. baseline, with how much oxygen.</li>
          <li><b>Say what you’ve done</b> within the orders before you call.</li>
          <li><b>Ask for something specific.</b> “Come see her” isn’t a plan when the provider can’t come.</li>
          <li><b>Read back</b> every order, and say when you’ll reassess.</li>
          <li><b>Call lab, X-ray or respiratory therapy as needed</b> once the orders are in.</li></ul>
          <button class="btn" type="button" id="sb-again">Practice the call again</button></div>`;
        turn.querySelector('#sb-again').onclick = () => { const fresh = renderSbar(); const host = turn.closest('.sbar').parentNode; host.replaceChildren(fresh); };
        showComplete('sbar');
        return;
      }
      const T = TURNS[i];
      missed = false;
      say('dr', T.prompt);
      turn.innerHTML = `<p class="eyebrow" style="margin-top:16px">${T.k} · ${T.name}</p><p><strong>${esc(T.ask)}</strong></p>
        <div class="choices" role="group" aria-label="${T.name}: choose your reply">${T.order.map((j) => `<button class="btn" type="button" data-j="${j}">${esc(T.opts[j].t)}</button>`).join('')}</div><p class="fb" aria-live="polite"></p>`;
      const fb = turn.querySelector('.fb');
      turn.querySelectorAll('[data-j]').forEach((b) => b.onclick = () => {
        const o = T.opts[+b.dataset.j];
        if (o.ok) { if (!missed) firstTry++; say('you', o.t); i++; ask(); turn.querySelector('button')?.focus({ preventScroll: true }); return; }
        missed = true;
        b.disabled = true;
        fb.className = 'fb no'; fb.innerHTML = `<strong>Dr. Lee:</strong> “${esc(o.dr)}” Try a different reply.`;
      });
    };
    ask();
    return body;
  }

  // ---- Staff code checker: open index.html?check=1 (not linked for students; nothing is saved or sent) ----
  function renderChecker() {
    const d = new Date(), today = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    const roomOpts = `<option value="211a">211-A (Levels 0, 1 and 3)</option><option value="all">All four rooms (Levels 2 and 4)</option>`;
    const frag = h(`
      <header class="opener"><span class="tm" aria-hidden="true">✓</span><div><span class="kicker">Staff only</span><h1>Check a completion code</h1>
        <p>Enter what is on the student’s shift report. Nothing here is saved or sent.</p></div></header>
      <form class="panel checker" id="checker" autocomplete="off">
        <label>Student name<input id="ck-name" type="text" required maxlength="60"></label>
        <label>Date on the page<input id="ck-date" type="date" value="${today}" required></label>
        <label>Room on the shift report<select id="ck-room">${roomOpts}</select></label>
        <label>Completion code<input id="ck-code" type="text" required maxlength="12" placeholder="SR-XXX-XXX"></label>
        <div class="row"><button class="btn primary" type="submit">Check code</button><button class="btn" type="reset">Clear</button></div>
        <p id="ck-result" class="fb" aria-live="polite"></p>
      </form>
      <p class="map-note">This catches made-up or copied codes. It cannot stop someone who works out the code formula from the SimReady files.</p>`);
    const f = frag.getElementById('checker'), out = frag.getElementById('ck-result');
    f.onsubmit = (e) => {
      e.preventDefault();
      const name = f.querySelector('#ck-name').value.trim().replace(/\s+/g, ' ');
      const code = f.querySelector('#ck-code').value.trim().toUpperCase().replace(/[^A-Z0-9]/g, '');
      const want = readyCode(name, f.querySelector('#ck-date').value, f.querySelector('#ck-room').value).replace(/-/g, '');
      const ok = code === want;
      out.className = 'fb ' + (ok ? 'ok' : 'no');
      out.innerHTML = ok ? '<strong>✓ Code matches.</strong> This code fits that name, date and room.'
        : '<strong>✗ Code does not match.</strong> Check the spelling of the name, the date and the room. If they are right, the code was not made for this student.';
    };
    f.onreset = () => { out.textContent = ''; out.className = 'fb'; };
    return frag;
  }

  // ---- Router ----
  // ---- Faculty: printable Simulation Orientation Checklist (#/faculty; not linked from the student path) ----
  function renderFaculty() {
    const C = window.SIMREADY_CHECKS;
    const box = (t) => `<li><span class="fbx" aria-hidden="true"></span>${t}</li>`;
    const flowPairs = [];
    for (let i = 0; i < C.FLOW.length; i += 2) flowPairs.push(`<tr><td><b>${i + 1}</b> ${esc(C.FLOW[i])}</td><td aria-hidden="true">→</td><td><b>${i + 2}</b> ${esc(C.FLOW[i + 1] || '')}</td></tr>`);
    const room = (k) => `<section class="fc-room"><h3>${esc(C.ROOM[k].title)} <small>${esc(ROOMS[k] || '')}</small></h3>
      <p class="fc-sub">Shared room checks</p><ul class="fc-list">${C.SHARED.map((x) => box(esc(x.t))).join('')}</ul>
      <p class="fc-sub">${esc(C.ROOM[k].title)} checks</p><ul class="fc-list">${C.ROOM[k].items.map((x) => box(esc(x.t))).join('')}</ul></section>`;
    return h(`<div class="fc">
      <div class="fc-head"><h1>Simulation Orientation Checklist</h1><span>Faculty checklist</span>
        <button class="btn primary fc-print" type="button" onclick="window.print()">Print</button></div>
      <h2>1st Day of Simulation Flow</h2>
      <table class="fc-flow"><caption class="sr-only">Order of the first simulation day</caption>${flowPairs.join('')}</table>
      <div class="fc-two">
        <div><h2>Basic Orientation Step 1</h2><ul class="fc-list">${C.BASIC1.map((x) => box(esc(x))).join('')}</ul>
          <h2>Basic Orientation Step 2</h2><ul class="fc-list">${C.BASIC2.map((x) => box(esc(x.t) + (x.sub ? `<div class="fc-pd">${x.sub.map(([a, b]) => `<p><b class="${a.toLowerCase()}">${a}:</b> ${esc(b)}</p>`).join('')}</div>` : ''))).join('')}</ul></div>
        <div><h2>Roles and Duties</h2><table class="fc-roles">${C.ROLES.map((r) => `<tr><th scope="row">${box('').replace('<li>', '').replace('</li>', '')}${esc(r.name)}</th><td>${esc(r.duty)}</td></tr>`).join('')}</table></div>
      </div>
      <h2>Room Orientation</h2>
      <div class="fc-rooms">${C.ROOM_ORDER.map(room).join('')}</div>
      <p class="fc-foot">Students see the same room lists in SimReady’s Room check. Edit them in <code>site/js/room-checks.js</code>.</p>
    </div>`);
  }

  // Staff labeling page (#/faculty/place): click in a room's 360° photo to place each room orientation check.
  // Saved in this browser only; "Copy results" gives text to paste back so the placements can be added to js/room-checks.js.
  const PLACE_KEY = 'simready.place';
  function renderPlace() {
    const C = window.SIMREADY_CHECKS;
    let saved = {}; try { saved = JSON.parse(localStorage.getItem(PLACE_KEY)) || {}; } catch {}
    const keep = () => localStorage.setItem(PLACE_KEY, JSON.stringify(saved));
    let room = C.ROOM_ORDER.find((k) => (window.SIMREADY_ROOMS||{})[k] && (window.SIMREADY_ROOMS||{})[k].photo) || '211a', sel = null, viewer = null;
    const frag = h(`<div class="pl">
      <p class="eyebrow">Staff only · not part of the student path</p>
      <h1>Label the room orientation checks</h1>
      <p class="pl-lead">Pick a room and an item, then drag to look around and click the real item in the photo. Click again to move it. Your work is saved in this browser. When you’re done, select <strong>Copy results</strong> and paste them to Claude.</p>
      <div class="pl-rooms" role="tablist" aria-label="Rooms">${C.ROOM_ORDER.filter((k) => (window.SIMREADY_ROOMS||{})[k] && (window.SIMREADY_ROOMS||{})[k].photo).map((k) => `<button type="button" role="tab" data-room="${k}">${esc(shortRoom(k))}</button>`).join('')}</div>
      <div class="pl-grid">
        <div><div class="pano pl-pano" id="pl-pano"></div><p class="pl-hint" aria-live="polite"></p></div>
        <div class="pl-side">
          <ul class="pl-items" aria-label="Items in this room"></ul>
          <div class="pl-edit" hidden>
            <h2 class="pl-name"></h2>
            <label>Where it is (students see this)<textarea class="pl-note" rows="2"></textarea></label>
            <div class="pl-btns"><button type="button" class="btn" data-out>Not in the photo</button><button type="button" class="btn" data-clear>Remove spot</button></div>
          </div>
          <div class="pl-copy"><button type="button" class="btn primary" data-copy>Copy results</button><button type="button" class="btn" data-reset>Clear my work</button><p class="pl-copied" aria-live="polite"></p></div>
        </div>
      </div>
    </div>`);
    const root = frag.querySelector('.pl'), list = root.querySelector('.pl-items'), edit = root.querySelector('.pl-edit'), hint = root.querySelector('.pl-hint'), pEl = root.querySelector('#pl-pano');
    // Sim-day prep items to place, beyond the room orientation checks.
    const PREP_PLACE = { '211e': [
      { id: 'p-belly', t: 'Prep: Belly bands' }, { id: 'p-deliv', t: 'Prep: Delivery cart for the baby' }, { id: 'p-bed', t: 'Prep: Birthing bed with stirrups' },
      { id: 'p-hem', t: 'Prep: Hemorrhage cart' }, { id: 'p-pads', t: 'Prep: Pads' }, { id: 'p-scale', t: 'Prep: Scales' }] };
    const extra = (k) => PREP_PLACE[k] || [];
    const items = () => { const K = roomChecks(room, 'full'); return [...(K ? [...K.placed, ...K.later] : []), ...extra(room)]; };
    // Current value for an item: your saved work first, then the built-in placement.
    const cur = (x) => (saved[room] || {})[x.id] || (x.at ? { yaw: x.at[0], pitch: x.at[1], note: x.at[3] || '', mine: false } : null);
    const name = (id) => (items().find((x) => x.id === id) || {}).t || id;
    function drawList() {
      list.innerHTML = items().map((x) => { const v = cur(x); const st = !v ? 'Needs a spot' : v.out ? 'Not in the photo' : v.mine === false ? 'Placed by Claude · check it' : '✓ Placed by you';
        return `<li><button type="button" data-id="${x.id}" class="${x.id === sel ? 'on' : ''} ${!v ? 'need' : ''}"><span>${esc(x.t)}</span><small>${st}</small></button></li>`; }).join('');
    }
    function drawDots() {
      if (!viewer) return;
      items().forEach((x) => { try { viewer.removeHotSpot('pl-' + x.id); } catch {} });
      items().forEach((x) => { const v = cur(x); if (!v || v.out) return;
        viewer.addHotSpot({ id: 'pl-' + x.id, yaw: v.yaw, pitch: v.pitch, cssClass: 'pano-hot pl-dot' + (x.id === sel ? ' pl-sel' : '') + (v.mine === false ? '' : ' seen'),
          createTooltipFunc: (div) => { const l = document.createElement('span'); l.className = 'pano-label'; l.textContent = x.t; div.appendChild(l); } }); });
      pEl.classList.add('labels');
    }
    function pick(id) {
      sel = id; const x = items().find((y) => y.id === id); const v = cur(x);
      edit.hidden = false; root.querySelector('.pl-name').textContent = x.t;
      root.querySelector('.pl-note').value = v ? v.note || '' : '';
      hint.textContent = `Now click on the ${lowerFirst(x.t)} in the photo.`;
      drawList(); drawDots();
      if (v && !v.out && viewer) viewer.lookAt(v.pitch, v.yaw, undefined, 600);
    }
    function put(val) { saved[room] = saved[room] || {}; const old = cur(items().find((y) => y.id === sel)) || {}; saved[room][sel] = { note: old.note || '', ...val, mine: true }; keep(); drawList(); drawDots(); }
    function loadRoom(k) {
      room = k; sel = null; edit.hidden = true; hint.textContent = 'Pick an item on the right.';
      root.querySelectorAll('[data-room]').forEach((b) => b.setAttribute('aria-selected', b.dataset.room === k));
      openPanos.forEach((v) => { try { v.destroy(); } catch {} }); openPanos = []; pEl.innerHTML = '';
      const P = (window.SIMREADY_ROOMS||{})[k].photo;
      pEl.setAttribute('role', 'region'); pEl.setAttribute('aria-label', '360° photo. Use the arrow keys to look around, and Tab to reach each dot.');
      viewer = window.pannellum ? window.pannellum.viewer(pEl, { type: 'equirectangular', panorama: P.src, autoLoad: true, compass: false, showFullscreenCtrl: false, yaw: P.yaw || 0, pitch: -8, hfov: 100, minHfov: 40, maxHfov: 110, minPitch: -70, maxPitch: 60, mouseZoom: true, hotSpots: [] }) : null;
      if (viewer) { openPanos.push(viewer); viewer.on('load', drawDots); }
      drawList();
    }
    // A click (not a drag) in the photo places the selected item there.
    let down = null;
    pEl.addEventListener('pointerdown', (e) => { down = [e.clientX, e.clientY]; });
    pEl.addEventListener('pointerup', (e) => {
      if (!down || !viewer) return; const moved = Math.hypot(e.clientX - down[0], e.clientY - down[1]); down = null;
      if (moved > 6 || e.target.closest('.pnlm-controls-container')) return;
      if (!sel) { hint.textContent = 'Pick an item on the right first.'; return; }
      const [pitch, yaw] = viewer.mouseEventToCoords(e);
      put({ yaw: Math.round(yaw * 10) / 10, pitch: Math.round(pitch * 10) / 10, out: false });
      hint.textContent = `Placed ${lowerFirst(name(sel))}. Click again to move it, or pick the next item.`;
    });
    root.addEventListener('click', (e) => {
      const b = e.target.closest('button'); if (!b) return;
      if (b.dataset.room) loadRoom(b.dataset.room);
      else if (b.dataset.id) pick(b.dataset.id);
      else if (b.hasAttribute('data-out') && sel) { put({ out: true }); hint.textContent = 'Marked as not in the photo. Type where it is in the box.'; root.querySelector('.pl-note').focus(); }
      else if (b.hasAttribute('data-clear') && sel) { saved[room] = saved[room] || {}; saved[room][sel] = { out: true, note: '', mine: true, removed: true }; keep(); drawList(); drawDots(); }
      else if (b.hasAttribute('data-reset')) { if (confirm('Clear all your placements in this browser?')) { saved = {}; keep(); loadRoom(room); } }
      else if (b.hasAttribute('data-copy')) {
        const lines = ['SimReady room orientation placements'];
        C.ROOM_ORDER.forEach((k) => { const mine = saved[k] || {}; const ids = Object.keys(mine); if (!ids.length) return; lines.push('', `[${k}]`);
          ids.forEach((id) => { const v = mine[id]; const K = roomChecks(k, 'full'); const t = ([...(K ? [...K.placed, ...K.later] : []), ...extra(k)].find((x) => x.id === id) || {}).t || id;
            lines.push(v.out ? `${id} | ${t} | not in photo | ${v.note || ''}` : `${id} | ${t} | yaw ${v.yaw}, pitch ${v.pitch} | ${v.note || ''}`); }); });
        const txt = lines.join('\n'), out = root.querySelector('.pl-copied');
        (navigator.clipboard ? navigator.clipboard.writeText(txt) : Promise.reject()).then(() => { out.textContent = '✓ Copied. Paste it into your chat with Claude.'; },
          () => { out.innerHTML = '<textarea rows="8" readonly></textarea>'; out.firstChild.value = txt; out.firstChild.select(); });
      }
    });
    root.querySelector('.pl-note').addEventListener('input', (e) => { if (!sel) return; const v = cur(items().find((y) => y.id === sel)) || { out: true };
      saved[room] = saved[room] || {}; saved[room][sel] = { ...v, note: e.target.value, mine: true }; keep(); drawList(); });
    setTimeout(() => loadRoom(room), 0);
    return frag;
  }

  // ---- Sim-day prep list (#/prep): a link faculty can post before each sim day; no level or shift needed ----
  function renderPrepList() {
    const base = location.origin + location.pathname.replace(/index\.html$/, '');
    const items = Object.entries(window.SIMREADY_PREP || {}).map(([k, p]) => `<li><a href="#/prep/${k}"><b>${esc(p.title)}</b><small>${esc(p.home)} Ends with a PDF report for Blackboard.</small><span>${state.prep[k] && state.prep[k].done ? '✓ Done' : (p.time ? esc(p.time) + ' →' : 'Start →')}</span></a><p class="prep-link">Direct link: <code>${esc(base)}#/prep/${k}</code></p></li>`).join('');
    return h(`<section class="panel prep-index" aria-labelledby="prep-title">
        <span class="kicker">SimReady</span><h1 id="prep-title">Sim-day prep</h1>
        <p>Do the prep for your room before your simulation day there. Each one walks you through what is special about that room, lets you practice its equipment, and ends with a PDF report to upload to Blackboard.</p>
        <ul class="prep-list">${items}</ul>
        <p class="note"><a href="#/home">Go to your SimReady shift</a></p></section>`);
  }

  // ---- Sim-day prep (js/prep-*.js): room specialties, then each room's own activities, and a PDF report ----
  function renderPrep(key) {
    const P = (window.SIMREADY_PREP || {})[key];
    if (!P) return h(`<section class="panel"><h1 id="prep-title">Sim-day prep</h1><p>There is no prep for that room yet.</p><a class="btn" href="#/home">Back to your shift</a></section>`);
    state.prep = state.prep || {};
    const S = state.prep[key] = { room: [], simcab: false, check: {}, pump: {}, quiz: {}, order: {}, name: '', ...(state.prep[key] || {}) };
    S.pump = S.pump || {}; S.quiz = S.quiz || {}; S.order = S.order || {};
    const R = (window.SIMREADY_ROOMS || {})[key] || {};
    const L = P.label || key; // the room as students see it, e.g. 211-C
    // Each room picks its own activities after the room tour: SimCab Rx, a checklist, or guided pump practice.
    const TASKS = P.tasks || [{ type: 'simcab' }, { type: 'checklist' }];
    const CL = P.checklist || [], SRC = Object.fromEntries((P.sources || []).map((s) => [s.id, s]));
    const right = (i) => (i.ok ? 'ok' : 'flag');
    const qState = (t) => (S.quiz[t.id] = S.quiz[t.id] || {});
    const roomMks = () => (window.SIMREADY_MANIKINS.BY_ROOM[key] || []).map((m) => ({ key: m, room: key }));
    const taskDone = (t) => (t.type === 'manikin' ? roomMks().every((m) => state.mks[m.key])
      : t.type === 'cart' ? (state.roomCarts[key] || []).length >= 1
      : t.type === 'simcab' ? !!S.simcab
      : t.type === 'checklist' ? CL.every((i) => S.check[i.id] && S.check[i.id].ans === right(i))
      : t.type === 'quiz' ? t.qs.every((_, i) => qState(t)[i] && qState(t)[i].ok)
      : t.type === 'order' ? !!(S.order[t.id] && S.order[t.id].ok)
      : !!S.pump[t.id]);
    const taskName = (t) => t.title || (t.type === 'manikin' ? 'Meet your manikin' : t.type === 'cart' ? 'Gather supplies' : t.type === 'simcab' ? 'Get a dose from the SimCab Rx' : 'Pre-op checklist');
    const NPARTS = TASKS.length + 1, WORDS = ['', 'one', 'two', 'three', 'four', 'five', 'six', 'seven'];
    const parts = () => [P.room.every((r) => S.room.includes(r.id)), ...TASKS.map(taskDone)];
    const pt = P.patient || {};
    const taskHtml = (t, n) => {
      const hid = `pp-t${n}-h`;
      if (t.type === 'manikin') return `<section class="panel" aria-labelledby="${hid}" data-mk="1">
        <h2 class="ph" id="${hid}">${n} · ${esc(taskName(t))}</h2>
        <p class="levels pp-ms" aria-live="polite"></p>
        <div class="pp-mmount"></div></section>`;
      if (t.type === 'cart') return `<section class="panel" aria-labelledby="${hid}" data-cart="1">
        <h2 class="ph" id="${hid}">${n} · ${esc(taskName(t))}</h2>
        <p class="levels">Gather the supplies for one procedure from the ${esc(L)} carts, so you know where this room keeps them. Practice more if you like.</p>
        <p class="levels pp-cs" aria-live="polite"></p>
        <div class="game-host pp-cmount"><p style="padding:16px">Loading the supply carts…</p></div></section>`;
      if (t.type === 'simcab') return `<section class="panel simcab-panel" aria-labelledby="${hid}">
        <h2 class="ph" id="${hid}">${n} · ${esc(taskName(t))}</h2>
        <p class="levels">In ${esc(L)} you get medications from the SimCab Rx in the room. Walk through one dose, start to finish.</p>
        <p class="levels" id="pp2-s" aria-live="polite"></p>
        <button class="btn primary" type="button" id="pp2-go"></button>
        <div id="pp2-mount"></div></section>`;
      if (t.type === 'checklist') return `<section class="panel" aria-labelledby="${hid}">
        <h2 class="ph" id="${hid}">${n} · ${esc(taskName(t))}</h2>
        <p class="levels">It’s ${pt.now}. <b>${esc(pt.name)}</b>, ${pt.age}, is going to the OR at ${pt.time} for a ${esc((pt.procedure || '').toLowerCase())}. Look at the wristbands, consent, chart and bedside, then mark each checklist item <b>Ready</b> or <b>Problem</b>.</p>
        <div class="pp-grid">
          <div class="pp-look">
            <div class="pp-tabs" role="group" aria-label="What to look at">${P.sources.map((s, i) => `<button class="btn" type="button" data-src="${s.id}" aria-pressed="${i === 0}">${esc(s.name)}</button>`).join('')}</div>
            <div class="pp-src" id="pp-src" aria-live="polite"></div>
          </div>
          <ol class="pp-check" id="pp-check"></ol>
        </div>
        <p class="levels" id="pp3-s" aria-live="polite"></p></section>`;
      const pic = t.photo ? `<img class="pp-photo" src="${t.photo}" alt="${esc(t.photoAlt || '')}" loading="lazy">` : '';
      if (t.type === 'quiz') return `<section class="panel" aria-labelledby="${hid}" data-quiz="${t.id}">
        <h2 class="ph" id="${hid}">${n} · ${esc(taskName(t))}</h2>
        <div class="pp-qhead">${pic}<p class="levels">${t.intro}</p></div>
        <ol class="pp-check pp-quiz"></ol>
        <p class="levels pp-qs" aria-live="polite"></p></section>`;
      if (t.type === 'order') return `<section class="panel" aria-labelledby="${hid}" data-order="${t.id}">
        <h2 class="ph" id="${hid}">${n} · ${esc(taskName(t))}</h2>
        <div class="pp-qhead">${pic}<p class="levels">${t.intro}</p></div>
        <ol class="pp-order"></ol>
        <div class="row"><button class="btn primary pp-ocheck" type="button">Check the order</button></div>
        <div class="pp-ofb" aria-live="polite"></div></section>`;
      return `<section class="panel pump-panel" aria-labelledby="${hid}" data-pump="${t.id}">
        <h2 class="ph" id="${hid}">${n} · ${esc(taskName(t))}</h2>
        <p class="levels">${t.intro}</p>
        <p class="levels pp-ps" aria-live="polite"></p>
        <div class="row"><button class="btn primary pp-pgo" type="button"></button></div>
        <div class="pp-pmount"></div></section>`;
    };
    const frag = h(`
      <header class="opener prep-open">
        <span class="tm" aria-hidden="true">PREP</span>
        <div><span class="kicker">Sim-day prep${P.draft ? ' · Draft for faculty review' : ''}</span><h1 id="prep-title">${esc(P.title)}</h1>
          <p>${esc(P.intro)}</p><p class="why"><b>When:</b> before your simulation day in Room ${esc(L)}. Finish all ${WORDS[NPARTS] || NPARTS} parts, then save your report as a PDF for Blackboard.</p></div>
        <span class="meta" id="pp-meta" aria-live="polite"></span>
      </header>
      <section class="panel" aria-labelledby="pp1-h">
        <h2 class="ph" id="pp1-h">1 · What makes ${esc(L)} different</h2>
        <p class="levels">Select each dot in the photo, or use the list under it. Each one tells you where it is and what it’s for.</p>
        <div class="pano" id="pp-pano"></div>
        <div class="rck-info" id="pp-info" aria-live="polite"><p>Select a dot to see what it is.</p></div>
        <ul class="pp-items" id="pp-items" aria-label="Room ${esc(L)} items"></ul>
      </section>
      ${TASKS.map((t, i) => taskHtml(t, i + 2)).join('')}
      <section class="panel" aria-labelledby="pp4-h">
        <h2 class="ph" id="pp4-h">${NPARTS + 1} · Your report for Blackboard</h2>
        <p class="levels" id="pp4-s"></p>
        <label class="pp-name">Your name for the report <input id="pp-name" autocomplete="name" value="${esc(S.name || state.name || '')}"></label>
        <p class="pp-err" id="pp-err" role="alert"></p>
        <div class="row"><button class="btn primary" type="button" id="pp-pdf">Save report as PDF</button></div>
        <p class="levels">In the print window, choose <b>Save as PDF</b> (or <b>Microsoft Print to PDF</b>) as the printer, save the file, then upload it to your course in Blackboard. Your report is made on this device; nothing is sent anywhere.</p>
      </section>
      <div class="pp-print" id="pp-print" aria-hidden="true"></div>`);

    const meta = frag.getElementById('pp-meta');
    const sect4 = frag.getElementById('pp4-s'), pdf = frag.getElementById('pp-pdf');
    const status = () => {
      const p = parts(), n = p.filter(Boolean).length;
      meta.innerHTML = `${n} of ${NPARTS} parts done`;
      const names = ['What makes ' + L + ' different', ...TASKS.map(taskName)];
      sect4.textContent = n === NPARTS ? `All ${WORDS[NPARTS] || NPARTS} parts are done. Add your name and save your report.` : `Finish all ${WORDS[NPARTS] || NPARTS} parts first. Still to do: ${names.filter((_, i) => !p[i]).join(', ')}.`;
      pdf.disabled = n !== NPARTS;
      S.done = n === NPARTS; save();
    };

    // Part 1: the 360° photo, with a list of the same items for keyboard and screen-reader users.
    const info = frag.getElementById('pp-info'), itemsEl = frag.getElementById('pp-items'), panoEl = frag.getElementById('pp-pano');
    const drawItems = () => {
      itemsEl.innerHTML = P.room.map((r) => `<li><button class="btn ${S.room.includes(r.id) ? 'seen' : ''}" type="button" data-pp="${r.id}">${S.room.includes(r.id) ? '✓ ' : ''}${esc(r.name)}</button></li>`).join('');
      itemsEl.querySelectorAll('[data-pp]').forEach((b) => { b.onclick = () => pick(b.dataset.pp); });
    };
    const pick = (id) => {
      const r = P.room.find((x) => x.id === id); if (!r) return;
      if (!S.room.includes(id)) { S.room.push(id); }
      panoEl.querySelector(`.pano-hot[data-id="${id}"]`)?.classList.add('seen');
      info.innerHTML = `<p class="eyebrow">${S.room.length} of ${P.room.length} found</p><h3>${esc(r.name)}</h3><p>${esc(r.what)}</p>${r.photo ? `<img class="pp-photo" src="${r.photo}" alt="${esc(r.alt || r.name)}">` : ''}`;
      drawItems(); status();
    };
    drawItems();
    setTimeout(() => {
      if (!R.photo) { panoEl.innerHTML = '<p class="pano-fail">No room photo yet. Use the list below.</p>'; return; }
      const spots = Object.fromEntries(P.room.map((r) => [r.id, r.at]));
      const names = Object.fromEntries(P.room.map((r) => [r.id, r.name]));
      makePano(panoEl, { src: R.photo.src, yaw: R.photo.yaw, minPitch: R.photo.minPitch, spots }, names, pick);
      setTimeout(() => S.room.forEach((id) => panoEl.querySelector(`.pano-hot[data-id="${id}"]`)?.classList.add('seen')), 1500);
    }, 0);

    TASKS.forEach((t) => {
      if (t.type === 'simcab') {
        // The SimCab Rx walkthrough (js/simcab.js).
        const s2 = frag.getElementById('pp2-s'), go2 = frag.getElementById('pp2-go');
        const draw2 = () => { s2.textContent = S.simcab ? '✓ Walkthrough complete.' : 'About 4 minutes.'; go2.textContent = S.simcab ? 'Practice again' : 'Start SimCab Rx practice'; };
        draw2();
        go2.onclick = () => {
          go2.hidden = true;
          window.SimCab.mount(document.getElementById('pp2-mount'), { onDone: () => { S.simcab = true; draw2(); status(); } });
        };
      } else if (t.type === 'checklist') {
        const srcEl = frag.getElementById('pp-src'), chk = frag.getElementById('pp-check'), s3 = frag.getElementById('pp3-s');
        const showSrc = (id) => {
          srcEl.innerHTML = `<h3>${esc(SRC[id].name)}</h3>${SRC[id].html}`;
          srcEl.closest('.pp-look').querySelectorAll('[data-src]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.src === id));
        };
        srcEl.closest('.pp-look').querySelectorAll('[data-src]').forEach((b) => { b.onclick = () => showSrc(b.dataset.src); });
        showSrc(P.sources[0].id);
        const feedback = (i) => {
          const c = S.check[i.id]; if (!c) return '';
          if (c.ans !== right(i)) return `<p class="fb no">Not quite. Look again at <b>${esc(SRC[i.look].name)}</b>.</p>`;
          return `<p class="fb ok">${i.ok ? '✓ Ready. ' : '✓ Right, that’s a problem. '}${esc(i.why)}${i.do ? `<br><b>What you do:</b> ${esc(i.do)}` : ''}</p>`;
        };
        const drawCheck = () => {
          chk.innerHTML = CL.map((i) => {
            const c = S.check[i.id], ok = c && c.ans === right(i);
            return `<li class="${ok ? 'done' : ''}"><p class="pp-q" id="pp-q-${i.id}">${esc(i.t)}</p>
              <div class="row" role="group" aria-labelledby="pp-q-${i.id}">
                <button class="btn" type="button" data-q="${i.id}" data-v="ok" aria-pressed="${!!c && c.ans === 'ok'}" ${ok ? 'disabled' : ''}>Ready</button>
                <button class="btn" type="button" data-q="${i.id}" data-v="flag" aria-pressed="${!!c && c.ans === 'flag'}" ${ok ? 'disabled' : ''}>Problem</button></div>
              <div aria-live="polite">${feedback(i)}</div></li>`;
          }).join('');
          chk.querySelectorAll('[data-q]').forEach((b) => {
            b.onclick = () => {
              const i = CL.find((x) => x.id === b.dataset.q), prev = S.check[i.id];
              S.check[i.id] = { ans: b.dataset.v, first: prev ? prev.first : b.dataset.v === right(i), tries: (prev ? prev.tries : 0) + 1 };
              drawCheck(); status();
              chk.querySelector(`[data-q="${i.id}"][data-v="${b.dataset.v}"]`)?.focus();
            };
          });
          const got = CL.filter((i) => S.check[i.id] && S.check[i.id].ans === right(i)).length;
          const probs = CL.filter((i) => !i.ok).length;
          s3.textContent = got === CL.length ? `✓ Checklist complete. You found all ${probs} problems.` : `${got} of ${CL.length} items done.`;
        };
        drawCheck();
      } else if (t.type === 'quiz') {
        // Questions: one answer, all that apply, or a number. Each locks once it is right.
        const sec = frag.querySelector(`[data-quiz="${t.id}"]`), ol = sec.querySelector('.pp-quiz'), st = sec.querySelector('.pp-qs'), Q = qState(t);
        const fbHtml = (q, i) => {
          const c = Q[i]; if (!c || c.last == null) return '';
          if (c.ok) return `<p class="fb ok">✓ ${esc(q.why)}</p>`;
          return `<p class="fb no">${esc(q.no || 'Not quite. Try again.')}${q.hint && c.tries >= 2 ? `<br><b>Hint:</b> ${esc(q.hint)}` : ''}</p>`;
        };
        const draw = (focusSel) => {
          ol.innerHTML = t.qs.map((q, i) => {
            const c = Q[i] || {}, done = !!c.ok, qid = `pp-${t.id}-${i}`;
            let body = '';
            if (q.kind === 'one') body = `<div class="pp-opts" role="group" aria-labelledby="${qid}">${q.options.map((o, k) => `<button class="btn" type="button" data-i="${i}" data-k="${k}" aria-pressed="${c.last === k}" ${done ? 'disabled' : ''}>${esc(o)}</button>`).join('')}</div>`;
            if (q.kind === 'many') body = `<fieldset class="pp-many" aria-labelledby="${qid}" ${done ? 'disabled' : ''}>${q.options.map((o, k) => `<label><input type="checkbox" data-i="${i}" value="${k}" ${(c.picked || []).includes(k) ? 'checked' : ''}> ${esc(o)}</label>`).join('')}</fieldset>
              <div class="row"><button class="btn" type="button" data-check="${i}" ${done ? 'disabled' : ''}>Check</button></div>`;
            if (q.kind === 'num') body = `<div class="row pp-num"><label><span class="sr-only">Answer in ${esc(q.unit)}</span><input type="text" inputmode="decimal" data-i="${i}" value="${c.val != null ? esc(String(c.val)) : ''}" ${done ? 'disabled' : ''} aria-describedby="${qid}"></label><span>${esc(q.unit)}</span>
              <button class="btn" type="button" data-check="${i}" ${done ? 'disabled' : ''}>Check</button></div>`;
            return `<li class="${done ? 'done' : ''}"><p class="pp-q" id="${qid}">${esc(q.q)}</p>${body}<div aria-live="polite">${fbHtml(q, i)}</div></li>`;
          }).join('');
          const got = t.qs.filter((_, i) => Q[i] && Q[i].ok).length;
          st.textContent = got === t.qs.length ? '✓ All done.' : `${got} of ${t.qs.length} done.`;
          if (focusSel) ol.querySelector(focusSel)?.focus();
        };
        const mark = (i, ok, extra) => {
          const c = Q[i] = { ...(Q[i] || {}), ...extra };
          c.tries = (c.tries || 0) + 1; if (c.first == null) c.first = ok; c.ok = ok;
          draw(ok ? null : `[data-i="${i}"]`); status();
        };
        ol.addEventListener('click', (e) => {
          const b = e.target.closest('button'); if (!b || b.disabled) return;
          if (b.dataset.k != null) { const i = +b.dataset.i, k = +b.dataset.k; mark(i, k === t.qs[i].answer, { last: k }); ol.querySelector(`[data-i="${i}"][data-k="${k}"]`)?.focus(); return; }
          if (b.dataset.check != null) {
            const i = +b.dataset.check, q = t.qs[i];
            if (q.kind === 'many') {
              const picked = [...ol.querySelectorAll(`input[data-i="${i}"]:checked`)].map((x) => +x.value);
              if (!picked.length) return;
              const ok = picked.length === q.answer.length && q.answer.every((k) => picked.includes(k));
              mark(i, ok, { picked, last: picked.join(',') });
            } else {
              const raw = ol.querySelector(`input[data-i="${i}"]`).value.replace(/,/g, '').trim(), v = parseFloat(raw);
              if (!raw || isNaN(v)) return;
              mark(i, Math.abs(v - q.answer) < 0.5, { val: raw, last: v });
            }
          }
        });
        ol.addEventListener('keydown', (e) => { if (e.key === 'Enter' && e.target.matches('input[type="text"]')) ol.querySelector(`[data-check="${e.target.dataset.i}"]`)?.click(); });
        draw();
      } else if (t.type === 'order') {
        // Put steps in order with Up / Down buttons (works by keyboard and touch; no dragging needed).
        const sec = frag.querySelector(`[data-order="${t.id}"]`), ol = sec.querySelector('.pp-order'), fb = sec.querySelector('.pp-ofb'), chkB = sec.querySelector('.pp-ocheck');
        const n = t.steps.length;
        const O = S.order[t.id] = S.order[t.id] || {};
        if (!O.list || O.list.length !== n) {
          O.list = [...t.steps.keys()].sort((a, b) => ((a * 5 + 2) % n) - ((b * 5 + 2) % n));
          if (O.list.every((v, i) => v === i)) O.list.reverse();
        }
        const draw = (focusSel) => {
          ol.innerHTML = O.list.map((s, pos) => `<li><span class="pp-ostep">${esc(t.steps[s])}</span>
            <span class="pp-obtns"><button class="btn" type="button" data-up="${pos}" ${pos === 0 || O.ok ? 'disabled' : ''}>Up<span class="sr-only">: ${esc(t.steps[s])}</span></button>
            <button class="btn" type="button" data-down="${pos}" ${pos === n - 1 || O.ok ? 'disabled' : ''}>Down<span class="sr-only">: ${esc(t.steps[s])}</span></button></span></li>`).join('');
          chkB.disabled = !!O.ok;
          if (focusSel) ol.querySelector(focusSel)?.focus();
        };
        ol.addEventListener('click', (e) => {
          const b = e.target.closest('button'); if (!b || b.disabled) return;
          const up = b.dataset.up != null, pos = +(up ? b.dataset.up : b.dataset.down), to = up ? pos - 1 : pos + 1;
          [O.list[pos], O.list[to]] = [O.list[to], O.list[pos]]; save();
          fb.innerHTML = '';
          draw(`[data-${up ? 'up' : 'down'}="${to}"]:not(:disabled)`) ;
          if (!ol.contains(document.activeElement)) ol.querySelector(`[data-${up ? 'down' : 'up'}="${to}"]`)?.focus();
        });
        chkB.onclick = () => {
          const right = O.list.filter((s, i) => s === i).length;
          O.tries = (O.tries || 0) + 1; if (O.first == null) O.first = right === n;
          O.ok = right === n;
          fb.innerHTML = O.ok ? `<p class="fb ok">✓ That’s the order. ${esc(t.done || '')}</p>` : `<p class="fb no">${right} of ${n} steps are in the right place. Move the others and check again.</p>`;
          draw(); status();
        };
        if (O.ok) fb.innerHTML = `<p class="fb ok">✓ That’s the order. ${esc(t.done || '')}</p>`;
        draw();
      } else if (t.type === 'manikin') {
        // The room's manikins, from the Assess stop, each explored in full.
        const sec = frag.querySelector('[data-mk]'), st = sec.querySelector('.pp-ms');
        const draw = () => { st.textContent = taskDone(t) ? '✓ Done. You know where to assess your patient.' : ''; };
        draw();
        sec.querySelector('.pp-mmount').replaceChildren(renderManikin(null, { list: roomMks(), onDone: () => { draw(); status(); } }));
      } else if (t.type === 'cart') {
        // This room's supply carts (game/room-carts.js): one procedure checks the part off.
        const sec = frag.querySelector('[data-cart]'), st = sec.querySelector('.pp-cs'), host = sec.querySelector('.pp-cmount');
        const draw = () => { const n = (state.roomCarts[key] || []).length; st.innerHTML = n ? `<b>✓ Done.</b> ${n} procedure${n > 1 ? 's' : ''} gathered in ${esc(L)}.` : `Gather <b>1 procedure</b>.`; };
        draw();
        const go = () => window.SimRoomCarts.mount(host, key, { done: state.roomCarts[key] || [], onDone: (id) => {
          const list = state.roomCarts[key] = state.roomCarts[key] || [];
          if (!list.includes(id)) { list.push(id); save(); draw(); status(); }
        } });
        if (window.SimRoomCarts) setTimeout(go, 0);
        else { const sc = document.createElement('script'); sc.src = 'game/room-carts.js'; sc.onload = go;
          sc.onerror = () => { host.innerHTML = '<p style="padding:16px">The supply carts could not be loaded. Please refresh the page.</p>'; }; document.head.appendChild(sc); }
      } else if (t.type === 'pump') {
        // Guided pump practice in the IV pump trainer (trainers/pump), which reports each step with "ivp-goal".
        const sec = frag.querySelector(`[data-pump="${t.id}"]`), st = sec.querySelector('.pp-ps'), go = sec.querySelector('.pp-pgo'), mount = sec.querySelector('.pp-pmount');
        const draw = (msg) => { st.textContent = msg || (S.pump[t.id] ? '✓ Practice complete. You can practice again.' : (t.time || '')); go.textContent = S.pump[t.id] ? 'Practice again' : 'Start practice'; };
        draw();
        go.onclick = () => {
          const fr = document.createElement('iframe');
          fr.src = 'trainers/pump/index.html?level=' + encodeURIComponent(state.level) + '&mode=' + t.mode + '#practice';
          fr.title = 'IV pump: ' + taskName(t); fr.className = 'pump-frame'; fr.allow = 'autoplay; fullscreen';
          fr.addEventListener('load', () => {
            try {
              fr.contentWindow.addEventListener('ivp-goal', (ev) => {
                const d = ev.detail || {};
                if (d.scenario !== t.mode) return;
                if (d.done && !S.pump[t.id]) { S.pump[t.id] = true; status(); }
                draw(d.done ? '✓ Practice complete. You can practice again.' : `${d.met} of ${d.total} steps done.`);
              });
              fr.contentWindow.addEventListener('ivp-summary', (ev) => {
                const d = ev.detail || {};
                if (d.scenario !== t.mode) return;
                S.pumpSum = S.pumpSum || {}; S.pumpSum[t.id] = d; save();
              });
            } catch (e) { /* only works when served from the same site */ }
          });
          mount.replaceChildren(fr);
          go.textContent = 'Start over';
          fr.scrollIntoView({ block: 'start', behavior: 'smooth' });
        };
      }
    });

    // The PDF report (printed from this page; the print stylesheet shows only #pp-print).
    const nameEl = frag.getElementById('pp-name'), err = frag.getElementById('pp-err');
    nameEl.oninput = () => { S.name = nameEl.value; save(); err.textContent = ''; };
    pdf.onclick = () => {
      const nm = nameEl.value.trim();
      if (!nm) { err.textContent = 'Type your name so your report shows whose it is.'; nameEl.focus(); return; }
      const when = new Date().toLocaleString([], { year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' });
      const taskReport = (t, n) => {
        if (t.type === 'manikin') return `<h2>${n} · ${esc(taskName(t))}</h2><p>Found the key assessment spots on ${esc(roomMks().map((m) => window.SIMREADY_MANIKINS.MANIKINS[m.key].name).join(' and '))}.</p>`;
        if (t.type === 'cart') { const c = (state.roomCarts[key] || []).length; return `<h2>${n} · ${esc(taskName(t))}</h2><p>Gathered ${c} procedure${c > 1 ? 's' : ''} from the ${esc(L)} supply carts.</p>`; }
        if (t.type === 'simcab') return `<h2>${n} · SimCab Rx</h2><p>Walkthrough complete: one dose, start to finish.</p>`;
        if (t.type === 'pump') return `<h2>${n} · ${esc(taskName(t))}</h2><p>${esc(t.report)}</p>${pumpTable(S.pumpSum && S.pumpSum[t.id])}`;
        if (t.type === 'quiz') { const Q = qState(t), f = t.qs.filter((_, i) => Q[i] && Q[i].first).length;
          return `<h2>${n} · ${esc(taskName(t))}</h2><p>${esc(t.report)} All ${t.qs.length} questions right; ${f} of ${t.qs.length} on the first try.</p>`; }
        if (t.type === 'order') { const O = S.order[t.id] || {};
          return `<h2>${n} · ${esc(taskName(t))}</h2><p>${esc(t.report)} ${O.first ? 'Right on the first try.' : `Right after ${O.tries} tries.`}</p>`; }
        const firsts = CL.filter((i) => S.check[i.id] && S.check[i.id].first).length;
        return `<h2>${n} · ${esc(taskName(t))} for ${esc(pt.name)} (practice patient)</h2>
          <p>All ${CL.length} items complete. ${firsts} of ${CL.length} right on the first try.</p>
          <table><thead><tr><th>Checklist item</th><th>Answer</th><th>First try</th></tr></thead><tbody>
          ${CL.map((i) => `<tr><td>${esc(i.t)}</td><td>${i.ok ? 'Ready' : 'Problem'}</td><td>${S.check[i.id].first ? 'Right' : `Tried ${S.check[i.id].tries} times`}</td></tr>`).join('')}</tbody></table>`;
      };
      document.getElementById('pp-print').innerHTML = `
        <h1>SimReady · Sim-day prep report</h1>
        <p class="pp-sub">ATU Department of Nursing · Clinical Simulation &amp; Learning Center · Practice activity</p>
        <dl class="pp-dl"><dt>Student</dt><dd>${esc(nm)}</dd><dt>Level</dt><dd>${state.level === '' ? 'Not chosen' : 'Level ' + esc(state.level)}</dd>
        <dt>Prep</dt><dd>${esc(P.title)}</dd><dt>Saved</dt><dd>${esc(when)}</dd></dl>
        <h2>1 · What makes ${esc(L)} different</h2><p>Found all ${P.room.length} items: ${P.room.map((r) => esc(r.name)).join(', ')}.</p>
        ${TASKS.map((t, i) => taskReport(t, i + 2)).join('')}
        <p class="pp-foot">Made in SimReady on the student’s own device. This is a practice activity; faculty decide how it is used.</p>`;
      document.body.classList.add('printing-prep');
      const off = () => { document.body.classList.remove('printing-prep'); window.removeEventListener('afterprint', off); };
      window.addEventListener('afterprint', off);
      window.print();
      setTimeout(off, 1000);
    };
    status();
    return frag;
  }

  function route() {
    const id = (location.hash.replace(/^#\/?/, '') || 'home').split('/')[0];
    const stop = STOPS.find((s) => s.id === id);
    openPanos.forEach((v) => { try { v.destroy(); } catch {} }); openPanos = [];
    if (id === 'faculty' && location.hash.includes('/place')) {
      currentId = 'faculty'; document.body.dataset.tone = 'paper';
      view.replaceChildren(renderPlace()); document.title = 'Label room checks · Staff · SimReady'; window.scrollTo(0, 0); updateProgress(); return;
    }
    if (id === 'faculty') {
      currentId = 'faculty'; document.body.dataset.tone = 'paper';
      view.replaceChildren(renderFaculty()); document.title = 'Simulation Orientation Checklist · Faculty · SimReady'; window.scrollTo(0, 0); updateProgress(); return;
    }
    if (id === 'prep' && !location.hash.split('/')[2]) {
      currentId = 'prep'; document.body.dataset.tone = 'paper';
      view.replaceChildren(renderPrepList()); document.title = 'Sim-day prep · SimReady · CSLC'; window.scrollTo(0, 0);
      const ph = view.querySelector('h1'); if (ph) { ph.setAttribute('tabindex', '-1'); if (route.ran) ph.focus({ preventScroll: true }); }
      route.ran = true; updateProgress(); return;
    }
    if (id === 'prep') {
      const key = location.hash.split('/')[2];
      currentId = 'prep'; document.body.dataset.tone = 'paper';
      view.replaceChildren(renderPrep(key)); document.title = 'Sim-day prep · SimReady · CSLC'; window.scrollTo(0, 0);
      const ph = view.querySelector('h1'); if (ph) { ph.setAttribute('tabindex', '-1'); if (route.ran) ph.focus({ preventScroll: true }); }
      route.ran = true; updateProgress(); return;
    }
    if (new URLSearchParams(location.search).has('check')) {
      currentId = 'check'; document.body.dataset.tone = 'paper';
      view.replaceChildren(renderChecker()); document.title = 'Check a completion code · SimReady'; updateProgress(); return;
    }
    if (stop && levelNum() === null) { location.replace('#/home'); route(); setTimeout(() => document.querySelector('input[name="lvl"]')?.focus(), 0); return; }
    currentId = stop ? stop.id : 'home';
    document.body.dataset.tone = stop ? stop.tone : 'paper';
    view.replaceChildren(stop ? stopShell(stop, stop.render(stop)) : renderHome());
    document.title = (stop ? `${stop.time} ${stop.title} · ` : '') + 'SimReady · CSLC';
    window.scrollTo(0, 0);
    const head = view.querySelector('h1') || view;
    head.setAttribute('tabindex', '-1');
    if (route.ran) head.focus({ preventScroll: true });
    route.ran = true;
    updateProgress();
    aimPhotos();
  }
  window.addEventListener('hashchange', route);
  route();
})();
