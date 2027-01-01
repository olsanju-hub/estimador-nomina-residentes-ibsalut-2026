// Dependency-free regression of the real app.js calculation and DOM state.
// This is not a browser layout or console test.
// node tests/phase6-regression.cjs [candidate-directory]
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

const screen=run(`(() => {
  configure(2027,6,"R3","Ibiza");
  for (const key of ["2027-05-03","2027-05-06","2027-05-08","2027-05-09","2027-05-12"]) addGuard(key);
  el.hasVacation.checked=true; el.includeVacationProration.checked=true; el.prorationMode.value="estimate"; el.averageGuardAmount.value="1200"; el.vacationDays.value="7";
  calculate();
  const result=computePayroll();
  const html=el.printSummary.innerHTML;
  const rendered={net:el.netTotal.textContent,expected:formatCurrency(result.net),gross:formatCurrency(result.gross),deduct:formatCurrency(result.socialSecurity+result.irpf),badge:el.yearBadge.textContent,context:el.resultContext.textContent,summary:el.summaryText.textContent,html,guardTotal:el.guardTotalSummary.innerHTML};
  return rendered;
})()`);
assert.equal(screen.net,screen.expected);
assert.equal(screen.badge,"Estimación 2027");
assert.match(screen.context,/R3 · Ibiza · junio 2027/);
for(const text of ["Resumen estimativo de nómina","Documento no oficial","Residentes IB-Salut 2027","mayo 2027","junio 2027","Devengos","Deducciones","Total devengado","Total Seguridad Social","Total deducciones","5.ª y siguientes","Prorrateo vacaciones","Paga extra","GuiYo (estimación orientativa, no vinculante)","Documento orientativo y no vinculante. No sustituye la nómina oficial ni tiene validez administrativa.","2027 provisional", screen.net,screen.gross,screen.deduct]) assert.ok(screen.html.includes(text),text);
assert.match(screen.guardTotal,/5 turnos/);
assert.match(screen.summary,/2027 provisional/);
assert.doesNotMatch(screen.html,/<(?:button|select|input)\b/);

const pending=run(`(() => {
  configure(2027,10);
  let guard=addGuard("2027-09-03");
  calculate();
  const blank={guardTotal:el.guardTotalSummary.innerHTML,disabled:el.printBtn.disabled,net:el.netTotal.textContent,print:el.printSummary.innerHTML};
  guard.hours=10;guard.precedingOrdinaryHours="7";calculate();
  const accepted={guardTotal:el.guardTotalSummary.innerHTML,disabled:el.printBtn.disabled,alert:el.resultAlert.classList.contains("hidden")};
  guard.hours=15;calculate();
  const warning={alert:el.resultAlert.textContent,visible:!el.resultAlert.classList.contains("hidden"),isError:el.resultAlert.classList.contains("error"),disabled:el.printBtn.disabled};
  guard.paymentOverride="manualAmount";guard.manualTotalAmount="";calculate();
  const manual={total:el.guardTotalSummary.innerHTML,disabled:el.printBtn.disabled};
  return {blank,accepted,warning,manual};
})()`);
assert.match(pending.blank.guardTotal,/Pendiente/);
assert.equal(pending.blank.disabled,true);
assert.equal(pending.blank.net,"—");
assert.equal(pending.blank.print,"");
assert.doesNotMatch(pending.accepted.guardTotal,/Pendiente/);
assert.equal(pending.accepted.disabled,false);
assert.equal(pending.accepted.alert,true);
assert.equal(pending.warning.visible,true);
assert.equal(pending.warning.isError,false);
assert.equal(pending.warning.disabled,false);
assert.match(pending.manual.total,/Pendiente/);
assert.equal(pending.manual.disabled,true);
console.log("Phase 6: print values from same result; periods, projection, guard totals and legal notice. Pending guards block export and working-time warnings remain visible. DOM simulated, visual layout not tested.");


// Phase 7: guard validation identical in the list, screen and exports.
for(const [year,month,key] of [[2026,6,"2026-05-04"],[2027,6,"2027-05-04"],[2027,10,"2027-09-03"]]) {
  const checks=run(`(() => {
    configure(${year},${month});
    const guard=addGuard("${key}",{hours:17});
    const results=[];
    const check=(patch)=>{Object.assign(guard,patch);calculate();results.push({ok:validateInputs().ok,pending:isGuardDisplayPending(guard),net:el.netTotal.textContent,print:el.printBtn.disabled});};
    check({hours:0}); check({hours:-1}); check({hours:25}); check({hours:17});
    check({hoursMode:"schedule",startTime:"15:00",endTime:""}); check({hoursMode:"direct"});
    check({paymentType:"ordinary",ordinaryHourlyRate:""}); check({ordinaryHourlyRate:"0"});
    check({paymentType:"guard",paymentOverride:"manualAmount",manualTotalAmount:"",hours:0});
    check({manualTotalAmount:"0"}); check({manualTotalAmount:"-1"});
    return results;
  })()`);
  for(const [index,ok] of [false,false,false,true,false,true,false,true,false,true,false].entries()) {
    assert.equal(checks[index].ok,ok,JSON.stringify(checks[index]));
    assert.equal(checks[index].pending,!ok);
    assert.equal(checks[index].print,!ok);
    assert.equal(checks[index].net==="—",!ok);
  }
}
console.log("Phase 7: incomplete, negative and >24 h guards blocked in all periods; explicit manual zero accepted.");
