// SimServe Rx walkthrough (the hallway medication machine for the 211 suite). Rebuilt from the 3AM
// "Student Orientation" video and the written steps the Simulation Technician supplied (Dec 2026).
// The screens are redrawn to look like the cabinet's touchscreen (white screen, teal instruction bar with the
// round "i", menu tiles with green arrows, gray bottom bar with square buttons and the Discrepancy light, the
// orange key to log out). No 3AM logo image, text blocks or screenshots are copied.
// Practice patient: Taylor Morgan. Medications are simulated. Clinical content is a draft for faculty review.
(function () {
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const PT = { last: 'Morgan', first: 'Taylor', adm: '70214', id: '1000601', dob: '3/14/1968', age: '58.8', sex: 'F', ht: '65 in', wt: '159 lb', bed: '211-A\\1', allergy: 'Sulfa', reason: 'Community-acquired pneumonia; hypertension' };
  const PATIENTS = [
    { last: 'Avery', first: 'Jordan', adm: '70388', id: '1000612', room: '211-C', sex: 'M', age: '6.2' },
    { last: 'Morgan', first: 'Tyler', adm: '70452', id: '1000614', room: '211-E', sex: 'F', age: '35.4' },
    { last: 'Morgan', first: 'Taylor', adm: PT.adm, id: PT.id, room: '211-A', sex: 'F', age: PT.age },
  ];
  const ORDERS = [
    { id: 'apap', prn: true, icon: 'tab', drug: 'Acetaminophen TAB 325mg (Tylenol), Dose: 650mg', route: 'Oral', sched: 'PRN with minimum interval of 6 Hours, continuous, daily', note: '650 mg orally every 6 hours as needed for mild pain or fever' },
    { id: 'lis', prn: false, icon: 'tab', drug: 'Lisinopril TAB 10mg (Zestril), Dose: 10mg', route: 'Oral', sched: 'at 09:00, continuous, daily', note: '10 mg orally once daily. Hold if systolic BP is below 100.', due: '9:00 AM',
      take: 'Take <b>1 Tab(s) (10 mg)</b> of Lisinopril TAB 10mg (Zestril) from cell <b>#2</b> of the opened drawer', drawer: 'S4', cell: 2, qty: '1 Tab(s) (10 mg)', exp: '08/31/2027' },
    { id: 'met', prn: false, icon: 'tab', drug: 'Metformin TAB 500mg (Glucophage), Dose: 500mg', route: 'Oral', sched: 'at 08:00, 17:00, continuous, daily', note: '500 mg orally twice daily with meals', due: '5:00 PM', last: '8:02 AM' },
    { id: 'mor', prn: true, icon: 'vial', drug: 'Morphine 5mg/1ml VIAL, Dose: 2mg', route: 'Intravenous', sched: 'PRN with minimum interval of 4 Hours, continuous, daily', note: '2 mg IV every 4 hours as needed for severe pain (7-10)',
      take: 'Take a <b>partial dose: 0.4 ml (2 mg)</b> of Morphine 5mg/1ml VIAL from cell <b>#1</b>, then waste the rest', drawer: 'S1', cell: 1, qty: '0.4 ml (2 mg)', count: 9, exp: '04/30/2027', controlled: true },
    { id: 'edu', prn: true, icon: 'edu', drug: 'Instruction: Provide patient education', route: '', sched: 'PRN with minimum interval of 1 Hours, continuous, daily', note: 'Teach the patient about her new blood pressure medication' },
  ];
  const STEPS = ['Log in', 'Find your patient', 'Pick the order that’s due', 'Remove, scan and confirm', 'Controlled PRN: count back and waste', 'Check the Patient MAR', 'Return a refused medication', 'Log out'];
  const COUNT_STEPS = ['Inventory', 'Witness signs in', 'Count each cell', 'Discrepancy recorded', 'View discrepancies', 'Resolve with a witness', 'Log out'];
  const ICON = {
    tab: '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><g transform="rotate(35 12 12)"><rect x="3" y="8.5" width="18" height="7" rx="3.5" fill="#fff" stroke="#555"/><path d="M12 8.5h5.5a3.5 3.5 0 0 1 0 7H12z" fill="#2f9a3a"/></g></svg>',
    vial: '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><g transform="rotate(35 12 12)"><rect x="3" y="8.5" width="18" height="7" rx="3.5" fill="#fff" stroke="#555"/><path d="M12 8.5h5.5a3.5 3.5 0 0 1 0 7H12z" fill="#c62828"/></g></svg>',
    edu: '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><circle cx="9" cy="8" r="3.2" fill="#c98b5a"/><circle cx="15.5" cy="9" r="2.6" fill="#8a5a3a"/><path d="M3.5 19c.6-4 3-6 5.5-6s4.9 2 5.5 6z" fill="#3d6fb5"/><path d="M12 19c.5-3 2-4.6 3.5-4.6S19 16 19.5 19z" fill="#b5413d"/></svg>',
  };
  const pad = (x) => String(x).padStart(2, '0');
  const clock = () => { const d = new Date(); let h = d.getHours(); const ap = h >= 12 ? 'PM' : 'AM'; h = h % 12 || 12; return { date: `${d.getMonth() + 1}/${d.getDate()}/${d.getFullYear()}`, time: `${h}:${pad(d.getMinutes())} ${ap}`, hm: `${h}:${pad(d.getMinutes())} ${ap}` }; };

  function mount(root, opts) {
    opts = opts || {};
    const part = opts.part === 'count' ? 'count' : 'main';
    const LIST = part === 'count' ? COUNT_STEPS : STEPS;
    let step = 0, loggedIn = false, page = '', discLight = false;
    let canLogout = () => false;
    const given = {};
    root.innerHTML = `<div class="ssv">
        <div class="ssv-screen" tabindex="-1" role="region" aria-label="SimServe Rx touchscreen (practice)"></div>
        <div class="ssv-drawer-slot"></div>
        <p class="scx-coach ssv-coach" aria-live="polite"></p></div>`;
    const screen = root.querySelector('.ssv-screen');
    const drawerSlot = root.querySelector('.ssv-drawer-slot');
    const coach = root.querySelector('.ssv-coach');
    const say = (msg, kind) => { coach.className = 'scx-coach ssv-coach' + (kind ? ' ' + kind : ''); coach.innerHTML = msg; };
    const setStep = (n) => { if (n > step) { step = n; if (opts.onStep) opts.onStep(n); } };
    const keyHandler = () => (canLogout() ? finish() : say('Finish what you’re doing first. The key at the top right logs you out when you’re done.', 'bad'));

    // One screen: header (name, version, page, date/SimTime/User, key), teal bar, body, gray bottom bar with buttons.
    function draw({ bar, body, buttons = [], cls = '' }) {
      const c = clock();
      screen.innerHTML = `
        <div class="ssv-head">
          <div class="ssv-logo"><span class="ssv-sim">SIM</span><span class="ssv-serve">SERVE</span><span class="ssv-rx">R<small>x</small></span></div>
          <span class="ssv-ver">5.0.1 · practice</span>
          <span class="ssv-page">${esc(page)}</span>
          ${loggedIn ? `<span class="ssv-who">${c.date} ${c.time} SimTime: 08:00<br>User: Student</span><button type="button" class="ssv-key" aria-label="Log out (key)" title="Log out"><svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><circle cx="8" cy="15" r="4.5" fill="none" stroke="#fff" stroke-width="2.4"/><path d="M11.5 12 20 3.5M16.5 7l2.5 2.5M18.5 5l2 2" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/></svg></button>` : ''}
        </div>
        ${bar ? `<div class="ssv-bar"><span class="ssv-i" aria-hidden="true">i</span><span>${bar}</span></div>` : ''}
        <div class="ssv-body ${cls}">${body}</div>
        <div class="ssv-foot">
          <div class="ssv-tab"><span class="ssv-disc"><i class="${discLight ? 'on' : ''}" aria-hidden="true"></i>Discrepancy</span></div>
          <div class="ssv-btns">${buttons.map((b) => `<button type="button" class="ssv-sq${b.dim ? ' dim' : ''}" data-b="${esc(b.t)}">${esc(b.t)}</button>`).join('')}</div>
        </div>`;
      const k = screen.querySelector('.ssv-key');
      if (k) k.onclick = keyHandler;
      screen.focus({ preventScroll: true });
    }
    const on = (id, fn) => { const b = screen.querySelector(`[data-b="${id}"]`); if (b) b.onclick = fn; };
    const offAll = (ids, msg) => ids.forEach((id) => on(id, () => say(msg, 'bad')));
    const rowKeys = (el, fn) => { el.onclick = fn; el.onkeydown = (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); fn(); } }; };
    const ptBox = () => `<div class="ssv-pt">
        <div class="ssv-photo" aria-hidden="true"></div>
        <div><b>${esc(PT.last)}, ${esc(PT.first)}</b><br>ID#: ${PT.id}<br>Visit#: ${PT.adm}<br>Status: In Nursing Unit</div>
        <div>Gender: ${PT.sex}<br>Age: ${PT.age} Date of Birth: ${PT.dob}<br>Height: ${PT.ht} Weight: ${PT.wt}<br>Room\\Bed: ${PT.bed}</div>
        <div>Allergies:<br><b class="ssv-allergy">${esc(PT.allergy)}</b></div>
        <div class="ssv-reason">Reason for Admission:<br>${esc(PT.reason)}</div></div>`;
    const keypad = () => `<div class="ssv-pad" role="group" aria-label="Number keypad">${[1, 2, 3, 4, 5, 6, 7, 8, 9, 0].map((n) => `<button type="button" data-k="${n}">${n}</button>`).join('')}<button type="button" data-k="." disabled>.</button><button type="button" data-k="bk">Bksp</button></div>`;
    const wirePad = (getInput) => screen.querySelectorAll('[data-k]').forEach((b) => b.onclick = () => {
      const input = getInput();
      if (b.dataset.k === 'bk') input.value = input.value.slice(0, -1); else if (input.value.length < 3) input.value += b.dataset.k;
      input.focus();
    });
    const witness = (what, then, cancel) => {
      draw({ bar: 'Please enter user name and password to witness', body: `<p class="ssv-line">${esc(what)}</p>
        <form class="ssv-login" id="w"><label>User Name: <input id="wu" autocomplete="off"></label><label>Password: <input id="wp" type="password" autocomplete="off" value="practice"></label>
        <button class="ssv-check" type="submit"><span aria-hidden="true">✓</span> Login</button></form>`, buttons: [{ t: 'Cancel' }] });
      say('A <strong>second student</strong> signs in as the witness. For practice, type <strong>witness1</strong>. You can’t be your own witness.');
      on('Cancel', () => say('The witness has to sign in before you can go on.', 'bad'));
      screen.querySelector('#wu').focus();
      screen.querySelector('#w').onsubmit = (e) => {
        e.preventDefault();
        const u = screen.querySelector('#wu').value.trim().toLowerCase();
        if (!u) return say('Type the witness’s user name: <strong>witness1</strong>.', 'bad');
        if (u === 'student') return say('That’s you. A witness has to be a different person with their own login.', 'bad');
        if (u !== 'witness1') return say('For practice, the witness signs in as <strong>witness1</strong>.', 'bad');
        then();
      };
    };

    // ---------- Shared screens ----------
    function login(next) {
      loggedIn = false; page = '';
      draw({ cls: 'ssv-loginpage', body: `
        <div class="ssv-lp">
          <div class="ssv-box"><div class="ssv-boxh">Please enter your user name and password to login</div>
            <form class="ssv-login" id="f"><label>User Name: <input id="u" autocomplete="off" value="student"></label><label>Password: <input id="p" type="password" autocomplete="off" value="practice"></label>
            <div class="ssv-lbtns"><button class="ssv-check" type="submit"><span aria-hidden="true">✓</span> Login</button><button class="ssv-check" type="button" id="cp"><span aria-hidden="true">✓</span> Change Password</button></div></form></div>
          <div class="ssv-box"><div class="ssv-boxh ssv-th"><span>Notifications</span><span>Time</span></div><p class="ssv-note"><i class="ssv-dot" aria-hidden="true"></i>There are unresolved discrepancies</p></div>
        </div>
        <div class="ssv-box ssv-desc"><div class="ssv-boxh ssv-light">Description</div></div>` });
      say('In sim, use the login your faculty give you. For practice it’s filled in. Select <strong>Login</strong>.');
      screen.querySelector('#cp').onclick = () => say('Change Password is only for your first login or when faculty ask. Select <strong>Login</strong>.', 'bad');
      screen.querySelector('#f').onsubmit = (e) => { e.preventDefault(); loggedIn = true; if (part === 'main') setStep(1); next(); };
    }
    function menu(hint, pick) {
      page = '';
      const tiles = ['Remove medication', 'Waste \\ Return', 'Inventory', 'Patients MAR', 'Reset Patient', 'Settings'];
      draw({ cls: 'ssv-menupage', body: `<div class="ssv-box ssv-desc"><div class="ssv-boxh ssv-light">Description</div></div>
        <div class="ssv-tiles">${tiles.map((m) => `<button type="button" class="ssv-tile" data-m="${esc(m)}">${esc(m)}<span class="ssv-arrow" aria-hidden="true">➜</span></button>`).join('')}</div>` });
      say(hint);
      screen.querySelectorAll('[data-m]').forEach((b) => b.onclick = () => pick(b.dataset.m));
    }
    function patients(title, next) {
      page = title;
      draw({ bar: 'Select a patient', body: `<label class="ssv-search">Search <input id="q" autocomplete="off" placeholder="Part of the name or ID"></label>
        <div class="ssv-scroll"><table class="ssv-tbl"><thead><tr><th>Patient</th><th>Admission number</th><th>Patient ID</th><th>Room</th><th class="ssv-hide">Gender</th><th class="ssv-hide">Age</th></tr></thead><tbody id="rows"></tbody></table></div>`, buttons: [{ t: 'Back' }] });
      const q = screen.querySelector('#q'), rows = screen.querySelector('#rows');
      const fill = () => {
        const v = q.value.trim().toLowerCase();
        const hit = PATIENTS.filter((p) => !v || `${p.last} ${p.first}`.toLowerCase().includes(v) || `${p.first} ${p.last}`.toLowerCase().includes(v) || p.id.includes(v) || p.adm.includes(v));
        rows.innerHTML = hit.map((p) => `<tr tabindex="0" role="button" data-id="${p.id}"><td>${esc(p.last)} ${esc(p.first)}</td><td>${p.adm}</td><td>${p.id}</td><td>${p.room}</td><td class="ssv-hide">${p.sex}</td><td class="ssv-hide">${p.age}</td></tr>`).join('') || '<tr><td colspan="6">No match. Try part of the last name.</td></tr>';
        rows.querySelectorAll('[data-id]').forEach((tr) => rowKeys(tr, () => {
          if (tr.dataset.id === PT.id) return next();
          say(tr.dataset.id === '1000614' ? 'That’s <strong>Tyler</strong> Morgan in 211-E. Check the wristband: your patient is <strong>Taylor</strong> Morgan, DOB 3/14/1968.' : 'That’s a different patient. Check the wristband.', 'bad');
        }));
      };
      q.oninput = fill; fill(); q.focus();
      on('Back', () => say('Find your patient first.', 'bad'));
      say('Type part of your patient’s name or ID, then select her. Wristband: <strong>Morgan, Taylor</strong> · DOB 3/14/1968 · ID 1000601.');
    }
    function profile({ hint, pick, done }) {
      page = 'Remove medication';
      const rows = ORDERS.map((o) => `<tr class="${o.prn ? 'prn' : ''}" data-o="${o.id}" tabindex="0" role="button" aria-pressed="false">
          <td>${ICON[o.icon]}</td><td class="ssv-hide"></td>
          <td><span>${esc(o.drug)}</span>${o.route ? `<br>Route: ${esc(o.route)}` : ''}<br>Schedule: ${esc(o.sched)}<br>Comment: ${esc(o.note)}</td>
          <td>${esc(o.due || '')}</td><td>${given[o.id] ? given[o.id] : esc(o.last || '')}</td></tr>`).join('');
      draw({ bar: 'Select items to administer and press ‘Continue’', body: `${ptBox()}
        <div class="ssv-scroll"><table class="ssv-tbl ssv-orders"><thead><tr><th>Type</th><th class="ssv-hide">Stock</th><th>Description</th><th>Due at</th><th>Last Administration</th></tr></thead><tbody>${rows}</tbody></table></div>
        <div class="ssv-under"><span>Total: ${ORDERS.length} Item(s)</span><span class="ssv-arrows"><button type="button" aria-label="Scroll up">▲</button><button type="button" aria-label="Scroll down">▼</button></span></div>`,
      buttons: [{ t: 'Back' }, { t: 'Override' }, { t: 'Patient MAR' }, { t: done ? 'Done' : 'Continue' }] });
      const sc = screen.querySelector('.ssv-scroll');
      screen.querySelectorAll('.ssv-arrows button').forEach((b, i) => b.onclick = () => sc.scrollBy({ top: i ? 90 : -90 }));
      let sel = null;
      screen.querySelectorAll('[data-o]').forEach((tr) => rowKeys(tr, () => {
        screen.querySelectorAll('[data-o]').forEach((x) => { x.classList.remove('sel'); x.setAttribute('aria-pressed', 'false'); });
        tr.classList.add('sel'); tr.setAttribute('aria-pressed', 'true'); sel = tr.dataset.o;
      }));
      on('Continue', () => (sel ? pick(sel) : say('Select an order first so it turns <span class="ssv-yel">yellow</span>, then press <strong>Continue</strong>.', 'bad')));
      on('Override', () => say('Override is only for emergencies, when faculty tell you to. Don’t use it to get a medication.', 'bad'));
      on('Patient MAR', () => pick('MAR'));
      on('Back', () => say('Stay on this patient to finish.', 'bad'));
      on('Done', () => done && done());
      say(hint);
    }
    // The physical drawer below the touchscreen: up to 3 cells per drawer.
    function openDrawer(o, items, onCell) {
      drawerSlot.innerHTML = `<div class="ssv-cab"><div class="ssv-cabh">Drawer ${o.drawer} is open</div>
        <div class="ssv-cells">${items.map((it, i) => `<button type="button" class="ssv-cell" data-c="${i + 1}"><b>Cell #${i + 1}</b><span>${esc(it)}</span></button>`).join('')}</div></div>`;
      drawerSlot.querySelectorAll('.ssv-cell').forEach((c) => c.onclick = () => {
        if (!onCell) return say('Count the vials on the screen first.', 'bad');
        if (+c.dataset.c !== o.cell) return say(`That’s cell #${c.dataset.c}. The teal bar says <strong>cell #${o.cell}</strong>. Take only from the cell the screen names.`, 'bad');
        drawerSlot.querySelectorAll('.ssv-cell').forEach((x) => x.classList.toggle('open', x === c)); onCell();
      });
    }
    const closeDrawer = () => { drawerSlot.innerHTML = ''; };
    function removeScreen(o, waste, then) {
      page = 'Remove medication';
      let picked = false, scanned = false, wasted = !waste;
      const drawRemove = () => {
        draw({ bar: o.take, body: `
          <div class="ssv-fields"><label>Patient <input value="${PT.last} ${PT.first}" readonly></label><label class="sm">ID <input value="${PT.adm}" readonly></label><label class="sm">Room <input value="211-A" readonly></label>
          <label>Medication <input value="${esc(o.drug.split(',')[0])}" readonly></label><label>Earliest expiration date <input class="ssv-exp" value="${o.exp}" readonly></label></div>
          <div class="ssv-scroll"><table class="ssv-tbl"><thead><tr><th>Route</th><th>Medication Description</th><th>Quantity</th></tr></thead>
          <tbody><tr class="ssv-teal"><td>${esc(o.route)}</td><td>${esc(o.drug.split(',')[0])}<br><span class="ssv-red">Comment: ${esc(o.note)}</span></td><td>${esc(o.qty)}</td></tr></tbody></table></div>
          <ul class="ssv-scan"><li id="s1" class="${scanned ? 'ok' : ''}">Scan the barcode on the medication</li>${waste ? `<li class="${wasted ? 'ok' : ''}">Waste 0.6 ml (3 mg) with a witness</li>` : ''}</ul>`,
        buttons: [{ t: 'Recipes', dim: true }, { t: 'Print Labels', dim: true }, { t: 'Skip Medication', dim: true }, { t: 'Scan' }, { t: 'Waste' }, { t: 'Not Taken' }, { t: 'Confirm' }] });
        ['Recipes', 'Print Labels', 'Skip Medication'].forEach((b) => on(b, () => say('You won’t need that button for this dose.', 'bad')));
        on('Not Taken', () => say('<strong>Not Taken</strong> is for when you don’t remove the medication; you’d pick a reason. You’re taking it, so use the cell.', 'bad'));
        on('Scan', () => {
          if (!picked) return say('Take the medication from the drawer first.', 'bad');
          scanned = true; screen.querySelector('#s1').classList.add('ok');
          say(`Scanned: <strong>${esc(o.drug.split(',')[0])}</strong>. It matches.${wasted ? ' Press <strong>Confirm</strong>.' : ' Now press <strong>Waste</strong>.'}`, 'good');
        });
        on('Waste', () => {
          if (!waste) return say('This dose is a whole tablet. There’s nothing to waste.', 'bad');
          if (!picked) return say('Take the vial from the drawer first.', 'bad');
          if (wasted) return say('The waste is already recorded. Press <strong>Confirm</strong>.', 'good');
          witness('Morphine 5mg/1ml VIAL: waste 0.6 ml (3 mg)', () => {
            draw({ bar: 'Waste summary: the witness presses ‘Waste Now’', body: `<table class="ssv-tbl ssv-sum"><tbody>
              <tr><th>Medication</th><td>Morphine 5mg/1ml VIAL</td></tr><tr><th>Removed</th><td>1 VIAL (5 mg / 1 ml)</td></tr>
              <tr><th>Administered</th><td>0.4 ml (2 mg)</td></tr><tr><th>Waste</th><td>0.6 ml (3 mg)</td></tr><tr><th>Witness</th><td>witness1</td></tr></tbody></table>`,
            buttons: [{ t: 'Cancel' }, { t: 'Waste Now' }] });
            say('Your witness checks the amounts and presses <strong>Waste Now</strong> while watching you waste the 0.6 ml.');
            on('Cancel', () => say('The waste has to be witnessed and recorded.', 'bad'));
            on('Waste Now', () => {
              wasted = true; drawRemove();
              say(`Waste recorded. ${scanned ? 'Press <strong>Confirm</strong>.' : 'Now <strong>scan</strong> the vial, then press <strong>Confirm</strong>.'}`, 'good');
            });
          });
        });
        on('Confirm', () => {
          if (!picked) return say('Take the medication from the drawer first.', 'bad');
          if (!wasted) return say('Waste the extra 0.6 ml with a witness before you confirm.', 'bad');
          if (!scanned) return say('Without a scan, the machine asks you to pick which barcoded medication you removed. <strong>Scan</strong> it first.', 'bad');
          closeDrawer(); then();
        });
      };
      drawRemove();
      say('The drawer opened below. Read the teal bar: it tells you <strong>how many</strong> and <strong>which cell</strong>. Read the comment in <span class="ssv-red">red</span>, then take from that cell.');
      openDrawer(o, o.id === 'lis' ? ['Metformin TAB 500mg', 'Lisinopril TAB 10mg', 'Docusate CAP 100mg'] : ['Morphine 5mg/1ml VIAL', 'Hydromorphone 2mg/1ml VIAL', '(empty)'], () => {
        picked = true;
        say(waste ? 'Vial in hand. You need 0.4 ml (2 mg). Press <strong>Waste</strong> to waste the other 0.6 ml (3 mg) with a witness.' : 'Tablet in hand. Now press <strong>Scan</strong> for its barcode, then <strong>Confirm</strong>.', 'good');
      });
    }
    function countScreen({ bar, item, have, right, wrong, idx }) {
      const unit = item.includes('VIAL') ? 'Vial(s)' : 'Tab(s)';
      draw({ bar, body: `<div class="ssv-count">
          <div class="ssv-countl"><p>${esc(item)}${idx ? ` <small>(${idx})</small>` : ''}</p>
            <label>Counted quantity:<br><input id="n" class="ssv-yelbox" inputmode="numeric" autocomplete="off" maxlength="3"> <small>${unit}</small></label>
            <div class="ssv-vials" role="img" aria-label="${have} ${unit} in the cell">${Array.from({ length: have }, () => `<i class="${item.includes('VIAL') ? 'v' : 't'}" aria-hidden="true"></i>`).join('')}</div></div>
          ${keypad()}</div>`, buttons: [{ t: 'Reopen' }, { t: 'Continue' }] });
      const n = screen.querySelector('#n'); wirePad(() => n); n.focus();
      on('Reopen', () => say('Reopen opens the drawer again if it closed before you finished counting.'));
      on('Continue', () => {
        if (!n.value.trim()) return say('Count what’s in the cell and enter the number.', 'bad');
        if (+n.value !== have) return wrong(+n.value);
        right();
      });
    }

    // ---------- Main walkthrough ----------
    function runMain() {
      const scheduled = () => profile({ hint: 'Routine orders are black, PRN orders <span class="ssv-grn">green</span>. Select the <strong>routine</strong> order that’s due now so it turns <span class="ssv-yel">yellow</span>, then press <strong>Continue</strong>.',
        pick: (id) => {
          if (id === 'MAR') return say('Give the dose that’s due first, then check the MAR.', 'bad');
          if (id === 'met') return say('Metformin was given at 8:02 AM and isn’t due again until <strong>5:00 PM</strong>. Check the Due at column.', 'bad');
          if (id !== 'lis') return say('That’s a <span class="ssv-grn">PRN</span> order. Give the routine medication that’s due first.', 'bad');
          setStep(3); removeScreen(ORDERS[1], false, () => { given.lis = clock().hm; setStep(4); prn(); });
        } });
      const prn = () => profile({ hint: 'Taylor now rates her pain 8 of 10. Select the <span class="ssv-grn">PRN</span> order for <strong>severe pain</strong>, then <strong>Continue</strong>.',
        pick: (id) => {
          if (id === 'MAR') return say('Give the PRN first, then check the MAR.', 'bad');
          if (id === 'apap') return say('Acetaminophen is for <strong>mild</strong> pain or fever. Her pain is 8 of 10.', 'bad');
          if (id !== 'mor') return say('Choose the PRN order for severe pain.', 'bad');
          const o = ORDERS[3];
          countScreen({ bar: 'Controlled drug: count the Morphine 5mg/1ml VIAL in cell #1 and enter the count', item: 'Morphine 5mg/1ml VIAL', have: o.count,
            wrong: (v) => say(`${v} doesn’t match what’s in the cell. A wrong count creates a <strong>discrepancy</strong>. Count each vial once and try again.`, 'bad'),
            right: () => {
              draw({ bar: 'Count confirmed', body: `<p class="ssv-line">The count of <b>${o.count}</b> is correct.</p>`, buttons: [{ t: 'Back' }, { t: 'Continue' }] });
              say('The machine confirms the count. Press <strong>Continue</strong>.', 'good');
              on('Back', () => say('The count is right. Press <strong>Continue</strong>.'));
              on('Continue', () => removeScreen(o, true, () => { given.mor = clock().hm; setStep(5); afterMeds(); }));
            } });
          openDrawer(o, ['Morphine 5mg/1ml VIAL', 'Hydromorphone 2mg/1ml VIAL', '(empty)'], null);
          say('This is a <strong>controlled drug</strong>, so you <strong>count back</strong> what’s in the cell before you take one. Count the vials and enter the number with the keypad.');
        } });
      const afterMeds = () => profile({ hint: 'Back on the profile, Last Administration shows the times you gave. Press <strong>Patient MAR</strong> for the full record.',
        pick: (id) => (id === 'MAR' ? mar() : say('You’ve given both medications. Press <strong>Patient MAR</strong>.', 'bad')), done: () => say('Check the <strong>Patient MAR</strong> first.', 'bad') });
      const mar = () => {
        page = 'Patients MAR';
        const hours = ['7:00 AM', '8:00 AM', '9:00 AM', '10:00 AM', '11:00 AM', '12:00 PM'];
        const col = Math.min(5, Math.max(0, new Date().getHours() - 7));
        const cell = (o, i) => {
          if (o.id === 'met' && i === 1) return '<b class="ssv-ok">✓</b><small>8:02 AM</small>';
          if (given[o.id] && i === (o.id === 'lis' ? 2 : col)) return `<b class="ssv-ok">✓</b><small>${given[o.id]}</small>`;
          return '';
        };
        draw({ bar: 'Patient MAR', body: `${ptBox()}
          <div class="ssv-scroll"><table class="ssv-tbl ssv-mar"><thead><tr><th>Type</th><th>Description</th>${hours.map((x) => `<th>${x}</th>`).join('')}</tr></thead><tbody>
          ${ORDERS.filter((o) => o.id !== 'edu').map((o) => `<tr class="${o.prn ? 'prn' : ''}"><td>${ICON[o.icon]}</td><td>${esc(o.drug)}</td>${hours.map((_, i) => `<td>${cell(o, i)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>
          <p class="ssv-legend"><span><b class="ssv-ok">✓</b> Administered</span><span><span class="ssv-due">○</span> Due</span><span><b class="ssv-x">✕</b> Overdue</span></p>`,
        buttons: [{ t: 'All Scheduled', dim: true }, { t: 'PRN', dim: true }, { t: 'Due Now', dim: true }, { t: 'Override', dim: true }, { t: 'Back' }] });
        say('Check marks show what you gave: lisinopril and morphine. Press <strong>Back</strong>.');
        offAll(['All Scheduled', 'PRN', 'Due Now', 'Override'], 'You’re only checking the MAR. Press <strong>Back</strong>.');
        on('Back', () => profile({ hint: 'Press <strong>Done</strong> to go back to the main menu.', pick: () => say('Press <strong>Done</strong>.', 'bad'), done: () => { setStep(6); ret(); } }));
      };
      const ret = () => menu('Taylor refused the metformin tablet another nurse removed earlier. It’s unopened. Select <strong>Waste \\ Return</strong>.', (m) => {
        if (m !== 'Waste \\ Return') return say('Use <strong>Waste \\ Return</strong> for a medication that won’t be given.', 'bad');
        patients('Waste \\ Return', () => {
          page = 'Waste \\ Return';
          draw({ bar: 'Select transaction/item to be wasted or returned', body: `
            <div class="ssv-fields"><label>Patient <input value="${PT.last} ${PT.first}" readonly></label><label class="sm">ID <input value="${PT.adm}" readonly></label><label class="sm">Room <input value="211-A" readonly></label></div>
            <div class="ssv-scroll"><table class="ssv-tbl"><thead><tr><th>Route</th><th>Medication Description</th><th>Quantity</th></tr></thead><tbody>
              <tr tabindex="0" role="button" data-t="lis"><td>Oral</td><td>Lisinopril TAB 10mg (Zestril)<br><span class="ssv-red">Comment: 10 mg orally once daily</span><br><span class="ssv-grn">Administered update at ${given.lis || ''}</span></td><td>1 Tab(s) (10 mg)</td></tr>
              <tr tabindex="0" role="button" data-t="met"><td>Oral</td><td>Metformin TAB 500mg (Glucophage)<br><span class="ssv-red">Comment: 500 mg orally twice daily with meals</span><br><span class="ssv-grn">Removed at 8:02 AM</span></td><td>1 Tab(s) (500 mg)</td></tr></tbody></table></div>`,
          buttons: [{ t: 'Find Item', dim: true }, { t: 'Cancel' }, { t: 'Patients list' }] });
          say('Select the <strong>metformin</strong> tablet she refused.');
          offAll(['Find Item', 'Cancel', 'Patients list'], 'Select the metformin row.');
          screen.querySelectorAll('[data-t]').forEach((tr) => rowKeys(tr, () => (tr.dataset.t !== 'met' ? say('She took her lisinopril. The refused tablet is the <strong>metformin</strong>.', 'bad') : qty())));
        });
      });
      const qty = () => {
        draw({ bar: 'Enter the waste or return quantity and press ‘Continue’', body: `<p class="ssv-line">Metformin TAB 500mg (Glucophage) · removed 1 Tab(s)</p>
          <div class="ssv-count"><div class="ssv-wr"><label>Waste quantity <input id="wq" inputmode="numeric" value="0" maxlength="2"></label><label>Return quantity <input id="rq" inputmode="numeric" value="0" maxlength="2"></label></div>${keypad()}</div>`,
        buttons: [{ t: 'Cancel' }, { t: 'Continue' }] });
        let target = screen.querySelector('#rq');
        screen.querySelectorAll('#wq,#rq').forEach((i) => { i.onfocus = i.onpointerdown = () => { target = i; if (i.value === '0') i.value = ''; }; });
        wirePad(() => target);
        say('The top line is <strong>waste</strong>, the bottom line is <strong>return</strong>. An unopened tablet isn’t wasted: enter it as a return, then <strong>Continue</strong>.');
        on('Cancel', () => say('Finish the return.', 'bad'));
        on('Continue', () => {
          const wq = +screen.querySelector('#wq').value || 0, rq = +screen.querySelector('#rq').value || 0;
          if (wq > 0) return say('Don’t waste an unopened tablet. Set waste to 0 and return it.', 'bad');
          if (rq !== 1) return say('You have <strong>1</strong> unopened tablet to return.', 'bad');
          draw({ bar: 'Place the medication in the return bin and press ‘Continue’', body: `<div class="ssv-bin"><div class="ssv-binbox" aria-hidden="true">RETURN</div><p>Put the unopened metformin tablet in the <b>return bin</b>, not back in the drawer.</p></div>`, buttons: [{ t: 'Continue' }] });
          say('Return it to the return bin, then press <strong>Continue</strong>.');
          on('Continue', () => { setStep(7); canLogout = () => true; menu('All done. Log out with the <strong>key</strong> at the top right of the screen.', () => say('You’re finished. Use the <strong>key</strong> at the top right to log out.', 'bad')); });
        });
      };
      login(() => menu('Select <strong>Remove medication</strong> to get medications.', (m) => (m === 'Remove medication' ? patients('Remove medication', () => { setStep(2); scheduled(); }) : say('To get medications, select <strong>Remove medication</strong>.', 'bad'))));
    }

    // ---------- Optional: controlled drug shift count and resolving a discrepancy ----------
    function runCount() {
      const CELLS = [{ c: 'S1 · cell #1', d: 'Morphine 5mg/1ml VIAL', exp: 8, have: 8 }, { c: 'S2 · cell #1', d: 'Oxycodone TAB 5mg', exp: 12, have: 11 }, { c: 'S5 · cell #1', d: 'Lorazepam 2mg/1ml VIAL', exp: 6, have: 6 }];
      let found = null;
      const inv = (hint, pick) => {
        page = 'Inventory';
        draw({ cls: 'ssv-menupage', body: `<div class="ssv-box ssv-desc"><div class="ssv-boxh ssv-light">Description</div></div>
          <div class="ssv-tiles">${['Entire Controlled Drugs Inventory', 'View Discrepancies', 'Refill Cabinet', 'Last Accessed'].map((m) => `<button type="button" class="ssv-tile" data-m="${m}">${m}<span class="ssv-arrow" aria-hidden="true">➜</span></button>`).join('')}</div>`, buttons: [{ t: 'Back' }] });
        say(hint); on('Back', () => say('Stay in Inventory for this practice.', 'bad'));
        screen.querySelectorAll('[data-m]').forEach((b) => b.onclick = () => pick(b.dataset.m));
      };
      const countCell = (i) => {
        const x = CELLS[i];
        countScreen({ bar: `Count ${esc(x.d)} in ${x.c} and enter the count`, item: x.d, have: x.have, idx: `${i + 1} of ${CELLS.length}`,
          wrong: () => say('Count again. Enter what is actually in the cell, not what you think should be there.', 'bad'),
          right: () => {
            if (x.have === x.exp) return next(i);
            found = x; discLight = true; setStep(3);
            draw({ bar: 'Discrepancy recorded', body: `<p class="ssv-line">The count of <b>${x.have}</b> does not match the expected <b>${x.exp}</b>. A discrepancy has been recorded.</p>`, buttons: [{ t: 'Continue' }] });
            say('Your count was right: the cell is short by 1. The machine records a discrepancy, and the Discrepancy light at the bottom turns on.', 'good');
            on('Continue', () => next(i));
          } });
      };
      const next = (i) => {
        if (i + 1 < CELLS.length) return countCell(i + 1);
        draw({ bar: 'All controlled drug cells counted', body: '<p class="ssv-line">Count complete.</p>', buttons: [{ t: 'Continue' }, { t: 'End count' }] });
        say('Press <strong>End count</strong> to go back to Inventory.');
        on('Continue', () => say('Press <strong>End count</strong>.', 'bad'));
        on('End count', () => inv('Now resolve the discrepancy. Select <strong>View Discrepancies</strong>.', (m) => (m === 'View Discrepancies' ? viewDisc() : say('Select <strong>View Discrepancies</strong>.', 'bad'))));
      };
      const viewDisc = () => {
        setStep(4);
        draw({ bar: 'Discrepancies discovered during the past 12 hours', body: `<div class="ssv-scroll"><table class="ssv-tbl"><thead><tr><th>Item name</th><th>Location</th><th>Expected</th><th>Counted</th><th>Off by</th></tr></thead><tbody>
            <tr tabindex="0" role="button" data-d="1"><td>${esc(found.d)}</td><td>${found.c}</td><td>${found.exp}</td><td>${found.have}</td><td>-${found.exp - found.have}</td></tr></tbody></table></div>
            <p class="ssv-line"><small>Older than 12 hours? Use the magnifying glass and change “Discovered During”.</small></p>`, buttons: [{ t: 'Back' }, { t: 'Details' }] });
        say('Highlight the item, then press <strong>Details</strong>.');
        let sel = false; const row = screen.querySelector('[data-d]');
        rowKeys(row, () => { row.classList.add('sel'); sel = true; });
        on('Back', () => say('Resolve the discrepancy first.', 'bad'));
        on('Details', () => {
          if (!sel) return say('Highlight the item first so it turns <span class="ssv-yel">yellow</span>.', 'bad');
          draw({ bar: 'Discrepancy details', body: `<table class="ssv-tbl ssv-sum"><tbody><tr><th>Item</th><td>${esc(found.d)}</td></tr><tr><th>Location</th><td>${found.c}</td></tr><tr><th>Expected count</th><td>${found.exp}</td></tr><tr><th>Count entered</th><td>${found.have}</td></tr><tr><th>Off by</th><td>-1</td></tr></tbody></table>
            <label class="ssv-search">Discrepancy reason <select id="r"><option value="">Choose…</option><option>Miscount at a previous removal</option><option>Removed without documenting</option><option>Unable to determine: reported to faculty</option></select></label>`,
          buttons: [{ t: 'Cancel' }, { t: 'Resolve' }] });
          say('In sim, tell your faculty about any discrepancy. Choose the reason they give you, then press <strong>Resolve</strong>. A witness signs in to resolve it.');
          on('Cancel', () => say('Choose a reason and resolve it.', 'bad'));
          on('Resolve', () => {
            if (!screen.querySelector('#r').value) return say('Choose a reason first.', 'bad');
            witness('Resolve the discrepancy: ' + found.d, () => {
              discLight = false; setStep(6); canLogout = () => true;
              draw({ bar: 'Discrepancy resolved', body: '<p class="ssv-line">✓ Resolved with a witness.</p>', buttons: [{ t: 'Done' }] });
              say('Done. The Discrepancy light is off. Now log out with the <strong>key</strong> at the top right.', 'good');
              on('Done', () => say('Use the <strong>key</strong> at the top right to log out.'));
            });
          });
        });
      };
      login(() => menu('For a shift count, select <strong>Inventory</strong>.', (m) => {
        if (m !== 'Inventory') return say('Counts are under <strong>Inventory</strong>.', 'bad');
        inv('Select <strong>Entire Controlled Drugs Inventory</strong> to count every controlled drug, like a shift count.', (x) => {
          if (x !== 'Entire Controlled Drugs Inventory') return say('Select <strong>Entire Controlled Drugs Inventory</strong>.', 'bad');
          setStep(1); witness('Controlled drug count: a witness with the same access must sign in', () => { setStep(2); countCell(0); });
        });
      }));
    }

    function finish() {
      setStep(LIST.length); loggedIn = false; page = ''; closeDrawer();
      draw({ body: `<div class="ssv-donebox"><h3>✓ ${part === 'count' ? 'Shift count practice complete' : 'SimServe Rx walkthrough complete'}</h3>
        <p>${part === 'count' ? 'You counted with a witness, recorded a discrepancy, resolved it with a witness and logged out.' : 'You found the right patient, gave a routine dose, counted back and wasted a controlled dose with a witness, checked the MAR, returned a refused tablet and logged out.'}</p>
        <button type="button" class="btn" id="again">Practice again</button></div>` });
      say('Well done. Never walk away while logged in: the next person could remove medications under your name.', 'good');
      screen.querySelector('#again').onclick = () => mount(root, opts);
      if (opts.onDone) opts.onDone();
    }

    if (part === 'count') runCount(); else runMain();
  }
  window.SimServe = { mount, STEPS, COUNT_STEPS };
})();
