// Dependency-free regression of the real app.js calculation and DOM state.
// This is not a browser layout or console test.
// node tests/phase4-regression.cjs [candidate-directory]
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

const run=loadApp(process.argv[2] || path.join(__dirname,".."));
run(`
  function configure(year,month,r="R4",island="Ibiza") {
    state.guards.clear();
    el.profile.value="facultativo"; el.residencyYear.value=r; el.island.value=island;
    el.year.value=String(year); el.month.value=String(month); el.scope.value="hospital";
    el.projectionIncrease.value="4.5"; el.projectedBase.value=""; el.projectedIsland.value="";
    el.extraMode.value="auto"; el.extraFraction.value="100"; el.extraManualAmount.value="";
    el.arrears.value=""; el.irpf.value="24"; el.socialSecurity.value="6.4"; el.usualGuards.value="4";
    el.ssMode.value="auto"; el.ssUnemployment.value="1.60";
    el.customGuardMonth.checked=false; el.guardResidencyYear.value=""; el.use2026RatesForPastGuards.checked=false;
    resetMonthlyDeductionsAndAbsences(); syncGuardMonth(true); syncExtraPay(true);
  }
  function addGuard(key, patch={}) {
    const guard=Object.assign(createGuard(key),patch); state.guards.set(key,guard); return guard;
  }
  function trial(fn) { return fn(); }
  true;
`);
const money=n=>Math.round((n+Number.EPSILON)*100)/100;
const normal=run(`(() => {configure(2027,5); calculate(); return {p:computePayroll(),copy:el.summaryText.textContent,print:el.printSummary.innerHTML};})()`);
assert.equal(money(normal.p.fixed),2372.23);
assert.equal(normal.p.ssDetail.prorata,357.59);
assert.equal(normal.p.ssDetail.ccBase,2729.82);
assert.equal(normal.p.ssDetail.cpBase,2729.82);
assert.equal(normal.p.ssDetail.cc,128.30);
assert.equal(normal.p.ssDetail.mei,4.64);
assert.equal(normal.p.ssDetail.unemployment,43.68);
assert.equal(normal.p.ssDetail.training,2.73);
assert.equal(normal.p.socialSecurity,179.35);
assert.equal(normal.p.ssDetail.rate,6.57);
assert(normal.copy.includes("MEI") && normal.copy.includes("SS"));
assert(normal.print.includes("Contingencias comunes") && normal.print.includes("Total Seguridad Social"));
const june=run(`(() => {configure(2027,6); return computePayroll();})()`);
assert.equal(june.extraPay,2145.51);
assert.equal(june.ssDetail.ccBase,normal.p.ssDetail.ccBase);
assert.equal(june.socialSecurity,normal.p.socialSecurity);
assert.equal(money(june.gross),4517.74);
assert.equal(money(june.irpf),1084.26);
assert.equal(money(june.net),3254.13);
console.log("2027 fixed + prorated extra, component-based SS, June no double contribution and IRPF: OK.");

const historical=run(`(() => {
  configure(2026,6,"R1","Mallorca");
  const legacy=computePayroll();
  el.ssMode.value="bases";
  const detailed=computePayroll();
  el.ssUnemployment.value="1.55";
  const reduced=computePayroll();
  return {legacy,detailed,reduced};
})()`);
assert(!historical.legacy.ssDetail);
assert.equal(money(historical.legacy.socialSecurity),money(historical.legacy.gross*0.064));
assert.equal(historical.detailed.ssDetail.meiRate,.15);
assert.equal(historical.detailed.ssDetail.ccBase,1989.30);
assert.equal(historical.detailed.ssDetail.cpBase,1838.85);
assert.equal(historical.detailed.ssDetail.rate,6.55);
assert.equal(historical.reduced.ssDetail.rate,6.50);
console.log("2026 legacy unchanged; group 1 vs professional base minima and both unemployment rates OK.");

const cap=run(`(() => {
  configure(2027,6); el.ssUncapped.value="9000";
  const capped=computePayroll();
  el.ssUncapped.value=""; el.ssBaseCC.value="3000"; el.ssBaseCP.value="3200";
  el.ssAdjustments.value="15"; el.ssExtraProrata.value="0"; el.ssUnemployment.value="1.55";
  const manual=computePayroll();
  el.ssMode.value="amount"; el.ssAmount.value="200.45";
  const exact=computePayroll();
  el.ssMode.value="percent"; el.socialSecurity.value="7.2";
  const pct=computePayroll();
  return {capped,manual,exact,pct,oldSolidarity:getSolidarityAmount(9000,5101.20,[.19,.21,.24])};
})()`);
assert.equal(cap.capped.ssDetail.ccBase,5340.96);
assert.equal(cap.capped.ssDetail.solidarity,9.44);
assert.equal(cap.capped.socialSecurity,360.35);
assert.equal(cap.oldSolidarity,8.5);
assert.equal(cap.manual.ssDetail.ccBase,3000);
assert.equal(cap.manual.ssDetail.cpBase,3200);
assert.equal(cap.manual.ssDetail.prorata,0);
assert.equal(cap.manual.ssDetail.mei,5.10);
assert.equal(cap.manual.ssDetail.rate,6.52);
assert.equal(cap.manual.socialSecurity,213.90);
assert.equal(cap.exact.socialSecurity,200.45);
assert(cap.exact.ssManual);
assert.equal(money(cap.pct.socialSecurity),money(cap.pct.gross*.072));
console.log("Contribution ceiling, progressive solidarity, manual bases, manual total, extra deduction and percentage: OK.");

