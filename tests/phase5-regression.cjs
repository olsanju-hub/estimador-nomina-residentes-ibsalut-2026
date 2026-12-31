// Dependency-free regression of the real app.js calculation and DOM state.
// This is not a browser layout or console test.
// node tests/phase5-regression.cjs [candidate-directory]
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

const transition=run(`(() => {
  configure(2027,9);
  const before={period:getGuardPeriod(),newRules:isNewGuardPeriod(),weekday:defaultHoursForGuard("2027-08-30","hospital"),primary:defaultHoursForGuard("2027-08-30","primary"),weekend:defaultHoursForGuard("2027-08-29","hospital")};
  configure(2027,10);
  const g=addGuard("2027-09-04");
  calculate();
  const empty={period:getGuardPeriod(),newRules:isNewGuardPeriod(),hours:g.hours,blocked:el.printBtn.disabled,notice:el.resultStatus.textContent};
  Object.assign(g,{hours:17,hoursEdited:true,precedingOrdinaryHours:"0"});
  calculate();
  const actual={amount:computePayroll().guards.total,blocked:el.printBtn.disabled,notice:el.resultStatus.textContent};
  return {before,empty,actual,legacy:defaultHoursForGuard("2026-12-25","hospital"),scopeNew:defaultHoursForGuard("2027-09-05","primary")};
})()`);
assert.deepEqual(transition.before,{period:{year:2027,month:8},newRules:false,weekday:17,primary:14.5,weekend:24});
assert.deepEqual(transition.empty.period,{year:2027,month:9});
assert.equal(transition.empty.newRules,true);
assert.equal(transition.empty.hours,0);
assert.equal(transition.empty.blocked,true);
assert.match(transition.empty.notice,/horas reales/);
assert.equal(transition.actual.blocked,false);
assert.equal(money(transition.actual.amount),505.92); // R4 projected holiday 29.76 × 17
assert.equal(transition.legacy,24);
assert.equal(transition.scopeNew,0);
console.log("August work paid September retains old defaults; September work paid October requires real hours.");

const daily=run(`(() => {
  configure(2027,10);
  const g=addGuard("2027-09-06",{hours:10,hoursEdited:true,precedingOrdinaryHours:"7"});
  calculate();
  const legal={amount:computePayroll().guards.total,warnings:getWorkingTimeWarnings(sortedGuards()),row:getIndividualWorkingTimeWarnings(g),blocked:el.printBtn.disabled};
  g.hours=11; calculate();
  const combined={amount:computePayroll().guards.total,warnings:getWorkingTimeWarnings(sortedGuards()),blocked:el.printBtn.disabled,copy:el.summaryText.textContent};
  g.hours=24; g.precedingOrdinaryHours="0"; calculate();
  const long={amount:computePayroll().guards.total,warnings:getWorkingTimeWarnings(sortedGuards()),blocked:el.printBtn.disabled,print:el.printSummary.innerHTML};
  recalculateAllHours();
  const saved=state.guards.get(g.date).hours;
  return {legal,combined,long,saved};
})()`);
assert.equal(money(daily.legal.amount),270.70);
assert.deepEqual(daily.legal.warnings,[]);
assert.equal(daily.legal.blocked,false);
assert.equal(money(daily.combined.amount),297.77);
assert.match(daily.combined.warnings.join(),/previa.*17/);
assert.match(daily.combined.copy,/previa.*17/);
assert.equal(daily.combined.blocked,false);
assert.equal(money(daily.long.amount),649.68);
assert.match(daily.long.warnings.join(),/turno >17 h/);
assert.match(daily.long.print,/turno >17 h/);
assert.equal(daily.long.blocked,false);
assert.equal(daily.saved,24);
console.log("10+7 accepted; 11+7 and 24 h warn without reducing real pay or overwriting edited hours.");

