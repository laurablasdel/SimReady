/* Room 211-E (OB / Labor and delivery) walk-through data.
   Top-down drawing, door at the top (hallway side), outside windows on the far wall.
   First draft from the Simulation Technician's December 2026 suite walk-through video (about 1:48–2:57).
   Use edit mode (index.html?edit=1#/room with 211-E picked on the home screen) to drag items into place. */
window.SIMREADY_ROOMS = window.SIMREADY_ROOMS || {};
window.SIMREADY_ROOMS['211e'] = {
  name: '211-E · OB / Labor and delivery',
  manikin: 'SimMom',
  intro: 'You are looking down at 211-E from above. The door to the hallway is at the top left, right beside the supply cabinet.',
  viewBox: '0 0 600 400',
  // Fixed room shell (walls, floor, door swing, outside windows)
  shell: `
    <rect class="floor" x="20" y="20" width="560" height="340" rx="4"/>
    <path class="wall" d="M20 20H580V360H20V20"/>
    <rect class="ext-window" x="150" y="354" width="190" height="8"/>
    <text class="room-note" x="245" y="388" text-anchor="middle">Outside windows</text>`,
  spots: [
    { id: 'door', move: [-136, 13], size: [1.42, 0.77], rotate: 180, name: 'Door to hallway', always: true, label: [195, 14],
      info: 'The door to the hallway, right beside the supply cabinet. The hallway leads to the other sim rooms, the supply room and debrief room 212.',
      todo: 'Knock and introduce yourself when you enter, just as you would in clinical.',
      svg: `<rect class="door-gap" x="160" y="16" width="70" height="8"/><path class="door-swing" d="M160 20A70 70 0 0 0 230 90"/><path class="door-leaf" d="M230 20V90"/>` },
    { id: 'gloves', move: [-74, 108], size: [1.22, 1], rotate: 270, name: 'Glove dispenser', label: [194, 12],
      info: 'Boxes of clean gloves on the wall above the supply cabinet, just inside the door.',
      todo: 'Perform hand hygiene and put on gloves before you touch the patient or equipment.',
      svg: `<rect class="wallbox" x="72" y="22" width="16" height="12"/><rect class="wallbox" x="92" y="22" width="16" height="12"/><rect class="wallbox" x="112" y="22" width="16" height="12"/>` },
    { id: 'supply', move: [-46, 104], size: [0.99, 0.82], rotate: 90, name: 'Supply cabinet', label: [151, 101],
      info: 'Wood cabinet with a counter top and the room phone. The shelves inside hold linens, gowns, underpads and other OB supplies.',
      todo: 'Open the doors to find linens and bedside supplies.',
      svg: `<rect class="cabinet" x="56" y="24" width="96" height="42" rx="3"/><path class="bins" d="M104 24v42"/><rect class="phone" x="126" y="44" width="14" height="10" rx="2"/>` },
    { id: 'sharps', move: [-1, 150], size: [0.64, 1.35], name: 'Sharps container', label: [60, 104],
      info: 'Red sharps container beside the supply cabinet.',
      todo: 'Real needles are used. Never recap: drop used sharps straight in here.',
      svg: `<rect class="sharps" x="26" y="24" width="26" height="22" rx="3"/>` },
    { id: 'warmer', move: [13, -35], size: [1, 1.33], name: 'Infant warmer', label: [128, 260],
      info: 'Radiant infant warmer in the corner by the windows, with the SimNewB newborn manikin.',
      todo: 'Receive and warm the newborn here after delivery.',
      svg: `<rect class="warmer" x="104" y="278" width="52" height="66" rx="6"/><rect class="warmer-bed" x="110" y="296" width="40" height="40" rx="4"/><circle class="head" cx="130" cy="306" r="7"/><ellipse class="body" cx="130" cy="322" rx="9" ry="11"/>` },
    { id: 'computer', move: [70, 106], name: 'Chart computer', label: [171, 176],
      info: 'Computer workstation on wheels near the head of the bed. This is where you chart in Meditech.',
      todo: 'Document your assessments, medications and care here.',
      svg: `<rect class="stand" x="150" y="184" width="42" height="28" rx="3"/><rect class="screen" x="155" y="186" width="32" height="8" rx="2"/>` },
    { id: 'monitor', move: [104, 27], size: [1.61, 1], name: 'Patient monitor', label: [190, 290],
      info: 'Monitor on a ceiling arm near the head of the bed.',
      todo: 'Watch your patient’s vital signs here during the scenario.',
      svg: `<rect class="screen" x="196" y="300" width="30" height="20" rx="2"/><path class="trace" d="M199 311h6l3-5 4 10 3-5h10"/>` },
    { id: 'bed', move: [140, -11], size: [1, 1.1], name: 'Labor bed and SimMom', label: [262, 196],
      info: 'Labor and delivery bed with the SimMom manikin, head toward the outside windows.',
      todo: 'Assess and care for your laboring patient here.',
      svg: `<rect class="bed" x="232" y="150" width="96" height="196" rx="12"/><rect class="blanket" x="238" y="158" width="84" height="110" rx="8"/><ellipse class="pillow" cx="280" cy="326" rx="32" ry="12"/><circle class="head" cx="280" cy="318" r="14"/><ellipse class="body" cx="280" cy="250" rx="26" ry="42"/>` },
    { id: 'table', move: [-95, -88], name: 'Patient tray table', label: [280, 112],
      info: 'Rolling patient tray table at the foot of the bed.',
      todo: 'Set up your supplies here at the bedside.',
      svg: `<rect class="table" x="224" y="126" width="112" height="16" rx="4"/>` },
    { id: 'nightstand', move: [167, 10], name: 'Fetal monitor', label: [333, 280],
      info: 'The fetal monitor on the small cabinet beside the bed. It shows and prints the baby’s heart rate and the contractions.',
      todo: 'Check the baby’s heart rate and the contractions here during your assessment.',
      svg: `<rect class="stand" x="340" y="290" width="44" height="44" rx="3"/><rect class="screen" x="346" y="296" width="32" height="18" rx="2"/>` },
    { id: 'pump', move: [82, -52], name: 'IV pole and infusion pump', label: [412, 262],
      info: 'IV pole with the infusion pump, beside the nightstand.',
      todo: 'Hang fluids and program infusions here. Practice in the Equipment practice stop.',
      svg: `<circle class="pole" cx="412" cy="310" r="15"/><rect class="pump" x="398" y="276" width="28" height="24" rx="4"/><circle class="pole-dot" cx="412" cy="310" r="4"/>` },
    { id: 'whiteboard', move: [71, -205], size: [1.46, 1], rotate: 90, name: 'Whiteboard', label: [476, 338],
      info: 'Whiteboard on the far wall, with the clock above it.',
      todo: 'Check it during prebrief for any information your facilitator has posted.',
      svg: `<rect class="board" x="420" y="350" width="110" height="8"/>` },
    { id: 'medcart', move: [-51, -243], rotate: 90, name: 'Medication cart', label: [546, 335],
      info: 'Medication cart with labeled drawers and bins, in the corner under the control room window. Hand sanitizer sits on top.',
      todo: 'Get syringes, needles, alcohol prep pads, flushes and IV start supplies here.',
      svg: `<rect class="cart med" x="518" y="262" width="58" height="72" rx="4"/><path class="drawers" d="M518 280h58M518 296h58M518 314h58"/>` },
    { id: 'window', move: [-279, -182], size: [1.21, 1.61], rotate: 90, name: 'Observation window', label: [578, 232],
      info: 'One-way window into control room 211-F. Faculty watch and run the manikin from the other side. Cameras and microphones in the room record the scenario.',
      todo: 'Act as you would in clinical. Faculty can see and hear you, even when you can’t see them.',
      svg: `<rect class="window" x="572" y="60" width="10" height="190"/>` },
  ],
  tasks: [
    { ask: 'Before you touch the patient, you need clean gloves. Where are they?', id: 'gloves' },
    { ask: 'Your baby has just been born. Where do you take the newborn to keep them warm?', id: 'warmer' },
    { ask: 'You need to see the baby’s heart rate and the contractions. Where do you look?', id: 'nightstand' },
    { ask: 'You just gave a medication. Where do you document it?', id: 'computer' },
    { ask: 'You have a used needle. Where does it go?', id: 'sharps' },
    { ask: 'Find the infusion pump.', id: 'pump' },
    { ask: 'Where are faculty watching the scenario from?', id: 'window' },
  ],
};

// 360° photo (Insta360 ONE RS, December 14, 2026). Spot positions are [yaw, pitch] in degrees: yaw 0 is the photo's center, pitch 0 is eye level.
window.SIMREADY_ROOMS['211e'].photo = {
  src: 'img/rooms/211e.jpg', yaw: -20, minPitch: -50,
  spots: {
    bed: [-58.5, -25.8],
    warmer: [16.3, -19.6],
    computer: [-14.9, -17],
    monitor: [-22.3, 1.6],
    pump: [-64, -9],
    nightstand: [-59.5, -13.3],
    whiteboard: [-92, -6.8],
    medcart: [-153, -33.8],
    supply: [49.9, -34.5],
    gloves: [56.7, -2.7],
    door: [81, -13.5],
    window: [-171, -4.5]
  }
};
