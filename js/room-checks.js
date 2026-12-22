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
  // Level 3 teams: the Primary and Secondary Nurse share medications, interventions and documentation.
  const ROLES_L3 = [
    { id: 'primary', name: 'Primary Nurse', duty: 'Leads assessment and coordinates care; shares medications, interventions and documentation with the Secondary Nurse.' },
    { id: 'secondary', name: 'Secondary Nurse', duty: 'Works with the Primary Nurse to verify orders, give medications, perform interventions and document.' },
  ].concat(ROLES.filter((r) => ['family', 'charge', 'met'].includes(r.id)));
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
    '217': { title: 'Surgery Suite', items: [
      { id: 'supplies', t: 'Extra supplies' }, { id: 'o2off', t: 'Oxygen setup: no connection' }, { id: 'gloves', t: 'Extra gloves and larger gloves' },
      { id: 'crash', t: 'Crash cart location' }, { id: 'drawers', t: 'Supply drawers' }] },
    // IV fluids, dietary and medications for 211-E are in the hallway, so they are not part of this room's check.
    '211e': { title: 'OB Room', skip: ['ivf', 'diet'], items: [
      { id: 'ball', t: 'Birthing ball' }, { id: 'sterile', t: 'Sterile gloves' }, { id: 'foley', t: 'Foley supplies' },
      { id: 'gel', t: 'Gel' }, { id: 'monitors', t: 'Monitors' }, { id: 'warmer', t: 'Warmer' }, { id: 'humid', t: 'Oxygen' }, { id: 'where', t: 'Where supplies are' }] },
    '211c': { title: 'Peds Room', items: [
      { id: 'humid', t: 'Humidified oxygen' }, { id: 'pulseox', t: 'Pulse oximeter' }, { id: 'syringe', t: 'Syringe pump and BD syringes' },
      { id: 'bed', t: 'Bed' }, { id: 'position', t: 'Patient positioning' }, { id: 'teddy', t: 'Teddy Bear Book (Pediatric Injectable Drugs)' }] },
    '211a': { title: 'Med-Surg Room', items: [{ id: 'folder', t: 'Patient education folder' }] },
  };
  // Where each check is in the room's 360° photo: [yaw, pitch, label side?, where it is].
  // Shared checks use "s-" + id; room checks use "r-" + id. Anything not listed here is shown as "On sim day, also check".
  const PLACES = {
    '211a': {
      's-monitor': [176, -7, 'right', 'Bedside monitor, right of the oxygen hookup.'],
      's-phone': [-132, -34, 'below', 'On the medication cart, left of the keyboard.'],
      's-calc': [-153, -11, null, 'The whiteboard.'],
      's-o2': [161.5, -3, null, 'The oxygen hookup behind the bed.'],
      's-extra': [-55, -40, null, 'The white wire cart by the door.'],
      's-tempbg': [167.1, -3.3, null, ''],
    },
    '211e': {
      's-calc': [-92.1, -8.3, null, 'The whiteboard.'],
      's-override': [-159.8, -19.6, null, 'The medication cart.'],
      's-phone': [41.2, -20, null, ''],
      's-tempbg': [-24.3, -4.4, null, ''],
      'r-ball': [1.9, -11.6, 'left', 'The yellow ball by the infant warmer.'],
      'r-foley': [52.5, -40, 'below', 'The wooden supply cabinet.'],
      'r-sterile': [45.1, -33.4, null, ''],
      'r-gel': [-54.5, -7.3, null, ''],
      'r-monitors': [-23.5, 4, 'below', 'Monitors on the wall arm by the bed.'],
      'r-warmer': [19, -19.6, null, 'The infant warmer.'],
      'r-humid': [-28.1, -17.2, 'left', 'Flowmeter on the wall by the bed.'],
      's-monitor': [-21.5, 2.2, null, 'Monitors on the wall arm by the bed.'],
      's-o2': [-27.8, -16.6, null, 'Oxygen flowmeter on the wall by the bed.'],
      's-extra': [53.1, -40.1, null, 'The wooden supply cabinet by the door.'],
    },
    '211c': {
      's-monitor': [1, -1, 'right', 'Wall monitor above the crib.'],
      's-phone': [66, -23, null, 'On the medication cart.'],
      's-calc': [-100, -9, null, 'The whiteboard.'],
      's-o2': [-28, -4, 'below', 'The oxygen hookup.'],
      's-extra': [82, -41, 'below', 'The medication cart drawers.'],
      'r-humid': [-21, -7, 'right', 'The oxygen hookup.'],
      'r-bed': [-5.6, -23.7, null, 'SimBaby’s bed.'],
      'r-teddy': [79.9, -21.8, null, 'On the medication cart.'],
      's-tempbg': [-14.3, -1.6, null, ''],
      'r-pulseox': [-9.4, -3.6, null, ''],
      'r-syringe': [10.8, -12.5, null, ''],
    },
    '217': {
      's-calc': [-165, -5, null, 'The whiteboard.'],
      's-extra': [8, -4, null, 'The gray supply cabinet.'],
      's-ivf': [14, -12, 'right', 'Gray supply cabinet, top shelf.'],
      's-override': [30, -31, 'below', 'The SimCab Rx machine.'],
      'r-o2off': [-41, -11, 'below', 'Set up on the wall, but not connected.'],
      'r-gloves': [141.8, -6.8, null, 'Glove box by the sharps container.'],
      'r-drawers': [32, -43, 'below', 'The SimCab Rx drawers.'],
      's-monitor': [-7.5, -11.4, null, 'Monitor on the desk past the bed.'],
      's-o2': [-39.7, -4.9, null, 'Flowmeter on the wall by the IV pole.'],
      's-tempbg': [-158.6, -39.1, null, ''],
      'r-crash': [66.2, -12.3, null, ''],
      's-phone': [33.3, -24.9, null, ''],
      's-diet': [-165.8, -43.7, null, ''],
      'r-supplies': [-148.3, -30.4, null, ''],
    },
  };
  // Checks that are not in the photo but have a "where it is" note for the sim-day list.
  const LATER = {
    '211e': { 'r-where': 'The wooden cabinet and the medication cart.' },
  };
  const ROOM_ORDER = ['217', '211e', '211c', '211a'];
  return { FLOW, BASIC1, BASIC2, ROLES, ROLES_L3, SHARED, ROOM, ROOM_ORDER, PLACES, LATER };
})();
