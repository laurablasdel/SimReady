/* Room 211-A (Med-Surg / ICU) walk-through data.
   Top-down drawing, door at the top (hallway side), bed head against the far wall.
   Layout drawn from the Simulation Technician's December 2026 walk-through video and corrections. */
window.SIMREADY_ROOMS = window.SIMREADY_ROOMS || {};
window.SIMREADY_ROOMS['211a'] = {
  name: '211-A · Medical-Surgical / ICU',
  manikin: 'SimMan 3G',
  intro: 'You are standing in the doorway of 211-A, looking down at the room from above. The hallway is behind you and the bed is against the far wall.',
  viewBox: '0 0 440 520',
  // Fixed room shell (walls, floor, door swing)
  shell: `
    <rect class="floor" x="20" y="20" width="400" height="460" rx="4"/>
    <path class="wall" d="M20 20H268M338 20H420V480H20V20"/>
    <path class="door-swing" d="M268 20A70 70 0 0 0 338 90"/><path class="door-leaf" d="M338 20V90"/>
    <text class="room-note" x="303" y="14" text-anchor="middle">Door to hallway</text>`,
  spots: [
    { id: 'gloves', move: [-1, 84], name: 'Glove dispenser', label: [362, 116],
      info: 'Boxes of clean gloves on the wall behind the door. Close the door partway to reach them.',
      todo: 'Perform hand hygiene and put on gloves before you touch the patient or equipment.',
      svg: `<rect class="wallbox" x="404" y="28" width="14" height="18"/><rect class="wallbox" x="404" y="48" width="14" height="18"/><rect class="wallbox" x="404" y="68" width="14" height="18"/>` },
    { id: 'supply', move: [15, 6], size: [0.76, 0.94], name: 'White supply cart', label: [175, 86],
      info: 'Long white wire supply cart along the wall, from the corner to the door, with labeled bins and a pink tub on top. It holds items such as secondary and blood tubing, dressing kits, NG tubes, trach supplies and Foley kits.',
      todo: 'Gather procedure supplies here. You will practice this in the Supply carts stop.',
      svg: `<rect class="cart white" x="24" y="24" width="300" height="44" rx="4"/><path class="bins" d="M24 46h300M84 24v44M144 24v44M204 24v44M264 24v44"/><rect class="tub" x="34" y="28" width="44" height="14" rx="4"/>` },
    { id: 'medcart', move: [1, -1], name: 'Medication cart and chart computer', label: [132, 136],
      info: 'Medication cart with small labeled drawers, an IV supply drawer and an extra supplies drawer. The computer on top is where you chart in Meditech. Hand sanitizer sits on top.',
      todo: 'Get syringes, needles, alcohol prep pads, flushes and IV start supplies here, and document your care on the computer.',
      svg: `<rect class="cart med" x="24" y="90" width="62" height="92" rx="4"/><path class="drawers" d="M24 108h62M24 124h62M24 140h62M24 160h62M36 90v50M48 90v50M60 90v50M72 90v50"/><rect class="screen" x="78" y="104" width="8" height="48" rx="2"/>` },
    { id: 'whiteboard', name: 'Whiteboard', label: [72, 316],
      info: 'Long whiteboard on the side wall.',
      todo: 'Check it during prebrief for any information your facilitator has posted.',
      svg: `<rect class="board" x="22" y="200" width="8" height="230"/>` },
    { id: 'monitor', move: [-2, 11], name: 'Patient monitor', label: [100, 504],
      info: 'Monitor on the nightstand beside the head of the bed.',
      todo: 'Watch the patient’s vital signs here during the scenario.',
      svg: `<rect class="stand" x="78" y="410" width="56" height="48" rx="3"/><rect class="screen" x="86" y="418" width="40" height="26" rx="2"/><path class="trace" d="M89 432h8l3-6 4 12 3-6h16"/>` },
    { id: 'bed', name: 'Bed and SimMan 3G', label: [220, 296],
      info: 'Hospital bed with the SimMan 3G manikin, head toward the far wall.',
      todo: 'Assess and care for your patient here. You will learn where to check pulses and listen to lungs in the Meet your manikin stop.',
      svg: `<rect class="bed" x="158" y="206" width="124" height="242" rx="14"/><rect class="blanket" x="166" y="214" width="108" height="150" rx="10"/><ellipse class="pillow" cx="220" cy="424" rx="40" ry="15"/><circle class="head" cx="220" cy="416" r="17"/><ellipse class="body" cx="220" cy="340" rx="31" ry="50"/>` },
    { id: 'table', move: [-3, -11], size: [0.99, 2.36], name: 'Patient tray table', label: [356, 196],
      info: 'Rolling patient tray table at the foot of the bed.',
      todo: 'Set up your supplies here at the bedside.',
      svg: `<rect class="table" x="142" y="186" width="160" height="18" rx="4"/>` },
    { id: 'headwall', name: 'Headwall: oxygen and suction', label: [220, 504],
      info: 'The wall behind the bed has working oxygen flowmeters and suction.',
      todo: 'Connect oxygen or suction here when your patient needs it.',
      svg: `<rect class="headwall" x="146" y="464" width="148" height="14" rx="3"/><circle class="o2" cx="170" cy="471" r="6"/><circle class="o2" cx="188" cy="471" r="6"/><rect class="suction" x="236" y="465" width="22" height="12" rx="3"/><rect class="suction" x="262" y="465" width="22" height="12" rx="3"/>` },
    { id: 'sharps', name: 'Sharps container', label: [345, 504],
      info: 'Red sharps container on the wall near the head of the bed.',
      todo: 'Real needles are used. Never recap: drop used sharps straight in here.',
      svg: `<rect class="sharps" x="306" y="460" width="28" height="18" rx="3"/>` },
    { id: 'pump', move: [11, 58], name: 'IV pole and infusion pump', label: [330, 412],
      info: 'IV pole with the modular infusion pump, at the side of the bed near the head.',
      todo: 'Hang fluids and program infusions here. Practice in the Equipment practice stop.',
      svg: `<circle class="pole" cx="322" cy="370" r="15"/><rect class="pump" x="308" y="336" width="28" height="24" rx="4"/><circle class="pole-dot" cx="322" cy="370" r="4"/>` },
    { id: 'window', move: [-4, -25], size: [0.83, 1.92], name: 'Observation window', label: [356, 300],
      info: 'One-way window into control room 211-B. Faculty watch and run the manikin from the other side. Cameras and microphones in the room record the scenario.',
      todo: 'Act as you would in clinical. Faculty can see and hear you, even when you can’t see them.',
      svg: `<rect class="window" x="412" y="200" width="10" height="140"/>` },
  ],
  tasks: [
    { ask: 'Before you touch the patient, you need clean gloves. Where are they?', id: 'gloves' },
    { ask: 'Your patient’s oxygen saturation is dropping. Where do you connect oxygen?', id: 'headwall' },
    { ask: 'You just gave a medication. Where do you document it?', id: 'medcart' },
    { ask: 'You have a used needle. Where does it go?', id: 'sharps' },
    { ask: 'You need a Foley kit. Which storage do you check?', id: 'supply' },
    { ask: 'Find the infusion pump.', id: 'pump' },
    { ask: 'Where are faculty watching the scenario from?', id: 'window' },
  ],
};

// 360° photo (Insta360 ONE RS, December 14, 2026). Spot positions are [yaw, pitch, label side] in degrees: yaw 0 is the photo's center, pitch 0 is eye level. Label side (optional): below, left or right.
window.SIMREADY_ROOMS['211a'].photo = {
  src: 'img/rooms/211a.jpg', yaw: 150, minPitch: -55,
  spots: {
    medcart: [-110.3, -31.5],
    whiteboard: [-153, -11.3],
    supply: [-58.5, -42],
    gloves: [88.9, -6.8],
    window: [124.5, -9, 'left'],
    bed: [160, -26],
    table: [154, -46],
    monitor: [176, -7.1, 'right'],
    headwall: [161.5, -3.2],
    sharps: [146.5, -2.3, 'left'],
    pump: [143.9, -8.4, 'below']
  }
};
