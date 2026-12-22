/*
 * SimReady room carts: 211-E, 211-C and 217.
 * One shared engine with a data list per room (from design/cart-inventory.md, Dec 14 photos).
 * Room 211-A keeps its own game in 211a-supply-practice.html.
 *
 * Use: SimRoomCarts.mount(hostElement, roomKey, { done: [procIds], onDone(procId) })
 * Procedure lists are drafts for the Simulation Technician's review.
 */
(function () {
  const HALL = { id: 'hall', unit: 'Hallway', label: 'Medication and fluids cabinet (hallway)', items: ['0.9% normal saline bag'], photo: 'img/rooms/fluids-cabinet.jpg' };

  const ROOMS = {
    '211e': {
      name: '211-E · OB',
      units: [
        { name: 'Medication cart', photo: 'img/carts/211e-cart.jpg', drawn: 'med', locked: 'EXTRA SUPPLIES', tip: 'Select a drawer or shelf to open it.', spots: [
          { id: 'top', kind: 'drawer', label: 'Top drawer', tag: 'SYRINGES · NEEDLES · GLUCOMETER · ALCOHOL PREP PADS', items: ['Scenario-matched syringe and needle', 'Insulin syringe', 'Filter needle', 'Alcohol prep pads', 'Glucometer'], photo: 'img/carts/211e-top.jpg' },
          { id: 'iv', kind: 'drawer', label: 'Drawer 2', tag: 'IV CATHETER · IV EXTENSION · IV START KIT · NS FLUSH', items: ['IV catheter', 'IV extension set', 'IV Start Kit', 'Normal saline flush syringe'], photo: 'img/carts/211e-iv.jpg' },
          { id: 'tubing', kind: 'wire', label: 'Wire shelf', tag: 'PRIMARY TUBING · SECONDARY TUBING · BLOOD TUBING', items: ['Primary tubing', 'Secondary tubing', 'Y-type blood administration set'], photo: 'img/carts/211e-tubing.jpg' },
          { id: 'extra', kind: 'open', label: 'Open shelf', tag: '', items: ['Bedpan', 'Emesis basin'], photo: 'img/carts/211e-cart.jpg' },
        ] },
        { name: 'Wooden supply cabinet (by the door)', photo: 'img/carts/211e-cabinet.jpg', drawn: 'wood', spots: [
          { id: 'cabtop', kind: 'shelf', label: 'Top shelf', tag: '', items: ['Washcloths', 'Towels', 'Foley catheter tray'], photo: 'img/carts/211e-cabinet.jpg' },
          { id: 'cabmid', kind: 'shelf', label: 'Middle shelf', tag: '', items: ['Clean gloves', 'Underpads (chux)'], photo: 'img/carts/211e-cab-mid.jpg' },
        ] },
      ],
      procs: [
        { id: 'gather', name: 'Peripheral IV start', need: [['IV catheter'], ['IV Start Kit'], ['IV extension set'], ['Normal saline flush syringe']],
          tip: '4 items. Something to place in the vein, a kit with the tourniquet, prep and dressing, something to connect to the catheter, and something to flush it.' },
        { id: 'secondary', name: 'Secondary infusion · Levels 2–3', need: [['Secondary tubing'], ['Alcohol prep pads']],
          tip: '2 items. The primary line is already running: tubing for the piggyback and something to scrub the port.' },
        { id: 'blood', name: 'Blood infusion · Levels 2–4', need: [['IV catheter'], ['IV Start Kit'], ['IV extension set'], ['Normal saline flush syringe'], ['Y-type blood administration set'], ['0.9% normal saline bag'], ['Alcohol prep pads'], ['Clean gloves']],
          tip: '8 items. Everything for a new IV, the special tubing blood needs, the only IV fluid that can run with blood (from the hallway cabinet), a port scrub and gloves.' },
        { id: 'foley', name: 'Foley catheter insertion', need: [['Foley catheter tray']],
          tip: 'Just 1 item. Everything for the insertion comes packaged together, in the wooden cabinet.' },
        { id: 'im', name: 'IM injection', need: [['Scenario-matched syringe and needle'], ['Alcohol prep pads', 2]],
          tip: '3 items. Something to draw up and inject, and two pads: one for the vial top and one for the skin.' },
      ],
    },
    '211c': {
      name: '211-C · Peds',
      units: [
        { name: 'Medication cart', photo: 'img/carts/211c-cart.jpg', drawn: 'med', locked: 'EXTRA SUPPLIES', tip: 'Select a bin row or drawer to open it.', spots: [
          { id: 'b1', kind: 'bins', label: 'Bin row 1', tag: 'ALCOHOL PREP PADS · 1 ML SYRINGE / VARIOUS NEEDLE SIZES · 3 ML SYRINGE / NEEDLE · 5 ML SYRINGE · 10 ML SYRINGE', items: ['Alcohol prep pads', '1 mL syringe', 'Needle', '3 mL syringe with needle', '5 mL syringe', '10 mL syringe'], photo: 'img/carts/211c-bins.jpg' },
          { id: 'b2', kind: 'bins', label: 'Bin row 2', tag: 'TAPE / CALCULATORS · PO MED SYRINGES · FILTER NEEDLES · 20 ML SYRINGE / 30 ML SYRINGE · 60 ML SYRINGE', items: ['Medical tape', 'Calculator', 'PO medication syringe', 'Filter needle', '20 mL syringe', '60 mL syringe'], photo: 'img/carts/211c-bins.jpg' },
          { id: 'iv', kind: 'drawer', label: 'Drawer 1', tag: 'IV CATHETER / IV EXTENSION · IV START KIT / BAND-AIDS · NS FLUSHES', items: ['IV catheter', 'IV extension set', 'IV Start Kit', 'Band-Aid', 'Normal saline flush syringe'], photo: 'img/carts/211c-iv.jpg' },
          { id: 'tubing', kind: 'drawer', label: 'Drawer 2', tag: 'PRIMARY TUBING · BLOOD TUBING · SECONDARY TUBING', items: ['Primary tubing', 'Y-type blood administration set', 'Secondary tubing'], photo: 'img/carts/211c-tubing.jpg' },
        ] },
        { name: 'Wall by the door', photo: null, spots: [
          { id: 'gloves', label: 'Glove box', tag: '', items: ['Clean gloves'], photo: null },
        ] },
      ],
      procs: [
        { id: 'gather', name: 'Peripheral IV start', need: [['IV catheter'], ['IV Start Kit'], ['IV extension set'], ['Normal saline flush syringe']],
          tip: '4 items. Something to place in the vein, a kit with the tourniquet, prep and dressing, something to connect to the catheter, and something to flush it.' },
        { id: 'secondary', name: 'Secondary infusion · Levels 2–3', need: [['Secondary tubing'], ['Alcohol prep pads']],
          tip: '2 items. The primary line is already running: tubing for the piggyback and something to scrub the port.' },
        { id: 'po', name: 'Oral medication by syringe', need: [['PO medication syringe']],
          tip: 'Just 1 item. A liquid oral dose is measured and given with a syringe that has no needle and does not fit an IV line.' },
        { id: 'inject', name: 'Subcutaneous or IM injection', need: [{ any: [['3 mL syringe with needle'], ['1 mL syringe', 'Needle']], label: 'Syringe and needle (3 mL with needle, or a 1 mL syringe plus a needle)' }, ['Alcohol prep pads', 2], ['Band-Aid']],
          tip: '4 items. A syringe and needle sized for a small dose, two pads (vial top and skin), and something to cover the site.' },
        { id: 'blood', name: 'Blood infusion · Levels 2–4', need: [['IV catheter'], ['IV Start Kit'], ['IV extension set'], ['Normal saline flush syringe'], ['Y-type blood administration set'], ['0.9% normal saline bag'], ['Alcohol prep pads'], ['Clean gloves']],
          tip: '8 items. Everything for a new IV, the special tubing blood needs, the only IV fluid that can run with blood (from the hallway cabinet), a port scrub and gloves.' },
      ],
    },
    '217': {
      name: '217 · ICU / Surgery',
      noHall: true,
      units: [
        { name: 'Gray supply cabinet (glass doors)', photo: 'img/carts/217-cabinet.jpg', drawn: 'metal', spots: [
          { id: 's1', kind: 'bins blue', label: 'Shelf 1 · blue bins', tag: 'PRIMARY TUBING · BLOOD TUBING · SECONDARY TUBING · NORMAL SALINE · LACTATED RINGERS', bins: [['PRIMARY TUBING', 'BLOOD TUBING', 'SECONDARY TUBING'], ['NORMAL SALINE · IV FLUIDS', 'LACTATED RINGERS · IV FLUIDS']], items: ['Primary tubing', 'Y-type blood administration set', 'Secondary tubing', '0.9% normal saline bag', 'Lactated Ringer’s bag'], photo: 'img/carts/217-tubing.jpg', photo2: 'img/carts/217-fluids.jpg' },
          { id: 's2f', kind: 'bins dark', label: 'Shelf 2 · front row', tag: 'IV CATH · NEEDLES · 1 ML SYRINGE · 3 ML SYRINGE WITH NEEDLE · 3 ML SYRINGE · 5 ML SYRINGE · 10 ML SYRINGE · NS FLUSH', items: ['IV catheter', 'Needle', '1 mL syringe', '3 mL syringe with needle', '10 mL syringe', 'Normal saline flush syringe', 'Alcohol prep pads'], photo: 'img/carts/217-front.jpg' },
          { id: 's2b', kind: 'bins dark', label: 'Shelf 2 · back row', tag: 'IV START KIT · EXTENSION SET · ABD PADS / 4X4 · 20 ML · INSULIN / TB SYRINGE', items: ['IV Start Kit', 'IV extension set', 'ABD pads / 4×4 gauze', '20 mL syringe', 'Insulin syringe'], photo: 'img/carts/217-back.jpg' },
          { id: 's3', kind: 'bins clear', label: 'Shelf 3 · clear bins', tag: 'SCD / TED HOSE · BEDPAN / URINAL · GRADUATED CYLINDER / EMESIS BASIN', items: ['Graduated cylinder', 'Emesis basin', 'Urinal', 'Bedpan', 'CHG prep cloths'], photo: 'img/carts/217-bins.jpg' },
          { id: 's4', kind: 'shelf', label: 'Shelf 4 · kits', tag: 'TRACH CARE KIT · SALEM SUMP NGT · FOLEY CATHETER · DRESSING CHANGE KIT', items: ['Foley catheter tray', 'NG tube (Salem sump)', 'Tracheostomy clean-and-care kit', 'Dressing tray', 'Wound care tray'], photo: 'img/carts/217-kits.jpg' },
          { id: 's5', kind: 'shelf', label: 'Shelf 5 · bottom', tag: '', items: ['Bag-valve mask'], photo: 'img/carts/217-cabinet.jpg' },
        ] },
        { name: 'Wall by the door', photo: null, spots: [
          { id: 'gloves', label: 'Glove box', tag: '', items: ['Clean gloves'], photo: null },
        ] },
      ],
      note: 'Medications in 217 come from the SimCab Rx machine in the room, not this cabinet.',
      procs: [
        { id: 'gather', name: 'Peripheral IV start', need: [['IV catheter'], ['IV Start Kit'], ['IV extension set'], ['Normal saline flush syringe']],
          tip: '4 items. Something to place in the vein, a kit with the tourniquet, prep and dressing, something to connect to the catheter, and something to flush it.' },
        { id: 'blood', name: 'Blood infusion · Levels 2–4', need: [['IV catheter'], ['IV Start Kit'], ['IV extension set'], ['Normal saline flush syringe'], ['Y-type blood administration set'], ['0.9% normal saline bag'], ['Alcohol prep pads'], ['Clean gloves']],
          tip: '8 items. Everything for a new IV, the special tubing blood needs, the only IV fluid that can run with blood, a port scrub and gloves.' },
        { id: 'foley', name: 'Foley catheter insertion', need: [['Foley catheter tray']],
          tip: 'Just 1 item. Everything for the insertion comes packaged together, on the kit shelf.' },
        { id: 'ng', name: 'NG tube insertion', need: [['NG tube (Salem sump)'], ['Emesis basin'], ['Clean gloves']],
          tip: '3 items. The tube itself, something to catch fluid if the patient gags, and gloves.' },
        { id: 'trach', name: 'Tracheostomy care', need: [['Tracheostomy clean-and-care kit'], ['Clean gloves']],
          tip: '2 items. The packaged care kit and gloves.' },
        { id: 'dressing', name: 'Dressing change', need: [['Dressing tray'], ['ABD pads / 4×4 gauze'], ['Clean gloves']],
          tip: '3 items. The dressing tray, extra gauze or pads to cover the wound, and gloves.' },
      ],
    },
  };

  function art(name) {
    const n = name.toLowerCase();
    return /syringe|flush/.test(n) ? 'syringe' : /needle|iv catheter/.test(n) ? 'needle' : /tubing|tube|administration set|extension/.test(n) ? 'tubing'
      : /kit|tray|tracheostomy/.test(n) ? 'kit' : /tape|band-aid/.test(n) ? 'tape' : /cylinder|basin|urinal|bedpan/.test(n) ? 'cup'
      : /calculator|glucometer|mask/.test(n) ? 'device' : /gauze|pads|abd|prep|cloths|chux|underpad/.test(n) ? 'gauze'
      : /bag/.test(n) ? 'bag' : /gloves|washcloth|towel/.test(n) ? 'fabric' : 'packet';
  }
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  function mount(outer, roomKey, opts) {
    // A fresh element each time, so a previous room's click handler never sees this room's clicks.
    outer.replaceChildren();
    const host = document.createElement('div');
    outer.append(host);
    const R = ROOMS[roomKey];
    if (!R) { host.textContent = 'No cart data for this room yet.'; return; }
    opts = opts || {};
    const units = R.noHall ? R.units : R.units.concat([{ name: 'Hallway', photo: null, spots: [HALL] }]);
    const spots = units.flatMap((u) => u.spots.map((s) => Object.assign({ unit: u.name }, s)));
    const where = (item) => spots.filter((s) => s.items.includes(item)).map((s) => s.unit + ' · ' + s.label);
    let proc = R.procs[0], open = null, tray = [], hint = 0, done = new Set(opts.done || []);

    host.innerHTML = `<div class="rc">
      <div class="rc-head"><h3>${esc(R.name)} · Gather supplies</h3>
        <label class="rc-pick">Procedure <select class="rc-proc">${R.procs.map((p) => `<option value="${p.id}">${esc(p.name)}</option>`).join('')}</select></label></div>
      ${R.note ? `<p class="rc-note">${esc(R.note)}</p>` : ''}
      <p class="rc-prompt" aria-live="polite"></p>
      <div class="rc-hintrow"><button type="button" class="rc-hintbtn">Need a hint?</button></div><div class="rc-hint" aria-live="polite"></div>
      <div class="rc-layout">
        <section class="rc-store" aria-label="Storage in ${esc(R.name)}"></section>
        <section class="rc-trayside"><h4 tabindex="-1" class="rc-trayh">Your supply tray</h4><div class="rc-tray"></div>
          <div class="rc-btns"><button type="button" class="rc-check">Check my supplies</button><button type="button" class="rc-reset">Start again</button></div>
          <p class="rc-fb" aria-live="polite"></p><div class="gs-win" role="status" hidden></div></section>
      </div></div>`;
    const $ = (s) => host.querySelector(s);

    function stillNeeded() {
      return proc.need.filter((n) => !met(n));
    }
    function met(n) {
      if (n.any) return n.any.some((set) => set.every((x) => tray.includes(x)));
      return tray.filter((t) => t === n[0]).length >= (n[1] || 1);
    }
    const needLabel = (n) => (n.any ? n.label : ((n[1] || 1) > 1 ? n[1] + ' × ' : '') + n[0]);
    const needItems = (n) => (n.any ? n.any.flat() : [n[0]]);
    const needCount = (p) => p.need.reduce((s, n) => s + (n.any ? n.any[0].length : (n[1] || 1)), 0);
    const short = (p) => p.name.split(' · ')[0];
    function marks() { host.querySelectorAll('.rc-proc option').forEach((o) => { const p = R.procs.find((x) => x.id === o.value); o.textContent = (done.has(p.id) ? '✓ ' : '') + p.name; }); }

    function drawStore() {
      const box = $('.rc-store');
      if (open) {
        const s = open;
        box.innerHTML = `<div class="rc-open"><button type="button" class="rc-back">← Close · back to storage</button>
          <h4 tabindex="-1" class="rc-openh">${esc(s.unit)} · ${esc(s.label)}</h4><p class="rc-traycount" aria-hidden="true"></p>${s.tag ? `<p class="rc-tag">${esc(s.tag)}</p>` : ''}
          <div class="rc-items">${s.items.map((it) => `<button type="button" class="rc-item" data-item="${esc(it)}" aria-label="Add ${esc(it)} to tray"><span class="supply-art art-${art(it)}" aria-hidden="true"></span><span>${esc(it)}</span><small>Add to tray</small></button>`).join('')}</div>
          ${s.photo ? `<details class="rc-photo"><summary>See the real ${s.id === 'hall' ? 'cabinet' : 'storage'}</summary><img src="${s.photo}" alt="Photo of ${esc(s.unit)}, ${esc(s.label)}" loading="lazy">${s.photo2 ? `<img src="${s.photo2}" alt="" loading="lazy">` : ''}</details>` : ''}</div>`;
      } else {
        // Carts and cabinets marked "drawn" are drawn like the 211-A cart: tiles with the real label text, one tile per bin,
        // one wide button per drawer or shelf, and the unit's name under it. The real photo stays under the drawing.
        const tags = (s) => (s.tag || '').split(' · ').filter(Boolean);
        const nice = (x) => { const l = x.toLowerCase().replace(/\b(ml|iv|ns|po|tb|abd|4x4|scd|ted|ngt)\b/g, (w) => ({ ml: 'mL', iv: 'IV', ns: 'NS', po: 'PO', tb: 'TB', abd: 'ABD', '4x4': '4×4', scd: 'SCD', ted: 'TED', ngt: 'NGT' })[w]); return (l.charAt(0).toUpperCase() + l.slice(1)).replace(/\//g, '/\u200b'); };
        const aria = (s, x) => `${esc(s.label)}${x ? ': ' + esc(nice(x)) : s.tag ? ': ' + esc(tags(s).map(nice).join(', ')) : ''}`;
        const kinds = (s) => (s.kind || 'drawer').split(' ').map((k) => 'dc-k-' + k).join(' ');
        const spotHtml = (s) => {
          const k = (s.kind || 'drawer').split(' ')[0];
          if (k === 'bins') {
            // A bin can carry more than one label (the 217 blue bins); otherwise one bin per label
            const bins = s.bins || tags(s).map((x) => [x]);
            return `<div class="dc-row ${kinds(s)}${s.bins ? ' dc-big' : ''}" role="group" aria-label="${esc(s.label)}">${bins.map((b) =>
              `<button type="button" class="dc-spot dc-bin" data-spot="${s.id}" aria-label="${aria(s, b.join(', '))}">${b.map((x) => `<span class="dc-lab">${esc(nice(x))}</span>`).join('')}</button>`).join('')}</div>`;
          }
          const stuff = '<span class="dc-stuff" aria-hidden="true"><b></b><b></b><b></b><b></b></span>';
          if (k === 'open') return `<button type="button" class="dc-spot ${kinds(s)}" data-spot="${s.id}" aria-label="${aria(s)}: ${esc(s.items.join(', ').toLowerCase())}"><span class="dc-basins" aria-hidden="true"><b></b><b></b></span><span>${esc(s.label)}</span></button>`;
          if (k === 'shelf') return `<button type="button" class="dc-spot ${kinds(s)}" data-spot="${s.id}" aria-label="${aria(s)}">${stuff}${s.tag ? `<span class="dc-edge">${tags(s).map((x) => `<i>${esc(nice(x))}</i>`).join('')}</span>` : `<span>${esc(s.label)}</span>`}</button>`;
          const text = s.tag ? tags(s).map(nice).join(' / ') : s.label;
          return `<button type="button" class="dc-spot ${kinds(s)}" data-spot="${s.id}" aria-label="${aria(s)}"><span>${esc(text)}</span></button>`;
        };
        // A locked drawer (Extra supplies) is drawn but can't be opened in the practice
        const lockedHtml = (u) => (u.locked ? `<div class="dc-locked" aria-hidden="true"><span>${esc(nice(u.locked))}</span><b>🔒</b></div>` : '');
        const drawn = (u) => `<div class="rc-unit rc-dunit"><h4>${esc(u.name)}</h4><p class="rc-cabtip">${esc(u.tip || 'Select a shelf to open it.')}</p>
          <div class="dc-scene"><div class="rc-drawn rc-${u.drawn}">${u.drawn === 'med' ? '<div class="dc-monitor" aria-hidden="true">ATU<br>Simulation Hospital</div><div class="dc-top" aria-hidden="true"></div>' : ''}
            <div class="dc-body">${u.spots.map(spotHtml).join('')}${lockedHtml(u)}</div>
            ${u.drawn === 'med' ? '<div class="dc-wheels" aria-hidden="true"><span></span><span></span></div>' : ''}<p class="dc-cap">${esc(u.name)}</p></div></div>
          ${u.photo ? `<details class="rc-photo"><summary>See the real ${u.drawn === 'med' ? 'cart' : 'cabinet'}</summary><img src="${u.photo}" alt="Photo of the ${esc(u.name.toLowerCase())}" loading="lazy"></details>` : ''}</div>`;
        box.innerHTML = units.map((u) => u.drawn ? drawn(u) : `<div class="rc-unit${u.name === 'Hallway' ? ' hall' : ''}"><h4>${esc(u.name)}</h4><div class="rc-spots">${u.spots.map((s) =>
          `<button type="button" class="rc-spot" data-spot="${s.id}"><b>${esc(s.label)}</b>${s.tag ? `<span>${esc(s.tag)}</span>` : ''}</button>`).join('')}</div></div>`).join('');
      }
      glow();
    }
    function drawTray() {
      const c = $('.rc-traycount');
      if (c) c.textContent = tray.length ? `In your tray (${tray.length}): ${tray.join(', ')}` : 'Your tray is empty.';
      $('.rc-trayh').textContent = `Your supply tray · ${tray.length} of ${needCount(proc)} items`;
      const t = $('.rc-tray');
      t.innerHTML = tray.length ? tray.map((it, i) => `<button type="button" class="rc-chip" data-rm="${i}" aria-label="Remove ${esc(it)} from tray">${esc(it)} <span aria-hidden="true">×</span></button>`).join('') : '<p class="rc-empty">Empty. Open a drawer or shelf and add what you need.</p>';
    }
    function drawHint() {
      const b = $('.rc-hint'), btn = $('.rc-hintbtn');
      if (!hint) { b.innerHTML = ''; btn.textContent = 'Need a hint?'; return; }
      let html = `<div class="rc-hintbox"><p>${esc(proc.tip)}</p>`;
      if (hint >= 2) {
        html += `<ul>${proc.need.map((n) => `<li class="${met(n) ? 'got' : ''}">${esc(needLabel(n))} · ${esc([...new Set(needItems(n).flatMap(where))].join(' or '))}</li>`).join('')}</ul>`;
        html += `<p>${stillNeeded().length ? 'Glowing drawers and shelves have what you still need.' : 'You have everything. Press Check my supplies.'}</p>`;
      }
      b.innerHTML = html + '</div>';
      btn.textContent = hint >= 2 ? 'Hide hint' : 'Show me where';
    }
    function glow() {
      host.querySelectorAll('.hint-glow').forEach((e) => e.classList.remove('hint-glow'));
      if (hint < 2) return;
      const want = stillNeeded().flatMap(needItems);
      spots.forEach((s) => { if (s.items.some((i) => want.includes(i))) { host.querySelectorAll(`[data-spot="${s.id}"]`).forEach((b) => b.classList.add('hint-glow')); } });
      host.querySelectorAll('.rc-item').forEach((b) => { if (want.includes(b.dataset.item)) b.classList.add('hint-glow'); });
    }
    function setProc(id) {
      proc = R.procs.find((p) => p.id === id) || R.procs[0];
      tray = []; open = null; hint = 0;
      $('.rc-proc').value = proc.id;
      $('.rc-prompt').innerHTML = `Gather everything for <b>${esc(proc.name.split(' · ')[0])}</b> from the ${esc(R.name.split(' · ')[0])} storage.${done.has(proc.id) ? ' <span class="rc-donebadge">✓ Done before</span>' : ''}`;
      $('.rc-fb').textContent = ''; $('.gs-win').hidden = true;
      marks(); drawStore(); drawTray(); drawHint();
    }
    function check() {
      const missing = stillNeeded().map(needLabel);
      const allowed = proc.need.flatMap(needItems);
      const counts = {};
      tray.forEach((t) => { counts[t] = (counts[t] || 0) + 1; });
      const extra = Object.keys(counts).filter((t) => !allowed.includes(t));
      const fb = $('.rc-fb');
      if (missing.length || extra.length) {
        fb.className = 'rc-fb bad';
        fb.textContent = (missing.length ? 'Still needed: ' + missing.join('; ') + '. ' : '') + (extra.length ? 'Not needed for this procedure: ' + extra.join(', ') + '. Put it back.' : '');
        return;
      }
      fb.className = 'rc-fb good';
      fb.textContent = 'This checks the supply list only, not technique.';
      if (!done.has(proc.id)) { done.add(proc.id); if (opts.onDone) opts.onDone(proc.id); }
      marks();
      const left = R.procs.find((p) => !done.has(p.id)), win = $('.gs-win');
      win.innerHTML = `<p><b>✓ Tray complete: ${esc(short(proc))}.</b> ${done.size === 1 ? 'That’s the 1 procedure you need here.' : `You’ve done ${done.size} procedures here.`}${left ? ' Practice another if you like.' : ''}</p>${left ? '<button class="btn" type="button" data-next>Try another procedure →</button>' : ''}`;
      win.hidden = false;
    }

    host.addEventListener('click', (e) => {
      const sp = e.target.closest('[data-spot]');
      if (sp) { open = spots.find((s) => s.id === sp.dataset.spot); drawStore(); drawTray(); $('.rc-openh').focus(); return; }
      if (e.target.closest('.rc-back')) { const was = open.id; open = null; drawStore(); const b = host.querySelector(`[data-spot="${was}"]`); if (b) b.focus(); return; }
      const it = e.target.closest('[data-item]');
      if (it) { tray.push(it.dataset.item); drawTray(); drawHint(); glow(); $('.rc-fb').textContent = it.dataset.item + ' added to your tray.'; $('.rc-fb').className = 'rc-fb'; $('.gs-win').hidden = true; return; }
      const rm = e.target.closest('[data-rm]');
      if (rm) { tray.splice(+rm.dataset.rm, 1); drawTray(); drawHint(); glow(); $('.rc-trayh').focus(); return; }
      if (e.target.closest('.rc-hintbtn')) { hint = hint >= 2 ? 0 : hint + 1; drawHint(); glow(); return; }
      if (e.target.closest('.rc-check')) return check();
      if (e.target.closest('.rc-reset')) return setProc(proc.id);
      if (e.target.closest('[data-next]')) { const left = R.procs.find((p) => !done.has(p.id)); if (left) { setProc(left.id); $('.rc-proc').focus(); $('.rc-proc').scrollIntoView({ block: 'center', behavior: 'smooth' }); } return; }
    });
    $('.rc-proc').addEventListener('change', (e) => setProc(e.target.value));
    setProc(R.procs[0].id);
  }

  window.SimRoomCarts = { mount, ROOMS };
})();
