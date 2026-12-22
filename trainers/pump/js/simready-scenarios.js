/*
 * SimReady additions to the IV Pump Practice Lab (modular pump only).
 *  - "hang":   hang two primary IV fluids and a piggyback on the IV pole, prime, load, then program all three.
 *  - "alarms": a running channel alarms five ways; silence, find the cause, fix it at the bedside, restart.
 *  - "check":  pump check (self-check, no grade): primary, piggyback and an alarm, without step hints.
 * The guided orientation tour ("orient") is also offered here.
 * Patients and orders are made up. Teaching values only.
 */
(function () {
  const orient = SCENARIOS.find((s) => s.id === "orient");
  if (orient) orient.pageOnly = false;
  // Two channels into one IV site: check compatibility before the heparin drip (draft for faculty/pharmacy review).
  if (orient) {
    orient.decisions = (orient.decisions || []).concat([{
      id: "compat",
      when: (S) => S.log.some((e) => e.type === "startSecondary" && e.ch === "A"),
      prompt: "Channel A (D5½NS with the cefazolin piggyback) and Channel B (heparin) will both run into Jordan’s <b>same IV site</b>. Before you start the heparin, what do you do?",
      options: [
        { id: "check", correct: true, label: "Check that heparin is compatible with D5½NS and cefazolin at the Y-site, in the facility’s drug reference or with pharmacy",
          feedback: "Right. Drugs that share an IV site mix in the line where the tubing joins. Check compatibility, and follow facility policy: some units require heparin on its own line or its own IV site." },
        { id: "go", label: "Start it now: they’re on different channels, so they never mix",
          feedback: "They’re on different pump channels, but the lines meet at the IV site, so the drugs mix there. Check compatibility first." },
        { id: "hold", label: "Stop the cefazolin until the heparin is running",
          feedback: "That delays the antibiotic and still doesn’t tell you whether the drugs can share the line. Check compatibility first." },
      ],
    }]);
    const hep = orient.goals.find((g) => /heparin/i.test(g.text));
    if (hep) {
      const base = hep.check;
      hep.check = (S, X) => base(S, X) && !!(X && X.decisions && X.decisions.compat === "check");
      hep.how = ["First answer the compatibility question in the coach panel."].concat(hep.how || []);
    }
  }

  const PT = { name: "Jordan Avery", mrn: "246810", age: "58 y", weight: "80 kg", allergies: "No known allergies", dx: "Cellulitis, right leg", unit: "Adult Med-Surg", source: "Practice patient (fictional)" };
  const NS = "0.9% Sodium Chloride 1000 mL", LR = "Lactated Ringer's 1000 mL", CEF = "Cefazolin 1 g / 50 mL (secondary)";
  const BAGS = [
    { name: NS, vol: 1000 },
    { name: LR, vol: 1000 },
    { name: "Dextrose 5%-NaCl 0.45% 1000 mL", vol: 1000 },
    { name: CEF, vol: 50, secondary: true },
    { name: "Vancomycin 1 g / 250 mL (secondary)", vol: 250, secondary: true },
  ];
  const near = (a, b) => a != null && Math.abs(a - b) < 0.01;
  const powerAndPatient = [
    { text: "Turn the pump on", how: ["Press <b>SYSTEM ON</b> (round key to the right of the screen).", "Wait for the self test to finish."],
      check: (S) => S.log.some((e) => e.type === "powerOn"), targets: ["#powerKey"] },
    { text: "New patient, Adult Med-Surg, patient ID 246810", how: ["<b>New Patient?</b> → <b>Yes</b>.", "Choose <b>Adult Med-Surg</b> → <b>Yes</b>.", "Type <b>246810</b> → <b>CONFIRM</b>."],
      check: (S) => S.profile === "medsurg" && S.patientId === "246810",
      show: (S) => (S.screen.id === "patientId" ? { t: "lcd:CONFIRM", tip: S.buffer ? "Press CONFIRM" : "Type 246810, then CONFIRM" } : null),
      targets: ["lcd:Yes", "lcd:Adult Med-Surg", "lcd:Yes", "lcd:CONFIRM"] },
  ];
  const ready = (b) => b.primed && b.loaded && b.clampOpen && b.traced;
  const bagIs = (b, name) => (b.primaryBagName || "") === name;

  // ---------------------------------------------------------------- hang the fluids
  SCENARIOS.push({
    id: "hang", level: "SimReady skills", title: "Hang the fluids: 2 IV fluids + a piggyback", sequential: true, pole: true,
    summary: "Nothing is hung yet. Hang each bag on the IV pole, spike and prime it, load the set and trace the line. Hang the piggyback higher than its primary. Then program all three.",
    patient: PT,
    bags: BAGS,
    setup: (P) => {
      P.reset();
      ["A", "B"].forEach((id) => Object.assign(P.state.channels[id].bedside, { pole: true, primaryLow: false, poleBag: null }));
      P.emit();
    },
    order: () => `<ul class="orient-orders">
      <li><b>0.9% Sodium Chloride 1000 mL</b> IV at <b>100 mL/hr</b> (Channel A)</li>
      <li><b>Cefazolin 1 g in 50 mL</b> IVPB over <b>30 minutes</b> (piggyback on Channel A)</li>
      <li><b>Lactated Ringer's 1000 mL</b> IV at <b>75 mL/hr</b> (Channel B)</li></ul>
      <p class="policy">Hang and prime each bag, load each set in the right module, and hang the piggyback above Channel A's primary.</p>`,
    goals: [
      { text: "Channel A: hang the 0.9% sodium chloride, spike and prime it",
        how: ["In the Supply tray, select the <b>0.9% Sodium Chloride</b> bag, then <b>Hang here</b> on Channel A.", "Press <b>Spike &amp; prime</b>."],
        check: (S) => bagIs(S.channels.A.bedside, NS) && S.channels.A.bedside.primed,
        wrong: (S) => { const b = S.channels.A.bedside; return b.primaryBagName && !bagIs(b, NS) ? `Channel A has <b>${b.primaryBagName}</b>. The order for Channel A is 0.9% sodium chloride. Use <b>Take down</b>, then hang the right bag.` : null; } },
      { text: "Channel A: load the set, open the roller clamp, trace the line",
        how: ["<b>Load set / close door</b> on Channel A.", "<b>Open roller clamp</b>.", "<b>Trace line</b> from the bag, through module A, to the patient."],
        check: (S) => ready(S.channels.A.bedside) && bagIs(S.channels.A.bedside, NS) },
      { text: "Channel B: hang, prime, load and trace the lactated Ringer's",
        how: ["Select <b>Lactated Ringer's</b> → <b>Hang here</b> on Channel B → <b>Spike &amp; prime</b>.", "<b>Load set</b>, <b>open roller clamp</b>, <b>trace line</b>."],
        check: (S) => ready(S.channels.B.bedside) && bagIs(S.channels.B.bedside, LR),
        wrong: (S) => { const b = S.channels.B.bedside; return b.primaryBagName && !bagIs(b, LR) ? `Channel B has <b>${b.primaryBagName}</b>. The order for Channel B is lactated Ringer's.` : null; } },
      { text: "Hang the cefazolin piggyback higher than Channel A's primary",
        how: ["Use the <b>extension hanger</b> to <b>lower the primary</b> on Channel A.", "Select <b>Cefazolin</b> → <b>Hang here</b> on Channel A's high hook.", "<b>Open the secondary clamp</b>."],
        check: (S) => { const b = S.channels.A.bedside; return b.secondaryHung && /Cefazolin/.test(b.secondaryBagName) && b.primaryLow && b.secondaryClampOpen; },
        wrong: (S) => {
          const a = S.channels.A.bedside, bb = S.channels.B.bedside;
          if (bb.secondaryHung) return "The piggyback is on <b>Channel B</b>. The order puts it on Channel A. Take it down and hang it on Channel A.";
          if (a.secondaryHung && !/Cefazolin/.test(a.secondaryBagName)) return `That piggyback is <b>${a.secondaryBagName}</b>. The order is cefazolin 1 g in 50 mL.`;
          if (a.secondaryHung && !a.primaryLow) return "The piggyback and the primary are at the same height. The pump pulls from the <b>higher</b> bag, so the primary would run instead. <b>Lower the primary</b> on the extension hanger.";
          return null;
        } },
      ...powerAndPatient,
      { text: "Start Channel A: 0.9% sodium chloride at 100 mL/hr, VTBI 1000",
        how: ["<b>CHANNEL SELECT</b> on module A → <b>Guardrails IV Fluids</b>.", "Choose the letter group, then <b>Sodium Chloride 0.9%</b> → <b>1000 mL</b> → <b>Yes</b>.", "<b>RATE</b> 100 → <b>VTBI</b> 1000 → check → <b>START</b>."],
        check: (S) => { const p = S.channels.A.primary; return !!p && p.drugId === "ns" && near(p.rate, 100) && near(p.vtbi, 1000) && ["running", "alarm"].includes(S.channels.A.state); },
        wrong: (S) => { const p = S.channels.A.primary; return p && p.drugId !== "ns" ? `Channel A is programmed as <b>${p.drug ? p.drug.name : "a basic infusion"}</b>. Recheck the order and the bag on Channel A.` : null; } },
      { text: "Start the cefazolin piggyback on Channel A: 100 mL/hr, VTBI 50",
        how: ["<b>CHANNEL SELECT</b> on module A → <b>SECONDARY</b>.", "Choose <b>Cefazolin</b> → <b>1 g/50 mL</b> → <b>Yes</b>.", "VTBI is 50. <b>DURATION</b> 30 minutes gives <b>100 mL/hr</b> → <b>START</b>."],
        check: (S) => { const c = S.channels.A, s2 = c.secondary; return (!!s2 && s2.drugId === "cefazolin" && near(s2.rate, 100) && near(s2.vtbi, 50)) || S.log.some((e) => e.type === "startSecondary" && e.ch === "A" && e.drugId === "cefazolin"); },
        wrong: (S) => {
          const asPrimary = ["A", "B"].find((id) => S.channels[id].primary && S.channels[id].primary.drugId === "cefazolin");
          return asPrimary ? `Cefazolin was started as a <b>primary</b> on Channel ${asPrimary}. A piggyback goes on the <b>SECONDARY</b> key.` : null;
        } },
      { text: "Start Channel B: lactated Ringer's at 75 mL/hr, VTBI 1000",
        how: ["<b>CHANNEL SELECT</b> on module B → <b>Guardrails IV Fluids</b>.", "Choose <b>Lactated Ringer's</b> → <b>Yes</b>.", "<b>RATE</b> 75 → <b>VTBI</b> 1000 → <b>START</b>."],
        check: (S) => { const p = S.channels.B.primary; return !!p && p.drugId === "lr" && near(p.rate, 75) && near(p.vtbi, 1000) && ["running", "alarm"].includes(S.channels.B.state); },
        wrong: (S) => { const p = S.channels.B.primary; return p && p.drugId !== "lr" ? `Channel B is programmed as <b>${p.drug ? p.drug.name : "a basic infusion"}</b>. The bag on Channel B is lactated Ringer's.` : null; } },
    ],
    debrief: `<p>You hung two primary fluids and a piggyback and ran all three. At the bedside, always:</p>
      <ul><li>Match each bag to the order <b>and</b> to the channel it runs on.</li><li>Prime before you load, and trace each line from bag to pump to patient.</li>
      <li>Hang the piggyback <b>higher</b> than its primary (lower the primary on the extension hanger) and open the secondary clamp. Otherwise the primary runs instead.</li></ul>`,
  });

  // ---------------------------------------------------------------- alarm drill
  const DRILL = [
    { type: "fluidOcc", text: "Clear the fluid-side occlusion alarm", inject: (b) => { b.clampOpen = false; } },
    { type: "patientOcc", text: "Clear the patient-side occlusion alarm", inject: (b) => { b.occluded = true; } },
    { type: "air", text: "Clear the air-in-line alarm", inject: (b) => { b.air = true; } },
    { type: "complete", text: "Respond to infusion complete (KVO)", inject: (b, ch) => { if (ch.primary) ch.primary.remaining = 0.02; } },
    { type: "paused", text: "Respond to the channel-paused-too-long alarm", inject: (b, ch, S) => { ch.state = "paused"; ch.pausedAt = S.t - 1000; } },
  ];
  const drillHow = ["Press <b>SILENCE</b> to quiet the beeping (it comes back in 2 minutes).", "Read the message on the module and the screen.",
    "Fix the cause at the bedside (clamps, IV site, air, bag), or on the pump.", "Press <b>RESTART</b> (or reprogram) so the channel is infusing again."];
  function drillTick(S, X, P) {
    const d = X.drill || (X.drill = { i: 0, injected: false, done: {}, silenced: {} });
    const step = DRILL[d.i];
    if (!step || !S.on) return;
    const ch = S.channels.A, b = ch.bedside;
    if (!d.injected) {
      if (ch.state !== "running" || ch.alarm) return;
      if (d.waitUntil == null) { d.waitUntil = S.t + 4; return; }   // a short pause between alarms
      if (S.t < d.waitUntil) return;
      step.inject(b, ch, S); d.injected = true; d.logFrom = S.log.length; d.waitUntil = null;
      return;
    }
    if (S.log.slice(d.logFrom).some((e) => e.type === "silence")) d.silenced[step.type] = true;
    if (ch.state === "running" && !ch.alarm && !b.air && !b.occluded && b.clampOpen) { d.done[step.type] = true; d.i++; d.injected = false; }
  }
  SCENARIOS.push({
    id: "alarms", level: "SimReady skills", title: "Alarms: stop the beeping", sequential: true,
    summary: "Channel A is running. It will alarm five different ways. Each time: SILENCE, read the message, fix the cause, and get it infusing again.",
    patient: PT,
    setup: (P) => P.preset({ profile: "medsurg", patientId: "246810", weight: 80, channels: [{ ch: "A", drugId: "ns", rate: 100, vtbi: 1000, bag: 1000, bagName: NS }] }),
    tick: drillTick,
    order: () => `<ul class="orient-orders"><li><b>0.9% Sodium Chloride 1000 mL</b> IV at <b>100 mL/hr</b> (Channel A, running)</li></ul>
      <p class="policy">Use the bedside panel below the pump to fix each cause: roller clamp, IV site and line, air in the tubing.</p>`,
    goals: DRILL.map((st) => ({ text: st.text, how: drillHow, check: (S, X) => !!(X && X.drill && X.drill.done[st.type]) })),
    debrief: `<p>Every alarm has a cause. <b>SILENCE</b> buys you time but fixes nothing.</p>
      <ul><li><b>Fluid-side occlusion</b>: above the pump. Roller clamp closed, bag empty or not spiked.</li>
      <li><b>Patient-side occlusion</b>: below the pump. Clamp, kinked line, bent arm, IV site.</li>
      <li><b>Air in line</b>: pause, open the door, remove the air, reload, restart.</li>
      <li><b>Infusion complete</b>: the VTBI is done and the pump is at KVO. Hang a new bag or stop per the order.</li>
      <li><b>Paused too long</b>: restart or turn the channel off.</li></ul>`,
  });

  // ---------------------------------------------------------------- pump check (self-check, no hints)
  SCENARIOS.push({
    id: "check", level: "SimReady skills", title: "Pump check: try it without hints", sequential: false, pole: true,
    summary: "A self-check: hang, program and troubleshoot with no step-by-step help. It is not graded. Retry as many times as you like.",
    patient: PT,
    bags: BAGS,
    setup: (P) => {
      P.reset();
      ["A", "B"].forEach((id) => Object.assign(P.state.channels[id].bedside, { pole: true, primaryLow: false, poleBag: null }));
      P.emit();
    },
    tick: (S, X, P) => {
      // Once the primary is running on its own for a moment, close the roller clamp to start an alarm to clear.
      const ch = S.channels.A, b = ch.bedside;
      X.chk = X.chk || {};
      if (!X.chk.injected && ch.secondary == null && ch.primary && ch.state === "running" && S.log.some((e) => e.type === "startSecondary")) {
        X.chk.at = X.chk.at == null ? S.t + 5 : X.chk.at;
        if (S.t >= X.chk.at) { b.clampOpen = false; X.chk.injected = true; }
      }
      if (X.chk.injected && !X.chk.cleared && ch.state === "running" && !ch.alarm && b.clampOpen) X.chk.cleared = true;
    },
    order: () => `<ul class="orient-orders">
      <li><b>0.9% Sodium Chloride 1000 mL</b> IV at <b>100 mL/hr</b> (Channel A)</li>
      <li><b>Cefazolin 1 g in 50 mL</b> IVPB over <b>30 minutes</b> (piggyback on Channel A)</li></ul>
      <p class="policy">Hang, prime and load everything yourself. Something may go wrong after the piggyback finishes.</p>`,
    goals: [
      { text: "Bags hung, primed, loaded and traced correctly", check: (S) => ready(S.channels.A.bedside) && bagIs(S.channels.A.bedside, NS) && S.channels.A.bedside.secondaryHung && /Cefazolin/.test(S.channels.A.bedside.secondaryBagName) && S.channels.A.bedside.primaryLow && S.channels.A.bedside.secondaryClampOpen },
      { text: "Primary running at 100 mL/hr", check: (S) => S.log.some((e) => e.type === "start" && e.ch === "A") && (S.channels.A.primary || {}).drugId === "ns" && near((S.channels.A.primary || {}).rate, 100) },
      { text: "Piggyback run as a secondary at 100 mL/hr", check: (S) => S.log.some((e) => e.type === "startSecondary" && e.ch === "A" && e.drugId === "cefazolin") },
      { text: "Alarm silenced, fixed and infusing again", check: (S, X) => !!(X && X.chk && X.chk.cleared) },
    ],
    debrief: `<p>Self-check only: no score is kept. If anything was hard, go back to <b>Hang the fluids</b> or <b>Alarms: stop the beeping</b>, which walk you through each step.</p>`,
  });

  // ---------------------------------------------------------------- Peds sim-day prep (Room 211-C)
  // Riley Carter is a made-up practice patient. Orders reviewed with the Simulation Technician before release.
  const PEDS_PT = { name: "Riley Carter", mrn: "135790", age: "6 y", weight: "20 kg", allergies: "No known allergies", dx: "Community-acquired pneumonia", unit: "Pediatrics", source: "Practice patient (fictional)" };

  // Syringe pump: ampicillin 1,000 mg (50 mg/kg) IV over 30 minutes from a 20 mL B-D syringe.
  const SYK = (i) => `#syr .syk[data-i="${i}"]`;
  const SYN = (k) => `#syr [data-sy="${k}"]`;
  const syPrimed = (S) => S.log.some((e) => e.type === "bedside" && e.action === "prime" && e.volume > 0);
  function syShow(S) {
    const sc = S.screen;
    if (!S.on) return { t: "#syPower", tip: "Press POWER" };
    const onPage = (pred, what) => {
      const i = (sc.list || []).findIndex(pred);
      if (i < 0) return { t: SYK(3), tip: "Press MORE" };
      const pg = Math.floor(i / 8);
      if (pg !== sc.page) return { t: SYK(3), tip: `Press MORE to find ${what}` };
      return { t: SYN(i - pg * 8 + 1), tip: `Press ${i - pg * 8 + 1} for ${what}` };
    };
    const d = S.draft;
    switch (sc.id) {
      case "profile": return onPage((it) => it.profile === "acuteInt", "AcuteCare Intermittent");
      case "lib": return onPage((it) => it.from === "A", "A-B");
      case "program": return onPage((it) => it.drug && it.drug.id === "syr_ampicillin", "ampicillin");
      case "brand": return onPage((it) => it.brand === "B-D", "B-D");
      case "load": return { t: SYK(3), tip: "Load the syringe, then press LOAD SYRINGE" };
      case "recognized": return { t: SYK(3), tip: "B-D 20 mL matches: press CONFIRM" };
      case "entry": {
        const v = { weight: "20", weight2: "20", dose: "1000", time: "30" }[d && d.field];
        if (!v) return null;
        return S.buffer ? { t: SYN("ENTER"), tip: "Press ENTER" } : { t: SYN(v[0]), tip: `Type ${v}, then ENTER` };
      }
      case "ready": return syPrimed(S) ? { t: SYN("START"), tip: "Check the screen, then START" } : { t: SYN("BOLUS"), tip: "Press BOLUS to open the prime screen" };
      case "prime": return S.primeVol > 0 || S.bolusDownAt ? { t: SYK(0), tip: "Press EXIT when fluid reaches the end of the tubing" } : { t: SYN("BOLUS"), tip: "Press and hold BOLUS" };
      default: return null;
    }
  }
  const lastOf = (S, type) => S.log.filter((e) => e.type === type).pop();
  SCENARIOS.push({
    id: "pedsSyr", level: "SimReady skills", title: "Syringe pump: one intermittent antibiotic", sequential: true, pageOnly: true, noBedside: true,
    summary: "Program the syringe pump for one intermittent dose: profile, drug, syringe, weight, dose and time, then prime and start.",
    patient: PEDS_PT,
    setup: (P) => { P.reset(); P.state.fixedSyringe = true; P.state.syringe = { brand: "B-D", size: 20 }; P.emit(); },
    order: () => `<ul class="orient-orders"><li><b>Ampicillin 1,000 mg</b> (50 mg/kg) IV over <b>30 minutes</b></li></ul>
      <p class="policy">Pharmacy sent ampicillin 50 mg/mL in a <b>20 mL B-D syringe</b>. Weight 20 kg. Use the <b>AcuteCare Intermittent</b> profile.</p>`,
    goals: [
      { text: "Turn the pump on", how: ["Press <b>POWER</b>.", "Wait for the self test to finish."],
        check: (S) => S.log.some((e) => e.type === "powerOn"), show: syShow, targets: ["#syPower"] },
      { text: "Choose the AcuteCare Intermittent profile", how: ["Profiles are listed by number. Press <b>MORE</b> for the next page.", "Press the number for <b>ACUTECARE INTERMITTENT</b>."],
        check: (S) => S.profile === "acuteInt",
        wrong: (S) => (S.profile && S.profile !== "acuteInt" ? `The profile is <b>${SYR_PROFILES[S.profile].name}</b>. Riley is on the pediatric floor: press <b>CHG PROFILE</b> and pick <b>AcuteCare Intermittent</b>.` : null),
        show: syShow, targets: ["#syPower"] },
      { text: "Choose ampicillin from the drug library", how: ["Press the number for <b>A-B</b>.", "Press the number for <b>AMPICILLIN 50 MG/ML</b>."],
        check: (S) => S.log.some((e) => e.type === "drugSelected" && e.drugId === "syr_ampicillin"),
        wrong: (S) => { const e = lastOf(S, "drugSelected"); return e && e.drugId !== "syr_ampicillin" ? "That isn’t ampicillin. Press <b>BACK</b> and choose <b>AMPICILLIN 50 MG/ML</b>." : null; },
        show: syShow, targets: ["#syPower"] },
      { text: "Pick B-D, load the syringe and confirm 20 mL", how: ["Press the number for <b>B-D</b>: the syringe in your hand is B-D.", "Load the syringe, then press <b>LOAD SYRINGE</b>.", "Check the screen says <b>B-D 20 ML</b>, then press <b>CONFIRM</b>."],
        check: (S) => { const t = lastOf(S, "syringeType"), z = lastOf(S, "syringeSize"); return !!t && t.brand === "B-D" && !!z && z.size === 20; },
        wrong: (S) => { const t = lastOf(S, "syringeType"); return t && t.brand !== "B-D" ? `You picked <b>${t.brand}</b>. The syringe is a <b>B-D</b>: press <b>CHG TYPE</b> and pick B-D. The wrong type makes the pump deliver the wrong amount.` : null; },
        show: syShow, targets: ["#syPower"] },
      { text: "Enter the weight twice, then the dose and time", how: ["Weight: type <b>20</b> → <b>ENTER</b>, then <b>20</b> → <b>ENTER</b> again.", "Dose: type <b>1000</b> (mg) → <b>ENTER</b>.", "Time: type <b>30</b> (minutes) → <b>ENTER</b>."],
        check: (S) => { const d = S.draft; return S.log.some((e) => e.type === "weight" && near(e.kg, 20)) && ((d && near(d.dose, 1000) && near(d.time, 30)) || S.log.some((e) => e.type === "start" && e.drugId === "syr_ampicillin")); },
        wrong: (S) => { const e = lastOf(S, "weight"); return e && !near(e.kg, 20) ? `The weight entered is ${e.kg} kg. Riley weighs <b>20 kg</b>. Press <b>BACK</b> to fix it.` : null; },
        show: syShow, targets: ["#syPower"] },
      { text: "Prime the line", how: ["Press <b>BOLUS</b> once to open the prime screen.", "Press and <b>hold BOLUS</b> until fluid reaches the end of the tubing.", "Press <b>EXIT</b>."],
        check: syPrimed, show: syShow, targets: ["#syPower"],
        wrong: (S) => (!syPrimed(S) && S.log.some((e) => e.type === "start") ? "The infusion started before the line was primed. Always prime first: press <b>Restart</b> and try again." : null) },
      { text: "Start the infusion", how: ["Read the screen against the order: ampicillin <b>1,000 mg</b> over <b>30 minutes</b>.", "Press <b>START</b>."],
        check: (S) => S.log.some((e) => e.type === "start" && e.drugId === "syr_ampicillin" && near(e.dose, 1000) && near(e.time, 30) && near(e.weight, 20)),
        wrong: (S) => { const e = lastOf(S, "start"); return e && !(e.drugId === "syr_ampicillin" && near(e.dose, 1000) && near(e.time, 30)) ? "What’s running doesn’t match the order. Press <b>STOP</b>, then <b>MAIN MENU</b>, and program it again." : null; },
        show: syShow, targets: ["#syPower"] },
    ],
    debrief: `<p>You programmed one intermittent dose on the syringe pump. With children, always:</p>
      <ul><li>Use the drug library and the right profile, so the dose limits fit your patient.</li><li>Match the syringe brand and size on the screen to the syringe in the pump.</li>
      <li>Enter the weight carefully: pediatric doses are by weight, and the pump asks twice for a reason.</li></ul>`,
  });

  // Modular pump: D5 ½NS maintenance at 60 mL/hr (the 4-2-1 rate for 20 kg).
  SCENARIOS.push({
    id: "pedsMod", level: "SimReady skills", title: "Modular pump: pediatric maintenance fluid", sequential: true, pageOnly: true, noBedside: true,
    summary: "Turn the pump on, choose the Pediatrics unit, then start Riley’s maintenance fluid on Channel A.",
    patient: PEDS_PT,
    setup: (P) => {
      P.reset();
      Object.assign(P.state.channels.A.bedside, { primed: true, loaded: true, traced: true, clampOpen: true, primaryBag: 1000, primaryBagName: "Dextrose 5%-NaCl 0.45% 1000 mL" });
      P.emit();
    },
    order: () => `<ul class="orient-orders"><li><b>Dextrose 5% / 0.45% NaCl</b> IV at <b>60 mL/hr</b> maintenance (Channel A)</li></ul>
      <p class="policy">Riley weighs 20 kg: 60 mL/hr is the 4-2-1 maintenance rate. The bag is hung, primed and loaded on Channel A.</p>`,
    goals: [
      { text: "Turn the pump on", how: ["Press <b>SYSTEM ON</b> (round key to the right of the screen).", "Wait for the self test to finish."],
        check: (S) => S.log.some((e) => e.type === "powerOn"), targets: ["#powerKey"] },
      { text: "New patient, Pediatrics, patient ID 135790", how: ["<b>New Patient?</b> → <b>Yes</b>.", "Choose <b>Pediatrics</b> → <b>Yes</b>.", "Type <b>135790</b> → <b>CONFIRM</b>."],
        check: (S) => S.profile === "peds" && S.patientId === "135790",
        wrong: (S) => (S.profile && S.profile !== "peds" ? `The unit is <b>${PROFILES[S.profile].name}</b>. Riley is a child: turn the pump off and on, answer New Patient? <b>Yes</b>, and choose <b>Pediatrics</b>.` : null),
        show: (S) => (S.screen.id === "patientId" ? { t: "lcd:CONFIRM", tip: S.buffer ? "Press CONFIRM" : "Type 135790, then CONFIRM" } : null),
        targets: ["lcd:Yes", "lcd:Pediatrics", "lcd:Yes", "lcd:CONFIRM"] },
      { text: "Start Channel A: D5 ½NS at 60 mL/hr, VTBI 1000", how: ["Press <b>CHANNEL SELECT</b> on module <b>A</b> → <b>Guardrails IV Fluids</b>.", "<b>A-E</b> → <b>Dextrose 5%-NaCl 0.45%</b> → <b>Yes</b>.", "<b>RATE</b> 60 → <b>VTBI</b> 1000 → <b>START</b>."],
        check: (S) => { const p = S.channels.A.primary; return !!p && p.drugId === "d5halfns" && near(p.rate, 60) && near(p.vtbi, 1000) && ["running", "alarm"].includes(S.channels.A.state); },
        wrong: (S) => {
          const p = S.channels.A.primary;
          if (!p) return null;
          if (p.drugId !== "d5halfns") return `Channel A is programmed as <b>${p.drug ? p.drug.name : "a basic infusion"}</b>. The bag is Dextrose 5%-NaCl 0.45%.`;
          if (!near(p.rate, 60)) return `The rate is ${fmtNum(p.rate, 1)} mL/hr. The order is <b>60 mL/hr</b>. Press <b>CHANNEL SELECT</b> on module A, fix the rate, then <b>START</b>.`;
          return null;
        },
        show: (S) => {
          const sc = S.screen, d = sc.draft;
          if (sc.id !== "program" || !d || d.drugId !== "d5halfns") return null;
          const typing = (f) => d.field === f && S.buffer !== "";
          if (d.rate == null && !typing("rate")) return { t: "lcd:RATE", tip: "Press RATE, type 60" };
          if ((d.vtbi == null || Math.abs(d.vtbi - 1000) > 0.01) && !typing("vtbi")) return { t: "lcd:VTBI", tip: "Press VTBI, type 1000" };
          return { t: "lcd:START", tip: "Check the screen, then START" };
        },
        targets: ["mk:A:SELECT", "lcd:Guardrails IV Fluids", "lcd:A-E", "lcd:Dextrose 5%-NaCl 0.45%", "lcd:Yes"] },
    ],
    debrief: `<p>You started a pediatric maintenance fluid on the modular pump. Pick the <b>Pediatrics</b> unit so the limits fit a child, and check the rate against the child’s weight.</p>`,
  });
})();
