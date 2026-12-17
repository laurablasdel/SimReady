// Sim-day prep: Room 211-C Pediatrics. Orders approved by the Simulation Technician, 2026-12-17.
// Riley Carter is a fictional practice patient (not one of the CSLC's sim patients).
// The pump practices live in trainers/pump/js/simready-scenarios.js ("pedsSyr" and "pedsMod").
window.SIMREADY_PREP = window.SIMREADY_PREP || {};
window.SIMREADY_PREP['211c'] = {
  title: 'Room 211-C · Pediatrics',
  label: '211-C',
  draft: false, // approved 2026-12-17
  home: 'What makes 211-C different, SimJunior and SimBaby, the supply carts, the syringe pump and the modular pump.',
  time: 'About 35 min',
  intro: 'Before your pediatric simulation, get to know what makes Room 211-C different, then practice both pumps you will use with a child: the syringe pump for a small-volume antibiotic and the modular pump for maintenance fluid.',

  // Part 1: what makes 211-C different. at = [yaw, pitch, label side] in the 211-C 360° photo.
  room: [
    { id: 'bed', at: [-5.6, -23.7], name: 'SimJunior',
      what: 'Your pediatric patient, a school-age child manikin in the bed. Talk to SimJunior the way you would talk to a child, and include the parent in your care.' },
    { id: 'syringe', at: [10.8, -12.5], name: 'Syringe pump and BD syringes',
      what: 'By the bed. Small-volume and weight-based medications for children often run on the syringe pump. Match the syringe brand and size on the pump to the syringe you load.' },
    { id: 'monitor', at: [1, -1, 'right'], name: 'Patient monitor',
      what: 'On the wall above the crib. Shows heart rate, breathing, SpO₂ and blood pressure. Normal ranges for a child are different from an adult’s.' },
    { id: 'pulseox', at: [-9.4, -3.6], name: 'Pulse oximeter',
      what: 'By the bed. Use a probe that fits the child, and check that the waveform is good before you trust the number.' },
    { id: 'tempbg', at: [-14.3, -1.6, 'left'], name: 'Temperature and blood sugar machines',
      what: 'By the bed. Know where they are so you can check a temperature or blood sugar without leaving the room.' },
    { id: 'humid', at: [-21, -7, 'right'], name: 'Humidified oxygen',
      what: 'On the headwall. Oxygen for children is often humidified. Say the device and the flow in liters per minute out loud.' },
    { id: 'teddy', at: [79.9, -21.8], name: 'Teddy Bear Book',
      what: 'Pediatric Injectable Drugs, known as the Teddy Bear Book, on the medication cart. It is the reference for IV medications in children: doses, how to dilute them and how fast to give them. Check it before you give a pediatric IV medication.' },
    { id: 'shelf', at: [110, -17], name: 'Bookshelf (props only)',
      what: 'Toys, cups and baby supplies that make the room look like a pediatric room. They are props: you do not gather supplies from this shelf.' },
  ],

  // Parts 2 and 3: the room's manikins and supply carts. Parts 4 and 5: guided pump practice for Riley Carter, 6 years, 20 kg.
  tasks: [
    { type: 'manikin' }, { type: 'cart' },
    { type: 'pump', id: 'syr', mode: 'pedsSyr', title: 'Program the syringe pump', time: 'About 8 minutes.',
      intro: '<b>Riley Carter</b>, 6 years, 20 kg, has an order for <b>ampicillin 1,000 mg (50 mg/kg) IV over 30 minutes</b>. Pharmacy sent it in a 20 mL B-D syringe. Program the syringe pump step by step: profile, drug, syringe, weight, dose and time, then prime and start.',
      report: 'Programmed the syringe pump for ampicillin 1,000 mg (50 mg/kg) IV over 30 minutes for Riley Carter (practice patient), with every guided step done.' },
    { type: 'pump', id: 'mod', mode: 'pedsMod', title: 'Start maintenance fluid on the modular pump', time: 'About 5 minutes.',
      intro: 'Riley also has <b>D5 ½NS at 60 mL/hr</b> maintenance fluid. The bag is already hung and primed on Channel A. Turn the pump on, choose the <b>Pediatrics</b> unit and start the fluid.',
      report: 'Started D5 ½NS at 60 mL/hr on Channel A of the modular pump, Pediatrics unit, for Riley Carter (practice patient).' },
  ],
};
