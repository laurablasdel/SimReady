/*
 * SimReady: faculty Simulation Orientation Checklist (from the Simulation Technician, Dec 2026).
 * Used by the student Room check and Your role stops, and by the printable faculty page (#/faculty).
 * Edit the lists here and both the student and faculty versions update.
 */
window.SIMREADY_CHECKS = (function () {
  const FLOW = [
    'Welcome', 'Sign in', 'Basic orientation Step 1', 'Quiz', 'Basic orientation Step 2',
    'Medication system', 'Charting system', 'Room orientation', 'Come back for report', 'Prebrief',
  ];
  const BASIC1 = [
    'Why we do simulation',
    'Game: show effect',
    'Privacy: “What happens in sim stays in sim”',
    'Typical day: AM simulation (2–3 shifts), lunch, then PM simulation',
  ];
  const BASIC2 = [
    { t: 'Assignment board and badges' },
    { t: 'Plus/Delta: locate it on the calculation sheet', sub: [
      ['Plus', 'Great patient education; communicated well with family.'],
      ['Delta', 'Did not flush IV before giving meds; did not ask patient’s mother for code when she called to verify it was her.'],
    ] },
    { t: 'Medication system: show how it works' },
    { t: 'Charting system and meeting Webex' },
    { t: 'Calculation sheet or medication dispensing system does not mean there is an order; verify the active order' },
    { t: 'Call lab, X-ray, or respiratory therapy as needed' },
  ];
  const ROLES = [
    { id: 'primary', name: 'Primary Nurse', duty: 'Leads assessment and coordinates bedside care.' },
    { id: 'med', name: 'Med Nurse', duty: 'Verifies orders and medication safety; gives medications.' },
    { id: 'doc', name: 'Documentation Nurse', duty: 'Records assessments, interventions, medications, and responses.' },
    { id: 'interv', name: 'Interventionalist', duty: 'Performs assigned clinical interventions.' },
    { id: 'family', name: 'Family Member', duty: 'Portrays family; shares concerns or observations.' },
    { id: 'charge', name: 'Charge Nurse', duty: 'Supports team workflow; helps with questions and escalation.' },
    { id: 'met', name: 'MET/Code Team', duty: 'Responds to emergencies; assists with stabilization.' },
  ];
  const SHARED = [
    { id: 'monitor', t: 'Monitor and vital signs' },
    { id: 'phone', t: 'Phone: state who you are and who you are calling' },
    { id: 'calc', t: 'Calculations on the board' },
    { id: 'o2', t: 'Oxygen devices: verbalize flow in liters per minute', note: 'Say the device and the flow out loud, for example “nasal cannula at 2 liters per minute.”' },
    { id: 'extra', t: 'Extra supplies' },
    { id: 'ivf', t: 'IV fluids' },
    { id: 'override', t: 'Medication override and medication labels' },
    { id: 'tempbg', t: 'Temperature and blood sugar machines' },
    { id: 'diet', t: 'Dietary' },
  ];
  // Room-specific checks. Keys match SimReady room keys.
  const ROOM = {
    '217': { title: 'Surgery Suite', items: ['Extra supplies', 'Oxygen setup: no connection', 'Extra gloves and larger gloves', 'Crash cart location', 'Supply drawers'] },
    '211e': { title: 'OB Room', items: ['Birthing ball', 'Medications', 'Sterile gloves', 'Foley supplies', 'Gel', 'Monitors', 'Warmer', 'Humidified oxygen', 'Where supplies are'] },
    '211c': { title: 'Peds Room', items: ['Humidified oxygen', 'Pulse oximeter', 'Syringe pump and BD syringes', 'Bed', 'Patient positioning', 'Teddy bear book'] },
    '211a': { title: 'Med-Surg Room', items: ['Patient education folder'] },
  };
  const ROOM_ORDER = ['217', '211e', '211c', '211a'];
  return { FLOW, BASIC1, BASIC2, ROLES, SHARED, ROOM, ROOM_ORDER };
})();
