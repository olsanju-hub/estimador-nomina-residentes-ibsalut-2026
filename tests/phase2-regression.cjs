// Dependency-free regression of the real app.js calculation and DOM state.
// This is not a browser layout or console test.
// node tests/phase2-regression.cjs <baseline-directory> [candidate-directory]
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

function loadApp(directory) {
  function element() {
    const classes = new Set();
    return {
      value: "", checked: false, disabled: false, innerHTML: "", textContent: "",
      classList: {
        add: name => classes.add(name),
        remove: name => classes.delete(name),
        toggle(name, force) { if (force ?? !classes.has(name)) classes.add(name); else classes.delete(name); },
        contains: name => classes.has(name)
      },
      append() {}, setAttribute() {}, addEventListener() {}, reset() {},
      querySelector: () => element(), querySelectorAll: () => []
    };
  }
  const elements = new Map();
  const document = {
    querySelector(selector) {
      if (!elements.has(selector)) elements.set(selector, element());
      return elements.get(selector);
    },
    querySelectorAll: () => [], createElement: () => element()
  };
  const context = vm.createContext({ document, console });
  const source = fs.readFileSync(path.join(directory, "app.js"), "utf8");
  // Evaluate unchanged implementation except browser init; form input is set below.
  assert.match(source, /\binit\(\);\s*$/);
  vm.runInContext(source.replace(/\binit\(\);\s*$/, ""), context);
  return code => JSON.parse(JSON.stringify(vm.runInContext(code, context)));
}

const baseline = process.argv[2];
assert(baseline, "Provide directory of main at baseline SHA 937bdca.");
const old = loadApp(baseline);
const current = loadApp(process.argv[3] || path.join(__dirname, ".."));
const setup = `
  function configure(r, island, year, month, scope) {
    state.guards.clear();
    el.profile.value = "facultativo"; el.residencyYear.value = r; el.island.value = island;
    el.year.value = String(year); el.month.value = String(month); el.scope.value = scope;
    el.irpf.value = "24"; el.socialSecurity.value = "6.4"; el.usualGuards.value = "4";
    el.customGuardMonth.checked = false; el.use2026RatesForPastGuards.checked = false;
    if (el.guardResidencyYear) el.guardResidencyYear.value = "";
    el.hasVacation.checked = false; el.includeVacationProration.checked = false;
    el.prorationMode.value = "manual"; el.manualProration.value = "0";
    el.vacationDays.value = "0"; el.averageGuardAmount.value = "1200";
    syncGuardMonth(true); syncExtraPay(true);
  }
  function addGuard(key, patch = {}) {
    const guard = Object.assign(createGuard(key), patch);
    state.guards.set(key, guard);
    return guard;
  }
  true;
`;
old(setup); current(setup);
const matrix = `(() => {
  const all = [];
  for (const r of ["R1", "R2", "R3", "R4", "R5"])
    for (const island of ["Mallorca", "Menorca", "Ibiza"])
      for (const month of [2, 6, 12])
        for (const scope of ["hospital", "primary", "manual"])
          for (const mode of ["none", "estimate", "manual"]) {
            configure(r, island, 2026, month, scope);
            const {year, month: gm} = getGuardPeriod();
            for (const day of [1, 2, 5, 7, 13, 19, 24]) addGuard(dateKey(year, gm, day));
            const guards = sortedGuards();
            Object.assign(guards[0], {hours: 5, paymentType: "ordinary", ordinaryHourlyRate: "28"});
            Object.assign(guards[1], {hours: 7, paymentOverride: "manualAmount", manualTotalAmount: "300"});
            Object.assign(guards[2], {hours: 14.5, paymentOverride: "manualRate", manualHourlyRate: "31.15"});
            el.hasVacation.checked = mode !== "none";
            el.includeVacationProration.checked = mode !== "none";
            el.prorationMode.value = mode;
            el.vacationDays.value = "7"; el.manualProration.value = "350";
            all.push(computePayroll());
          }
  return all;
})()`;
const expected = old(matrix);
assert.deepEqual(current(matrix), expected);
console.log("2026 regression:", expected.length, "complete calculations identical.");

// Compare individual types, indices including specials, and hours at 2026 tariff.
const rates = `(() => {
  const values = [];
  for (const r of ["R1","R2","R3","R4","R5"])
    for (const type of ["weekday","holiday","special"])
      for (const index of [1,4,5,6])
        for (const hours of [5,14.5,17,24]) {
          configure(r,"Ibiza",2026,6,"hospital");
          const g = createGuard("2026-05-04");
          Object.assign(g,{hours,dayType:type});
          values.push(getGuardAmount(g,r,index));
        }
  return values;
})()`;
const expectedRates = old(rates);
assert.deepEqual(current(rates), expectedRates);
console.log("2026 guard amounts:", expectedRates.length, "identical.");

