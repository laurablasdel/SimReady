// SimCab Rx walkthrough (Room 217). Rebuilt from the ATU SimCab Rx student orientation video:
// log in, choose the patient, review the order, find the drug, pull it from the drawer, scan, document, log out.
// Screens follow the cabinet's layout and wording but are drawn by SimReady. Practice patient: Taylor Morgan
// (the SimReady practice patient, not a simulation patient). Clinical content is a draft for the Simulation Technician.
(function () {
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const PT = { name: 'Morgan, Taylor', mrn: 'ORIENT-001', dob: '03/14/1968', wt: '72 kg', allergy: 'Sulfa', room: '217' };
  const DECOY = { name: 'Morgan, Tyler', mrn: 'ORIENT-014', dob: '08/02/1991', room: '217-B' };
  const ORDER = { drug: 'Acetaminophen', text: '650 mg Acetaminophen (2 × 325 mg tablets) PO every 6 hours PRN headache. Do not exceed 3000 mg in 24 hours.',
    item: 'Acetaminophen 325 mg tablet', drawer: 1, pocket: 1, qty: 2, dose: '650 mg', route: 'Oral (PO)' };
  const INVENTORY = [
    ['Drawer 1 – Pocket 1', 'Acetaminophen 325 mg tablet'],
    ['Drawer 1 – Pocket 2', 'Sodium chloride 0.9% flush 10 mL'],
    ['Drawer 1 – Pocket 3', 'Ondansetron 4 mg/2 mL vial'],
    ['Drawer 1 – Pocket 4', 'Insulin regular 100 units/mL vial'],
    ['Drawer 1 – Pocket 5', 'Heparin 5,000 units/mL vial'],
    ['Drawer 1 – Pocket 6', 'Docusate 100 mg capsule'],
    ['Drawer 1 – Pocket 7', 'Acetaminophen 650 mg suppository'],
    ['Drawer 1 – Pocket 8', 'Famotidine 20 mg tablet'],
  ];
  const STEPS = ['Log in', 'Choose patient', 'Review order', 'Find the drug', 'Pull from drawer', 'Scan', 'Document', 'Log out'];

  function mount(root, opts) {
    opts = opts || {};
    let step = 0;
    const done = { qtyWrong: 0 };
    root.innerHTML = `
      <div class="scx">
        <ol class="scx-steps" aria-label="SimCab Rx steps">${STEPS.map((s, i) => `<li data-i="${i}"><span>${i + 1}</span> ${esc(s)}</li>`).join('')}</ol>
        <div class="scx-device">
          <div class="scx-screen" id="scx-screen" tabindex="-1"></div>
          <p class="scx-coach" id="scx-coach" aria-live="polite"></p>
        </div>
      </div>`;
    const screen = root.querySelector('#scx-screen');
    const coach = root.querySelector('#scx-coach');
    const say = (msg, kind) => { coach.className = 'scx-coach' + (kind ? ' ' + kind : ''); coach.innerHTML = msg; };
    const marks = () => root.querySelectorAll('.scx-steps li').forEach((li, i) => {
      li.className = i < step ? 'done' : i === step ? 'now' : '';
      if (i === step) li.setAttribute('aria-current', 'step'); else li.removeAttribute('aria-current');
    });
    const banner = () => `<div class="scx-banner"><strong>${esc(PT.name)}</strong> <span>MRN: ${PT.mrn}</span><span>DOB: ${PT.dob}</span><span>Weight: ${PT.wt}</span><span class="scx-allergy">Allergies: ${esc(PT.allergy)}</span><span>Room: ${PT.room}</span></div>`;
    const side = (active) => `<nav class="scx-side" aria-label="SimCab Rx menu">${['Patients', 'Stock', 'Dispense', 'Discrepancy', 'Recalls', 'Messages', 'Documents', 'Reports']
      .map((m) => `<span class="${m === active ? 'on' : ''}">${m}</span>`).join('')}</nav>`;
    const go = (n) => { step = n; if (opts.onStep) opts.onStep(n); marks(); render(); screen.focus({ preventScroll: true }); };

    function render() {
      const R = [login, patients, order, inventory, drawer, scan, documentForm, logout, finished][step];
      R();
    }

    function login() {
      screen.className = 'scx-screen scx-blue';
      screen.innerHTML = `<div class="scx-login"><p class="scx-brand">SimCab Rx · Meds Manager</p>
        <form class="scx-card" id="f"><h3>WELCOME</h3>
          <label>Username <input id="u" autocomplete="off" value="student"></label>
          <label>Password <input id="p" type="password" autocomplete="off" value="practice"></label>
          <button class="scx-btn" type="submit">LOGIN</button></form></div>`;
      say('In sim, you log in with the username and password your faculty give you. For practice, they’re filled in. Select <strong>LOGIN</strong>.');
      screen.querySelector('#f').onsubmit = (e) => { e.preventDefault(); go(1); };
    }

    function patients() {
      screen.className = 'scx-screen';
      const list = [DECOY, PT].map((p, i) => `<button class="scx-row" data-i="${i}"><strong>${esc(p.name)}</strong> – ${p.mrn}<br><small>DOB ${p.dob} · Room ${p.room}</small></button>`).join('');
      screen.innerHTML = `<div class="scx-app">${side('Patients')}<div class="scx-main"><h3>Patients</h3>
        <p class="scx-hint">Your patient’s wristband: <strong>${esc(PT.name)}</strong> · DOB ${PT.dob} · MRN ${PT.mrn}</p>
        <div class="scx-list">${list}</div></div></div>`;
      say('Two patients have the same last name. Choose the one that matches the wristband on <strong>two identifiers</strong>.');
      screen.querySelectorAll('.scx-row').forEach((b) => b.onclick = () => {
        if (b.dataset.i === '1') go(2);
        else say('That’s <strong>Tyler</strong> Morgan, born 1991. The name and date of birth don’t match the wristband. Try again.', 'bad');
      });
    }

    function order() {
      screen.className = 'scx-screen';
      screen.innerHTML = `<div class="scx-app">${side('Dispense')}<div class="scx-main">${banner()}
        <h3>Providers’ orders</h3>
        <div class="scx-order"><p>${esc(ORDER.text)}</p><p><small>Last given: not given today · Due: now (PRN)</small></p>
          <button class="scx-btn green" id="adm">Administer</button></div></div></div>`;
      say('Check the banner: right patient, and <strong>allergies</strong>: Sulfa. Read the whole order, then select <strong>Administer</strong>.');
      screen.querySelector('#adm').onclick = () => go(3);
    }

    function inventory() {
      screen.className = 'scx-screen';
      const opts = ['Acetaminophen 325 mg tablet', 'Acetaminophen 650 mg suppository', 'Famotidine 20 mg tablet'];
      screen.innerHTML = `<div class="scx-app">${side('Stock')}<div class="scx-main"><h3>Inventory</h3>
        <label class="scx-field">Drug name <select id="d"><option value="">Choose…</option>${opts.map((o) => `<option>${esc(o)}</option>`).join('')}</select></label>
        <table class="scx-table"><thead><tr><th>Location</th><th>Formula</th></tr></thead><tbody>${INVENTORY.map((r) => `<tr><td>${esc(r[0])}</td><td>${esc(r[1])}</td></tr>`).join('')}</tbody></table></div></div>`;
      say('The order is for <strong>PO tablets</strong>. Choose the matching drug to see where it’s stored.');
      screen.querySelector('#d').onchange = (e) => {
        const v = e.target.value; if (!v) return;
        screen.querySelectorAll('.scx-table tr').forEach((tr) => tr.classList.toggle('hit', tr.textContent.includes(v)));
        if (v === ORDER.item) { say(`Found it: <strong>${esc(ORDER.item)}</strong> is in <strong>Drawer ${ORDER.drawer} – Pocket ${ORDER.pocket}</strong>.`, 'good'); addNext('Open Drawer 1', 4); }
        else say(v.includes('suppository') ? 'Same drug, wrong route. The order says <strong>PO</strong> (by mouth), not rectal.' : 'That’s a different drug. Check the order again.', 'bad');
      };
    }

    function addNext(label, n) {
      let b = screen.querySelector('.scx-next'); if (b) b.remove();
      b = document.createElement('button'); b.className = 'scx-btn scx-next'; b.textContent = label; b.onclick = () => go(n);
      screen.querySelector('.scx-main, .scx-drawer-wrap').append(b); b.focus({ preventScroll: true });
    }

    function drawer() {
      screen.className = 'scx-screen scx-metal';
      // Pockets as in the real drawer: left column 5,4,3,2,1 (top to bottom), right column 10,9,8,7,6.
      const cell = (n) => `<button class="scx-pocket" data-n="${n}" aria-label="Pocket ${n}"><span>${n}</span></button>`;
      const rows = [5, 4, 3, 2, 1].map((n) => cell(n) + cell(n + 5)).join('');
      screen.innerHTML = `<div class="scx-drawer-wrap"><div class="scx-drawer-head"><strong>Drawer ${ORDER.drawer} is open</strong><span>Take: ${esc(ORDER.item)} × ${ORDER.qty}</span></div>
        <div class="scx-drawer">${rows}</div>
        <figure class="scx-photo"><img src="img/simcab/drawer.jpg" alt="The real SimCab Rx drawer in Room 217: clear numbered pockets holding vials and packets." loading="lazy"><figcaption>The real drawer in 217. Each pocket has a number.</figcaption></figure>
        <div class="scx-qty" hidden><p>How many tablets do you take?</p>${[1, 2, 3].map((q) => `<button class="scx-btn ghost" data-q="${q}">${q}</button>`).join('')}</div></div>`;
      say(`Select <strong>Pocket ${ORDER.pocket}</strong>. Only take from the pocket the screen tells you.`);
      screen.querySelectorAll('.scx-pocket').forEach((p) => p.onclick = () => {
        if (+p.dataset.n !== ORDER.pocket) { say(`That’s Pocket ${p.dataset.n}. The screen said <strong>Pocket ${ORDER.pocket}</strong>.`, 'bad'); return; }
        p.classList.add('open'); screen.querySelector('.scx-qty').hidden = false;
        say('Pocket 1 is open. Check the label says <strong>Acetaminophen 325 mg tablet</strong>. The order is 650 mg.');
        screen.querySelector('.scx-qty button').focus();
      });
      screen.querySelectorAll('[data-q]').forEach((b) => b.onclick = () => {
        if (+b.dataset.q === ORDER.qty) { say('Right: 2 × 325 mg = <strong>650 mg</strong>. Close the drawer.', 'good'); addNext('Close drawer', 5); }
        else say(`${b.dataset.q} × 325 mg = ${b.dataset.q * 325} mg. The order is 650 mg.`, 'bad');
      });
    }

    function scan() {
      screen.className = 'scx-screen';
      screen.innerHTML = `<div class="scx-app">${side('Dispense')}<div class="scx-main">${banner()}
        <div class="scx-dialog" role="group" aria-label="Barcode scanning"><p>Drug scanning for administration is set to <strong>Required</strong>.</p>
        <ul class="scx-scan"><li id="s1">Scan the patient’s wristband</li><li id="s2">Scan the medication</li></ul>
        <button class="scx-btn" id="sim">Simulate scan</button></div></div></div>`;
      say('At the bedside, scan the wristband first, then the medication. If a barcode won’t scan, the screen offers <strong>Simulate scan</strong>.');
      let n = 0;
      screen.querySelector('#sim').onclick = () => {
        n++; screen.querySelector('#s' + n).classList.add('ok');
        if (n === 1) say('Wristband scanned: <strong>Morgan, Taylor</strong>. Now scan the medication.', 'good');
        else { say('Medication scanned: <strong>Acetaminophen 325 mg tablet</strong>. Both match the order.', 'good'); screen.querySelector('#sim').remove(); addNext('Continue to documentation', 6); }
      };
    }

    function documentForm() {
      screen.className = 'scx-screen';
      const now = new Date(); const pad = (x) => String(x).padStart(2, '0');
      const stamp = `${pad(now.getMonth() + 1)}/${pad(now.getDate())}/${now.getFullYear()} ${pad(now.getHours())}:${pad(now.getMinutes())}`;
      screen.innerHTML = `<div class="scx-app">${side('Dispense')}<div class="scx-main">
        <form class="scx-form" id="f" novalidate><h3>Medication Administration</h3>
          <p><strong>${esc(PT.name)} – ${PT.mrn}</strong><br><small>Order: ${esc(ORDER.text)}</small><br><small>Using: ${esc(ORDER.item)} from Drawer 1 – Pocket 1</small></p>
          <label>Form date <input value="${stamp}" readonly></label>
          <fieldset><legend>Med action</legend>${['Given', 'Partial given', 'Refused', 'Withheld', 'Wasted'].map((a) => `<label><input type="radio" name="act" value="${a}"> ${a}</label>`).join('')}</fieldset>
          <label>Dosage given <input id="dose" placeholder="e.g. 650 mg"></label>
          <label>Location / route <select id="route"><option value="">Choose…</option><option>Oral (PO)</option><option>Rectal (PR)</option><option>IV</option></select></label>
          <label>Initials <input id="ini" maxlength="4" placeholder="Your initials"></label>
          <button class="scx-btn green" type="submit">Save</button></form></div></div>`;
      say('Your patient took both tablets. Fill in the form and select <strong>Save</strong>.');
      screen.querySelector('#f').onsubmit = (e) => {
        e.preventDefault();
        const act = (screen.querySelector('[name=act]:checked') || {}).value;
        const dose = screen.querySelector('#dose').value.replace(/\s/g, '').toLowerCase();
        const route = screen.querySelector('#route').value, ini = screen.querySelector('#ini').value.trim();
        const miss = [];
        if (act !== 'Given') miss.push(act ? `Med action: the patient took the full dose, so choose <strong>Given</strong>, not ${esc(act)}` : 'Med action: choose <strong>Given</strong>');
        if (dose !== '650mg' && dose !== '650') miss.push('Dosage given: <strong>650 mg</strong> (2 × 325 mg)');
        if (route !== ORDER.route) miss.push('Route: the order says <strong>PO</strong>');
        if (!ini) miss.push('Initials: add yours');
        if (miss.length) { say('Check these before saving:<br>• ' + miss.join('<br>• '), 'bad'); return; }
        say('Saved. The dose is documented on the MAR.', 'good'); addNext('Log out', 7);
      };
    }

    function logout() {
      screen.className = 'scx-screen scx-blue';
      screen.innerHTML = `<div class="scx-login"><p class="scx-brand">SimCab Rx · Meds Manager</p><div class="scx-card"><h3>Log out?</h3>
        <p>Never walk away while you’re logged in. The next person could pull medications under your name.</p>
        <button class="scx-btn" id="out">LOG OUT</button></div></div>`;
      say('Always log out when you’re done.');
      screen.querySelector('#out').onclick = () => go(8);
    }

    function finished() {
      screen.className = 'scx-screen scx-blue';
      screen.innerHTML = `<div class="scx-login"><div class="scx-card"><h3>✓ SimCab Rx walkthrough complete</h3>
        <p>You logged in, checked two identifiers, read the order, found the right drug and pocket, scanned, documented and logged out.</p>
        <button class="scx-btn ghost" id="again">Practice again</button></div></div>`;
      say('Well done. You’ll do the same steps with the real SimCab Rx in Room 217.', 'good');
      screen.querySelector('#again').onclick = () => go(0);
      if (opts.onDone) opts.onDone();
    }

    marks(); render();
  }
  window.SimCab = { mount };
})();
