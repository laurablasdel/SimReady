// Birthing bed practice game (211-E prep, part 7). A drawn side view of the bed:
// students tap the right part for each step. Works by mouse, touch and keyboard.
// Steps match the order activity in prep-211e.js. Clinical wording is a draft for faculty review.
window.BedGame = (function () {
  'use strict';
  const STEPS = [
    { goal: 'Make sure the bed can’t roll before anything else.', hint: 'Tap the brake pedal at the base of the bed.', why: 'She will push against the bed. A bed that moves is a fall risk.' },
    { goal: 'Get ready for the baby: turn on the infant warmer and bring the delivery cart to the foot of the bed.', hint: 'Tap the warmer’s power switch and the covered delivery cart.', why: 'The warmer takes a few minutes to heat, and a newborn loses heat fast.' },
    { goal: 'Bring up both stirrups from the sides of the bed and set them to the same height.', hint: 'Tap each stirrup stored along the side of the bed, then match their heights.', why: 'Set the stirrups before her legs go in, and keep them even so they don’t pull on her hips.' },
    { goal: 'Move her down so her hips are at the end of the bed.', hint: 'Tap her hips.', why: 'Her hips need to be at the end of the bed for the delivery.' },
    { goal: 'Put her legs in the stirrups.', hint: 'Tap her legs.', why: 'Lifting both legs together, with a helper, protects her hips and back.' },
    { goal: 'Last: take the foot section off the bed and set it aside.', hint: 'Tap the release under the foot end, then the foot section.', why: 'Doing this last keeps her legs supported the whole time.' },
  ];
  // Which step each part belongs to.
  const PART_STEP = { brake: 0, warmer: 1, cart: 1, stirN: 2, stirF: 2, hips: 3, legs: 4, release: 5, foot: 5 };
  const NAMES = { brake: 'Brake pedal', warmer: 'Infant warmer power switch', cart: 'Delivery cart (covered)', stirN: 'Near stirrup', stirF: 'Far stirrup', hips: 'Her hips', legs: 'Her legs', release: 'Foot section release', foot: 'Foot section of the bed' };

  function mount(el, opts) {
    opts = opts || {};
    let st, wrong;
    const reset = () => { st = { step: 0, brake: 0, warmer: 0, cart: 0, stirN: 0, stirF: 0, hN: 2, hF: 4, locked: 0, hips: 0, legs: 0, release: 0, foot: 0, done: 0 }; wrong = 0; };
    reset();

    const T = (id, inner, hit) => `<g class="bg-t" data-p="${id}"><title>${NAMES[id]}</title>${inner}<rect class="bg-hl" x="${hit[0]}" y="${hit[1]}" width="${hit[2]}" height="${hit[3]}" rx="8"/></g>`;

    function svg() {
      const s = st, sh = s.hips ? 46 : 0; // her body shifts toward the foot
      const hN = 150 - s.hN * 14, hF = 150 - s.hF * 14; // stirrup cradle height (y)
      const stir = (id, dx, dy, up, h, cls) => up
        ? `<g class="bg-stir ${cls}" transform="translate(${dx},${dy})"><path d="M560 300 L600 ${h + 22}" /><rect x="586" y="${h}" width="54" height="22" rx="10"/></g>`
        : `<g class="bg-stir ${cls}" transform="translate(${dx},${dy})"><path d="M470 324 L578 324"/><rect x="446" y="314" width="28" height="20" rx="6"/></g>`;
      const legs = s.legs
        ? `<path class="bg-skin" d="M${560 + sh} 268 L${676} ${Math.min(hN, hF) - 18} L${626} ${Math.min(hN, hF) + 10}" stroke-width="26" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`
        : `<rect class="bg-gown" x="${560 + sh}" y="${256}" width="${168 - sh}" height="26" rx="12"/><circle class="bg-skin" cx="${730}" cy="269" r="11"/>`;
      return `<svg viewBox="0 36 1000 404" class="bg-svg" role="img" aria-label="Birthing bed, side view, with the infant warmer and the delivery cart. Use the part buttons under the drawing.">
        <rect x="0" y="0" width="1000" height="440" class="bg-wall"/><rect x="0" y="414" width="1000" height="26" class="bg-floor"/>
        <!-- infant warmer (right) -->
        <g class="bg-warmer${s.warmer ? ' on' : ''}">
          <rect x="930" y="70" width="10" height="344"/><rect x="880" y="60" width="108" height="26" rx="6" class="bg-head"/>
          ${s.warmer ? '<path class="bg-glow" d="M890 90 L870 240 L998 240 L978 90 Z"/>' : ''}
          <rect x="868" y="240" width="128" height="36" rx="6" class="bg-bassinet"/><rect x="900" y="400" width="80" height="10" rx="4"/>
          <text x="934" y="52" text-anchor="middle" class="bg-lab">Infant warmer</text>
        </g>
        ${T('warmer', `<rect x="922" y="296" width="26" height="22" rx="4" class="bg-switch${s.warmer ? ' on' : ''}"/><text x="935" y="336" text-anchor="middle" class="bg-small">${s.warmer ? 'ON' : 'OFF'}</text>`, [910, 288, 50, 54])}
        <!-- bed base -->
        <g class="bg-bed">
          <rect x="230" y="330" width="380" height="40" rx="8"/><circle cx="252" cy="396" r="17"/><circle cx="588" cy="396" r="17"/>
          <rect x="140" y="300" width="${s.foot ? 420 : 600}" height="20" rx="6" class="bg-frame"/>
          <path d="M146 302 L232 200 L250 210 L176 302 Z" class="bg-mat"/>
          <rect x="176" y="284" width="384" height="18" rx="6" class="bg-mat"/>
        </g>
        ${T('brake', `<rect x="380" y="376" width="70" height="14" rx="4" class="bg-pedal${s.brake ? ' on' : ''}"/><text x="415" y="406" text-anchor="middle" class="bg-small">${s.brake ? 'LOCKED' : 'Brake'}</text>`, [370, 368, 90, 44])}
        <!-- far stirrup (behind her) -->
        ${T('stirF', stir('stirF', 14, -10, s.stirF, hF, 'far'), s.stirF ? [588, hF - 14, 70, 40] : [452, 298, 136, 18])}
        <!-- patient -->
        <g class="bg-body" transform="translate(${sh},0)">
          <circle cx="205" cy="214" r="24" class="bg-skin"/><path d="M190 226 L228 210 L360 268 L360 284 L200 284 Z" class="bg-gown"/>
          <ellipse cx="390" cy="256" rx="64" ry="36" class="bg-gown"/>
        </g>
        ${T('hips', `<ellipse cx="${520 + sh}" cy="268" rx="52" ry="22" class="bg-gown"/>`, [462 + sh, 240, 116, 56])}
        ${T('legs', legs, s.legs ? [596, Math.min(hN, hF) - 40, 100, 310 - Math.min(hN, hF)] : [556 + sh, 244, 186 - sh, 50])}
        <!-- near stirrup (in front of her) -->
        ${T('stirN', stir('stirN', 0, 0, s.stirN, hN, 'near'), s.stirN ? [574, hN - 14, 70, 40] : [440, 316, 150, 22])}
        <!-- foot section -->
        ${T('foot', `<g transform="${s.foot ? 'translate(-540,96)' : ''}"><rect x="560" y="300" width="180" height="20" rx="6" class="bg-frame"/><rect x="560" y="284" width="180" height="18" rx="6" class="bg-mat"/>${s.foot ? '<text x="650" y="274" text-anchor="middle" class="bg-small">Foot section, set aside</text>' : ''}</g>`, s.foot ? [10, 372, 200, 46] : [556, 280, 188, 44])}
        ${s.foot ? '' : T('release', `<rect x="704" y="322" width="34" height="14" rx="4" class="bg-rel${s.release ? ' on' : ''}"/>`, [696, 318, 50, 26])}
        <!-- delivery cart -->
        ${T('cart', `<g transform="translate(${s.cart ? 730 : 0},0)"><rect x="20" y="${s.cart ? 352 : 330}" width="100" height="${s.cart ? 52 : 74}" rx="6" class="bg-drape"/><circle cx="36" cy="408" r="7"/><circle cx="104" cy="408" r="7"/><text x="70" y="${s.cart ? 382 : 370}" text-anchor="middle" class="bg-small light">Delivery cart</text></g>`, s.cart ? [744, 344, 112, 74] : [12, 322, 116, 96])}
        <text x="190" y="170" class="bg-lab">Head of bed</text><text x="${s.foot ? 520 : 690}" y="276" class="bg-lab" text-anchor="end"></text>
      </svg>`;
    }

    el.innerHTML = `<div class="bg-game">
      <div class="bg-bar"><span class="bg-count" aria-hidden="true"></span><p class="bg-goal" aria-live="polite"></p></div>
      <div class="bg-stage"></div>
      <div class="bg-parts" role="group" aria-label="Parts of the bed"><span>Or choose a part:</span>${Object.keys(NAMES).sort((a, b) => NAMES[a].localeCompare(NAMES[b])).map((k) => `<button type="button" class="btn" data-p="${k}">${NAMES[k]}</button>`).join('')}</div>
      <div class="bg-extra" aria-live="polite"></div>
      <div class="row"><button type="button" class="btn bg-hintb">Need a hint?</button><button type="button" class="btn bg-again" hidden>Play again</button></div>
      <p class="fb bg-fb" aria-live="polite"></p></div>`;
    const stage = el.querySelector('.bg-stage'), goal = el.querySelector('.bg-goal'), cnt = el.querySelector('.bg-count'),
      extra = el.querySelector('.bg-extra'), fb = el.querySelector('.bg-fb'), again = el.querySelector('.bg-again'), hintB = el.querySelector('.bg-hintb');

    const say = (cls, html) => { fb.className = 'fb bg-fb ' + cls; fb.innerHTML = html; };
    function draw(focusId) {
      stage.innerHTML = svg();
      cnt.textContent = st.done ? 'Done' : `Step ${st.step + 1} of 6`;
      goal.innerHTML = st.done ? '<b>The bed is ready for the delivery.</b>' : STEPS[st.step].goal;
      hintB.disabled = !!st.done; again.hidden = !st.done;
      el.querySelectorAll('.bg-parts [data-p]').forEach((b) => b.classList.toggle('done', !!st[b.dataset.p]));
      if (focusId) el.querySelector(`.bg-parts [data-p="${focusId}"]`)?.focus();
    }
    function advance(focusId) {
      const s = st;
      const stepDone = [s.brake, s.warmer && s.cart, s.stirN && s.stirF && s.locked, s.hips, s.legs, s.foot];
      while (st.step < 6 && stepDone[st.step]) st.step++;
      if (st.step >= 6 && !st.done) {
        st.done = 1; draw();
        say('ok', `<strong>✓ The bed is ready.</strong> You locked it, warmed up for the baby, set both stirrups level, moved her down, lifted both legs together, and took the foot section off last. ${wrong ? `Wrong taps: ${wrong}.` : 'No wrong taps.'}`);
        if (opts.onDone) opts.onDone({ wrong });
        again.focus();
        return;
      }
      draw(focusId);
    }
    function heights() {
      extra.innerHTML = `<div class="bg-heights" role="group" aria-label="Stirrup heights">
        <p><b>Set both stirrups to the same height, then lock them.</b></p>
        ${[['N', 'Near stirrup'], ['F', 'Far stirrup']].map(([k, n]) => `<span class="bg-h">${n}: <button type="button" class="btn" data-h="${k}" data-d="-1" aria-label="${n} lower">Lower</button> <b aria-live="polite">${st['h' + k]}</b> <button type="button" class="btn" data-h="${k}" data-d="1" aria-label="${n} higher">Higher</button></span>`).join('')}
        <button type="button" class="btn primary" data-lock="1">Lock both stirrups</button></div>`;
    }
    extra.addEventListener('click', (e) => {
      const b = e.target.closest('button'); if (!b) return;
      if (b.dataset.h) { const k = 'h' + b.dataset.h; st[k] = Math.max(1, Math.min(5, st[k] + +b.dataset.d)); heights(); draw(); extra.querySelector(`[data-h="${b.dataset.h}"][data-d="${b.dataset.d}"]`).focus(); return; }
      if (b.dataset.lock) {
        if (st.hN !== st.hF) { wrong++; say('no', '<strong>Not level yet.</strong> The two stirrups are at different heights. Uneven stirrups pull on her hips and back.'); return; }
        st.locked = 1; extra.innerHTML = ''; say('ok', '✓ Both stirrups are up, level and locked.'); advance('stirF'); return;
      }
      if (b.dataset.leg) {
        if (b.dataset.leg === 'one') { wrong++; say('no', '<strong>Not that way.</strong> Lifting one leg at a time twists her hips and strains her lower back. Lift both together, with a helper.'); return; }
        st.legs = 1; extra.innerHTML = ''; say('ok', '✓ Both legs are in the stirrups. Check that she’s comfortable.'); advance('legs');
      }
    });
    function tap(p) {
      if (st.done) return;
      const ps = PART_STEP[p];
      if (st[p]) { say('', `${NAMES[p]}: already done.`); return; }
      if (ps > st.step) { wrong++; say('no', `<strong>Not yet.</strong> ${STEPS[st.step].goal} ${STEPS[st.step].why}`); return; }
      switch (p) {
        case 'brake': st.brake = 1; say('ok', '✓ The brake is on. Push gently on the bed to check it doesn’t roll.'); break;
        case 'warmer': st.warmer = 1; say('ok', '✓ The warmer is on and heating up.'); break;
        case 'cart': st.cart = 1; say('ok', '✓ The delivery cart is at the foot of the bed, still covered with its blue drape.'); break;
        case 'stirN': case 'stirF': st[p] = 1; say('ok', `✓ ${NAMES[p]} is up out of its holder.`); if (st.stirN && st.stirF) { heights(); draw(); extra.querySelector('button').focus(); return; } break;
        case 'hips': st.hips = 1; say('ok', '✓ Her hips are at the end of the bed. Keep her covered.'); break;
        case 'legs':
          extra.innerHTML = `<div class="bg-heights" role="group" aria-label="How to lift her legs"><p><b>How do you lift her legs into the stirrups?</b></p>
            <button type="button" class="btn" data-leg="one">One leg, then the other</button> <button type="button" class="btn" data-leg="both">Both legs together, with a helper</button></div>`;
          extra.querySelector('button').focus(); return;
        case 'release': st.release = 1; say('ok', '✓ The foot section is unlatched. Tell her what you’re doing, then pull it off.'); draw('release'); return;
        case 'foot':
          if (!st.release) { say('no', '<strong>It’s still latched.</strong> Find the release under the foot end first.'); return; }
          st.foot = 1; say('ok', '✓ The foot section is off and set aside. The provider can reach the delivery.'); break;
      }
      advance(p);
    }
    stage.addEventListener('click', (e) => { const g = e.target.closest('[data-p]'); if (g) tap(g.dataset.p); });
    el.querySelector('.bg-parts').addEventListener('click', (e) => { const b = e.target.closest('[data-p]'); if (b) tap(b.dataset.p); });
    hintB.onclick = () => { say('hint', `<b>Hint:</b> ${STEPS[st.step].hint} ${STEPS[st.step].why}`); };
    again.onclick = () => { reset(); extra.innerHTML = ''; say('', ''); draw(); el.querySelector('.bg-parts [data-p]')?.focus(); };
    if (opts.done) { st = { step: 6, brake: 1, warmer: 1, cart: 1, stirN: 1, stirF: 1, hN: 3, hF: 3, locked: 1, hips: 1, legs: 1, release: 1, foot: 1, done: 1 }; say('ok', '<strong>✓ The bed is ready.</strong> Select Play again to practice it again.'); }
    draw();
  }
  return { mount };
})();