const absences=run(`(() => {
  configure(2027,6); el.hasVacation.checked=true; el.includeVacationProration.checked=true;
  el.prorationMode.value="history"; el.vacationDays.value="7";
  el.vacationHistory.forEach((f,i)=>f.value=String([1000,1200,1400,1200,0,2400][i]));
  calculate();
  const p=computePayroll(), mean=getSixMonthAverage(el.vacationHistory), label=el.vacationHistoryLabels.map(l=>l.textContent);
  el.residencyYear.value="R3"; const afterR=computePayroll().vacationProration;
  el.vacationHistory[4].value=""; calculate(); const blocked=el.copyBtn.disabled && el.printBtn.disabled;
  el.prorationMode.value="manual"; el.manualProration.value="350";
  const manual=computePayroll().vacationProration;
  el.hasVacation.checked=false;
  const off=computePayroll().vacationProration;
  configure(2027,6); el.hasIT.checked=true; el.itDays.value="15"; el.itAverage.value="1200";
  addGuard("2027-05-03",{hours:17});
  const it=computePayroll();
  el.itManualTotal.value="1000"; const manualIT=computePayroll();
  el.itManualTotal.value=""; el.itAverage.value=""; calculate(); const missingIT=el.copyBtn.disabled;
  el.itAverage.value="1200"; el.hasVacation.checked=true; el.includeVacationProration.checked=true;
  el.prorationMode.value="estimate"; el.averageGuardAmount.value="1200"; el.vacationDays.value="16";
  const over=!validateInputs().ok;
  return {p,mean,label,afterR,blocked,manual,off,it,manualIT,missingIT,over};
})()`);
assert.equal(absences.mean,1200);
assert.equal(absences.p.vacationProration,280);
assert.equal(absences.afterR,280);
assert(absences.label[0].includes("mayo 2027"));
assert(absences.label[5].includes("diciembre 2026"));
assert(absences.blocked && absences.missingIT && absences.over);
assert.equal(absences.manual,350);
assert.equal(absences.off,0);
assert.equal(absences.it.it.adjustment,600);
assert.equal(money(absences.it.gross),money(absences.it.fixed+absences.it.guards.total+absences.it.extraPay+600));
assert.equal(absences.manualIT.it.replacedFixed,1186.12);
assert.equal(absences.manualIT.it.adjustment,-186.12);
assert.equal(money(absences.manualIT.gross),money(absences.it.fixed+absences.it.guards.total+absences.it.extraPay-186.12));
console.log("Six-month vacation mean including zero month, R change, dates, manual, IT replacement, missing values and overlap: OK.");

const arrears=run(`(() => {
  configure(2027,5); el.arrears.value="1000"; el.priorYearArrears.value="400";
  const p=computePayroll(); calculate();
  const print=el.printSummary.innerHTML;
  el.priorYearArrears.value="1001"; const bad=!validateInputs().ok;
  el.priorYearArrears.value="400"; el.irpfBase.value="2000"; const manual=computePayroll();
  el.irpfBase.value="4000"; calculate(); const baseBad=el.copyBtn.disabled;
  return {p,print,bad,manual,baseBad};
})()`);
assert.equal(arrears.p.ssDetail.ccBase,normal.p.ssDetail.ccBase);
assert.equal(arrears.p.irpfDetail.prior,60);
assert.equal(arrears.p.irpf,money(2972.23*.24)+60);
assert.equal(arrears.manual.irpf,540);
assert(arrears.print.includes("IRPF atrasos anteriores") && arrears.bad && arrears.baseBad);
console.log("Arrears prior exercises 15%, previous-period SS separation, manual IRPF base, invalid base and PDF: OK.");

const validation=run(`(() => {
  configure(2027,2);
  el.ssMode.value="amount"; const noAmount=!validateInputs().ok;
  el.ssAmount.value="0"; const zero=validateInputs().ok && computePayroll().socialSecurity===0;
  el.ssMode.value="bases"; el.ssBaseCC.value="6000"; const highBase=!validateInputs().ok;
  el.ssBaseCC.value=""; el.hasVacation.checked=true; el.includeVacationProration.checked=true;
  el.prorationMode.value="estimate"; el.averageGuardAmount.value="1000"; el.vacationDays.value="29";
  const invalidDays=!validateInputs().ok;
  el.vacationDays.value="28"; const fullMonth=computePayroll().vacationProration===1000;
  el.ssBaseCC.value="3000"; el.irpfBase.value="2000"; el.hasIT.checked=true; el.itDays.value="2"; el.itAverage.value="1000";
  resetMonthlyDeductionsAndAbsences();
  return {noAmount,zero,highBase,invalidDays,fullMonth,reset: !el.hasVacation.checked&&!el.hasIT.checked&&el.ssBaseCC.value===""&&el.irpfBase.value===""};
})()`);
assert(Object.values(validation).every(Boolean));
console.log("Missing SS/manual zero, cap validation, February days, and period-specific reset: OK.");
