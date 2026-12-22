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
      const hN = 150 - s.hN * 14, hF = 150 - s.hF * 14, hm = Math.min(hN, hF); // stirrup boot height (y)
      const stir = (dx, dy, up, h, cls) => up
        ? `<g class="bg-stir ${cls}" transform="translate(${dx},${dy})"><path class="bg-post" d="M575 308 L640 ${h + 22}"/><circle cx="575" cy="308" r="7" class="bg-joint"/><rect x="626" y="${h}" width="78" height="26" rx="13" class="bg-boot"/><path d="M636 ${h + 8} h58" class="bg-bootline"/></g>`
        : `<g class="bg-stir ${cls}" transform="translate(${dx},${dy})"><path class="bg-post" d="M476 326 L586 326"/><rect x="436" y="314" width="44" height="24" rx="12" class="bg-boot"/></g>`;
      const legs = s.legs
        ? `<path class="bg-limb" d="M${551 + sh - 46} 262 L620 ${hm - 26}"/><path class="bg-limb shin" d="M620 ${hm - 26} L690 ${hm + 6}"/><circle cx="620" cy="${hm - 26}" r="13" class="bg-knee"/>`
        : `<path class="bg-sheet" d="M${536 + sh} 258 q${(200 - sh) / 2} -8 ${196 - sh} 4 v24 h-${196 - sh} z"/><ellipse cx="744" cy="266" rx="11" ry="15" class="bg-foot"/>`;
      return `<svg viewBox="0 30 1000 410" class="bg-svg" role="img" aria-label="Birthing bed, side view, with the infant warmer and the delivery cart. Use the part buttons under the drawing.">
        <defs>
          <linearGradient id="bgg-wall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#eef5f3"/><stop offset="1" stop-color="#dbe8e4"/></linearGradient>
          <linearGradient id="bgg-floor" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c3cfcb"/><stop offset="1" stop-color="#a9b8b3"/></linearGradient>
          <linearGradient id="bgg-metal" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d9e1e3"/><stop offset="1" stop-color="#9eacb0"/></linearGradient>
          <linearGradient id="bgg-shell" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f4f6f7"/><stop offset="1" stop-color="#c9d2d5"/></linearGradient>
          <linearGradient id="bgg-mat" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7cc0dc"/><stop offset="1" stop-color="#3f88ad"/></linearGradient>
          <linearGradient id="bgg-gown" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d3e6f5"/><stop offset="1" stop-color="#9dbfdf"/></linearGradient>
          <linearGradient id="bgg-drape" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#3b82c9"/><stop offset="1" stop-color="#1f5797"/></linearGradient>
          <linearGradient id="bgg-glow" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffb347" stop-opacity=".75"/><stop offset="1" stop-color="#ffcf87" stop-opacity="0"/></linearGradient>
        </defs>
        <rect x="0" y="0" width="1000" height="440" fill="url(#bgg-wall)"/>
        <rect x="0" y="404" width="1000" height="36" fill="url(#bgg-floor)"/><rect x="0" y="398" width="1000" height="8" fill="#b4c2be"/>
        <!-- headwall behind the head of the bed -->
        <g class="bg-headwall"><rect x="10" y="112" width="112" height="128" rx="8"/><rect x="20" y="128" width="26" height="18" rx="3" class="o2"/><text x="33" y="160" text-anchor="middle" class="bg-tiny">O₂</text><rect x="54" y="128" width="26" height="18" rx="3"/><text x="67" y="160" text-anchor="middle" class="bg-tiny">AIR</text><rect x="88" y="128" width="26" height="18" rx="3"/><text x="101" y="160" text-anchor="middle" class="bg-tiny">VAC</text><path d="M33 146 v26" class="bg-hose"/><rect x="24" y="170" width="18" height="34" rx="6" class="bg-flow"/></g>
        <!-- shadows -->
        <ellipse cx="430" cy="414" rx="250" ry="9" class="bg-shadow"/><ellipse cx="935" cy="412" rx="62" ry="6" class="bg-shadow"/>
        <!-- infant warmer -->
        <g class="bg-warmer${s.warmer ? ' on' : ''}">
          ${s.warmer ? '<path d="M894 104 L872 238 L998 238 L986 104 Z" fill="url(#bgg-glow)"/>' : ''}
          <rect x="926" y="96" width="12" height="304" fill="url(#bgg-metal)"/>
          <path d="M878 70 h112 a8 8 0 0 1 8 8 v18 a8 8 0 0 1 -8 8 h-112 a8 8 0 0 1 -8 -8 v-18 a8 8 0 0 1 8 -8z" fill="url(#bgg-shell)" stroke="#8d9a9d" stroke-width="2"/>
          <rect x="886" y="94" width="96" height="8" rx="3" class="bg-heater"/>
          <rect x="874" y="236" width="122" height="24" rx="8" fill="url(#bgg-shell)" stroke="#8d9a9d" stroke-width="2"/><rect x="878" y="214" width="114" height="24" rx="4" class="bg-wall-clear"/>
          <path d="M890 398 h90 M900 398 v-10 M970 398 v-10" stroke="#7e8b8e" stroke-width="6" stroke-linecap="round"/><circle cx="894" cy="404" r="6" class="bg-caster"/><circle cx="976" cy="404" r="6" class="bg-caster"/>
          <text x="934" y="58" text-anchor="middle" class="bg-lab">Infant warmer</text>
        </g>
        ${T('warmer', `<rect x="900" y="278" width="64" height="48" rx="7" class="bg-panel"/><rect x="908" y="285" width="30" height="14" rx="2" class="bg-screen${s.warmer ? ' on' : ''}"/><text x="923" y="296" text-anchor="middle" class="bg-tiny scr">${s.warmer ? '36.5' : '---'}</text><circle cx="951" cy="292" r="8" class="bg-power${s.warmer ? ' on' : ''}"/><text x="932" y="318" text-anchor="middle" class="bg-tiny">${s.warmer ? 'ON' : 'OFF'}</text>`, [894, 272, 76, 60])}
        <!-- bed: base, lift column, casters -->
        <g class="bg-bed">
          <rect x="350" y="312" width="150" height="34" fill="url(#bgg-metal)"/>
          <path d="M226 346 h400 a14 14 0 0 1 14 14 v12 a6 6 0 0 1 -6 6 h-416 a6 6 0 0 1 -6 -6 v-12 a14 14 0 0 1 14 -14z" fill="url(#bgg-shell)" stroke="#8d9a9d" stroke-width="2"/>
          ${[256, 604].map((x) => `<rect x="${x - 5}" y="376" width="10" height="12" fill="#7e8b8e"/><circle cx="${x}" cy="396" r="14" class="bg-caster"/><circle cx="${x}" cy="396" r="5" fill="#9aa7aa"/>`).join('')}
          <rect x="132" y="168" width="20" height="146" rx="9" class="bg-board"/>
          <rect x="150" y="298" width="${s.foot ? 412 : 604}" height="18" rx="6" fill="url(#bgg-metal)" stroke="#7e8b8e" stroke-width="1.5"/>
          <rect x="166" y="282" width="168" height="20" rx="9" fill="url(#bgg-mat)" stroke="#2f6f90" stroke-width="1.5" transform="rotate(-40 170 300)"/>
          <rect x="282" y="282" width="282" height="20" rx="9" fill="url(#bgg-mat)" stroke="#2f6f90" stroke-width="1.5"/>
          <text x="142" y="160" text-anchor="middle" class="bg-lab">Head</text>
        </g>
        ${T('brake', `<path d="M384 384 h80 a6 6 0 0 1 6 6 v4 a6 6 0 0 1 -6 6 h-80 a6 6 0 0 1 -6 -6 v-4 a6 6 0 0 1 6 -6z" class="bg-pedal${s.brake ? ' on' : ''}"/><text x="424" y="425" text-anchor="middle" class="bg-small">${s.brake ? 'BRAKE ON' : 'Brake'}</text>`, [370, 376, 108, 56])}
        <!-- far stirrup (behind her) -->
        ${T('stirF', stir(14, -8, s.stirF, hF, 'far'), s.stirF ? [636, hF - 12, 84, 44] : [446, 300, 150, 22])}
        <!-- patient (SimMom) -->
        <g class="bg-body">
          <path d="M262 206 Q300 190 336 214 L${470 + sh} 250 L${478 + sh} 284 L300 292 L258 244 Z" fill="url(#bgg-gown)" stroke="#7d9fc2" stroke-width="2"/>
          <ellipse cx="${398 + sh / 2}" cy="240" rx="${66 + sh / 4}" ry="42" fill="url(#bgg-gown)" stroke="#7d9fc2" stroke-width="2"/><path d="M${366 + sh / 2} 214 q22 -12 52 -4" class="bg-shine"/>
          <circle cx="282" cy="176" r="23" class="bg-face"/><path d="M262 166 q8 -26 36 -16 q-22 2 -26 30 q-10 4 -10 -14z" class="bg-hair"/>
          <path d="M296 214 Q318 246 352 262" class="bg-arm"/><circle cx="356" cy="263" r="8" class="bg-face"/>
        </g>
        ${T('hips', `<ellipse cx="${506 + sh}" cy="268" rx="48" ry="21" fill="url(#bgg-gown)" stroke="#7d9fc2" stroke-width="2"/>`, [454 + sh, 240, 108, 56])}
        ${T('legs', legs, s.legs ? [590, hm - 46, 116, 316 - hm] : [530 + sh, 246, 230 - sh, 44])}
        <!-- near stirrup (in front of her) -->
        ${T('stirN', stir(0, 0, s.stirN, hN, 'near'), s.stirN ? [620, hN - 12, 92, 50] : [430, 310, 162, 32])}
        <!-- foot section and footboard -->
        ${T('foot', `<g transform="${s.foot ? 'translate(-560,96)' : ''}"><rect x="562" y="298" width="190" height="18" rx="6" fill="url(#bgg-metal)" stroke="#7e8b8e" stroke-width="1.5"/><rect x="564" y="282" width="186" height="20" rx="9" fill="url(#bgg-mat)" stroke="#2f6f90" stroke-width="1.5"/><rect x="746" y="252" width="18" height="66" rx="8" class="bg-board"/>${s.foot ? '<text x="660" y="270" text-anchor="middle" class="bg-small">Foot section, set aside</text>' : '<text x="755" y="244" text-anchor="middle" class="bg-lab">Foot</text>'}</g>`, s.foot ? [0, 340, 212, 76] : [556, 248, 212, 72])}
        ${s.foot ? '' : T('release', `<rect x="704" y="318" width="40" height="14" rx="5" class="bg-rel${s.release ? ' on' : ''}"/><path d="M712 325 h24" stroke="#6b4d0c" stroke-width="2"/>`, [696, 314, 56, 30])}
        <!-- delivery cart, covered with its blue drape -->
        ${T('cart', `<g transform="translate(${s.cart ? 752 : 0},0)"><ellipse cx="70" cy="413" rx="56" ry="5" class="bg-shadow"/><path d="M24 404 v-12 M116 404 v-12" stroke="#7e8b8e" stroke-width="5"/><circle cx="28" cy="406" r="6" class="bg-caster"/><circle cx="112" cy="406" r="6" class="bg-caster"/>
          <path d="M18 318 q52 -14 104 0 l6 76 q-58 8 -116 0 z" fill="url(#bgg-drape)" stroke="#173f6e" stroke-width="2"/><path d="M44 322 q-4 34 2 70 M70 318 q4 38 0 78 M96 322 q6 34 0 70" class="bg-fold"/><text x="70" y="362" text-anchor="middle" class="bg-small light">Delivery</text><text x="70" y="378" text-anchor="middle" class="bg-small light">cart</text></g>`, s.cart ? [762, 310, 124, 104] : [10, 310, 124, 104])}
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
