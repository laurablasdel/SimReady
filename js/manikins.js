/* Meet your manikin: data.
   Body diagrams are simple front views (patient's right is on the viewer's left).
   DRAFT: what each manikin can do still needs the Simulation Technician's confirmation.
   Care rules come from the revised CSLC Policies and Procedures Manual, section 2.15. */
window.SIMREADY_MANIKINS = (() => {
  // Body shapes, drawn from a few measurements so adult, child and infant share one style.
  // Coordinates are in a 300 x 480 box. Smooth outlines, molded face and a printed gown,
  // in the plain skin tone of a high-fidelity manikin.
  function body(p) {
    const c = 150, { hy, rx, ry, sh, half, waist, hip, armEnd, legEnd, limb, neck, diaper } = p;
    const R = (n) => Math.round(n * 10) / 10;
    const mirror = (d) => d.replace(/(-?[\d.]+) (-?[\d.]+)/g, (_, x, y) => `${R(300 - x)} ${y}`);
    // Torso (shoulders, waist, hips)
    const torso = `M${c - half} ${sh} Q${c} ${sh - 14} ${c + half} ${sh} Q${c + half + 14} ${sh + 4} ${c + half + 12} ${sh + 30} L${c + half + 4} ${waist} Q${c + half} ${R((waist + hip) / 2)} ${c + half + 8} ${hip} Q${c} ${hip + 18} ${c - half - 8} ${hip} Q${c - half} ${R((waist + hip) / 2)} ${c - half - 4} ${waist} L${c - half - 12} ${sh + 30} Q${c - half - 14} ${sh + 4} ${c - half} ${sh}Z`;
    // Patient's right arm (viewer's left), tapered from shoulder to wrist; mirrored for the left
    const ax = c - half - 12;
    const arm = `M${ax + 8} ${sh + 2} Q${ax - 12} ${sh + 4} ${ax - 14} ${sh + 30} L${ax - 18} ${armEnd} Q${ax - 18 + limb / 2} ${armEnd + 4} ${ax - 18 + limb} ${armEnd} L${ax + 8} ${sh + 46} Z`;
    const handX = ax - 18 + limb / 2, handY = armEnd + 14;
    // Patient's right leg; mirrored for the left
    const leg = `M${c - half + 2} ${hip - 10} Q${c - half - 2} ${R((hip + legEnd) / 2)} ${c - half + 10} ${legEnd} L${c - 10} ${legEnd} Q${c - 6} ${R((hip + legEnd) / 2)} ${c - 2} ${hip + 6} Z`;
    const footX = R((c - half + 10 + c - 10) / 2), footY = legEnd + 10;
    const neckD = neck ? `M${c - neck} ${hy + ry - 6} L${c - neck} ${sh - 4} Q${c} ${sh + 2} ${c + neck} ${sh - 4} L${c + neck} ${hy + ry - 6} Z` : '';
    const ey = hy - ry * 0.08, ex = rx * 0.38, er = rx * 0.13;
    const figure = `
      <defs><linearGradient id="mk-shade" x1="0" x2="1"><stop offset="0" stop-color="#000" stop-opacity=".10"/><stop offset=".35" stop-color="#000" stop-opacity="0"/><stop offset=".7" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".12"/></linearGradient>
        <pattern id="mk-print" width="14" height="14" patternUnits="userSpaceOnUse"><circle cx="4" cy="4" r="1.6" fill="#7f95c4"/><circle cx="11" cy="11" r="1.6" fill="#7f95c4"/></pattern></defs>
      <path class="skin" d="${leg}"/><path class="skin" d="${mirror(leg)}"/>
      <ellipse class="skin" cx="${footX}" cy="${footY}" rx="${limb * 0.55}" ry="${limb * 0.42}"/><ellipse class="skin" cx="${300 - footX}" cy="${footY}" rx="${limb * 0.55}" ry="${limb * 0.42}"/>
      <path class="skin" d="${arm}"/><path class="skin" d="${mirror(arm)}"/>
      <ellipse class="skin" cx="${handX}" cy="${handY}" rx="${limb * 0.5}" ry="${limb * 0.75}"/><ellipse class="skin" cx="${300 - handX}" cy="${handY}" rx="${limb * 0.5}" ry="${limb * 0.75}"/>
      <ellipse class="skin" cx="${R(handX + limb * 0.45)}" cy="${R(handY - limb * 0.25)}" rx="${R(limb * 0.16)}" ry="${R(limb * 0.32)}" transform="rotate(-25 ${R(handX + limb * 0.45)} ${R(handY - limb * 0.25)})"/>
      <ellipse class="skin" cx="${R(300 - handX - limb * 0.45)}" cy="${R(handY - limb * 0.25)}" rx="${R(limb * 0.16)}" ry="${R(limb * 0.32)}" transform="rotate(25 ${R(300 - handX - limb * 0.45)} ${R(handY - limb * 0.25)})"/>
      <path class="crease" d="M${R(footX - limb * 0.35)} ${R((hip + legEnd) / 2 + 12)} q${R(limb * 0.35)} 5 ${R(limb * 0.7)} 0M${R(300 - footX - limb * 0.35)} ${R((hip + legEnd) / 2 + 12)} q${R(limb * 0.35)} 5 ${R(limb * 0.7)} 0"/>
      ${neckD ? `<path class="skin" d="${neckD}"/>` : ''}
      ${diaper ? `<path class="skin" d="${torso}"/><path class="crease" d="M${c - half * 0.5} ${sh + 20} q${half * 0.25} 6 ${half * 0.45} 0M${c + half * 0.05} ${sh + 20} q${half * 0.25} 6 ${half * 0.45} 0"/><circle class="crease" cx="${c}" cy="${R(waist - 6)}" r="2.5"/>
        <path class="diaper" d="M${c - half - 6} ${R(waist + 8)} Q${c} ${R(waist + 2)} ${c + half + 6} ${R(waist + 8)} L${c + half + 8} ${hip} Q${c} ${hip + 22} ${c - half - 8} ${hip} Z"/>`
      : `<path class="gown" d="${torso}"/><path class="gown-print" d="${torso}"/>
      <path class="gown-line" d="M${c - half * 0.45} ${sh - 6} Q${c} ${sh + 16} ${c + half * 0.45} ${sh - 6}"/>
      <path class="gown-line" d="M${c - half - 12} ${sh + 30} Q${c - half + 2} ${sh + 26} ${c - half + 2} ${sh + 8}M${c + half + 12} ${sh + 30} Q${c + half - 2} ${sh + 26} ${c + half - 2} ${sh + 8}"/>`}
      <ellipse class="skin" cx="${c - rx - 2}" cy="${hy}" rx="${rx * 0.16}" ry="${ry * 0.24}"/><ellipse class="skin" cx="${c + rx + 2}" cy="${hy}" rx="${rx * 0.16}" ry="${ry * 0.24}"/>
      <ellipse class="skin" cx="${c}" cy="${hy}" rx="${rx}" ry="${ry}"/><ellipse class="shade" cx="${c}" cy="${hy}" rx="${rx}" ry="${ry}"/>
      <path class="brow" d="M${c - ex - er * 1.6} ${R(ey - er * 2.4)} Q${c - ex} ${R(ey - er * 3.2)} ${c - ex + er * 1.6} ${R(ey - er * 2.4)}M${c + ex - er * 1.6} ${R(ey - er * 2.4)} Q${c + ex} ${R(ey - er * 3.2)} ${c + ex + er * 1.6} ${R(ey - er * 2.4)}"/>
      <ellipse class="eye" cx="${c - ex}" cy="${R(ey)}" rx="${R(er * 1.5)}" ry="${R(er)}"/><ellipse class="eye" cx="${c + ex}" cy="${R(ey)}" rx="${R(er * 1.5)}" ry="${R(er)}"/>
      <circle class="iris" cx="${c - ex}" cy="${R(ey)}" r="${R(er * 0.7)}"/><circle class="iris" cx="${c + ex}" cy="${R(ey)}" r="${R(er * 0.7)}"/>
      <path class="nose" d="M${c} ${R(ey + er)} Q${c - er * 1.3} ${R(hy + ry * 0.28)} ${c} ${R(hy + ry * 0.3)}"/>
      <path class="lips" d="M${R(c - rx * 0.28)} ${R(hy + ry * 0.5)} Q${c} ${R(hy + ry * 0.62)} ${R(c + rx * 0.28)} ${R(hy + ry * 0.5)}"/>
      <path class="shade" d="${torso}"/>`;
    const spots = {
      head: [c, hy, Math.round(rx * 0.9)],
      carotid: [c - (neck || 10) + 2, R(neck ? (hy + ry + sh) / 2 : sh - 6), 8],
      lungs: [R(c - half * 0.48), sh + 36, Math.round(half * 0.34)],
      heart: [R(c + half * 0.42), sh + 54, Math.round(half * 0.26)],
      abdomen: [c, R((waist + hip) / 2 - 4), Math.round(half * 0.42)],
      radial: [R(handX), armEnd - 6, 11],
      ivarm: [R(handX + 1), R(armEnd - (armEnd - sh) * 0.3), 13],
      ivarm2: [R(300 - handX - 1), R(armEnd - (armEnd - sh) * 0.3), 13],
      brachial: [R(ax - 6), R(sh + (armEnd - sh) * 0.25), 11],
      femoral: [c - 20, hip + 4, 9],
      pedal: [R(300 - footX), footY, 11],
      umbilical: [c, R(waist - 4), 10],
      fontanelle: [c, R(hy - ry * 0.72), 10],
    };
    return { figure, spots };
  }
  const BODIES = {
    adult: body({ hy: 58, rx: 28, ry: 34, sh: 114, half: 54, waist: 212, hip: 278, armEnd: 286, legEnd: 440, limb: 22, neck: 12 }),
    child: body({ hy: 66, rx: 34, ry: 40, sh: 126, half: 48, waist: 210, hip: 264, armEnd: 270, legEnd: 414, limb: 20, neck: 10 }),
    infant: body({ hy: 86, rx: 46, ry: 50, sh: 146, half: 46, waist: 214, hip: 256, armEnd: 238, legEnd: 350, limb: 26, neck: 0, diaper: true }),
  };

  // What students do at each spot. Text is shared; each manikin lists which spots it has.
  const SPOTS = {
    head: { name: 'Head and face', info: 'Talk to your patient. A faculty member answers through a speaker in the manikin, so introduce yourself and ask questions as you would with a real patient. Use your penlight to check the eyes.' },
    fontanelle: { name: 'Fontanelle', info: 'Feel the soft spot on top of your infant’s head. It can be set to feel normal or bulging.' },
    carotid: { name: 'Carotid pulse', info: 'Feel the carotid pulse on the side of the neck. Check one side at a time.' },
    radial: { name: 'Radial pulse', info: 'Feel the radial pulse at the wrist, on the thumb side.' },
    brachial: { name: 'Brachial pulse', info: 'Feel the brachial pulse on the inside of the upper arm.' },
    femoral: { name: 'Femoral pulse', info: 'Feel the femoral pulse in the groin.' },
    pedal: { name: 'Pedal pulse', info: 'Feel the pedal pulse on the top of the foot.' },
    umbilical: { name: 'Umbilical pulse', info: 'Feel your newborn’s pulse at the umbilical cord.' },
    lungs: { name: 'Lung sounds', info: 'Listen to lung sounds with your stethoscope, just as you would on a real patient. Watch the chest rise and fall too.' },
    heart: { name: 'Heart sounds', info: 'Listen to heart sounds with your stethoscope.' },
    abdomen: { name: 'Bowel sounds', info: 'Listen to bowel sounds over the abdomen.' },
    ivarm: { name: 'IV port, right arm', info: 'Your manikin already has an IV port on the right arm. Use it to give IV fluids and IV medications.' },
    ivarm2: { name: 'IV port, left arm', info: 'SimMom has a second IV port on her left arm, so she can have two IV lines.' },
  };

  // Features follow Laerdal's published spec sheets (checked December 2026). Pulses listed by Laerdal:
  //   SimMan 3G: carotid, brachial, radial, femoral, popliteal, dorsalis pedis, posterior tibial; light-sensitive pupils.
  //   SimMom: carotid, brachial, radial (right side only); bowel sounds or fetal heart sounds, not both at once.
  //   SimJunior: carotid, brachial and radial (left side only); interchangeable pupils.
  //   SimBaby: brachial, femoral; fontanelle normal or bulging.
  //   SimNewB: umbilical pulse; crying and other newborn sounds.
  // "flip" puts a spot on the patient's left side (the viewer's right) instead of the right.
  const MANIKINS = {
    simman: { name: 'SimMan 3G', body: 'adult', who: 'Adult patient', spots: ['head', 'carotid', 'lungs', 'heart', 'abdomen', 'brachial', 'radial', 'ivarm', 'femoral', 'pedal'],
      notes: { head: 'Talk to your patient. A faculty member answers through a speaker in the manikin, so introduce yourself and ask questions as you would with a real patient. The pupils react to light, so check them with your penlight.' } },
    // SimMan 3G PLUS (Room 217, user confirmed 2026-12-14): same pulse sites and light-reactive pupils as SimMan 3G.
    adult217: { name: 'SimMan 3G PLUS', body: 'adult', who: 'Adult patient', spots: ['head', 'carotid', 'lungs', 'heart', 'abdomen', 'brachial', 'radial', 'ivarm', 'femoral', 'pedal'],
      notes: { head: 'Talk to your patient. A faculty member answers through a speaker in the manikin, so introduce yourself and ask questions as you would with a real patient. The pupils react to light, so check them with your penlight.' } },
    simmom: { name: 'SimMom', body: 'adult', who: 'Laboring mother', spots: ['head', 'carotid', 'lungs', 'heart', 'abdomen', 'brachial', 'radial', 'ivarm', 'ivarm2'],
      notes: { ivarm: 'SimMom already has an IV port on her right arm, and a second one on her left arm. Use them to give IV fluids and IV medications.',
        radial: 'Feel the radial pulse at the right wrist. SimMom has a radial pulse on the right side only.',
        abdomen: 'Listen over the abdomen. SimMom can play bowel sounds or the baby’s heart sounds, but not both at the same time. Your facilitator will show you how contractions and the baby’s heart rate appear on the monitor.' } },
    simjunior: { name: 'SimJunior', body: 'child', who: 'Child patient', flip: ['brachial', 'radial'], spots: ['head', 'carotid', 'lungs', 'heart', 'abdomen', 'brachial', 'radial', 'ivarm'],
      notes: { head: 'Talk to your patient. A faculty member answers through a speaker in the manikin. Check the eyes with your penlight: the pupils can be set to normal, dilated or constricted.',
        brachial: 'Feel the brachial pulse on the inside of the left upper arm. SimJunior’s brachial and radial pulses are on the left side only.',
        radial: 'Feel the radial pulse at the left wrist. SimJunior’s brachial and radial pulses are on the left side only.' } },
    simbaby: { name: 'SimBaby', body: 'infant', who: 'Infant patient', spots: ['head', 'fontanelle', 'brachial', 'lungs', 'heart', 'abdomen', 'femoral', 'ivarm'],
      notes: { head: 'Talk to the parents as well as caring for your baby. Faculty make the baby’s sounds from the control room. Check the eyes with your penlight.' } },
    simnewb: { name: 'SimNewB', body: 'infant', who: 'Newborn', spots: ['head', 'umbilical', 'lungs', 'heart', 'ivarm'],
      notes: { head: 'Talk to the parents as well as caring for the baby. Your newborn can cry, grunt and hiccup, run by faculty from the control room.' } },
  };

  // Photos taken from above (December 14, 2026; SimMom December 17, 2026), turned so the head is at the top.
  // Spot positions are [x %, y %, label side] of the photo. The patient's right side is on the viewer's left, as from the foot of the bed.
  const PHOTOS = {
    simman: { src: 'img/manikins/simman.jpg', spots: { head: [57.0, 12.0, 'right'], carotid: [49.1, 22.8, 'left'], heart: [56.2, 33.0, 'right'], lungs: [43.0, 33.0, 'below'], abdomen: [53.6, 48.0, 'right'], brachial: [25.0, 34.0, 'left'], ivarm: [20.5, 40.5, 'left'], radial: [14.3, 46.2, 'left'], femoral: [44.6, 68.0, 'left'], pedal: [26.8, 90.0, 'left'] } },
    simmom: { src: 'img/manikins/simmom.jpg', spots: { head: [44.4, 17.1, 'left'], carotid: [39.3, 21.5, 'left'], heart: [49.4, 28.3, 'right'], lungs: [35.0, 29.2, 'below'], abdomen: [45.1, 43.3, 'left'], brachial: [21.0, 31.5, 'left'], ivarm: [14.5, 37.0, 'left'], radial: [10.4, 42.4, 'left'], ivarm2: [69.7, 36.7, 'right'] } },
    simjunior: { src: 'img/manikins/simjunior.jpg', spots: { head: [45.7, 15.4, 'left'], carotid: [36.7, 22.5, 'left'], heart: [50.7, 31.7, 'right'], lungs: [36.7, 30.0, 'below'], abdomen: [45.7, 46.7, 'left'], brachial: [61.8, 32.9, 'right'], radial: [72.9, 46.2, 'right'], ivarm: [26.0, 36.7, 'left'] } },
    simnewb: { src: 'img/manikins/simnewb.jpg', spots: { head: [46.0, 15.3, 'left'], umbilical: [43.0, 44.0, 'left'], heart: [53.0, 36.1, 'right'], lungs: [40.0, 31.2, 'below'], ivarm: [19.0, 40.3, 'left'] } },
    simbaby: { src: 'img/manikins/simbaby.jpg', spots: { head: [49.0, 18.8, 'left'], fontanelle: [52.0, 13.1, 'right'], brachial: [32.7, 36.2, 'left'], lungs: [45.3, 33.8, 'below'], heart: [56.1, 35.0, 'right'], abdomen: [51.0, 43.8, 'right'], femoral: [44.0, 58.0, 'right'], ivarm: [26.1, 40.2, 'left'] } },
    adult217: { src: 'img/manikins/simman3g-plus.jpg', spots: { head: [34.3, 15.4, 'right'], carotid: [30.0, 21.3, 'left'], heart: [46.1, 32.5, 'right'], lungs: [23.6, 30.8, 'below'], abdomen: [40.0, 45.0, 'right'], brachial: [11.8, 45.4, 'left'], ivarm: [11.8, 49.4, 'left'], radial: [9.0, 53.6, 'left'], femoral: [34.0, 57.5, 'right'], pedal: [41.8, 93.0, 'right'] } },
  };

  // Which manikins students meet in each room (first one is shown first).
  const BY_ROOM = { '211a': ['simman'], '211e': ['simmom', 'simnewb'], '211c': ['simjunior', 'simbaby'], '217': ['adult217'] };

  // Find-it challenges: the first five this manikin has are used.
  const TASKS = [
    { ask: 'Introduce yourself to your patient. Where does your patient’s voice come from?', id: 'head' },
    { ask: 'Listen to your patient’s lung sounds.', id: 'lungs' },
    { ask: 'Check your newborn’s pulse at the umbilical cord.', id: 'umbilical' },
    { ask: 'Check the fontanelle on your infant patient.', id: 'fontanelle' },
    { ask: 'Check a carotid pulse.', id: 'carotid' },
    { ask: 'Check a brachial pulse.', id: 'brachial' },
    { ask: 'Listen to heart sounds.', id: 'heart' },
    { ask: 'Listen for bowel sounds.', id: 'abdomen' },
    { ask: 'Check a radial pulse.', id: 'radial' },
    { ask: 'You need to give IV fluids. Where is the IV port?', id: 'ivarm' },
  ];

  // Care rules: okay or not okay? (revised CSLC manual, section 2.15, and the fiction contract)
  const RULES = [
    { q: 'Writing the patient’s vital signs on the manikin’s arm with a pen so you don’t forget them.', ok: false, why: 'Never mark a manikin with pens, pencils or markers. Write it in your notes or in the chart instead.' },
    { q: 'Giving an injection only at a designated injection site on the manikin.', ok: true, why: 'Puncture the manikin only at designated injection sites. Your facilitator will show you where they are.' },
    { q: 'Sitting on the edge of the bed next to the manikin while you talk with the patient.', ok: false, why: 'No one may sit or lie in a bed occupied by a simulator. Pull up a chair instead.' },
    { q: 'Moving the manikin to another bed yourself so it is easier to reach.', ok: false, why: 'Only trained personnel move simulators. They are heavy. Ask your facilitator for help.' },
    { q: 'Talking to the manikin and explaining what you are about to do, as you would with a real patient.', ok: true, why: 'Treat the manikin as a real patient. A faculty member is its voice, and your communication counts.' },
    { q: 'Asking your facilitator during prebrief what the manikin can and cannot do.', ok: true, why: 'Prebrief is the time to ask. Your facilitator will explain the manikin’s limits and point out anything that is not part of the scenario.' },
  ];

  return { BODIES, SPOTS, MANIKINS, PHOTOS, BY_ROOM, TASKS, RULES };
})();
