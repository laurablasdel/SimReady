/* Room 211-C (Pediatrics) walk-through data.
   Top-down drawing, door at the top (hallway side), control room 211-B through the window on the left.
   First draft from the Simulation Technician's December 2026 suite walk-through video (about 3:30–4:24).
   Use edit mode (index.html?edit=1#/room with 211-C picked on the home screen) to drag items into place. */
window.SIMREADY_ROOMS = window.SIMREADY_ROOMS || {};
window.SIMREADY_ROOMS['211c'] = {
  name: '211-C · Pediatrics',
  manikin: 'SimJunior and SimBaby',
  intro: 'You are looking down at 211-C from above. The hallway door is at the top, and the window into control room 211-B is on the left wall.',
  viewBox: '0 0 460 400',
  // Fixed room shell (walls and floor). The door is an item so it can be moved in edit mode.
  shell: `
    <rect class="floor" x="20" y="20" width="420" height="340" rx="4"/>
    <path class="wall" d="M20 20H440V360H20V20"/>`,
  spots: [
    { id: 'door', move: [-87, 5], name: 'Door to hallway', always: true, label: [335, 14],
      info: 'The door to the hallway. An isolation caddy with gowns, masks and gloves hangs on the door.',
      todo: 'Check whether your patient needs isolation, and put on the right PPE before you go in.',
      svg: `<rect class="door-gap" x="300" y="16" width="70" height="8"/><path class="door-swing" d="M300 20A70 70 0 0 0 370 90"/><path class="door-leaf" d="M370 20V90"/>` },
    { id: 'medcart', move: [14, 138], name: 'Medication cart', label: [92, 104],
      info: 'Medication cart with small labeled drawers and larger supply drawers, in the corner by the control room window. Hand sanitizer sits on top.',
      todo: 'Get syringes, needles, alcohol prep pads, flushes and IV start supplies here.',
      svg: `<rect class="cart med" x="24" y="24" width="62" height="62" rx="4"/><path class="drawers" d="M24 40h62M24 54h62M24 70h62M44 24v16M64 24v16"/>` },
    { id: 'sharps', move: [-42, 109], name: 'Sharps container', label: [137, 41],
      info: 'Red sharps container on top of the medication cart.',
      todo: 'Real needles are used. Never recap: drop used sharps straight in here.',
      svg: `<rect class="sharps" x="66" y="28" width="18" height="16" rx="3"/>` },
    { id: 'shelf', move: [-192, 46], rotate: 270, name: 'Bookshelf: baby and child supplies', label: [292, 66],
      info: 'Shelves with bottles, sippy cups, bowls, toys and stuffed animals, plus bins of baby supplies. The infant scale sits on top.',
      todo: 'Grab what your young patient needs here, such as a bottle, a cup or a toy, and weigh infants on the scale.',
      svg: `<rect class="stand" x="188" y="24" width="100" height="28" rx="3"/><path class="bins" d="M221 24v28M255 24v28"/><rect class="pump" x="200" y="28" width="40" height="12" rx="4"/>` },
    { id: 'window', move: [-1, 0], size: [1, 1.46], name: 'Observation window', label: [70, 180],
      info: 'One-way window into control room 211-B. Faculty watch and run the manikins from the other side. Cameras and microphones in the room record the scenario.',
      todo: 'Act as you would in clinical. Faculty can see and hear you, even when you can’t see them.',
      svg: `<rect class="window" x="18" y="110" width="10" height="130"/>` },
    { id: 'crib', move: [150, -6], name: 'Crib and SimBaby', label: [86, 236],
      info: 'Hospital crib with the SimBaby infant manikin, near the control room window.',
      todo: 'Assess and care for your infant patient here. Keep the crib rails up whenever you step away.',
      svg: `<rect class="bed" x="40" y="252" width="90" height="90" rx="8"/><rect class="blanket" x="48" y="260" width="74" height="50" rx="6"/><circle class="head" cx="85" cy="324" r="11"/><ellipse class="body" cx="85" cy="296" rx="14" ry="18"/>` },
    { id: 'headwall', move: [0, -2], name: 'Headwall: oxygen and suction', label: [240, 384],
      info: 'The wall behind the beds has working oxygen flowmeters and suction.',
      todo: 'Connect oxygen or suction here when your patient needs it.',
      svg: `<rect class="headwall" x="150" y="344" width="180" height="14" rx="3"/><circle class="o2" cx="174" cy="351" r="6"/><circle class="o2" cx="192" cy="351" r="6"/><rect class="suction" x="280" y="345" width="20" height="12" rx="3"/><rect class="suction" x="304" y="345" width="20" height="12" rx="3"/>` },
    { id: 'bed', move: [81, -149], rotate: 180, name: 'Bed and SimJunior', label: [265, 261],
      info: 'Child-sized bed with side rails and the SimJunior manikin, with a chair for the parent beside it.',
      todo: 'Assess and care for your child patient here. Include the parent or caregiver in your care.',
      svg: `<rect class="bed" x="196" y="182" width="96" height="156" rx="12"/><rect class="blanket" x="203" y="190" width="82" height="90" rx="8"/><ellipse class="pillow" cx="244" cy="320" rx="30" ry="11"/><circle class="head" cx="244" cy="313" r="13"/><ellipse class="body" cx="244" cy="256" rx="22" ry="36"/><rect class="chair" x="304" y="232" width="30" height="30" rx="6"/>` },
    { id: 'monitor', move: [-304, -7], name: 'Patient monitor', label: [400, 296],
      info: 'Monitor mounted on the wall near the head of the bed, with a small cart below it.',
      todo: 'Watch your patient’s vital signs here during the scenario.',
      svg: `<rect class="stand" x="372" y="316" width="44" height="28" rx="3"/><rect class="screen" x="366" y="346" width="56" height="12" rx="2"/><path class="trace" d="M372 352h10l3-4 4 8 3-4h22"/>` },
    { id: 'gloves', move: [-138, -105], name: 'Glove dispenser', label: [520, 290],
      info: 'Boxes of clean gloves on the wall.',
      todo: 'Perform hand hygiene and put on gloves before you touch the patient or equipment.',
      svg: `<rect class="wallbox" x="564" y="240" width="14" height="16"/><rect class="wallbox" x="564" y="258" width="14" height="16"/><rect class="wallbox" x="564" y="276" width="14" height="16"/>` },
    { id: 'whiteboard', move: [-139, 129], name: 'Whiteboard', label: [530, 140],
      info: 'Whiteboard on the wall.',
      todo: 'Check it during prebrief for any information your facilitator has posted.',
      svg: `<rect class="board" x="570" y="70" width="8" height="140"/>` },
  ],
  tasks: [
    { ask: 'Before you touch the patient, you need clean gloves. Where are they?', id: 'gloves' },
    { ask: 'Your patient needs isolation. Where do you find the gowns and masks?', id: 'door' },
    { ask: 'Your infant patient needs to be weighed. Where is the scale?', id: 'shelf' },
    { ask: 'Your patient’s oxygen saturation is dropping. Where do you connect oxygen?', id: 'headwall' },
    { ask: 'You have a used needle. Where does it go?', id: 'sharps' },
    { ask: 'Where do you check your patient’s vital signs?', id: 'monitor' },
    { ask: 'Where are faculty watching the scenario from?', id: 'window' },
  ],
};

// 360° photo (Insta360 ONE RS, December 14, 2026). Spot positions are [yaw, pitch] in degrees: yaw 0 is the photo's center, pitch 0 is eye level.
window.SIMREADY_ROOMS['211c'].photo = {
  src: 'img/rooms/211c.jpg', yaw: 0, minPitch: -50,
  spots: {
    bed: [-162, -36],
    gloves: [-135, -10],
    whiteboard: [-83.3, -11.3],
    headwall: [-22.5, -5.6],
    monitor: [1.1, -1.1],
    crib: [-2.3, -36],
    window: [36, -9],
    medcart: [78.8, -39],
    shelf: [110, -17],
    door: [148.5, -15.8]
  }
};