const scenarios = current(`(() => {
  configure("R4","Ibiza",2026,6,"hospital");
  el.guardResidencyYear.value = "R3";
  for (const day of [20,4,6,8,11,13])
    addGuard(dateKey(2026,5,day),{hours:17});
  const guards = sortedGuards();
  const amounts = guards.map(g => getGuardAmount(g,"R4",getGuardIndex(g.date)).amount);
  guards[0].residencyOverride = "R2";
  const before = getGuardAmount(guards[0],"R4",1).amount;
  el.residencyYear.value = "R5";
  const after = getGuardAmount(guards[0],"R5",1).amount;
  const payroll = computePayroll();
  calculate();
  const pdfAndCopy = buildSummary(payroll).includes("R guardias R2/R3") &&
    el.printSummary.innerHTML.includes("R guardias") && !el.printBtn.disabled;
  const manual = addGuard("2026-05-21",{paymentOverride:"manualAmount",manualTotalAmount:"300"});
  const manualBefore = getGuardAmount(manual,"R4",7).amount;
  const manualAfter = getGuardAmount(manual,"R1",7).amount;
  configure("R4","Ibiza",2027,1,"hospital");
  const cross = getGuardPeriod();
  el.guardResidencyYear.value = "R3";
  const guard = addGuard("2026-12-24");
  const decemberRate = getGuardAmount(guard,"R4",1).rate;
  calculate();
  const blocked = el.copyBtn.disabled && el.printBtn.disabled && el.netTotal.textContent === "—" && !el.printSummary.innerHTML;
  const no2027Data = getPayrollRevision("2027-01-01").status === "pending" && !getGuardRevision("2027-01-01");
  const holidays = Object.keys(publicHolidays).filter(k => k.startsWith("2027-"));
  const types = ["2027-03-01","2027-03-25","2027-03-26","2027-03-29","2027-05-01","2027-01-01","2027-12-24"].map(classifyDate);
  return {amounts,before,after,fixed:payroll.fixed,extra:payroll.extraPay,pdfAndCopy,manualBefore,manualAfter,cross,decemberRate,blocked,no2027Data,holidays,types};
})()`);
assert.equal(scenarios.amounts[0],17*23.49);
assert.equal(scenarios.amounts[4],17*29.37);
assert.equal(scenarios.amounts[5],17*29.37);
assert.equal(scenarios.before,17*21.07);
assert.equal(scenarios.after,scenarios.before);
assert.equal(scenarios.fixed,1387.24+693.62+226.72);
assert.equal(scenarios.extra,1549.67);
assert(scenarios.pdfAndCopy);
assert.equal(scenarios.manualBefore,300);
assert.equal(scenarios.manualAfter,300);
assert.deepEqual(scenarios.cross,{year:2026,month:12});
assert.equal(scenarios.decemberRate,51.67);
assert(scenarios.blocked && scenarios.no2027Data);
assert.equal(scenarios.holidays.length,12);
assert.deepEqual(scenarios.types,["holiday","holiday","holiday","holiday","holiday","special","special"]);
console.log("Cross-year, R overrides, sixth guard, manual, pending data and 12 holidays: OK.");

assert(current(`(() => {
  configure("R4","Ibiza",2026,1,"hospital");
  const g = addGuard("2025-12-22"); calculate();
  const blocked = el.copyBtn.disabled && el.netTotal.textContent === "—";
  el.use2026RatesForPastGuards.checked = true; calculate();
  const enabled = !el.copyBtn.disabled && computePayroll().guards.total === 17*25.90;
  el.use2026RatesForPastGuards.checked = false;
  Object.assign(g,{paymentOverride:"manualAmount",manualTotalAmount:"300"}); calculate();
  const manual = !el.copyBtn.disabled && computePayroll().guards.total === 300;
  configure("R4","Ibiza",2026,6,"hospital");
  el.customGuardMonth.checked = true; el.guardYear.value = "2027"; el.guardMonth.value = "5";
  addGuard("2027-05-03"); el.use2026RatesForPastGuards.checked = true; calculate();
  return blocked && enabled && manual && el.printBtn.disabled && !getGuardRevision("2027-05-03");
})()`));
console.log("Missing tariffs never yield a valid payroll; 2025 explicit fallback and manual preserved.");
