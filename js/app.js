/* SimReady app: home screen, progress, and the seven stops. */
(() => {
  const view = document.getElementById('view');

  // ---- Saved progress (this browser only) ----
  const KEY = 'simready.v1';
  const blank = { done: {}, room: '', level: '', carts: [], tools: {} };
  let state = load();
  function load() {
    try { return { ...blank, ...JSON.parse(localStorage.getItem(KEY) || '{}') }; }
    catch { return { ...blank }; }
  }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch {} updateProgress(); }

  const ROOMS = {
    '211a': '211-A · Medical-Surgical',
    '211c': '211-C · Pediatrics',
    '211e': '211-E · OB',
    '217': '217 · ICU / Surgery',
  };
  const CARTS_NEEDED = 3;

  // ---- The seven stops ----
  const STOPS = [
    { id: 'howsim', title: 'How simulation works', desc: 'Prebrief, scenario, debrief, and what is expected of you.', mins: 4, ready: true, render: renderHowSim },
    { id: 'map', title: 'Find your way: suite map', desc: 'Where each simulation room, control room and the medication machine are.', mins: 3, ready: true, render: renderMap },
    { id: 'room', title: 'Room walk-through', desc: 'Explore your room: bed, monitor, pump, chart computer, suction, oxygen, sharps.', mins: 5, ready: true, render: renderRoom },
    { id: 'carts', title: 'Supply carts', desc: `Gather supplies for real scenarios from the drawn carts. Complete ${CARTS_NEEDED} scenarios.`, mins: 8, ready: true, render: renderCarts },
    { id: 'manikin', title: 'Meet your manikin', desc: 'Where to check pulses, listen to lungs and assess eyes, and what the manikin cannot do.', mins: 6, ready: true, render: renderManikin },
    { id: 'practice', title: 'Equipment practice', desc: 'Infusion pump, Meditech charting and the medication machine.', mins: 10, ready: true, render: renderPractice },
    { id: 'ready', title: 'Ready check', desc: 'A short challenge from every stop. Pass it to get your completion code.', mins: 5, ready: true, render: renderReady },
  ];

  // ---- Small helpers ----
  const h = (html) => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content; };
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const icon = (d) => `<svg class="icon" viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
  const doneCount = () => STOPS.filter((s) => state.done[s.id]).length;
  const nextStop = () => STOPS.find((s) => s.ready && !state.done[s.id]);

  function updateProgress() {
    const n = doneCount();
    document.getElementById('progress-fill').style.width = (n / STOPS.length * 100) + '%';
    document.getElementById('progress-text').textContent = `${n} of ${STOPS.length} done`;
  }
  // Find-it challenges: after a right answer, keep the question and "Yes!" up briefly, then show the next question with a clear feedback line.
  const FOUND_PAUSE = 1500;
  // 360° photo view (Pannellum). Items are clickable spots placed by [yaw, pitch].
  let openPanos = [];
  function makePano(el, P, names, onPick) {
    if (!window.pannellum) { el.innerHTML = '<p class="pano-fail">The 360° photo could not load. Use the Map view.</p>'; return null; }
    const v = window.pannellum.viewer(el, {
      type: 'equirectangular', panorama: P.src, autoLoad: true, compass: false, showFullscreenCtrl: true,
      yaw: P.yaw || 0, pitch: -8, hfov: 100, minHfov: 50, maxHfov: 110,
      minPitch: P.minPitch ?? -55, maxPitch: 60, mouseZoom: false,
      hotSpots: Object.entries(P.spots).map(([id, [yaw, pitch, lab]]) => ({
        yaw, pitch, cssClass: 'pano-hot' + (lab ? ' lab-' + lab : ''),
        createTooltipFunc: (div) => {
          div.dataset.id = id; div.setAttribute('role', 'button'); div.tabIndex = 0; div.setAttribute('aria-label', names[id]);
          const label = document.createElement('span'); label.className = 'pano-label'; label.textContent = names[id]; div.appendChild(label);
          div.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.stopPropagation(); onPick(id); } });
        },
        clickHandlerFunc: () => onPick(id),
      })),
    });
    openPanos.push(v);
    return v;
  }

  // Lowercase the first letter for use mid-sentence, but keep abbreviations such as "IV" as they are.
  const lowerFirst = (t) => /^[A-Z]{2}/.test(t) ? t : t.charAt(0).toLowerCase() + t.slice(1);

  function nextAfterPause(fb, go) {
    const timer = setTimeout(() => { fb.textContent = ''; fb.className = 'fb'; go(); }, FOUND_PAUSE);
    return timer;
  }
  function markDone(id) { if (!state.done[id]) { state.done[id] = true; save(); } }

  function stopShell(stop, body) {
    const i = STOPS.indexOf(stop);
    const next = STOPS[i + 1];
    const frag = h(`
      <nav class="crumbs" aria-label="Breadcrumb"><a href="#/home">SimReady</a> › Stop ${i + 1} of ${STOPS.length}</nav>
      <div class="stop-head">
        <div><h1 id="stop-title">${esc(stop.title)}</h1><p>${esc(stop.desc)}</p></div>
        <span class="badge">About ${stop.mins} min</span>
      </div>
      <div id="stop-body"></div>
      <div class="complete" id="stop-complete" ${state.done[stop.id] ? '' : 'hidden'}>
        <p>✓ Stop complete</p>
        <div class="row">
          <a class="btn" href="#/home">Back to your path</a>
          ${next ? `<a class="btn primary" href="#/${next.id}">Next: ${esc(next.title)} →</a>` : ''}
        </div>
      </div>`);
    frag.getElementById('stop-body').append(body);
    return frag;
  }
  function showComplete(id) {
    markDone(id);
    const c = document.getElementById('stop-complete');
    if (c) { c.hidden = false; c.querySelector('.btn.primary, .btn')?.focus(); }
  }

  // ---- Home ----
  function renderHome() {
    const next = nextStop();
    const roomOpts = Object.entries(ROOMS).map(([k, v]) => `<option value="${k}" ${state.room === k ? 'selected' : ''}>${v}</option>`).join('');
    const levelOpts = [0, 1, 2, 3, 4].map((l) => `<option value="${l}" ${state.level === String(l) ? 'selected' : ''}>Level ${l}</option>`).join('');
    const frag = h(`
      <section class="hero">
        <div>
          <h1>Get ready for simulation</h1>
          <p>Walk through the CSLC before your first simulation: find your room, explore the supply carts, meet your manikin and practice with the equipment. It takes about 40 minutes, and you can stop and come back any time.</p>
          <div class="setup">
            <label>My simulation room<select id="pick-room"><option value="">Not sure yet</option>${roomOpts}</select></label>
            <label>My level<select id="pick-level"><option value="">Choose…</option>${levelOpts}</select></label>
          </div>
          <div class="row" style="margin-top:12px">
            ${next ? `<a class="btn primary" href="#/${next.id}">${doneCount() ? 'Continue' : 'Start'}: ${esc(next.title)} →</a>` : '<span class="badge done">All available stops complete</span>'}
          </div>
        </div>
        <div class="hero-art" aria-hidden="true">${heroArt()}</div>
      </section>
      <h2>Your path</h2>
      <ol class="path">${STOPS.map((s, i) => {
        const done = state.done[s.id], isNext = next && next.id === s.id;
        const cls = done ? 'done' : isNext ? 'next' : !s.ready ? 'locked' : '';
        const badge = done ? '<span class="badge done">Done</span>' : isNext ? '<span class="badge next">Up next</span>' : !s.ready ? '<span class="badge soon">Coming soon</span>' : `<span class="badge">${s.mins} min</span>`;
        return `<li class="stop ${cls}"><a href="#/${s.id}"><span class="stop-num" aria-hidden="true">${done ? '✓' : i + 1}</span><span><span class="stop-title"><span class="stop-icon" aria-hidden="true" style="-webkit-mask-image:url(img/icons/${s.id}.svg);mask-image:url(img/icons/${s.id}.svg)"></span>${esc(s.title)}</span><p class="stop-desc">${esc(s.desc)}</p></span>${badge}</a></li>`;
      }).join('')}</ol>`);
    frag.getElementById('pick-room').onchange = (e) => { state.room = e.target.value; save(); };
    frag.getElementById('pick-level').onchange = (e) => { state.level = e.target.value; save(); };
    return frag;
  }
  function heroArt() {
    return `<svg viewBox="0 0 320 200">
      <rect x="0" y="0" width="320" height="200" rx="14" fill="var(--room)"/>
      <rect x="0" y="160" width="320" height="40" fill="var(--edge)" opacity=".5"/>
      <rect x="40" y="38" width="70" height="46" rx="6" fill="var(--paper)" stroke="var(--ink)" stroke-width="3"/>
      <path d="M48 64h14l5-10 7 18 5-8h22" fill="none" stroke="var(--accent)" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
      <rect x="72" y="84" width="6" height="40" fill="var(--ink)"/>
      <rect x="120" y="110" width="150" height="26" rx="8" fill="var(--paper)" stroke="var(--ink)" stroke-width="3"/>
      <rect x="120" y="136" width="8" height="30" fill="var(--ink)"/><rect x="262" y="136" width="8" height="30" fill="var(--ink)"/>
      <ellipse cx="150" cy="104" rx="20" ry="14" fill="var(--paper)" stroke="var(--ink)" stroke-width="3"/>
      <rect x="166" y="96" width="96" height="16" rx="8" fill="var(--accent-soft)" stroke="var(--ink)" stroke-width="3"/>
      <rect x="250" y="40" width="36" height="52" rx="5" fill="var(--paper)" stroke="var(--ink)" stroke-width="3"/>
      <rect x="257" y="48" width="22" height="12" fill="var(--accent-soft)"/>
      <circle cx="268" cy="74" r="6" fill="var(--gold)"/>
      <rect x="262" y="92" width="6" height="18" fill="var(--ink)"/>
    </svg>`;
  }

  // ---- Stop 1: How simulation works ----
  function renderHowSim() {
    const QUIZ = [
      { q: 'If my simulated patient has a medication ordered, I can just say “I gave it” without doing the safety checks.', a: false, why: 'Under the fiction contract you treat the patient as real: look up the dose, scrub the port and complete every safety check.' },
      { q: 'It’s fine to tell a classmate in a later group what happened in my scenario.', a: false, why: 'Scenario details are confidential. Sharing them takes away other students’ chance to build their own clinical judgment, and it is an academic integrity matter.' },
      { q: 'If someone is actually hurt or ill, I say “This is not a simulation” and the scenario stops.', a: true, why: 'Anyone can stop a scenario with that phrase. Call 911 for a life-threatening emergency.' },
      { q: 'Simulated medications are safe to take home for extra practice.', a: false, why: 'Simulated medications are labeled “for simulation use only – not for human use” and never leave the CSLC.' },
      { q: 'Mistakes made during a scenario are discussed in debriefing so everyone can learn from them.', a: true, why: 'Simulation is a safe place to make mistakes. Clinical errors in a scenario are learning opportunities, not integrity violations.' },
    ];
    const body = h(`
      <div class="phases" role="list">
        <div class="phase" role="listitem"><strong>1 · Prebrief</strong>Your facilitator orients you to the room, simulator and your role, explains what the manikin can and cannot do, and gives you the patient report.</div>
        <div class="phase" role="listitem"><strong>2 · Scenario</strong>You care for the patient as a team. The facilitator may give cues, play the provider on the phone, or pause the scenario.</div>
        <div class="phase" role="listitem"><strong>3 · Debrief</strong>Right after, faculty lead a structured discussion of what happened, why, and what you would do next time. This is where most of the learning happens.</div>
      </div>
      <div class="cards" style="margin-top:16px">
        <div class="card"><h3>${icon('<path d="M9 3h6l1 3H8z"/><rect x="5" y="6" width="14" height="15" rx="2"/><path d="M9 12h6M9 16h4"/>')}Come prepared</h3><ul>
          <li>Full DON clinical uniform and student ID badge</li>
          <li>Stethoscope, penlight, pen and clinical references</li>
          <li>Prep work finished: it is your “ticket to sim”</li>
          <li>Phones and smart watches put away</li>
          <li>On time. Late arrival may count as an absence</li></ul></div>
        <div class="card"><h3>${icon('<path d="M12 3l8 4v5c0 5-3.5 8-8 9-4.5-1-8-4-8-9V7z"/><path d="M9 12l2 2 4-4"/>')}The fiction contract</h3>
          <p>Manikins can’t do everything a real patient can. Faculty make the scenario as real as possible and tell you its limits. You agree to treat the patient, family and team as real and to “pretend” as little as possible.</p></div>
        <div class="card"><h3>${icon('<circle cx="12" cy="12" r="9"/><path d="M8.5 14.5c1 1.2 2.2 1.8 3.5 1.8s2.5-.6 3.5-1.8M9 10h.01M15 10h.01"/>')}A safe place to learn</h3>
          <p>Everyone is assumed to be capable and to want to improve. If a scenario becomes distressing, tell a facilitator at any point. You may step out.</p></div>
        <div class="card"><h3>${icon('<rect x="4" y="10" width="16" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/>')}Confidentiality &amp; recording</h3>
          <p>Keep the scenario and debriefing to yourself. Rooms have cameras and microphones; recordings are viewed only by DON faculty and CSLC staff and are kept about 14 days. Don’t take your own photos or video.</p></div>
        <div class="card"><h3>${icon('<path d="M12 3v10M12 17v.01"/><path d="M10.3 3.9 2.6 17.5A2 2 0 0 0 4.3 20.5h15.4a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"/>')}Safety</h3><ul>
          <li>Real emergency: say <strong>“This is not a simulation.”</strong></li>
          <li>Real needles are used. Never recap; use the red sharps containers</li>
          <li>Simulated medications are not for human use</li>
          <li>Tell faculty about a latex allergy before sim</li></ul></div>
      </div>
      <h2 style="margin-top:28px">Quick check</h2>
      <p>Answer all five correctly to finish this stop. You can change an answer as many times as you like.</p>
      <div class="quiz" id="quiz"></div>`);
    const quiz = body.getElementById('quiz');
    const answers = {};
    QUIZ.forEach((item, i) => {
      const q = h(`<div class="q" id="q${i}"><p>${i + 1}. ${esc(item.q)}</p><div class="row" role="group" aria-label="Question ${i + 1}">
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
    const mine = state.room && state.room !== '217' ? PLACES.find((p) => p.id === state.room) : null;
    const TASKS = [
      mine ? { ask: `Your simulation is in ${mine.label}. Find your room.`, id: mine.id }
           : { ask: 'Your simulation is in the OB room. Find it.', id: '211e' },
      { ask: 'After the scenario, where do you go to debrief?', id: '212' },
      { ask: 'You need a bag of IV fluids. Where do you get it?', id: 'fluids' },
      { ask: 'Where do you retrieve simulated medications?', id: 'simserve' },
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
          <p class="map-note">Room 217 (ICU / Surgery) is outside this suite: go down the hallway and to the left. It’s a good walk, so allow extra time.</p>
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

  // ---- Stop 3: Room walk-through (room data lives in js/room-*.js) ----
  function renderRoom() {
    const rooms = window.SIMREADY_ROOMS || {};
    const key = rooms[state.room] ? state.room : '211a';
    const R = rooms[key];
    const other = state.room && state.room !== key;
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
      ${other ? `<p class="callout">The walk-through for <strong>${esc(ROOMS[state.room])}</strong> is coming soon. Explore 211-A for now. Every room has the same kinds of equipment, but always look around your own room during prebrief.</p>` : ''}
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
          <div class="panel challenge" aria-live="polite">
            <p class="eyebrow">Find it · <span id="r-num"></span></p>
            <h2 id="r-ask"></h2>
            <p id="r-fb" class="fb"></p>
            <p id="r-hint" class="hint" hidden>Hard to see in the photo? Switch to <strong>Map</strong>.</p>
          </div>
          <div class="panel" id="spot-info"><p class="eyebrow">Explore · <span id="r-seen">0</span> of ${R.spots.length} found</p><p>Point at anything in the room to see its name. Select it to learn what you’ll do with it.</p></div>
        </div>
      </div>`);
    const plan = body.getElementById('roomplan'), ask = body.getElementById('r-ask'), num = body.getElementById('r-num'), fb = body.getElementById('r-fb'), info = body.getElementById('spot-info');
    const panoEl = body.getElementById('room-pano'), hint = body.getElementById('r-hint');
    body.getElementById('show-labels').onchange = (e) => { plan.classList.toggle('labels', e.target.checked); if (panoEl) panoEl.classList.toggle('labels', e.target.checked); };
    const updateHint = () => { hint.hidden = !(viewMode === 'photo' && t < R.tasks.length && !R.photo.spots[R.tasks[t].id]); };
    const showTask = () => {
      updateHint();
      if (t >= R.tasks.length) { num.textContent = 'all found'; ask.textContent = 'You know your way around the room.'; showComplete('room'); return; }
      num.textContent = `${t + 1} of ${R.tasks.length}`; ask.textContent = R.tasks[t].ask;
    };
    showTask();
    let waiting = null;
    const pick = (g) => {
      if (waiting) return;
      const s = R.spots.find((x) => x.id === g.dataset.id);
      [plan, panoEl].forEach((c) => c && c.querySelectorAll(`[data-id="${s.id}"]`).forEach((n) => n.classList.add('seen'))); seen.add(s.id);
      info.innerHTML = `<p class="eyebrow">Explore · ${seen.size} of ${R.spots.length} found</p><h3>${esc(s.name)}</h3><p>${esc(s.info)}</p><p><strong>In sim:</strong> ${esc(s.todo)}</p>`;
      if (t >= R.tasks.length) return;
      if (s.id === R.tasks[t].id) { fb.className = 'fb ok'; fb.innerHTML = `<strong>✓ Yes!</strong> That’s the ${esc(lowerFirst(s.name))}.`; waiting = nextAfterPause(fb, () => { waiting = null; t++; showTask(); }); }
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
      g.addEventListener('click', () => pick(g));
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
    const other = state.room && state.room !== '211a';
    const body = h(`
      ${other ? `<p class="callout">The carts for <strong>${esc(ROOMS[state.room])}</strong> are coming soon. Practice with the 211-A carts for now. Many supplies are stored the same way, but always check your own room during prebrief.</p>` : ''}
      <p id="cart-count" aria-live="polite"></p>
      <div class="game-host" id="game-host"><p style="padding:16px">Loading the supply carts…</p></div>`);
    const host = body.getElementById('game-host');
    const count = body.getElementById('cart-count');
    const showCount = (el) => { el.textContent = `Scenarios completed: ${Math.min(state.carts.length, CARTS_NEEDED)} of ${CARTS_NEEDED}` + (state.carts.length > CARTS_NEEDED ? ` (${state.carts.length} total)` : ''); };
    showCount(count);
    fetch('game/211a-supply-practice.html')
      .then((r) => { if (!r.ok) throw new Error(r.status); return r.text(); })
      .then((html) => {
        host.innerHTML = html;
        // Scripts added with innerHTML do not run, so re-create them.
        host.querySelectorAll('script').forEach((old) => { const s = document.createElement('script'); s.textContent = old.textContent; old.replaceWith(s); });
        const fb = host.querySelector('#cart-feedback'), task = host.querySelector('#cart-task');
        if (!fb || !task) return;
        new MutationObserver(() => {
          if (task.value !== 'restock' && /^Supply (retrieval|selection|collection) complete|^Supply checklist met/.test(fb.textContent) && !state.carts.includes(task.value)) {
            state.carts.push(task.value); save(); showCount(document.getElementById('cart-count'));
            if (state.carts.length >= CARTS_NEEDED) showComplete('carts');
          }
        }).observe(fb, { childList: true, characterData: true, subtree: true });
      })
      .catch(() => { host.innerHTML = '<p style="padding:16px">The supply carts could not be loaded. Please refresh the page.</p>'; });
    return body;
  }

  // ---- Stop 6: Equipment practice ----
  // ---- Stop 5: Meet your manikin (data in js/manikins.js) ----
  function renderManikin() {
    const M = window.SIMREADY_MANIKINS;
    const ids = M.BY_ROOM[state.room] || ['simman'];
    let found = {}, ruleOk = {}, tasksDone = false;
    const body = h(`
      <p class="callout">${state.room ? `In <strong>${esc(ROOMS[state.room])}</strong> you’ll care for ` : 'Your manikin depends on your room. Here is '}${ids.map((k) => `<strong>${esc(M.MANIKINS[k].name)}</strong>`).join(' and ')}.
        ${state.room ? '' : 'Pick your room on the home screen to meet yours.'}</p>
      ${ids.length > 1 ? `<div class="row tabs" role="group" aria-label="Choose a manikin">${ids.map((k, i) => `<button class="btn" type="button" data-m="${k}" aria-pressed="${i === 0}">${esc(M.MANIKINS[k].name)}</button>`).join('')}</div>` : ''}
      <div class="map-layout">
        <div class="panel map-panel">
          <div class="view-tabs tabs" id="mk-view" role="group" aria-label="Manikin view" hidden><button class="btn" type="button" data-v="photo" aria-pressed="true">Photo</button><button class="btn" type="button" data-v="drawing" aria-pressed="false">Drawing</button></div>
          <div class="row room-bar"><strong id="mk-name"></strong><label class="check"><input type="checkbox" id="mk-labels"> Show all labels</label></div>
          <div class="mk-photo" id="mk-photo" role="group" hidden><img id="mk-img" alt=""></div>
          <svg class="manikin" id="mk-svg" viewBox="-90 0 480 480" role="group"></svg>
          <p class="map-note" id="mk-photo-note" hidden>Photo from above, head on the left. Your patient’s right side is toward the bottom.</p>
          <p class="map-note" id="mk-draw-note">Front view. Your patient’s right side is on your left.</p>
        </div>
        <div>
          <div class="panel challenge" aria-live="polite"><p class="eyebrow">Find it · <span id="mk-num"></span></p><h2 id="mk-ask"></h2><p id="mk-fb" class="fb"></p></div>
          <div class="panel" id="mk-info"><p>Point at a circle to see its name. Select it to learn what you can assess there.</p></div>
        </div>
      </div>
      <h2 style="margin-top:28px">Caring for the manikin: okay or not okay?</h2>
      <p>Answer all ${M.RULES.length} correctly to finish this stop, along with the find-it challenges.</p>
      <div class="quiz" id="mk-rules"></div>`);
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
    const check = () => { if (tasksDone && M.RULES.every((_, j) => ruleOk[j])) showComplete('manikin'); };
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
      tasks = M.TASKS.filter((k) => cur.spots.includes(k.id)).slice(0, 5); t = 0; fb.textContent = ''; fb.className = 'fb';
      next();
      svg.querySelectorAll('.mk-spot').forEach((g) => {
        // Show this spot's name while pointing at it or tabbing to it.
        const lab = svg.querySelector(`.mk-label[data-for="${g.dataset.id}"]`);
        const on = () => lab.classList.add('hover'), off = () => lab.classList.remove('hover');
        g.addEventListener('mouseenter', on); g.addEventListener('mouseleave', off);
        g.addEventListener('focus', on); g.addEventListener('blur', off);
        g.addEventListener('click', () => pick(g));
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
          b.onclick = () => pick(svg.querySelector(`.mk-spot[data-id="${id}"]`));
          photoBox.appendChild(b);
        });
      }
      setMkView(mkView);
    }
    function next() {
      if (t >= tasks.length) { num.textContent = 'all found'; ask.textContent = 'You know your way around ' + cur.name + '.'; tasksDone = true; check(); return; }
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
    body.querySelectorAll('[data-m]').forEach((b) => b.onclick = () => {
      document.querySelectorAll('[data-m]').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
      show(b.dataset.m);
    });
    const rules = body.getElementById('mk-rules');
    M.RULES.forEach((item, i) => {
      const q = h(`<div class="q"><p>${i + 1}. ${esc(item.q)}</p><div class="row" role="group" aria-label="Question ${i + 1}">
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
    show(ids[0]);
    return body;
  }

  function renderPractice() {
    const lvl = state.level === '' ? null : Number(state.level);
    const pumpTip = lvl === null ? 'Choose your level on the home screen to see which pump activity fits you.'
      : lvl <= 1 ? 'Level ' + lvl + ': practice a primary infusion with simple IV fluids.'
      : lvl <= 3 ? 'Level ' + lvl + ': practice a primary infusion with a secondary infusion' + (lvl >= 2 ? ', and blood-infusion setup.' : '.')
      : 'Level 4: practice primary and secondary infusions and blood-infusion setup.';
    const TOOLS = [
      { id: 'pump', name: 'IV infusion pump', url: 'https://laurajobe.github.io/IV-INFUSION-PUMPS/', note: pumpTip },
      { id: 'chart', name: 'Meditech charting · ATU Simulation Hospital', url: 'https://laurajobe.github.io/ATU-Meditech-Simulation-Hospital/', note: 'Find your patient, review orders and document an assessment.' },
      { id: 'med', name: 'Medication machine', url: 'https://laurajobe.github.io/Medication-Machine/', note: 'Practice signing in and retrieving a medication.' },
    ];
    const body = h(`<p>Each tool opens in a new tab. When you have practiced with it, tick the box.</p><div class="tool-list" id="tools"></div>`);
    const list = body.getElementById('tools');
    TOOLS.forEach((t) => {
      const el = h(`<div class="panel tool"><div><h3>${esc(t.name)}</h3><p class="levels">${esc(t.note)}</p>
        <label class="check"><input type="checkbox" ${state.tools[t.id] ? 'checked' : ''}> I practiced with this tool</label></div>
        <a class="btn primary" href="${t.url}" target="_blank" rel="noopener">Open ${esc(t.name.split(' ·')[0])} ↗</a></div>`).firstElementChild;
      el.querySelector('input').onchange = (e) => {
        state.tools[t.id] = e.target.checked; save();
        if (TOOLS.every((x) => state.tools[x.id])) showComplete('practice');
      };
      list.append(el);
    });
    return body;
  }

  // ---- Stop 7: Ready check (10 questions from every stop; 8 to pass, set by the Simulation Technician) ----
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
  function readyPool() {
    const mc = (stop, q, right, wrong, why) => ({ stop, q, right, opts: shuffle([right, ...wrong]), why });
    const pool = {
      howsim: [
        mc('howsim', 'Someone is actually hurt or ill during a scenario. What do you say?', '“This is not a simulation.”', ['“Pause, please.”', '“Code blue.”', '“Time out.”'], 'Anyone can stop a scenario with that phrase. Call 911 for a life-threatening emergency.'),
        mc('howsim', 'Where does most of the learning in simulation happen?', 'In the debrief', ['In the prebrief', 'Before you arrive', 'In the hallway afterwards'], 'Right after the scenario, faculty lead a structured discussion of what happened, why, and what you would do next time.'),
        mc('howsim', 'What do you do with a used needle?', 'Drop it straight into a red sharps container without recapping', ['Recap it, then put it on the tray', 'Leave it on the bed for faculty', 'Put it in the trash can'], 'Real needles are used in sim. Never recap.'),
        mc('howsim', 'What happens to simulated medications after your scenario?', 'They stay in the CSLC: they are not for human use', ['You may take them home to practice', 'You give them to the next group', 'You throw them in the trash'], 'Simulated medications are labeled “for simulation use only – not for human use” and never leave the CSLC.'),
        mc('howsim', 'Who can view the recordings of your scenario?', 'Only DON faculty and CSLC staff', ['Any nursing student', 'Your clinical site', 'Anyone with the link'], 'Recordings are viewed only by DON faculty and CSLC staff and are kept about 14 days.'),
      ],
      map: [
        mc('map', 'Where do you retrieve simulated medications?', 'SimServe, in the hallway', ['Supply room 211-D', 'Control room 211-B', 'Debrief Room 212'], 'SimServe, the medication machine, is in the hallway.'),
        mc('map', 'You need a bag of IV fluids. Where do you get it?', 'The IV fluids tower next to SimServe', ['Supply room 211-D', 'The nutrition station', 'Control room 211-F'], 'The IV fluids tower in the hallway holds D5 ½ NS, 0.9% normal saline and lactated Ringer’s.'),
        mc('map', 'After the scenario, where do you go to debrief?', 'Debrief Room 212', ['Control room 211-B', 'Supply room 211-D', 'Stay in the simulation room'], 'Prebriefing and debriefing are held in Room 212.'),
        mc('map', 'Your patient asks for something to eat. Where do you go?', 'The nutrition station, outside control room 211-B', ['SimServe', 'Supply room 211-D', 'Debrief Room 212'], 'Simulated food is kept at the nutrition station in the hallway.'),
        mc('map', 'Can you go into supply room 211-D on your own?', 'Only if you are given permission', ['Yes, any time', 'Only during your scenario', 'Only after debrief'], 'Storage areas are open only to faculty, staff and course instructors unless you are given permission.'),
      ],
      carts: [
        mc('carts', 'You gathered supplies you did not use. What do you do with them?', 'Return them to where they belong on the cart', ['Take them home to practice', 'Leave them on the bed', 'Throw them away'], 'Returning unused practice supplies keeps the carts ready for the next group. You practiced this in the Supply carts stop.'),
        mc('carts', 'Which supply set is for Levels II–IV only?', 'Blood infusion', ['Peripheral IV start', 'Subcutaneous injection', 'IM injection'], 'Gathering for a blood infusion is practiced at Levels II–IV.'),
      ],
      practice: [
        mc('practice', 'Where do you practice documenting an assessment before sim?', 'Meditech charting · ATU Simulation Hospital', ['The infusion pump trainer', 'The medication machine trainer', 'The whiteboard'], 'In Meditech charting you find your patient, review orders and document an assessment.'),
        mc('practice', 'Where do you practice signing in and retrieving a medication?', 'The medication machine trainer', ['Meditech charting', 'The infusion pump trainer', 'The supply carts'], 'The medication machine trainer lets you practice signing in and retrieving a medication.'),
      ],
    };
    // Room questions come from the student's own room.
    const rooms = window.SIMREADY_ROOMS || {};
    const R = rooms[state.room] || rooms['211a'];
    const spots = R.spots.filter((s) => s.todo && !/door/i.test(s.id));
    const short = (s) => s.name.split(':')[0];
    pool.room = spots.map((s) => mc('room', `In ${R.name.split(' · ')[0]}, where do you do this? “${s.todo}”`, short(s), pickN(spots.filter((o) => o !== s && short(o) !== short(s)), 3).map(short), `That’s the ${lowerFirst(short(s))}.`));
    // Manikin questions come from the student's own manikin(s).
    const M = window.SIMREADY_MANIKINS;
    const ids = M.BY_ROOM[state.room] || ['simman'];
    pool.manikin = [];
    ids.forEach((k) => {
      const m = M.MANIKINS[k];
      M.TASKS.filter((t) => m.spots.includes(t.id)).forEach((t) => {
        const name = (id) => M.SPOTS[id].name;
        pool.manikin.push(mc('manikin', `${m.name}: ${t.ask}`, name(t.id), pickN(m.spots.filter((x) => !x.startsWith(t.id) && !t.id.startsWith(x)), 3).map(name), (m.notes && m.notes[t.id]) || M.SPOTS[t.id].info));
      });
    });
    M.RULES.forEach((r) => pool.manikin.push({ stop: 'manikin', q: `Okay or not okay? ${r.q}`, right: r.ok ? 'Okay' : 'Not okay', opts: ['Okay', 'Not okay'], why: r.why }));
    // 2 each from How sim, map, room and manikin; 1 each from carts and practice.
    const plan = { howsim: 2, map: 2, room: 2, carts: 1, manikin: 2, practice: 1 };
    return shuffle(Object.entries(plan).flatMap(([k, n]) => pickN(pool[k], n)));
  }
  function renderReady() {
    const left = STOPS.filter((s) => s.id !== 'ready' && !state.done[s.id]);
    if (left.length) {
      return h(`<div class="panel"><h2>Finish the other stops first</h2><p>The Ready check asks about every stop. You still have:</p>
        <ul>${left.map((s) => `<li><a href="#/${s.id}">${esc(s.title)}</a></li>`).join('')}</ul></div>`);
    }
    const body = h(`<div id="ready-area"></div>`);
    const area = body.getElementById('ready-area');
    const cert = (r) => {
      area.innerHTML = `<div class="panel cert" id="cert">
        <span class="stop-icon cert-icon" aria-hidden="true" style="-webkit-mask-image:url(img/icons/ready.svg);mask-image:url(img/icons/ready.svg)"></span>
        <p class="eyebrow">SimReady · ATU Clinical Simulation &amp; Learning Center</p>
        <h2>${esc(r.name)} is ready for simulation</h2>
        <dl class="cert-facts">
          <div><dt>Date</dt><dd>${esc(new Date(r.date + 'T12:00').toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' }))}</dd></div>
          <div><dt>Room</dt><dd>${esc(ROOMS[r.room] || 'Not chosen')}</dd></div>
          <div><dt>Ready check</dt><dd>${r.score} of ${READY_COUNT}</dd></div>
          <div><dt>Completion code</dt><dd class="cert-code">${esc(r.code)}</dd></div>
        </dl>
        <p class="cert-note">Screenshot or print this page and turn it in the way your instructor asks. Nothing is sent from SimReady.</p>
        <div class="row no-print"><button class="btn primary" type="button" id="print">Print</button><button class="btn" type="button" id="again">Take the check again</button><a class="btn" href="#/home">Back to your path</a></div></div>`;
      area.querySelector('#print').onclick = () => window.print();
      area.querySelector('#again').onclick = start;
    };
    const askName = (score) => {
      area.innerHTML = `<div class="panel"><h2>You passed: ${score} of ${READY_COUNT}</h2>
        <p>Type your name as it appears on your class roster. It shows on your completion page and stays in this browser.</p>
        <form id="name-form" class="row"><label class="grow">Your name<input id="ready-name" type="text" autocomplete="name" required maxlength="60"></label>
        <button class="btn primary" type="submit">Show my completion code</button></form></div>`;
      area.querySelector('#ready-name').focus();
      area.querySelector('#name-form').onsubmit = (e) => {
        e.preventDefault();
        const name = area.querySelector('#ready-name').value.trim().replace(/\s+/g, ' ');
        if (!name) return;
        const d = new Date(), date = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
        state.ready = { name, date, room: state.room, score, code: readyCode(name, date, state.room) };
        save(); markDone('ready'); updateProgress();
        cert(state.ready);
      };
    };
    function start() {
      const qs = readyPool(); let i = 0, score = 0;
      const show = () => {
        const it = qs[i];
        area.innerHTML = `<div class="panel">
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

  // ---- Staff code checker: open index.html?check=1 (not linked for students; nothing is saved or sent) ----
  function renderChecker() {
    const d = new Date(), today = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    const roomOpts = Object.entries(ROOMS).map(([k, v]) => `<option value="${k}">${v}</option>`).join('');
    const frag = h(`
      <div class="stop-head"><div><h1>Check a completion code</h1>
        <p>Staff only. Enter what is on the student’s completion page. Nothing here is saved or sent.</p></div></div>
      <form class="panel checker" id="checker" autocomplete="off">
        <label>Student name<input id="ck-name" type="text" required maxlength="60"></label>
        <label>Date on the page<input id="ck-date" type="date" value="${today}" required></label>
        <label>Room<select id="ck-room">${roomOpts}<option value="">Not chosen</option></select></label>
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

  // ---- Stops still being built ----
  function renderSoon(stop) {
    return h(`<div class="panel soon-art">
      <svg viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="52" fill="var(--room)"/><path d="M38 78l16-30 10 18 8-12 12 24z" fill="var(--accent-soft)" stroke="var(--accent)" stroke-width="3" stroke-linejoin="round"/><circle cx="80" cy="42" r="7" fill="var(--gold)"/></svg>
      <h2>Coming soon</h2>
      <p>This stop is being built. Continue with the other stops for now.</p>
      <a class="btn primary" href="#/home">Back to your path</a></div>`);
  }

  // ---- Router ----
  function route() {
    const id = (location.hash.replace(/^#\/?/, '') || 'home').split('/')[0];
    const stop = STOPS.find((s) => s.id === id);
    if (new URLSearchParams(location.search).has('check')) { view.replaceChildren(renderChecker()); document.title = 'Check a completion code · SimReady'; return; }
    openPanos.forEach((v) => { try { v.destroy(); } catch {} }); openPanos = [];
    view.replaceChildren(stop ? stopShell(stop, stop.render(stop)) : renderHome());
    document.title = (stop ? stop.title + ' · ' : '') + 'SimReady · CSLC';
    window.scrollTo(0, 0);
    (view.querySelector('h1') || view).setAttribute('tabindex', '-1');
    if (route.ran) (view.querySelector('h1') || view).focus();
    route.ran = true;
    updateProgress();
  }
  window.addEventListener('hashchange', route);
  route();
})();
