// Dependency-free regression of the real app.js calculation and DOM state.
// This is not a browser layout or console test.
// node tests/phase3-regression.cjs <baseline-directory> [candidate-directory]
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
    if (el.extraMode) {
      el.projectionIncrease.value = "4.5"; el.projectedBase.value = ""; el.projectedIsland.value = "";
      el.extraMode.value = "historical"; el.extraFraction.value = "100"; el.extraManualAmount.value = "";
      el.arrears.value = "";
    }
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
console.log("2026 regression:", expected.length, "complete calculations identical in historical extra mode.");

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


// Independent expected values, not computed through the candidate's salary functions.
const euro = n => Math.round(n * 100) / 100;
const projections = [
  [1710.61,260.94,20.16,22.16,25.21,27.70,44.34],
  [1855.58,405.91,22.02,24.22,27.53,30.29,48.45],
  [2000.54,550.87,24.55,27.00,30.69,33.76,54.00],
  [2145.51,695.84,27.07,29.76,33.84,37.21,59.55],
  [2290.48,840.81,27.07,29.76,33.84,37.21,59.55]
];
for (let i = 0; i < 5; i++) {
  for (const [island, allowance] of [["Mallorca",147.09],["Menorca",226.72],["Ibiza",226.72]]) {
    const r = "R" + (i+1);
    const actual = current(`(() => {
      configure("${r}","${island}",2027,6,"hospital"); el.extraMode.value="auto";
      const p=computePayroll();
      const rates=[["weekday",1],["holiday",1],["weekday",5],["holiday",6],["special",5]].map(([dayType,index])=>{
        const g=createGuard("2027-05-04"); g.dayType=dayType;
        return getGuardAmount(g,"${r}",index).rate;
      });
      return {p,rates};
    })()`);
    const [fixed,training,...rates] = projections[i];
    assert.equal(actual.p.fixedParts.base,1449.67);
    assert.equal(actual.p.fixedParts.training,training);
    assert.equal(euro(actual.p.fixed),euro(fixed+allowance));
    assert.equal(actual.p.extraPay,fixed);
    assert.deepEqual(actual.rates,rates);
    assert.equal(euro(actual.p.gross),euro(2*fixed+allowance));
  }
}
console.log("2027: 15 fixed/extra scenarios and 75 rate checks against independent values.");

for (let i=0;i<5;i++) {
  const expectedExtra = [1525.96,1664.69,1803.41,1942.14,2080.86][i];
  const oldExtra = [994.77,1133.50,1272.22,1410.95,1549.67][i];
  const r="R"+(i+1);
  const actual=current(`(() => {
    configure("${r}","Ibiza",2026,6,"hospital"); el.extraMode.value="auto";
    const june=computePayroll().extraPay;
    configure("${r}","Ibiza",2026,12,"hospital"); el.extraMode.value="auto";
    const december=computePayroll().extraPay;
    el.extraMode.value="historical"; const historical=computePayroll().extraPay;
    el.extraMode.value="full"; el.extraFraction.value="50"; const half=computePayroll().extraPay;
    el.extraManualAmount.value="300"; const manual=computePayroll().extraPay;
    el.includeExtra.checked=false; const off=computePayroll().extraPay;
    return {june,december,historical,half,manual,off};
  })()`);
  assert.deepEqual(actual,{june:oldExtra,december:expectedExtra,historical:oldExtra,half:euro(expectedExtra/2),manual:300,off:0});
}
console.log("2026 extras: 30 independent assertions, including historical/full/manual/partial/disabled.");

const cross=current(`(() => {
  configure("R4","Ibiza",2027,1,"hospital"); el.extraMode.value="auto";
  const period=getGuardPeriod(); el.guardResidencyYear.value="R3";
  const g=addGuard("2026-12-24");
  const rate=getGuardAmount(g,"R4",1).rate;
  const manual=addGuard("2026-12-22",{paymentOverride:"manualAmount",manualTotalAmount:"300"});
  const first=computePayroll(); calculate();
  const labelled=el.resultStatus.textContent.includes("2027 provisional") &&
    el.summaryText.textContent.includes("2027 provisional") &&
    el.printSummary.innerHTML.includes("2027 provisional") && !el.printBtn.disabled;
  el.residencyYear.value="R1"; const after=computePayroll();
  const manualPreserved=getGuardAmount(manual,"R1",2).amount;
  el.arrears.value="531.19"; const arrears=computePayroll();
  return {period,rate,first,after,manualPreserved,arrears,labelled};
})()`);
assert.deepEqual(cross.period,{year:2026,month:12});
assert.equal(cross.rate,51.67);
assert.equal(euro(cross.first.fixed),2372.23);
assert.equal(cross.first.extraPay,0);
assert.equal(euro(cross.first.guards.total),euro(24*51.67+300));
assert.equal(cross.after.guards.total,cross.first.guards.total);
assert.equal(cross.manualPreserved,300);
assert.equal(cross.arrears.arrears,531.19);
assert.equal(euro(cross.arrears.gross-cross.after.gross),531.19);
assert(cross.labelled);
console.log("Crossover January 2027/December 2026, residence override, manual, arrears and notice OK.");

assert(current(`(() => {
  configure("R4","Ibiza",2027,6,"hospital");
  const g=addGuard("2027-05-03");
  el.projectionIncrease.value="0";
  const zero=computePayroll();
  if (zero.fixedParts.base!==1387.24 || getGuardAmount(g,"R4",1).rate!==25.90) return false;
  el.projectedBase.value="1500"; el.projectedIsland.value="0";
  const manual=computePayroll();
  if (manual.fixed!==2220 || manual.extraPay!==2220) return false;
  el.projectionIncrease.value="4.5";
  if (getGuardAmount(g,"R4",1).rate!==27.07 || computePayroll().fixed!==2220) return false;
  el.projectionIncrease.value="4.6"; if(validateInputs().ok) return false;
  el.projectionIncrease.value="4.5"; el.extraFraction.value="101"; if(validateInputs().ok) return false;
  el.extraFraction.value="100"; el.projectedIsland.value="-1"; if(validateInputs().ok) return false;
  el.projectedIsland.value="0"; el.projectedBase.value="0"; if(validateInputs().ok) return false;
  el.projectedBase.value="1500"; el.profile.value="eir"; calculate();
  if(!el.copyBtn.disabled || !el.printBtn.disabled) return false;
  configure("R4","Ibiza",2026,1,"hospital"); const past=addGuard("2025-12-22"); calculate();
  if(!el.copyBtn.disabled) return false;
  el.use2026RatesForPastGuards.checked=true; calculate();
  if(el.copyBtn.disabled || !el.resultStatus.textContent.includes("2025 aproximadas")) return false;
  el.use2026RatesForPastGuards.checked=false;
  Object.assign(past,{paymentOverride:"manualAmount",manualTotalAmount:"300"}); calculate();
  return !el.copyBtn.disabled && computePayroll().guards.total===300;
})()`));
console.log("Projection overrides, invalid inputs, disabled EIR and missing 2025 tariff safeguards OK.");
