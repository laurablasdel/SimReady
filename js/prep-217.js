// Sim-day prep: Room 217 Surgery. Content approved by the Simulation Technician, 2026-12-17.
// Jordan Reyes is a fictional practice patient (not one of the CSLC's sim patients).
window.SIMREADY_PREP = window.SIMREADY_PREP || {};
window.SIMREADY_PREP['217'] = {
  title: 'Room 217 · Surgery',
  draft: false, // content approved by the Simulation Technician 2026-12-17
  home: 'What makes 217 different, SimMan 3G PLUS, the supply carts, the SimCab Rx and a pre-op checklist.',
  time: 'About 30 min',
  tasks: [{ type: 'manikin' }, { type: 'cart' }, { type: 'simcab' }, { type: 'checklist' }],
  intro: 'Before your surgical simulation, get to know what makes Room 217 different, practice getting a dose from the SimCab Rx, and work through a pre-op checklist.',

  // Part 1: what makes 217 different. at = [yaw, pitch, label side] in the 217 360° photo.
  room: [
    { id: 'bed', at: [-28, -26, 'below'], name: 'SimMan 3G PLUS',
      what: 'Your adult surgical patient. It breathes, has pulses, heart, lung and bowel sounds, and faculty can talk through it from the control room.' },
    { id: 'vent', at: [-126, -22.5], name: 'Ventilator',
      what: 'In the corner on a rolling stand. Used when a scenario has a patient on the ventilator, for example after surgery.' },
    { id: 'monitor', at: [-9.5, -12], name: 'Patient monitor',
      what: 'On the desk past the bed. Shows heart rhythm, blood pressure, SpO₂ and other vital signs from the manikin.' },
    { id: 'o2', at: [-41, -11, 'below'], name: 'Oxygen setup',
      what: 'Flowmeter on the wall by the IV pole. It is set up but not connected: say the device and the flow in liters per minute out loud.' },
    { id: 'pump', at: [-51.3, -14, 'below'], name: 'IV pole and infusion pump',
      what: 'Near the head of the bed. The same modular two-channel pump you practice on in SimReady.' },
    { id: 'simcab', at: [38.3, -39.4], name: 'SimCab Rx',
      what: 'Just inside the door. In 217 you get medications here, in the room, not from the hallway machine.' },
    { id: 'cabinet', at: [11.3, -11.3, 'right'], name: 'Gray supply cabinet', photo: 'img/carts/217-cabinet.jpg', alt: 'The tall gray supply cabinet with glass doors in Room 217',
      what: 'The tall gray cabinet with glass doors. In 217 this is where you get your IV fluids (normal saline and lactated Ringer’s), IV tubing, IV start supplies, syringes and kits such as the Foley tray. Fluids and supplies come from here, not the hallway.' },
    { id: 'chart', at: [-54.3, -6], name: 'Chart computer',
      what: 'On the small wood stand behind the IV pump. Where you chart, including the pre-op checklist.' },
    { id: 'crash', at: [66.2, -12.3], name: 'Crash cart',
      what: 'Know where it is before the scenario starts. If the patient becomes unstable, you will not have time to look for it.' },
  ],

  // Part 3: the practice patient and what the student can look at.
  patient: {
    name: 'Jordan Reyes', short: 'Reyes, Jordan', age: 45, sex: 'F', dob: '06/02/1981', mrn: 'PREOP-045',
    procedure: 'Laparoscopic cholecystectomy', surgeon: 'Dr. Sam Patel', time: '0900', now: '0715',
    allergy: 'Penicillin (hives)', code: 'Full code',
  },
  sources: [
    { id: 'bands', name: 'Wristbands', html: `
      <div class="pp-band white"><b>REYES, JORDAN</b><span>DOB 06/02/1981 · MRN PREOP-045</span></div>
      <div class="pp-band red"><b>ALLERGY</b><span>Penicillin</span></div>` },
    { id: 'consent', name: 'Surgical consent', html: `
      <dl class="pp-dl"><dt>Procedure</dt><dd>Laparoscopic cholecystectomy, possible open cholecystectomy</dd>
      <dt>Surgeon</dt><dd>Dr. Sam Patel · signed 12/14, 1530</dd>
      <dt>Patient signature</dt><dd class="pp-blank">(blank)</dd>
      <dt>Witness</dt><dd class="pp-blank">(blank)</dd></dl>` },
    { id: 'chart', name: 'Chart', html: `
      <dl class="pp-dl"><dt>History and physical</dt><dd>On the chart, dated 12/10 by Dr. Patel</dd>
      <dt>Code status</dt><dd>Full code</dd>
      <dt>Labs this morning</dt><dd>Hgb 13.4 · Platelets 240 · K 4.1 · Glucose 98 · Urine hCG negative</dd>
      <dt>Vital signs at 0645</dt><dd>T 98.4 °F · HR 76 · BP 132/84 · RR 16 · SpO₂ 98% on room air</dd>
      <dt>Last void</dt><dd>0650</dd>
      <dt>IV</dt><dd>20 gauge, right forearm, placed 0630 · lactated Ringer’s at 100 mL/hr</dd>
      <dt>NPO</dt><dd>NPO after midnight ordered</dd></dl>` },
    { id: 'bedside', name: 'At the bedside', html: `
      <p>Jordan is sitting up in bed in a hospital gown. Their spouse is in the chair with Jordan’s phone and wallet.</p>
      <ul class="pp-list"><li>Wedding ring on the left hand and small earrings in both ears.</li>
      <li>No glasses, dentures or hearing aids.</li></ul>
      <p class="pp-say"><b>You ask when Jordan last ate or drank.</b> “I was starving, so I had a piece of toast and some coffee with cream around 5:30. Is that okay?”</p>` },
  ],
  // ok: true = ready; false = a problem to flag. why = feedback either way. do = what the nurse does about a problem.
  checklist: [
    { id: 'idband', t: 'ID band on and matches the chart (two identifiers)', look: 'bands', ok: true,
      why: 'Name, date of birth and MRN on the band match the chart.' },
    { id: 'allergy', t: 'Allergy band on and matches the chart', look: 'bands', ok: true,
      why: 'The red allergy band says penicillin, and so does the chart.' },
    { id: 'consent', t: 'Surgical consent signed and witnessed', look: 'consent', ok: false,
      why: 'The surgeon signed, but Jordan’s signature and the witness line are blank.',
      do: 'Don’t send Jordan to surgery without it. Tell the surgeon: getting informed consent is the surgeon’s job. You can witness the signature once the surgeon has explained the procedure and Jordan has no more questions.' },
    { id: 'hp', t: 'History and physical on the chart', look: 'chart', ok: true,
      why: 'Dated 12/10 by the surgeon.' },
    { id: 'npo', t: 'NPO status confirmed', look: 'bedside', ok: false,
      why: 'Jordan ate toast and drank coffee with cream at 0530. That isn’t NPO, and 0900 is only 3½ hours later.',
      do: 'Report it to the surgeon and anesthesia right away, with exactly what and when Jordan ate. They decide whether surgery is delayed. Chart what you found and who you told.' },
    { id: 'labs', t: 'Pre-op labs on the chart, including the pregnancy test', look: 'chart', ok: true,
      why: 'Results are back and within normal limits. The urine hCG is negative.' },
    { id: 'vitals', t: 'Pre-op vital signs within the last hour', look: 'chart', ok: true,
      why: 'Taken at 0645 and within normal limits.' },
    { id: 'jewelry', t: 'Jewelry, piercings, dentures, glasses and hearing aids removed', look: 'bedside', ok: false,
      why: 'The wedding ring and earrings are still on.',
      do: 'Remove them and give them to the spouse, or follow the unit’s policy for valuables. Jewelry can cause burns from electrocautery and gets in the way if the hands swell.' },
    { id: 'void', t: 'Voided before surgery', look: 'chart', ok: true, why: 'Last void at 0650.' },
    { id: 'iv', t: 'IV access in place', look: 'chart', ok: true, why: '20 gauge in the right forearm with lactated Ringer’s running.' },
    { id: 'valuables', t: 'Valuables sent home or secured', look: 'bedside', ok: true, why: 'The spouse has Jordan’s phone and wallet.' },
  ],
};
