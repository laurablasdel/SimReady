/* Meet your manikin: data.
   Body diagrams are simple front views (patient's right is on the viewer's left).
   DRAFT: what each manikin can do still needs the Simulation Technician's confirmation.
   Care rules come from the revised CSLC Policies and Procedures Manual, section 2.15. */
window.SIMREADY_MANIKINS = (() => {
  // Body shapes, by size. Coordinates are in a 300 x 480 box.
  const BODIES = {
    adult: {
      figure: `<circle class="skin" cx="150" cy="58" r="32"/><rect class="skin" x="138" y="86" width="24" height="22"/>
        <rect class="gown" x="95" y="104" width="110" height="172" rx="30"/>
        <rect class="skin" x="58" y="112" width="34" height="172" rx="16"/><rect class="skin" x="208" y="112" width="34" height="172" rx="16"/>
        <circle class="skin" cx="75" cy="298" r="14"/><circle class="skin" cx="225" cy="298" r="14"/>
        <rect class="skin" x="103" y="266" width="42" height="180" rx="18"/><rect class="skin" x="155" y="266" width="42" height="180" rx="18"/>
        <ellipse class="skin" cx="124" cy="456" rx="20" ry="11"/><ellipse class="skin" cx="176" cy="456" rx="20" ry="11"/>
        <circle class="feature" cx="139" cy="52" r="4"/><circle class="feature" cx="161" cy="52" r="4"/><path class="feature-line" d="M140 72q10 6 20 0"/>`,
      spots: {
        head: [150, 58, 30], carotid: [134, 98, 10], lungs: [122, 150, 20], heart: [172, 166, 16],
        abdomen: [150, 232, 26], radial: [75, 284, 12], ivarm: [225, 222, 16], femoral: [126, 278, 10], pedal: [176, 452, 12],
      },
    },
    child: {
      figure: `<circle class="skin" cx="150" cy="66" r="40"/><rect class="skin" x="138" y="102" width="24" height="16"/>
        <rect class="gown" x="100" y="114" width="100" height="150" rx="28"/>
        <rect class="skin" x="66" y="122" width="30" height="148" rx="14"/><rect class="skin" x="204" y="122" width="30" height="148" rx="14"/>
        <circle class="skin" cx="81" cy="282" r="13"/><circle class="skin" cx="219" cy="282" r="13"/>
        <rect class="skin" x="106" y="256" width="40" height="160" rx="18"/><rect class="skin" x="154" y="256" width="40" height="160" rx="18"/>
        <ellipse class="skin" cx="126" cy="426" rx="19" ry="10"/><ellipse class="skin" cx="174" cy="426" rx="19" ry="10"/>
        <circle class="feature" cx="136" cy="60" r="5"/><circle class="feature" cx="164" cy="60" r="5"/><path class="feature-line" d="M138 84q12 7 24 0"/>`,
      spots: {
        head: [150, 66, 36], carotid: [135, 112, 10], lungs: [126, 156, 18], heart: [170, 170, 15],
        abdomen: [150, 228, 24], radial: [81, 268, 12], ivarm: [219, 212, 15], femoral: [128, 266, 10], pedal: [174, 422, 12],
      },
    },
    infant: {
      figure: `<circle class="skin" cx="150" cy="84" r="50"/>
        <rect class="gown" x="104" y="128" width="92" height="132" rx="30"/>
        <rect class="skin" x="70" y="138" width="30" height="96" rx="14"/><rect class="skin" x="200" y="138" width="30" height="96" rx="14"/>
        <circle class="skin" cx="85" cy="244" r="13"/><circle class="skin" cx="215" cy="244" r="13"/>
        <rect class="skin" x="110" y="250" width="36" height="104" rx="16"/><rect class="skin" x="154" y="250" width="36" height="104" rx="16"/>
        <ellipse class="skin" cx="128" cy="362" rx="17" ry="10"/><ellipse class="skin" cx="172" cy="362" rx="17" ry="10"/>
        <circle class="feature" cx="134" cy="80" r="5"/><circle class="feature" cx="166" cy="80" r="5"/><path class="feature-line" d="M140 106q10 6 20 0"/>`,
      spots: {
        head: [150, 84, 44], brachial: [85, 170, 12], lungs: [128, 162, 17], heart: [168, 176, 14],
        abdomen: [150, 222, 22], ivarm: [215, 200, 14], femoral: [130, 258, 10],
      },
    },
  };

  // What students do at each spot. Text is shared; each manikin lists which spots it has.
  const SPOTS = {
    head: { name: 'Head and face', info: 'Talk to your patient. A faculty member answers through a speaker in the manikin, so introduce yourself and ask questions as you would with a real patient. Use your penlight to check the eyes.' },
    carotid: { name: 'Carotid pulse', info: 'Feel the carotid pulse on the side of the neck. Check one side at a time.' },
    radial: { name: 'Radial pulse', info: 'Feel the radial pulse at the wrist, on the thumb side.' },
    brachial: { name: 'Brachial pulse', info: 'For an infant, feel the brachial pulse on the inside of the upper arm.' },
    femoral: { name: 'Femoral pulse', info: 'Feel the femoral pulse in the groin.' },
    pedal: { name: 'Pedal pulse', info: 'Feel the pedal pulse on the top of the foot.' },
    lungs: { name: 'Lung sounds', info: 'Listen to lung sounds with your stethoscope, just as you would on a real patient. Watch the chest rise and fall too.' },
    heart: { name: 'Heart sounds', info: 'Listen to heart sounds with your stethoscope.' },
    abdomen: { name: 'Bowel sounds', info: 'Listen to bowel sounds over the abdomen.' },
    ivarm: { name: 'IV arm', info: 'Start or access IVs only in the IV arm. Your facilitator will show you which arm it is during prebrief.' },
  };

  const MANIKINS = {
    simman: { name: 'SimMan 3G Light', body: 'adult', who: 'Adult patient', spots: ['head', 'carotid', 'lungs', 'heart', 'abdomen', 'radial', 'ivarm', 'femoral', 'pedal'] },
    adult217: { name: 'Adult manikin', body: 'adult', who: 'Adult patient', spots: ['head', 'carotid', 'lungs', 'heart', 'abdomen', 'radial', 'ivarm', 'femoral', 'pedal'] },
    simmom: { name: 'SimMom', body: 'adult', who: 'Laboring mother', spots: ['head', 'carotid', 'lungs', 'heart', 'abdomen', 'radial', 'ivarm', 'femoral', 'pedal'],
      notes: { abdomen: 'Listen to bowel sounds over the abdomen. During labor, your facilitator will show you how contractions and the baby’s heart rate appear on the monitor.' } },
    simjunior: { name: 'SimJunior', body: 'child', who: 'Child patient', spots: ['head', 'carotid', 'lungs', 'heart', 'abdomen', 'radial', 'ivarm', 'femoral', 'pedal'] },
    simbaby: { name: 'SimBaby', body: 'infant', who: 'Infant patient', spots: ['head', 'brachial', 'lungs', 'heart', 'abdomen', 'ivarm', 'femoral'] },
    simnewb: { name: 'SimNewB', body: 'infant', who: 'Newborn', spots: ['head', 'brachial', 'lungs', 'heart', 'abdomen', 'femoral'],
      notes: { head: 'Talk to the parents as well as caring for the baby. Your newborn can cry and make sounds, run by faculty from the control room.' } },
  };

  // Which manikins students meet in each room (first one is shown first).
  const BY_ROOM = { '211a': ['simman'], '211e': ['simmom', 'simnewb'], '211c': ['simjunior', 'simbaby'], '217': ['adult217'] };

  // Find-it challenges: the first ones this manikin has are used.
  const TASKS = [
    { ask: 'Introduce yourself to your patient. Where will the answer come from?', id: 'head' },
    { ask: 'Listen to your patient’s lung sounds.', id: 'lungs' },
    { ask: 'Check a carotid pulse.', id: 'carotid' },
    { ask: 'Check a brachial pulse on your infant patient.', id: 'brachial' },
    { ask: 'Listen for bowel sounds.', id: 'abdomen' },
    { ask: 'Check a radial pulse.', id: 'radial' },
    { ask: 'You need to access the IV. Where do you go?', id: 'ivarm' },
  ];

  // Care rules: okay or not okay? (revised CSLC manual, section 2.15, and the fiction contract)
  const RULES = [
    { q: 'Writing the patient’s vital signs on the manikin’s arm with a pen so you don’t forget them.', ok: false, why: 'Never mark a manikin with pens, pencils or markers. Write on your notes or chart in Meditech instead.' },
    { q: 'Giving an injection only at a designated injection site on the manikin.', ok: true, why: 'Puncture the manikin only at designated injection sites. Your facilitator will show you where they are.' },
    { q: 'Sitting on the edge of the bed next to the manikin while you talk with the patient.', ok: false, why: 'No one may sit or lie in a bed occupied by a simulator. Pull up a chair instead.' },
    { q: 'Moving the manikin to another bed yourself so it is easier to reach.', ok: false, why: 'Only trained personnel move simulators. They are heavy. Ask your facilitator for help.' },
    { q: 'Talking to the manikin and explaining what you are about to do, as you would with a real patient.', ok: true, why: 'Treat the manikin as a real patient. A faculty member is its voice, and your communication counts.' },
    { q: 'Asking your facilitator during prebrief what the manikin can and cannot do.', ok: true, why: 'Prebrief is the time to ask. Your facilitator will explain the manikin’s limits and point out anything that is not part of the scenario.' },
  ];

  return { BODIES, SPOTS, MANIKINS, BY_ROOM, TASKS, RULES };
})();