const monthly=run(`(() => {
  configure(2027,10);
  const dates=["2027-09-01","2027-09-02","2027-09-03","2027-09-06","2027-09-07","2027-09-08","2027-09-09","2027-09-10"];
  for(const key of dates.slice(0,6)) addGuard(key,{hours:10,hoursEdited:true,precedingOrdinaryHours:"7"});
  let totals=computePayroll().guards;
  const short={hours:getWorkingGuardHours(sortedGuards()),fifth:totals.fifthGuardCount,total:totals.total,warnings:getWorkingTimeWarnings(sortedGuards()),notice:getCalculationNotice()};
  for(const g of sortedGuards()) Object.assign(g,{hours:17,precedingOrdinaryHours:"0"});
  const six={hours:getWorkingGuardHours(sortedGuards()),warnings:getWorkingTimeWarnings(sortedGuards())};
  addGuard(dates[6],{hours:17});
  const seven={hours:getWorkingGuardHours(sortedGuards()),warnings:getWorkingTimeWarnings(sortedGuards())};
  addGuard(dates[7],{hours:17});
  const eight={hours:getWorkingGuardHours(sortedGuards()),warnings:getWorkingTimeWarnings(sortedGuards())};
  state.guards.clear();
  for(const key of dates.slice(0,4)) addGuard(key,{hours:17});
  addGuard(dates[4],{hours:7,paymentType:"ordinary",ordinaryHourlyRate:"25"});
  addGuard(dates[5],{hours:5,paymentType:"manual",paymentOverride:"manualAmount",manualTotalAmount:"300"});
  const mixed={hours:getWorkingGuardHours(sortedGuards()),warnings:getWorkingTimeWarnings(sortedGuards()),amount:computePayroll().guards.total};
  return {short,six,seven,eight,mixed};
})()`);
assert.equal(monthly.short.hours,60);
assert.equal(monthly.short.fifth,2);
assert.equal(money(monthly.short.total),1759.60); // 4×10×27.07 + 2×10×33.84
assert.deepEqual(monthly.short.warnings,[]);
assert.match(monthly.short.notice,/tramo 5.ª por turnos/);
assert.equal(monthly.six.hours,102);
assert.match(monthly.six.warnings.join(),/68 h/);
assert.equal(monthly.seven.hours,119);
assert.match(monthly.seven.warnings.join(),/68 h/);
assert.equal(monthly.eight.hours,136);
assert.match(monthly.eight.warnings.join(),/119 h/);
assert.equal(monthly.mixed.hours,68);
assert.deepEqual(monthly.mixed.warnings,[]);
assert.equal(money(monthly.mixed.amount),2315.76); // 4×17×27.07 + 175 + 300
console.log("Monthly hours independent of tariff ordinal; sixth short guard uses projected fifth tier, ordinary/manual excluded, 68/119 warnings.");

const payment=run(`(() => {
  configure(2027,10);
  const g=addGuard("2027-09-06",{hours:10,paymentType:"guard"});
  const short=getGuardAmount(g,"R4",1);
  g.hours=15; g.paymentType="ordinary"; g.ordinaryHourlyRate="25";
  const ordinary=getGuardAmount(g,"R4",1);
  g.paymentType="manual"; g.partialManualAmount="300";
  const manual=getGuardAmount(g,"R4",1);
  g.paymentType="guard"; g.paymentOverride="manualRate"; g.manualHourlyRate="31";
  const custom=getGuardAmount(g,"R4",1);
  g.hours=0; g.paymentOverride="manualAmount"; g.manualTotalAmount="300"; calculate();
  const amountWithoutHours={valid:!el.printBtn.disabled,amount:computePayroll().guards.total,warnings:getWorkingTimeWarnings(sortedGuards())};
  return {short,ordinary,manual,custom,amountWithoutHours};
})()`);
assert.equal(money(payment.short.amount),270.70);
assert.equal(payment.ordinary.amount,375);
assert.equal(payment.manual.amount,300);
assert.equal(payment.custom.amount,465);
assert.equal(payment.amountWithoutHours.valid,true);
assert.equal(payment.amountWithoutHours.amount,300);
assert.match(payment.amountWithoutHours.warnings.join(),/sin informar/);

const yearEnd=run(`(() => {
  configure(2027,12);
  el.customGuardMonth.checked=true; el.guardYear.value="2027"; el.guardMonth.value="12";
  const g=addGuard("2027-12-31");
  calculate(); const pending=el.printBtn.disabled;
  applyDec31Mode(g.date,"specialActual");
  state.guards.get(g.date).hours=10; calculate();
  const short={mode:state.guards.get(g.date).dec31Mode,amount:computePayroll().guards.total,valid:!el.printBtn.disabled};
  applyDec31Mode(g.date,"guardActual"); calculate();
  const normal={type:state.guards.get(g.date).dayType,hours:state.guards.get(g.date).hours};
  applyDec31Mode(g.date,"special24"); calculate();
  const long={amount:computePayroll().guards.total,warnings:getWorkingTimeWarnings(sortedGuards()),valid:!el.printBtn.disabled};
  return {pending,short,normal,long};
})()`);
assert.equal(yearEnd.pending,true);
assert.equal(yearEnd.short.mode,"specialActual");
assert.equal(money(yearEnd.short.amount),595.50);
assert.equal(yearEnd.short.valid,true);
assert.equal(yearEnd.normal.type,"weekday");
assert.equal(yearEnd.normal.hours,10);
assert.equal(money(yearEnd.long.amount),1429.20);
assert.equal(yearEnd.long.valid,true);
assert.match(yearEnd.long.warnings.join(),/17 h/);
console.log("Payment modes for short/full shifts, manual overrides, missing hours and December 31 alternatives OK.");
