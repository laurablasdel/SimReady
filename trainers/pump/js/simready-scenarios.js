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
        how: ["On the IV pole, select the <b>0.9% Sodium Chloride</b> bag, then <b>Hang here</b> on Channel A.", "Press <b>Spike &amp; prime</b>."],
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
})();
