// SimServe Rx walkthrough (the hallway medication machine for the 211 suite). Rebuilt from the 3AM
// "Student Orientation" video and the written steps the Simulation Technician supplied (Dec 2026):
// log in, Remove Medication, find the patient, pick the order, take it from the right cell, scan and confirm,
// count back and waste a partial controlled dose with a witness, check the Patient MAR, return a refused
// medication, and log out with the key. An optional part covers the controlled drug shift count and resolving
// a discrepancy. Screens are drawn by SimReady in its own design (no 3AM logo, text or screenshots).
// Practice patient: Taylor Morgan. Medications are simulated. Clinical content is a draft for faculty review.
(function () {
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const PT = { name: 'Morgan, Taylor', id: 'ORIENT-001', dob: '03/14/1968', sex: 'F', wt: '72 kg', allergy: 'Sulfa', room: '211-A' };
  const DECOY = { name: 'Morgan, Tyler', id: 'ORIENT-014', dob: '08/02/1991', room: '211-E' };
  const OTHERS = [{ name: 'Avery, Jordan', id: 'ORIENT-022', dob: '11/30/1966', room: '211-C' }];
  const ORDERS = [
    { id: 'lis', prn: false, drug: 'Lisinopril 10 mg tablet', sig: '10 mg PO daily', next: 'Due now (0900)', due: true, drawer: 'S4', cell: 2, qty: 1, note: 'Hold if systolic BP is below 100. Check BP before giving.' },
    { id: 'met', prn: false, drug: 'Metformin 500 mg tablet', sig: '500 mg PO twice daily with meals', next: '1700', due: false },
    { id: 'apap', prn: true, drug: 'Acetaminophen 325 mg tablet', sig: '650 mg PO every 6 hours PRN mild pain or fever', next: 'Available' },
    { id: 'mor', prn: true, drug: 'Morphine 5 mg/1 mL vial', sig: '2 mg IV every 4 hours PRN severe pain (7–10)', next: 'Available', drawer: 'S1', cell: 1, count: 9, controlled: true, note: 'Dose is 2 mg. Waste the remaining 3 mg (0.6 mL) with a witness.' },
  ];
  const STEPS = ['Log in', 'Find your patient', 'Pick the order that’s due', 'Remove, scan and confirm', 'Controlled PRN: count back and waste', 'Check the Patient MAR', 'Return a refused medication', 'Log out'];
  const COUNT_STEPS = ['Inventory', 'Witness signs in', 'Count each cell', 'Discrepancy recorded', 'View discrepancies', 'Resolve with a witness', 'Log out'];

  function mount(root, opts) {
    opts = opts || {};
    const part = opts.part === 'count' ? 'count' : 'main';
    const LIST = part === 'count' ? COUNT_STEPS : STEPS;
    let step = 0;
    const given = {};
    root.innerHTML = `
      <div class="scx ssx">
        <ol class="scx-steps" aria-label="SimServe Rx steps">${LIST.map((s, i) => `<li data-i="${i}"><span>${i + 1}</span> ${esc(s)}</li>`).join('')}</ol>
        <div class="scx-device">
          <div class="scx-screen ssx-screen" tabindex="-1"></div>
          <p class="scx-coach" aria-live="polite"></p>
        </div>
      </div>`;
    const screen = root.querySelector('.ssx-screen');
    const coach = root.querySelector('.scx-coach');
    const say = (msg, kind) => { coach.className = 'scx-coach' + (kind ? ' ' + kind : ''); coach.innerHTML = msg; };
    const marks = () => root.querySelectorAll('.scx-steps li').forEach((li, i) => {
      li.className = i < step ? 'done' : i === step ? 'now' : '';
      if (i === step) li.setAttribute('aria-current', 'step'); else li.removeAttribute('aria-current');
    });
    const setStep = (n) => { if (n > step) { step = n; if (opts.onStep) opts.onStep(n); marks(); } };
    const focus = () => screen.focus({ preventScroll: true });
    // Every screen: the teal instruction bar, and the key (log out) at the top right once logged in.
    const frame = (bar, body, key) => {
      screen.innerHTML = `<div class="ssx-bar"><span>${bar}</span>${key ? '<button class="ssx-key" type="button" aria-label="Log out (key)" title="Log out">🔑</button>' : ''}</div><div class="ssx-body">${body}</div>`;
      const k = screen.querySelector('.ssx-key');
      if (k) k.onclick = () => (key === 'logout' ? finish() : say('Finish what you’re doing first. The key at the top right logs you out when you’re done.', 'bad'));
      focus();
    };
    const banner = () => `<div class="ssx-pt"><strong>${esc(PT.name)}</strong><span>ID ${PT.id}</span><span>DOB ${PT.dob}</span><span>Sex ${PT.sex}</span><span>Weight ${PT.wt}</span><span class="ssx-allergy">Allergies: ${esc(PT.allergy)}</span><span>Room ${PT.room}</span></div>`;
    const witness = (why, then) => {
      frame('Witness sign in', `<form class="ssx-card" id="w"><p>${why}</p>
        <label>Witness user name <input id="wu" autocomplete="off" value=""></label>
        <label>Password <input id="wp" type="password" autocomplete="off" value="practice"></label>
        <button class="scx-btn" type="submit">Log in</button></form>`, true);
      say('A <strong>second student</strong> signs in as the witness. For practice, type <strong>witness1</strong>. You can’t be your own witness.');
      screen.querySelector('#wu').focus();
      screen.querySelector('#w').onsubmit = (e) => {
        e.preventDefault();
        const u = screen.querySelector('#wu').value.trim().toLowerCase();
        if (!u) return say('Type the witness’s user name: <strong>witness1</strong>.', 'bad');
        if (u === 'student1') return say('That’s you. A witness has to be a different person with their own login.', 'bad');
        if (u !== 'witness1') return say('For practice, the witness signs in as <strong>witness1</strong>.', 'bad');
        then();
      };
    };

    // ---------- Main walkthrough ----------
    function login(next) {
      screen.className = 'scx-screen ssx-screen';
      frame('Please enter your user name and password to log in', `<form class="ssx-card" id="f">
        <p class="ssx-brand">SimServe Rx</p>
        <label>User name <input id="u" autocomplete="off" value="student1"></label>
        <label>Password <input id="p" type="password" autocomplete="off" value="practice"></label>
        <button class="scx-btn" type="submit">Log in</button></form>`);
      say('In sim, use the login your faculty give you. For practice it’s filled in. Select <strong>Log in</strong>.');
      screen.querySelector('#f').onsubmit = (e) => { e.preventDefault(); if (part === 'main') setStep(1); next(); };
    }
    function menu(hint, pick) {
      frame('Main menu', `<div class="ssx-menu">${['Remove Medication', 'Waste / Return', 'Inventory', 'Patient MAR', 'Reports'].map((m) => `<button class="ssx-tile" type="button" data-m="${m}">${m}</button>`).join('')}</div>`, part === 'main' && step >= 7 ? 'logout' : true);
      say(hint);
      screen.querySelectorAll('[data-m]').forEach((b) => b.onclick = () => pick(b.dataset.m));
    }
    function search(title, next) {
      frame(title, `<label class="scx-field">Search by part of the name or ID <input id="q" autocomplete="off" placeholder="e.g. Morg"></label>
        <div class="scx-list" id="res"></div>`, true);
      const q = screen.querySelector('#q'), res = screen.querySelector('#res');
      q.focus();
      say(`Type part of your patient’s name or ID. Your patient’s wristband: <strong>${esc(PT.name)}</strong>, DOB ${PT.dob}, ID ${PT.id}.`);
      const all = [DECOY, PT, ...OTHERS];
      q.oninput = () => {
        const v = q.value.trim().toLowerCase();
        const hit = v.length < 2 ? [] : all.filter((p) => p.name.toLowerCase().includes(v) || p.id.toLowerCase().includes(v));
        res.innerHTML = hit.map((p) => `<button class="scx-row" type="button" data-id="${p.id}"><strong>${esc(p.name)}</strong> – ${p.id}<br><small>DOB ${p.dob} · Room ${p.room}</small></button>`).join('') || (v.length >= 2 ? '<p class="scx-hint">No match. Try part of the last name.</p>' : '');
        res.querySelectorAll('[data-id]').forEach((b) => b.onclick = () => {
          if (b.dataset.id === PT.id) next();
          else say(b.dataset.id === DECOY.id ? 'That’s <strong>Tyler</strong> Morgan, born 1991. The name and date of birth don’t match the wristband.' : 'That’s a different patient. Check the wristband.', 'bad');
        });
      };
    }
    function profile(task, onPick) {
      const rows = ORDERS.map((o) => `<tr class="${o.prn ? 'prn' : ''}${given[o.id] ? ' gave' : ''}" data-o="${o.id}" tabindex="0" role="button" aria-pressed="false">
        <td>${esc(o.drug)}<br><small>${esc(o.sig)}</small></td><td>${o.prn ? 'PRN' : 'Routine'}</td><td>${given[o.id] ? 'Given ' + given[o.id] : esc(o.next)}</td></tr>`).join('');
      frame('Select items to administer and press Continue', `${banner()}
        <table class="ssx-orders"><thead><tr><th>Order</th><th>Type</th><th>Next dose due</th></tr></thead><tbody>${rows}</tbody></table>
        <div class="ssx-foot"><span class="ssx-key-note"><b class="ssx-green">Green</b> = PRN · Black = routine</span><button class="scx-btn" id="mar" type="button">Patient MAR</button><button class="scx-btn" id="cont" type="button" disabled>Continue</button></div>`, true);
      let sel = null;
      screen.querySelectorAll('[data-o]').forEach((tr) => {
        const pick = () => {
          screen.querySelectorAll('[data-o]').forEach((x) => { x.classList.remove('sel'); x.setAttribute('aria-pressed', 'false'); });
          tr.classList.add('sel'); tr.setAttribute('aria-pressed', 'true'); sel = tr.dataset.o;
          screen.querySelector('#cont').disabled = false;
        };
        tr.onclick = pick; tr.onkeydown = (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(); } };
      });
      screen.querySelector('#cont').onclick = () => onPick(sel);
      screen.querySelector('#mar').onclick = () => onPick('MAR');
      say(task);
    }
    function drawerScreen(o, after) {
      // A drawer holds up to 3 items, one per cell.
      const items = o.id === 'lis' ? ['Metformin 500 mg', 'Lisinopril 10 mg', 'Docusate 100 mg'] : ['Morphine 5 mg/1 mL', 'Empty', 'Empty'];
      frame(`Remove ${o.qty || 1} from Drawer ${o.drawer}, cell ${o.cell}`, `${banner()}
        <div class="ssx-orderbox"><strong>${esc(o.drug)}</strong> · ${esc(o.sig)}${o.note ? `<p class="ssx-red">${esc(o.note)}</p>` : ''}</div>
        <div class="ssx-drawer" role="group" aria-label="Drawer ${o.drawer}">${items.map((it, i) => `<button type="button" class="ssx-cell" data-c="${i + 1}"><b>Cell ${i + 1}</b><span>${esc(it)}</span></button>`).join('')}</div>`, true);
      say(`The drawer is open. The top bar says <strong>Drawer ${o.drawer}, cell ${o.cell}</strong>. Read the order and any comment in <span class="ssx-red">red</span>, then take from that cell.`);
      screen.querySelectorAll('.ssx-cell').forEach((c) => c.onclick = () => {
        if (+c.dataset.c !== o.cell) return say(`That’s cell ${c.dataset.c}. The top bar says <strong>cell ${o.cell}</strong>. Take only from the cell the screen names.`, 'bad');
        c.classList.add('open'); after();
      });
    }
    function confirmScreen(o, then) {
      frame('Scan the medication, then press Confirm', `${banner()}
        <div class="ssx-orderbox"><strong>${esc(o.drug)}</strong> · ${esc(o.sig)}</div>
        <ul class="scx-scan"><li id="s1">Scan the barcode on the medication</li></ul>
        <div class="ssx-foot"><button class="scx-btn ghost" id="nt" type="button">Not Taken</button><button class="scx-btn" id="scan" type="button">Scan barcode</button><button class="scx-btn green" id="ok" type="button">Confirm</button></div>`, true);
      let scanned = false;
      say('Scan the barcode so the machine knows you took the right medication, then press <strong>Confirm</strong>.');
      screen.querySelector('#scan').onclick = () => { scanned = true; screen.querySelector('#s1').classList.add('ok'); say(`Scanned: <strong>${esc(o.drug)}</strong>. It matches. Press <strong>Confirm</strong>.`, 'good'); screen.querySelector('#ok').focus(); };
      screen.querySelector('#nt').onclick = () => say('<strong>Not Taken</strong> is for when you don’t remove the medication. You’ll pick a reason. Here you did take it, so scan and confirm.', 'bad');
      screen.querySelector('#ok').onclick = () => {
        if (!scanned) return say('Without a scan, the machine asks you to pick which barcoded medication you removed. Scan it first.', 'bad');
        then();
      };
    }
    function closeDrawer(then) {
      frame('Close the drawer', `<div class="ssx-card"><p>Push the drawer closed until it clicks. The next drawer won’t open until this one is closed.</p><button class="scx-btn" id="cl" type="button">Close drawer</button></div>`, true);
      say('Close the drawer.');
      screen.querySelector('#cl').onclick = then;
    }
    const now = () => { const d = new Date(); return String(d.getHours()).padStart(2, '0') + String(d.getMinutes()).padStart(2, '0'); };

    function runMain() {
      const goProfile = (task, onPick) => profile(task, onPick);
      const scheduled = () => goProfile('Select the <strong>routine</strong> order that’s <strong>due now</strong> so it turns yellow, then press <strong>Continue</strong>.', (id) => {
        if (id === 'MAR') return say('You’ll check the MAR after you give your medications.', 'bad');
        if (id === 'met') return say('Metformin isn’t due until <strong>1700</strong>. Check the Next dose due column.', 'bad');
        if (id === 'apap' || id === 'mor') return say('That’s a <span class="ssx-green">green PRN</span> order. Give the routine medication that’s due first.', 'bad');
        setStep(3); const o = ORDERS[0];
        drawerScreen(o, () => confirmScreen(o, () => closeDrawer(() => { given.lis = now(); setStep(4); prn(); })));
      });
      const prn = () => goProfile('Your patient now rates her pain 8 of 10. Select the <span class="ssx-green">PRN</span> order for <strong>severe pain</strong>, then <strong>Continue</strong>.', (id) => {
        if (id === 'MAR') return say('Give the PRN first, then check the MAR.', 'bad');
        if (id === 'apap') return say('Acetaminophen is for <strong>mild</strong> pain or fever. Her pain is 8 of 10.', 'bad');
        if (id !== 'mor') return say('Choose the PRN order for severe pain.', 'bad');
        countBack(ORDERS[3]);
      });
      const countBack = (o) => {
        const vials = Array.from({ length: o.count }, () => '<i class="ssx-vial" aria-hidden="true"></i>').join('');
        frame(`Controlled drug: count the ${esc(o.drug)} in Drawer ${o.drawer}, cell ${o.cell}`, `${banner()}
          <div class="ssx-count"><div class="ssx-vials" role="img" aria-label="${o.count} vials in the cell">${vials}</div>
          <label class="scx-field">How many are in the cell now? <input id="n" inputmode="numeric" autocomplete="off" maxlength="3"></label>
          <button class="scx-btn" id="go" type="button">Continue</button></div>`, true);
        say('This is a controlled drug, so you <strong>count back</strong> what’s in the cell before you take one. Count the vials and type the number.');
        screen.querySelector('#n').focus();
        screen.querySelector('#go').onclick = () => {
          const n = +screen.querySelector('#n').value;
          if (!screen.querySelector('#n').value.trim()) return say('Type the number of vials you count.', 'bad');
          if (n !== o.count) return say(`${n} doesn’t match. A wrong count creates a <strong>discrepancy</strong>. Press Back and count again: count each vial once.`, 'bad');
          frame('Count confirmed', `<div class="ssx-card"><p>Count of <strong>${o.count}</strong> confirmed. Remove 1 vial from cell ${o.cell}.</p><button class="scx-btn" id="tk" type="button">Remove 1 vial</button></div>`, true);
          say('The machine confirms the count.', 'good');
          screen.querySelector('#tk').onclick = () => waste(o);
        };
      };
      const waste = (o) => {
        frame('Remove a partial dose: waste 3 mg (0.6 mL)', `${banner()}
          <div class="ssx-orderbox"><strong>Ordered: 2 mg</strong> morphine IV. The vial holds <strong>5 mg in 1 mL</strong>.<p class="ssx-red">${esc(o.note)}</p></div>
          <div class="ssx-foot"><button class="scx-btn ghost" id="all" type="button">Give the whole vial</button><button class="scx-btn" id="w" type="button">Waste</button></div>`, true);
        say('You need 2 mg (0.4 mL). The other 3 mg (0.6 mL) is wasted, and a controlled drug waste needs a witness. Press <strong>Waste</strong>.');
        screen.querySelector('#all').onclick = () => say('Giving 5 mg would be more than double the ordered dose. Give 2 mg and waste the rest.', 'bad');
        screen.querySelector('#w').onclick = () => witness('Morphine waste: 3 mg (0.6 mL). A witness must watch the waste.', () => {
          frame('Waste summary', `<div class="ssx-card"><table class="scx-table"><tbody><tr><th>Medication</th><td>Morphine 5 mg/1 mL vial</td></tr><tr><th>Given</th><td>2 mg (0.4 mL)</td></tr><tr><th>Waste</th><td>3 mg (0.6 mL)</td></tr><tr><th>Witness</th><td>witness1</td></tr></tbody></table>
            <button class="scx-btn" id="wn" type="button">Waste Now</button></div>`, true);
          say('Your witness checks the summary and presses <strong>Waste Now</strong> while watching you waste the 0.6 mL.');
          screen.querySelector('#wn').onclick = () => { say('Waste recorded.', 'good'); confirmScreen(o, () => closeDrawer(() => { given.mor = now(); setStep(5); mar(); })); };
        });
      };
      const mar = () => goProfile('Back on the profile, the medications you gave show the time given. Press <strong>Patient MAR</strong> for the full record.', (id) => {
        if (id !== 'MAR') return say('You’ve given both medications. Press <strong>Patient MAR</strong>.', 'bad');
        frame('Patient MAR', `${banner()}<table class="ssx-orders"><thead><tr><th></th><th>Order</th><th>Given</th></tr></thead><tbody>
          ${ORDERS.map((o) => `<tr class="${o.prn ? 'prn' : ''}"><td>${given[o.id] ? '<b class="ssx-check" aria-label="Given">✓</b>' : ''}</td><td>${esc(o.drug)}<br><small>${esc(o.sig)}</small></td><td>${given[o.id] || '—'}</td></tr>`).join('')}</tbody></table>
          <div class="ssx-foot"><button class="scx-btn" id="bk" type="button">Back</button><button class="scx-btn" id="dn" type="button">Done</button></div>`, true);
        say('Check marks show what you gave: lisinopril and morphine. Press <strong>Done</strong> to go back to the main menu.');
        screen.querySelector('#bk').onclick = () => say('Back returns to the profile. Press <strong>Done</strong> to finish with this patient.');
        screen.querySelector('#dn').onclick = () => { setStep(6); ret(); };
      });
      const ret = () => menu('Taylor refused the metformin tablet another nurse removed earlier. It’s unopened. Press <strong>Waste / Return</strong>.', (m) => {
        if (m !== 'Waste / Return') return say('Use <strong>Waste / Return</strong> for a medication that won’t be given.', 'bad');
        search('Waste / Return: choose the patient', () => {
          frame('Waste / Return: Metformin 500 mg tablet', `${banner()}
            <div class="ssx-wr"><label>Waste quantity <input id="wq" inputmode="numeric" value="0" maxlength="2"></label><label>Return quantity <input id="rq" inputmode="numeric" value="0" maxlength="2"></label></div>
            <div class="ssx-foot"><button class="scx-btn" id="go" type="button">Continue</button></div>`, true);
          say('The top line is <strong>waste</strong>, the bottom line is <strong>return</strong>. An unopened tablet isn’t wasted: return it. Enter the quantities, then <strong>Continue</strong>.');
          screen.querySelector('#go').onclick = () => {
            const wq = +screen.querySelector('#wq').value || 0, rq = +screen.querySelector('#rq').value || 0;
            if (wq > 0) return say('Don’t waste an unopened tablet. Set waste to 0 and return it.', 'bad');
            if (rq !== 1) return say('You have <strong>1</strong> unopened tablet to return.', 'bad');
            frame('Place the medication in the return bin', `<div class="ssx-card"><p>Put the unopened metformin tablet in the <strong>return bin</strong>, then press Continue.</p><button class="scx-btn" id="c" type="button">Continue</button></div>`, true);
            say('Return it to the return bin, not the drawer it came from.');
            screen.querySelector('#c').onclick = () => { setStep(7); menu('All done. Log out with the <strong>key</strong> at the top right of the screen.', () => say('You’re finished. Use the <strong>key</strong> at the top right to log out.', 'bad')); };
          };
        });
      });
      login(() => menu('Select <strong>Remove Medication</strong> to get medications.', (m) => {
        if (m !== 'Remove Medication') return say('To get medications, select <strong>Remove Medication</strong>.', 'bad');
        search('Remove Medication: choose the patient', () => { setStep(2); scheduled(); });
      }));
    }

    // ---------- Optional: controlled drug shift count and resolving a discrepancy ----------
    function runCount() {
      const CELLS = [{ c: 'S1-1', d: 'Morphine 5 mg/1 mL vial', exp: 8, have: 8 }, { c: 'S2-1', d: 'Oxycodone 5 mg tablet', exp: 12, have: 11 }, { c: 'S5-1', d: 'Lorazepam 2 mg/1 mL vial', exp: 6, have: 6 }];
      let found = null;
      const countCell = (i) => {
        const x = CELLS[i];
        frame(`Drawer ${x.c.split('-')[0]} is open: count ${esc(x.d)} in cell ${x.c.split('-')[1]}`, `<div class="ssx-count"><div class="ssx-vials" role="img" aria-label="${x.have} in the cell">${Array.from({ length: x.have }, () => '<i class="ssx-vial" aria-hidden="true"></i>').join('')}</div>
          <label class="scx-field">Count <input id="n" inputmode="numeric" autocomplete="off" maxlength="3"></label><button class="scx-btn" id="go" type="button">Continue</button></div>`, true);
        say(`Cell ${i + 1} of ${CELLS.length}. Count exactly what you see, and type it. Don’t enter what you think should be there.`);
        screen.querySelector('#n').focus();
        screen.querySelector('#go').onclick = () => {
          const v = screen.querySelector('#n').value.trim();
          if (!v) return say('Type the number you count.', 'bad');
          if (+v !== x.have) return say(`Count again. Enter what is actually in the cell.`, 'bad');
          if (x.have !== x.exp) { found = x; setStep(3); frame('Discrepancy recorded', `<div class="ssx-card"><p>The count of <strong>${x.have}</strong> doesn’t match the expected <strong>${x.exp}</strong>. A discrepancy has been recorded.</p><button class="scx-btn" id="c" type="button">Continue</button></div>`, true);
            say('Your count was right; the cell is short by 1. The machine records a discrepancy. Continue the count.', 'good');
            screen.querySelector('#c').onclick = () => next(i); return; }
          next(i);
        };
      };
      const next = (i) => {
        if (i + 1 < CELLS.length) return countCell(i + 1);
        frame('Count complete', `<div class="ssx-card"><p>All controlled drug cells counted.</p><button class="scx-btn" id="e" type="button">End count</button></div>`, true);
        say('Press <strong>End count</strong> to go back to Inventory.');
        screen.querySelector('#e').onclick = inventory2;
      };
      const inventory2 = () => {
        frame('Inventory', `<div class="ssx-menu">${['Entire Controlled Drugs Inventory', 'View Discrepancies', 'Refill Cabinet'].map((m) => `<button class="ssx-tile" type="button" data-m="${m}">${m}</button>`).join('')}</div>`, true);
        say('Now resolve the discrepancy. Select <strong>View Discrepancies</strong>.');
        screen.querySelectorAll('[data-m]').forEach((b) => b.onclick = () => {
          if (b.dataset.m !== 'View Discrepancies') return say('Select <strong>View Discrepancies</strong>.', 'bad');
          setStep(4);
          frame('Discrepancies: past 12 hours', `<table class="ssx-orders"><thead><tr><th>Item</th><th>Cell</th><th>Expected</th><th>Counted</th><th>Off by</th></tr></thead><tbody>
            <tr data-o="d" tabindex="0" role="button"><td>${esc(found.d)}</td><td>${found.c}</td><td>${found.exp}</td><td>${found.have}</td><td>−${found.exp - found.have}</td></tr></tbody></table>
            <p class="scx-hint">Older than 12 hours? Use the magnifying glass and widen “Discovered during”.</p>
            <div class="ssx-foot"><button class="scx-btn" id="det" type="button" disabled>Details</button></div>`, true);
          say('Highlight the item, then press <strong>Details</strong>.');
          const row = screen.querySelector('[data-o]'), det = screen.querySelector('#det');
          const sel = () => { row.classList.add('sel'); det.disabled = false; };
          row.onclick = sel; row.onkeydown = (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); sel(); } };
          det.onclick = () => {
            frame('Discrepancy details', `<div class="ssx-card"><p><strong>${esc(found.d)}</strong>, ${found.c}: expected ${found.exp}, counted ${found.have}, off by 1.</p>
              <label class="scx-field">Reason <select id="r"><option value="">Choose…</option><option>Miscounted at a previous removal</option><option>Removed without documenting</option><option>Unable to determine: reported to faculty</option></select></label>
              <button class="scx-btn" id="res" type="button">Resolve</button></div>`, true);
            say('In sim, tell your faculty about any discrepancy. Choose the reason they give you, then <strong>Resolve</strong>. A witness signs in to resolve it.');
            screen.querySelector('#res').onclick = () => {
              if (!screen.querySelector('#r').value) return say('Choose a reason first.', 'bad');
              witness('A witness must sign in to resolve this discrepancy.', () => {
                setStep(6);
                frame('Discrepancy resolved', `<div class="ssx-card"><p>✓ Resolved with a witness.</p><button class="scx-btn" id="d" type="button">Done</button></div>`, 'logout');
                say('Done. Now log out with the <strong>key</strong> at the top right.', 'good');
                screen.querySelector('#d').onclick = () => say('Use the <strong>key</strong> at the top right to log out.');
              });
            };
          };
        });
      };
      login(() => menu('For a shift count, select <strong>Inventory</strong>.', (m) => {
        if (m !== 'Inventory') return say('Counts are under <strong>Inventory</strong>.', 'bad');
        frame('Inventory', `<div class="ssx-menu">${['Entire Controlled Drugs Inventory', 'View Discrepancies', 'Refill Cabinet'].map((x) => `<button class="ssx-tile" type="button" data-m="${x}">${x}</button>`).join('')}</div>`, true);
        say('Select <strong>Entire Controlled Drugs Inventory</strong> to count every controlled drug, like a shift count.');
        screen.querySelectorAll('[data-m]').forEach((b) => b.onclick = () => {
          if (b.dataset.m !== 'Entire Controlled Drugs Inventory') return say('Select <strong>Entire Controlled Drugs Inventory</strong>.', 'bad');
          setStep(1);
          witness('A controlled drug count needs a witness with the same access.', () => { setStep(2); countCell(0); });
        });
      }));
    }

    function finish() {
      setStep(LIST.length);
      frame('Logged out', `<div class="ssx-card"><h3>✓ ${part === 'count' ? 'Shift count practice complete' : 'SimServe Rx walkthrough complete'}</h3>
        <p>${part === 'count' ? 'You counted with a witness, recorded a discrepancy, resolved it with a witness and logged out.' : 'You found the right patient, gave a routine medication, counted back and wasted a controlled dose with a witness, checked the MAR, returned a refused tablet and logged out.'}</p>
        <button class="scx-btn ghost" id="again" type="button">Practice again</button></div>`);
      say('Well done. Never walk away while logged in: the next person could remove medications under your name.', 'good');
      screen.querySelector('#again').onclick = () => mount(root, opts);
      if (opts.onDone) opts.onDone();
    }

    marks();
    if (part === 'count') runCount(); else runMain();
  }
  window.SimServe = { mount, STEPS, COUNT_STEPS };
})();
